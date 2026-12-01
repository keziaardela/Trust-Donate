
const express = require('express')
const router = express.Router()
const midtransClient = require('midtrans-client')
const { contract } = require('../config/blockchain')
const { id } = require('ethers')

// Konfigurasi Midtrans Sandbox
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
})

const core = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
})

// Membuat transaksi pembayaran
router.post('/create-transaction', async (req, res) => {
  try {
    const { amount, paymentMethod, program, donor } = req.body

    if (!amount || Number(amount) < 10000) {
      return res.status(400).json({
        message: 'Minimal donasi adalah Rp10.000.',
      })
    }

    const orderId = `TD-${Date.now()}`

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: Number(amount),
      },
      callbacks: {
        finish: 'http://localhost:5173/donation/finish',
      },
      item_details: [
        {
          id: 'DONATION',
          price: Number(amount),
          quantity: 1,
          name: `Donasi ${program || 'TrustDonate'}`,
        },
      ],
      customer_details: {
        first_name: donor?.name || 'Donatur',
        email: donor?.email || 'donatur@example.com',
      },
      enabled_payments:
        paymentMethod === 'qris'
          ? ['other_qris']
          : paymentMethod === 'transfer'
            ? ['bank_transfer']
            : ['gopay', 'shopeepay'],
    }

    const transaction = await snap.createTransaction(parameter)

    res.json({
      message: 'Transaksi berhasil dibuat.',
      token: transaction.token,
      redirect_url: transaction.redirect_url,
      order_id: orderId,
    })
  } catch (error) {
    console.error('MIDTRANS ERROR:', error)

    res.status(500).json({
      message: 'Gagal membuat transaksi pembayaran.',
      error: error.message,
    })
  }
})

// Mengecek status transaksi Midtrans
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params

    const transaction = await core.transaction.status(orderId)

    res.json({
      order_id: transaction.order_id,
      transaction_status: transaction.transaction_status,
      payment_type: transaction.payment_type,
      gross_amount: transaction.gross_amount,
    })
  } catch (error) {
    console.error('CHECK PAYMENT STATUS ERROR:', error)

    res.status(500).json({
      message: 'Gagal mengecek status pembayaran.',
    })
  }
})


// Verifikasi pembayaran dan catat donasi ke blockchain
router.post('/verify-and-record/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params

    // 1. Verifikasi status pembayaran langsung ke Midtrans
    const transaction = await core.transaction.status(orderId)

    if (transaction.transaction_status !== 'settlement') {
      return res.status(400).json({
        message: 'Pembayaran belum berhasil dikonfirmasi.',
        order_id: orderId,
        transaction_status: transaction.transaction_status,
      })
    }

    // 2. Ambil nominal dan metode pembayaran dari Midtrans
    const amount = Math.round(Number(transaction.gross_amount))
    const paymentMethod = transaction.payment_type

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        message: 'Nominal pembayaran tidak valid.',
      })
    }

    // 3. Cek apakah donasi sudah pernah dicatat
    const orderHash = id(orderId)
    const alreadyRecorded = await contract.recordedOrders(orderHash)

    if (alreadyRecorded) {
    const events = await contract.queryFilter(
        contract.filters.FiatDonationRecorded(),
        0,
        'latest'
    )

    const existingEvent = events.find(
        (event) => event.args.orderId === orderId
    )

    if (!existingEvent) {
        throw new Error('Data transaksi blockchain tidak ditemukan.')
    }

    return res.json({
        message: 'Donasi ini sudah tercatat di blockchain.',
        order_id: orderId,
        amount,
        payment_method: paymentMethod,
        transaction_status: transaction.transaction_status,
        already_recorded: true,
        blockchain: {
        transaction_hash: existingEvent.transactionHash,
        block_number: existingEvent.blockNumber,
        contract_address: await contract.getAddress(),
        network: 'Sepolia',
        },
    })
    }

    // 4. Catat donasi ke smart contract menggunakan Account 3
    const blockchainTx = await contract.recordFiatDonation(
      orderId,
      amount,
      paymentMethod
    )

    // 5. Tunggu transaksi blockchain dikonfirmasi
    const receipt = await blockchainTx.wait()

    res.json({
      message: 'Pembayaran berhasil dan donasi tercatat di blockchain.',
      order_id: orderId,
      amount,
      payment_method: paymentMethod,
      transaction_status: transaction.transaction_status,
      blockchain: {
        transaction_hash: receipt.hash,
        block_number: receipt.blockNumber,
        contract_address: await contract.getAddress(),
        network: 'Sepolia',
      },
    })
  } catch (error) {
    console.error('VERIFY AND RECORD ERROR:', error)

    res.status(500).json({
      message: 'Gagal memverifikasi atau mencatat donasi ke blockchain.',
      error: error.message,
    })
  }
})

module.exports = router