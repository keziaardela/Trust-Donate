
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import './AdminDashboard.css'

import {
  HeartHandshake,
  LayoutDashboard,
  HandHeart,
  Receipt,
  Users,
  ClipboardCheck,
  FileBarChart,
  Blocks,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Wallet,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Plus,
  MapPin,
} from 'lucide-react'

function AdminDashboard() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [evidenceList, setEvidenceList] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')

  const [evidenceForm, setEvidenceForm] = useState({
    programName: '',
    title: '',
    description: '',
    file: null,
  })

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    user = null
  }

  // Memeriksa hak akses admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/')
    }
  }, [user?.role, navigate])

  // Mengambil daftar bukti penyaluran dari backend
  useEffect(() => {
    const fetchEvidence = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/evidence')
        const result = await response.json()

        if (response.ok) {
          setEvidenceList(result.evidence || [])
        }
      } catch (error) {
        console.error('Gagal mengambil bukti penyaluran:', error)
      }
    }

    fetchEvidence()
  }, [])

  // Mengunggah bukti penyaluran ke IPFS
  const handleEvidenceUpload = async (event) => {
    event.preventDefault()

    const formElement = event.currentTarget

    if (!evidenceForm.file) {
      setUploadMessage('Pilih file bukti terlebih dahulu.')
      return
    }

    setUploading(true)
    setUploadMessage('')

    try {
      const formData = new FormData()

      formData.append('programName', evidenceForm.programName)
      formData.append('title', evidenceForm.title)
      formData.append('description', evidenceForm.description)
      formData.append('evidence', evidenceForm.file)

      const response = await fetch('http://localhost:5000/api/evidence', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Upload bukti gagal.')
      }

      setUploadMessage('Bukti berhasil diunggah ke IPFS!')

      setEvidenceForm({
        programName: '',
        title: '',
        description: '',
        file: null,
      })

      formElement.reset()

      // Memuat ulang daftar dokumentasi setelah upload berhasil
      const refresh = await fetch('http://localhost:5000/api/evidence')
      const refreshedData = await refresh.json()

      if (refresh.ok) {
        setEvidenceList(refreshedData.evidence || [])
      }
    } catch (error) {
      setUploadMessage(error.message)
    } finally {
      setUploading(false)
    }
  }

  if (!user || user.role !== 'admin') {
    return null
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.dispatchEvent(new Event('auth-change'))
    navigate('/login')
  }

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, active: true },
    { label: 'Program Donasi', icon: HandHeart },
    { label: 'Data Transaksi', icon: Receipt },
    { label: 'Verifikasi Pembayaran', icon: ClipboardCheck },
    { label: 'Data Donatur', icon: Users },
    { label: 'Laporan Penyaluran', icon: FileBarChart },
    { label: 'Transparansi Blockchain', icon: Blocks },
    { label: 'Pengaturan', icon: Settings },
  ]

  const transactions = [
    {
      name: 'Kezia',
      email: 'kezia@gmail.com',
      program: 'Bantuan Banjir Aceh Tamiang',
      amount: 'Rp50.000',
      method: 'QRIS',
      status: 'Berhasil',
    },
    {
      name: 'Eca',
      email: 'eca@gmail.com',
      program: 'Peduli Warga Subulussalam',
      amount: 'Rp100.000',
      method: 'Transfer Bank',
      status: 'Menunggu',
    },
    {
      name: 'Andi',
      email: 'andi@example.com',
      program: 'Bantuan Banjir Rokan Hilir',
      amount: 'Rp75.000',
      method: 'E-Wallet',
      status: 'Berhasil',
    },
    {
      name: 'Siti',
      email: 'siti@example.com',
      program: 'Bantuan Banjir Aceh Tamiang',
      amount: 'Rp25.000',
      method: 'QRIS',
      status: 'Menunggu',
    },
  ]

  const statistics = [
    {
      label: 'Total Donasi',
      value: 'Rp216.500.000',
      note: 'Total dana terkumpul',
      icon: Wallet,
      trend: '+12,8%',
    },
    {
      label: 'Total Donatur',
      value: '922',
      note: 'Pengguna terdaftar',
      icon: Users,
      trend: '+8,2%',
    },
    {
      label: 'Program Aktif',
      value: '12',
      note: 'Program berjalan',
      icon: HandHeart,
      trend: 'Aktif',
    },
    {
      label: 'Menunggu Verifikasi',
      value: '8',
      note: 'Transaksi perlu diperiksa',
      icon: Clock,
      trend: 'Perlu tindakan',
    },
  ]

  const chartData = [
    { month: 'Jan', value: 38 },
    { month: 'Feb', value: 55 },
    { month: 'Mar', value: 43 },
    { month: 'Apr', value: 70 },
    { month: 'Mei', value: 58 },
    { month: 'Jun', value: 85 },
    { month: 'Jul', value: 65 },
    { month: 'Agu', value: 95 },
    { month: 'Sep', value: 72 },
    { month: 'Okt', value: 88 },
    { month: 'Nov', value: 68 },
    { month: 'Des', value: 100 },
  ]

  return (
    <div className="admin-layout">

      {/* MOBILE HEADER */}
      <header className="admin-mobile-header">
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Buka menu"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>

        <strong>TRUST<span>DONATE</span></strong>

        <Bell size={20} />
      </header>

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'show' : ''}`}>

        <Link to="/" className="admin-brand">
          <div className="admin-brand-icon">
            <HeartHandshake size={25} />
          </div>

          <div>
            <strong>TRUST<span>DONATE</span></strong>
            <small>ADMIN PANEL</small>
          </div>
        </Link>

        <div className="admin-sidebar-label">
          MENU UTAMA
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item, index) => {
            const Icon = item.icon

            return (
              <a
                key={item.label}
                href={index === 0 ? '#dashboard' : `#${[
                  '',
                  'program-admin',
                  'transaksi-admin',
                  'verifikasi-admin',
                  'donatur-admin',
                  'laporan-admin',
                  'blockchain-admin',
                  'pengaturan-admin',
                ][index]}`}
                className={`admin-nav-item ${item.active ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile-mini">
            <div className="admin-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>

            <div className="admin-profile-text">
              <strong>{user?.name || 'Administrator'}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>

      </aside>

      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="admin-main" id="dashboard">

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div>
            <div className="admin-breadcrumb">
              Halaman / <strong>Dashboard</strong>
            </div>

            <h1>Dashboard Admin</h1>
            <p>Selamat datang kembali, {user?.name || 'Admin'}!</p>
          </div>

          <div className="admin-topbar-actions">

            <button
              type="button"
              className="admin-search-button"
              aria-label="Pencarian"
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              className="admin-notification"
              aria-label="Notifikasi"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="admin-topbar-profile">
              <div className="admin-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div>
                <strong>{user?.name || 'Administrator'}</strong>
                <span>Admin</span>
              </div>
            </div>

          </div>
        </header>

        {/* STATISTICS */}
        <section className="admin-statistics">

          {statistics.map((item) => {
            const Icon = item.icon

            return (
              <article className="admin-stat-card" key={item.label}>

                <div className="admin-stat-top">
                  <div className="admin-stat-icon">
                    <Icon size={22} />
                  </div>

                  <span className="admin-stat-trend">
                    {item.trend}
                  </span>
                </div>

                <p>{item.label}</p>
                <h2>{item.value}</h2>
                <small>{item.note}</small>

              </article>
            )
          })}

        </section>

        {/* CHART AND SUMMARY */}
        <section className="admin-middle-grid">

          <article className="admin-panel admin-chart-panel">

            <div className="admin-panel-heading">
              <div>
                <h3>Statistik Donasi</h3>
                <p>Ringkasan aktivitas donasi sepanjang tahun</p>
              </div>

              <select aria-label="Periode grafik" defaultValue="2026">
                <option value="2026">Tahun 2026</option>
                <option value="2025">Tahun 2025</option>
              </select>
            </div>

            <div className="admin-chart-summary">
              <h2>Rp216.500.000</h2>
              <span>
                <TrendingUp size={15} />
                Data ilustrasi
              </span>
            </div>

            <div className="admin-chart">
              {chartData.map((item) => (
                <div className="admin-chart-column" key={item.month}>
                  <div className="admin-chart-bar-area">
                    <div
                      className="admin-chart-bar"
                      style={{ height: `${item.value}%` }}
                      title={`${item.month}: data ilustrasi`}
                    />
                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>

          </article>

          <article className="admin-panel admin-quick-panel">

            <div className="admin-panel-heading">
              <div>
                <h3>Ringkasan Program</h3>
                <p>Informasi program donasi</p>
              </div>
            </div>

            <div className="admin-quick-item">
              <div className="admin-quick-icon">
                <HandHeart size={21} />
              </div>
              <div>
                <strong>Program Aktif</strong>
                <span>12 program berjalan</span>
              </div>
            </div>

            <div className="admin-quick-item">
              <div className="admin-quick-icon">
                <Clock size={21} />
              </div>
              <div>
                <strong>Menunggu Verifikasi</strong>
                <span>8 transaksi perlu diperiksa</span>
              </div>
            </div>

            <div className="admin-quick-item">
              <div className="admin-quick-icon">
                <FileBarChart size={21} />
              </div>
              <div>
                <strong>Laporan Penyaluran</strong>
                <span>Kelola laporan bantuan</span>
              </div>
            </div>

            <div className="admin-quick-note">
              <ShieldCheckIcon />
              <span>
                Pantau transaksi dan laporan untuk menjaga
                transparansi donasi.
              </span>
            </div>

          </article>

        </section>

        {/* TRANSACTIONS */}
        <section className="admin-panel admin-transactions" id="transaksi-admin">

          <div className="admin-panel-heading">

            <div>
              <h3>Transaksi Terbaru</h3>
              <p>Daftar transaksi donasi terbaru</p>
            </div>

            <a href="#transaksi-admin" className="admin-view-all">
              Lihat Semua <ArrowUpRight size={16} />
            </a>

          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">

              <thead>
                <tr>
                  <th>Donatur</th>
                  <th>Program Donasi</th>
                  <th>Nominal</th>
                  <th>Metode</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <div className="admin-donor-cell">
                        <div className="admin-donor-avatar">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{item.program}</td>
                    <td><strong>{item.amount}</strong></td>
                    <td>{item.method}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          item.status === 'Berhasil'
                            ? 'success'
                            : 'pending'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          <p className="admin-demo-note">
            *Data transaksi di atas merupakan ilustrasi tampilan.
          </p>

        </section>

        {/* PROGRAM SUMMARY */}
        <section className="admin-panel admin-program-summary" id="program-admin">

          <div className="admin-panel-heading">
            <div>
              <h3>Program Donasi</h3>
              <p>Ringkasan program bantuan</p>
            </div>

            <button
              type="button"
              className="admin-add-button"
              onClick={() => alert('Fitur tambah program akan diintegrasikan berikutnya.')}
            >
              <Plus size={17} />
              Tambah Program
            </button>
          </div>

          <div className="admin-program-list">

            <div className="admin-program-row">
              <div className="admin-program-image">
                <HandHeart size={23} />
              </div>
              <div className="admin-program-detail">
                <strong>Bantuan Banjir Aceh Tamiang</strong>
                <span><MapPin size={13} /> Aceh Tamiang, Aceh</span>
                <div className="admin-progress-track">
                  <div style={{ width: '65%' }} />
                </div>
                <small>65% dari target dana</small>
              </div>
              <strong className="admin-program-amount">Rp32.500.000</strong>
            </div>

            <div className="admin-program-row">
              <div className="admin-program-image">
                <HandHeart size={23} />
              </div>
              <div className="admin-program-detail">
                <strong>Peduli Warga Subulussalam</strong>
                <span><MapPin size={13} /> Subulussalam, Aceh</span>
                <div className="admin-progress-track">
                  <div style={{ width: '45%' }} />
                </div>
                <small>45% dari target dana</small>
              </div>
              <strong className="admin-program-amount">Rp18.000.000</strong>
            </div>

          </div>

          <p className="admin-demo-note">
            *Nominal dan progres merupakan data ilustrasi.
          </p>

        </section>

        {/* DISTRIBUTION EVIDENCE */}
        <section className="admin-panel admin-evidence" id="laporan-admin">

          <div className="admin-panel-heading">
            <div>
              <h3>Laporan Penyaluran</h3>
              <p>Unggah dan kelola bukti penyaluran bantuan melalui IPFS.</p>
            </div>
          </div>

          <form
            className="admin-evidence-form"
            onSubmit={handleEvidenceUpload}
          >

            <div className="admin-evidence-field">
              <label htmlFor="evidence-program">Program Donasi</label>
              <input
                id="evidence-program"
                type="text"
                placeholder="Contoh: Bantuan Banjir Aceh"
                value={evidenceForm.programName}
                onChange={(e) =>
                  setEvidenceForm({
                    ...evidenceForm,
                    programName: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="admin-evidence-field">
              <label htmlFor="evidence-title">Judul Bukti</label>
              <input
                id="evidence-title"
                type="text"
                placeholder="Contoh: Dokumentasi Penyaluran Tahap 1"
                value={evidenceForm.title}
                onChange={(e) =>
                  setEvidenceForm({
                    ...evidenceForm,
                    title: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="admin-evidence-field">
              <label htmlFor="evidence-description">Deskripsi</label>
              <textarea
                id="evidence-description"
                placeholder="Jelaskan kegiatan penyaluran bantuan..."
                value={evidenceForm.description}
                onChange={(e) =>
                  setEvidenceForm({
                    ...evidenceForm,
                    description: e.target.value,
                  })
                }
                rows={3}
              />
            </div>

            <div className="admin-evidence-field">
              <label htmlFor="evidence-file">File Bukti</label>
              <input
                id="evidence-file"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) =>
                  setEvidenceForm({
                    ...evidenceForm,
                    file: e.target.files[0] || null,
                  })
                }
                required
              />
              <small>
                Format JPG, PNG, WEBP, atau PDF. Maksimal 10 MB.
              </small>
            </div>

            <button
              type="submit"
              className="admin-add-button"
              disabled={uploading}
            >
              <Plus size={17} />
              {uploading ? 'Mengunggah...' : 'Upload Bukti'}
            </button>

            {uploadMessage && (
              <p className="admin-upload-message" role="status">
                {uploadMessage}
              </p>
            )}

          </form>

          <div className="admin-evidence-list">
            <h4>Dokumentasi Penyaluran</h4>

            {evidenceList.length === 0 ? (
              <p className="admin-evidence-empty">
                Belum ada bukti penyaluran yang diunggah.
              </p>
            ) : (
              evidenceList.map((item) => (
                <article
                  className="admin-evidence-item"
                  key={item.evidence_id}
                >
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.program_name}</span>
                    {item.description && (
                      <p>{item.description}</p>
                    )}
                    <small>CID: {item.ipfs_cid}</small>
                  </div>

                  <a
                    href={item.gateway_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lihat Bukti ↗
                  </a>
                </article>
              ))
            )}
          </div>

        </section>

        {/* FOOTER */}
        <footer className="admin-footer">
          <span>© 2026 TRUST DONATE. All Rights Reserved.</span>
          <span>Donasi Transparan, Bantuan Tepat Sasaran.</span>
        </footer>

      </main>

    </div>
  )
}

function ShieldCheckIcon() {
  return <ClipboardCheck size={20} />
}

export default AdminDashboard
