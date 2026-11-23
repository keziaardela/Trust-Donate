
import { useState } from 'react'
import { ethers } from 'ethers'
import { trustDonateABI } from '../contracts/trustDonateABI'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  HeartHandshake,
  ArrowLeft,
  ShieldCheck,
  Wallet,
  CreditCard,
  Smartphone,
  CheckCircle2,
} from 'lucide-react'

function DonationForm() {
  const navigate = useNavigate()
  const location = useLocation()

  const program = location.state?.program || null

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const CONTRACT_ADDRESS = '0xDC10034c2a6E7d7071050c98604eF98f508a7dCF'

  const [amount, setAmount] = useState('50000')
  const [customAmount, setCustomAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('qris')

  const [ethAmount, setEthAmount] = useState('0.001')
  const [walletAddress, setWalletAddress] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const [transactionHash, setTransactionHash] = useState('')

  const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value || 0))
  }

  const selectedAmount = amount === 'other'
    ? Number(customAmount)
    : Number(amount)
  
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert('MetaMask belum terpasang.')
        return
      }

      setIsConnecting(true)

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      const provider = new ethers.BrowserProvider(window.ethereum)
      const network = await provider.getNetwork()

      if (network.chainId !== 11155111n) {
        alert('Silakan pilih jaringan Sepolia di MetaMask.')
        return
      }

      setWalletAddress(accounts[0])
    } catch (error) {
      console.error(error)
      alert('Gagal menghubungkan MetaMask.')
    } finally {
      setIsConnecting(false)
    }
  }

  const donateETH = async () => {
    try {
      if (!window.ethereum) {
        alert('MetaMask belum terpasang.')
        return
      }

      if (!walletAddress) {
        alert('Hubungkan MetaMask terlebih dahulu.')
        return
      }

      if (!ethAmount || Number(ethAmount) < 0.001) {
        alert('Minimal donasi adalah 0.001 ETH.')
        return
      }

      setIsProcessing(true)

      const provider = new ethers.BrowserProvider(window.ethereum)
      const network = await provider.getNetwork()

      if (network.chainId !== 11155111n) {
        alert('Gunakan jaringan Sepolia.')
        return
      }

      const signer = await provider.getSigner()
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        trustDonateABI,
        signer
      )

      const tx = await contract.donate({
        value: ethers.parseEther(ethAmount)
      })

      alert('Transaksi sedang diproses. Tunggu konfirmasi blockchain.')

      const receipt = await tx.wait()

      if (receipt.status === 1) {
        setTransactionHash(tx.hash)
        alert('Donasi ETH berhasil!')
      } else {
        alert('Transaksi gagal.')
      }

    } catch (error) {
      console.error('DONATION ERROR:', error)
      alert(error.reason || error.message || 'Transaksi donasi gagal.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (paymentMethod === 'eth') {
      await donateETH()
      return
    }

    if (!selectedAmount || selectedAmount < 10000) {
      alert('Minimal donasi adalah Rp10.000')
      return
    }

    alert(
      `Form donasi berhasil disiapkan!\nNominal: ${formatRupiah(selectedAmount)}\nMetode: ${paymentMethod.toUpperCase()}\n\nIntegrasi pembayaran akan ditambahkan berikutnya.`
    )
  }

  return (
    <main className="donation-page">

      <div className="donation-container">

        <button
          className="donation-back"
          onClick={() => navigate(-1)}
          type="button"
        >
          <ArrowLeft size={17} />
          Kembali
        </button>

        <div className="donation-layout">

          {/* BAGIAN KIRI */}
          <section className="donation-information">

            <span className="donation-label">
              SALURKAN KEBAIKAN
            </span>

            <h1>
              Satu Kebaikan,
              <span> Sejuta Harapan.</span>
            </h1>

            <p className="donation-description">
              Setiap donasi yang kamu berikan menjadi harapan
              bagi saudara kita yang sedang membutuhkan bantuan.
            </p>

            <div className="donation-info-card">

              <div className="donation-info-icon">
                <HeartHandshake size={24} />
              </div>

              <div>
                <strong>Donasi Transparan</strong>
                <p>
                  Setiap transaksi akan dicatat dan dapat
                  ditelusuri melalui sistem TRUST DONATE.
                </p>
              </div>

            </div>

            <div className="donation-security">
              <ShieldCheck size={19} />
              <span>Donasi aman dan tercatat secara transparan</span>
            </div>

          </section>

          {/* BAGIAN KANAN */}
          <section className="donation-form-card">

            <div className="donation-form-heading">
              <div className="donation-form-icon">
                <HeartHandshake size={25} />
              </div>

              <h2>Form Donasi</h2>

              <p>
                Lengkapi informasi donasi kamu di bawah ini.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              {/* PROGRAM */}
              <div className="donation-field">

                <label>Program Donasi</label>

                <div className="donation-selected-program">
                  <span className="program-small-label">
                    PROGRAM YANG DIPILIH
                  </span>

                  <strong>
                    {program?.title || 'Program donasi belum dipilih'}
                  </strong>
                </div>

              </div>

              {/* DATA DONATUR */}
              <div className="donation-field">

                <label>Nama Donatur</label>

                <input
                  type="text"
                  value={user?.name || ''}
                  readOnly
                />

              </div>

              <div className="donation-field">

                <label>Email</label>

                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                />

              </div>

              {/* NOMINAL RUPIAH */}
              <div className="donation-field">

                <label>Nominal Donasi</label>

                <div className="donation-amount-options">

                  {['25000', '50000', '100000', '250000'].map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={
                        amount === value
                          ? 'amount-option active'
                          : 'amount-option'
                      }
                      onClick={() => setAmount(value)}
                    >
                      Rp{Number(value).toLocaleString('id-ID')}
                    </button>
                  ))}

                </div>

                <button
                  type="button"
                  className={
                    amount === 'other'
                      ? 'amount-option other-option active'
                      : 'amount-option other-option'
                  }
                  onClick={() => setAmount('other')}
                >
                  Nominal lainnya
                </button>

                {amount === 'other' && (
                  <input
                    className="custom-amount-input"
                    type="number"
                    min="10000"
                    placeholder="Masukkan nominal donasi"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    required
                  />
                )}

                <small>Minimal donasi Rp10.000</small>

              </div>

              {/* NOMINAL ETH */}
              {paymentMethod === 'eth' && (
                <div className="donation-field">
                  <label>Nominal Donasi (ETH)</label>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={ethAmount}
                    onChange={(e) => setEthAmount(e.target.value)}
                    placeholder="Contoh: 0.001"
                  />
                  <small>Minimal donasi 0.001 SepoliaETH</small>

                  <button
                    type="button"
                    className="payment-option"
                    onClick={connectWallet}
                    disabled={isConnecting}
                  >
                    <Wallet size={18} />
                    {isConnecting
                      ? 'Menghubungkan...'
                      : walletAddress
                        ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                        : 'Hubungkan MetaMask'}
                  </button>
                </div>
              )}

              {/* METODE PEMBAYARAN */}
              <div className="donation-field">

                <label>Metode Pembayaran</label>

                <div className="payment-options">

                  <button
                    type="button"
                    className={
                      paymentMethod === 'qris'
                        ? 'payment-option selected'
                        : 'payment-option'
                    }
                    onClick={() => setPaymentMethod('qris')}
                  >
                    <Smartphone size={20} />
                    <span>QRIS</span>
                    {paymentMethod === 'qris' && (
                      <CheckCircle2 size={17} />
                    )}
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod === 'transfer'
                        ? 'payment-option selected'
                        : 'payment-option'
                    }
                    onClick={() => setPaymentMethod('transfer')}
                  >
                    <Wallet size={20} />
                    <span>Transfer Bank</span>
                    {paymentMethod === 'transfer' && (
                      <CheckCircle2 size={17} />
                    )}
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod === 'ewallet'
                        ? 'payment-option selected'
                        : 'payment-option'
                    }
                    onClick={() => setPaymentMethod('ewallet')}
                  >
                    <CreditCard size={20} />
                    <span>E-Wallet</span>
                    {paymentMethod === 'ewallet' && (
                      <CheckCircle2 size={17} />
                    )}
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod === 'eth'
                        ? 'payment-option selected'
                        : 'payment-option'
                    }
                    onClick={() => setPaymentMethod('eth')}
                  >
                    <Wallet size={20} />
                    <span>ETH (Sepolia)</span>
                    {paymentMethod === 'eth' && (
                      <CheckCircle2 size={17} />
                    )}
                  </button>

                </div>

              </div>

              {/* RINGKASAN */}
              <div className="donation-summary">

                <span>Total Donasi</span>

                <strong>
                  {paymentMethod === 'eth'
                    ? `${ethAmount || '0'} ETH`
                    : formatRupiah(
                        Number.isFinite(selectedAmount) ? selectedAmount : 0
                      )}
                </strong>

              </div>

              {transactionHash && (
                <div className="donation-field">
                  <strong>Transaksi Berhasil!</strong>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lihat Transaksi di Etherscan
                  </a>
                </div>
              )}

              <button
                type="submit"
                className="donation-submit"
                disabled={paymentMethod === 'eth' && isProcessing}
              >
                {paymentMethod === 'eth' && isProcessing
                  ? 'Memproses Transaksi...'
                  : 'Lanjutkan Donasi'}
              </button>

              <div className="donation-footer-note">
                <ShieldCheck size={15} />
                <span>Informasi donasi kamu terlindungi.</span>
              </div>

            </form>

          </section>

        </div>

      </div>

    </main>
  )
}

export default DonationForm
