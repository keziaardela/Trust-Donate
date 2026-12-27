
const express = require('express')
const multer = require('multer')
const FormData = require('form-data')
const axios = require('axios')
const path = require('path')
const db = require('../config/database')

const { contract } = require('../config/blockchain')

const {
  verifyToken,
  requireAdmin,
} = require('../middleware/auth')

const router = express.Router()

// Jenis file yang diperbolehkan
const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

// Konfigurasi upload sementara di memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new Error('Format file harus JPG, PNG, WEBP, atau PDF.')
      )
    }

    callback(null, true)
  },
})

// ======================================
// UPLOAD BUKTI PENYALURAN KE IPFS
// DAN CATAT CID KE BLOCKCHAIN
// ======================================
router.post(
  '/',
  verifyToken,
  requireAdmin,
  (req, res, next) => {
    upload.single('evidence')(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.message,
        })
      }

      next()
    })
  },
  async (req, res) => {
    try {
      const {
        programName,
        title,
        description,
      } = req.body

      if (!req.file) {
        return res.status(400).json({
          message: 'File bukti penyaluran wajib diunggah.',
        })
      }

      if (!programName?.trim() || !title?.trim()) {
        return res.status(400).json({
          message: 'Nama program dan judul bukti wajib diisi.',
        })
      }

      if (!process.env.PINATA_JWT) {
        throw new Error('Konfigurasi PINATA_JWT belum tersedia.')
      }

      // 1. Upload file ke Pinata
      const formData = new FormData()

      const safeFileName = path
        .basename(req.file.originalname)
        .replace(/[^a-zA-Z0-9._-]/g, '_')

      formData.append('file', req.file.buffer, {
        filename: safeFileName,
        contentType: req.file.mimetype,
      })

      formData.append(
        'pinataMetadata',
        JSON.stringify({
          name: `TRUST-DONATE-${Date.now()}-${safeFileName}`,
        })
      )

      const pinataResponse = await axios.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        formData,
        {
          maxBodyLength: Infinity,
          headers: {
            ...formData.getHeaders(),
            Authorization: `Bearer ${process.env.PINATA_JWT}`,
          },
        }
      )

      const cid = pinataResponse.data.IpfsHash

      const gateway = (
        process.env.PINATA_GATEWAY ||
        'https://gateway.pinata.cloud/ipfs'
      ).replace(/\/+$/, '')

      const gatewayUrl = `${gateway}/${cid}`

      // 2. Simpan metadata ke MySQL
      const [result] = await db.query(
        `INSERT INTO distribution_evidence
        (
          program_name,
          title,
          description,
          original_file_name,
          mime_type,
          file_size,
          ipfs_cid,
          gateway_url,
          uploaded_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          programName.trim(),
          title.trim(),
          description?.trim() || null,
          safeFileName,
          req.file.mimetype,
          req.file.size,
          cid,
          gatewayUrl,
          req.user.user_id,
        ]
      )

      const evidenceId = result.insertId

      // 3. Catat CID ke blockchain Sepolia
      let blockchainStatus = 'pending'
      let blockchainTxHash = null
      let blockchainError = null

      try {
        const tx = await contract.recordDistributionEvidence(
          programName.trim(),
          title.trim(),
          cid
        )

        blockchainTxHash = tx.hash

        // Simpan hash transaksi sebelum menunggu konfirmasi
        await db.query(
          `UPDATE distribution_evidence
           SET blockchain_tx_hash = ?,
               blockchain_status = 'pending'
           WHERE evidence_id = ?`,
          [blockchainTxHash, evidenceId]
        )

        // Tunggu transaksi dikonfirmasi
        const receipt = await tx.wait()

        if (!receipt || receipt.status !== 1) {
          throw new Error('Transaksi blockchain gagal dikonfirmasi.')
        }

        blockchainStatus = 'confirmed'

        await db.query(
          `UPDATE distribution_evidence
           SET blockchain_status = 'confirmed',
               blockchain_error = NULL
           WHERE evidence_id = ?`,
          [evidenceId]
        )

      } catch (error) {
        blockchainStatus = 'failed'
        blockchainError = error.shortMessage || error.message

        console.error(
          'BLOCKCHAIN EVIDENCE ERROR:',
          blockchainError
        )

        await db.query(
          `UPDATE distribution_evidence
           SET blockchain_status = 'failed',
               blockchain_error = ?
           WHERE evidence_id = ?`,
          [blockchainError, evidenceId]
        )
      }

      // 4. Berikan hasil upload
      res.status(201).json({
        message: 'Bukti penyaluran berhasil diunggah ke IPFS.',
        evidence: {
          evidence_id: evidenceId,
          program_name: programName.trim(),
          title: title.trim(),
          description: description?.trim() || null,
          ipfs_cid: cid,
          gateway_url: gatewayUrl,
          blockchain_status: blockchainStatus,
          blockchain_tx_hash: blockchainTxHash,
          blockchain_error: blockchainError,
        },
      })

    } catch (error) {
      console.error(
        'IPFS UPLOAD ERROR:',
        error.response?.data || error
      )

      res.status(500).json({
        message: 'Gagal mengunggah bukti penyaluran.',
        error: error.response?.data?.error || error.message,
      })
    }
  }
)

// ======================================
// MENGAMBIL DAFTAR BUKTI PENYALURAN
// Endpoint dapat diakses publik
// ======================================
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
        evidence_id,
        program_name,
        title,
        description,
        original_file_name,
        mime_type,
        file_size,
        ipfs_cid,
        gateway_url,
        blockchain_tx_hash,
        blockchain_status,
        created_at
      FROM distribution_evidence
      ORDER BY created_at DESC`
    )

    res.json({
      message: 'Data bukti penyaluran berhasil diambil.',
      total: rows.length,
      evidence: rows,
    })

  } catch (error) {
    console.error('GET EVIDENCE ERROR:', error)

    res.status(500).json({
      message: 'Gagal mengambil data bukti penyaluran.',
    })
  }
})

module.exports = router
