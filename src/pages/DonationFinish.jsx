
import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, ArrowLeft, ExternalLink } from 'lucide-react'

function DonationFinish() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [status, setStatus] = useState('checking')
  const [transaction, setTransaction] = useState(null)
  const [blockchain, setBlockchain] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const orderId = searchParams.get('order_id')

  useEffect(() => {
    const verifyPayment = async () => {
      if (!orderId) {
        setStatus('invalid')
        return
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/payment/verify-and-record/${encodeURIComponent(orderId)}`,
          {
            method: 'POST',
          }
        )

        const data = await response.json()

        if (!response.ok) {
          setErrorMessage(data.message || 'Gagal memverifikasi pembayaran.')
          setStatus(data.transaction_status || 'error')
          return
        }

        setTransaction(data)
        setBlockchain(data.blockchain)

        if (data.blockchain?.transaction_hash) {
          setStatus('success')
        } else {
          setStatus('error')
          setErrorMessage('Bukti transaksi blockchain belum tersedia.')
        }
      } catch (error) {
        console.error('PAYMENT VERIFICATION ERROR:', error)
        setErrorMessage('Tidak dapat menghubungi server.')
        setStatus('error')
      }
    }

    verifyPayment()
  }, [orderId])

  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value || 0))
  }

  const paymentName = (type) => {
    const methods = {
      qris: 'QRIS',
      bank_transfer: 'Bank Transfer',
      gopay: 'GoPay',
      shopeepay: 'ShopeePay',
    }

    return methods[type] || type || '-'
  }

  if (status === 'checking') {
    return (
      <div className="donation-success-overlay">
        <div className="donation-success-modal">
          <p>Memverifikasi pembayaran dan blockchain...</p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="donation-success-overlay">
        <div className="donation-success-modal">
          <div className="success-icon">
            <CheckCircle2 size={42} />
          </div>

          <h2>Donation Successful!</h2>
          <p>Terima kasih! Donasi kamu berhasil diterima dan tercatat di blockchain.</p>

          <span className="success-status">
            <CheckCircle2 size={14} /> Payment Successful
          </span>

          <div className="success-details">
            <div>
              <span>Nominal Donasi</span>
              <strong>{formatRupiah(transaction?.amount)}</strong>
            </div>

            <div>
              <span>Metode Pembayaran</span>
              <strong>{paymentName(transaction?.payment_method)}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>Berhasil</strong>
            </div>

            <div>
              <span>Transaction ID</span>
              <strong>{transaction?.order_id}</strong>
            </div>

            <div>
              <span>Blockchain</span>
              <strong>{blockchain?.network}</strong>
            </div>

            <div>
              <span>Block Number</span>
              <strong>{blockchain?.block_number}</strong>
            </div>
          </div>

          <div className="success-hash">
            <span>Smart Contract Address</span>
            <p>{blockchain?.contract_address}</p>
          </div>

          <div className="success-hash">
            <span>Blockchain Transaction Hash</span>
            <p>{blockchain?.transaction_hash}</p>
          </div>

          <a
            href={`https://sepolia.etherscan.io/tx/${blockchain?.transaction_hash}`}
            target="_blank"
            rel="noreferrer"
            className="success-explorer-button"
          >
            <ExternalLink size={16} />
            Lihat di Etherscan
          </a>

          <button
            className="success-home-button"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={18} />
            Kembali ke Beranda
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="donation-success-overlay">
      <div className="donation-success-modal">
        <h2>
          {status === 'pending'
            ? 'Pembayaran Menunggu'
            : status === 'invalid'
              ? 'Transaksi Tidak Ditemukan'
              : 'Pembayaran Belum Berhasil'}
        </h2>

        <p>
          {errorMessage ||
            (status === 'pending'
              ? 'Pembayaran kamu masih menunggu konfirmasi.'
              : 'Pembayaran belum berhasil dikonfirmasi.')}
        </p>

        {orderId && <p>Transaction ID: {orderId}</p>}

        <button
          className="success-home-button"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} />
          Kembali ke Beranda
        </button>
      </div>
    </div>
  )
}

export default DonationFinish