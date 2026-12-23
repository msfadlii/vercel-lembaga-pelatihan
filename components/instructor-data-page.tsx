"use client"

import { useMemo, useRef, useState } from "react"
import { ArrowLeft, Award, BellRing, CalendarDays, Check, ChevronRight, Clock3, Download, FileUp, Mail, Settings2, ShieldCheck, UserRound, X } from "lucide-react"

type Instructor = {
  name: string
  field: string
  certificate: string
  number: string
  issued: string
  expires: string
  email: string
  phone: string
  history: { title: string; group: string; date: string; hours: number }[]
  hours: { month: string; hours: number }[]
}

type Tab = "Sertifikasi" | "Riwayat Mengajar" | "Rekap Jam Mengajar"

const today = new Date(Date.UTC(2026, 10, 28))
const instructors: Instructor[] = [
  { name: "Hendra Wijaya", field: "Ground Handling", certificate: "Instruktur Ground Handling", number: "Sertifikat 024/ATC/GH/2024", issued: "10 Nov 2024", expires: "10 Nov 2026", email: "hendra.wijaya@atc-demo.id", phone: "+62 812-3456-7810", history: [{ title: "Ground Handling", group: "GH-12", date: "12 Sep – 20 Nov 2026", hours: 32 }, { title: "Keselamatan Area Apron", group: "GH-10", date: "04 Jul – 18 Agu 2026", hours: 24 }], hours: [{ month: "November 2026", hours: 32 }, { month: "Oktober 2026", hours: 28 }, { month: "September 2026", hours: 36 }, { month: "Agustus 2026", hours: 24 }] },
  { name: "Bambang Hermawan", field: "AVSEC & Keamanan", certificate: "Instruktur AVSEC", number: "Sertifikat 018/ATC/AV/2025", issued: "15 Des 2025", expires: "15 Des 2026", email: "bambang.hermawan@atc-demo.id", phone: "+62 813-2288-4412", history: [{ title: "AVSEC", group: "AV-08", date: "02 Okt – 27 Nov 2026", hours: 40 }, { title: "Pemeriksaan Keamanan", group: "AV-06", date: "11 Agu – 18 Sep 2026", hours: 28 }], hours: [{ month: "November 2026", hours: 40 }, { month: "Oktober 2026", hours: 32 }, { month: "September 2026", hours: 28 }, { month: "Agustus 2026", hours: 36 }] },
  { name: "Sari Puspitasari", field: "Pelayanan Penumpang", certificate: "Instruktur Pelayanan Penumpang", number: "Sertifikat 031/ATC/PP/2025", issued: "30 Jan 2025", expires: "30 Jan 2027", email: "sari.puspitasari@atc-demo.id", phone: "+62 811-7788-1290", history: [{ title: "Pelayanan Penumpang", group: "PP-04", date: "05 Okt – 25 Nov 2026", hours: 30 }, { title: "Komunikasi Layanan", group: "PP-03", date: "01 Agu – 16 Sep 2026", hours: 22 }], hours: [{ month: "November 2026", hours: 30 }, { month: "Oktober 2026", hours: 30 }, { month: "September 2026", hours: 26 }, { month: "Agustus 2026", hours: 22 }] },
  { name: "Dewi Anggraini", field: "Cargo Handling", certificate: "Instruktur Cargo Handling", number: "Sertifikat 009/ATC/CG/2025", issued: "19 Apr 2025", expires: "19 Apr 2027", email: "dewi.anggraini@atc-demo.id", phone: "+62 812-4401-7732", history: [{ title: "Cargo Handling", group: "CG-05", date: "07 Sep – 24 Nov 2026", hours: 34 }, { title: "Dokumentasi Kargo", group: "CG-04", date: "03 Jun – 21 Jul 2026", hours: 26 }], hours: [{ month: "November 2026", hours: 34 }, { month: "Oktober 2026", hours: 34 }, { month: "September 2026", hours: 28 }, { month: "Agustus 2026", hours: 26 }] },
]

function daysUntil(dateString: string) {
  const [day, month, year] = dateString.split(" ")
  const monthIndex = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"].indexOf(month)
  const date = new Date(Date.UTC(Number(year), monthIndex, Number(day)))
  return Math.round((date.getTime() - today.getTime()) / 86400000)
}

function statusFor(days: number) {
  if (days <= 0) return "expired"
  if (days < 30) return "urgent"
  if (days < 90) return "soon"
  return "safe"
}

function daysLabel(days: number) {
  if (days < 0) return `Kedaluwarsa ${Math.abs(days)} hari lalu`
  if (days === 0) return "Kedaluwarsa hari ini"
  return `${days} hari lagi`
}

export function InstructorDataPage({ notify }: { notify: (message: string) => void }) {
  const [selected, setSelected] = useState<Instructor | null>(null)
  const [tab, setTab] = useState<Tab>("Sertifikasi")
  const [showEmail, setShowEmail] = useState(false)
  const [windowDays, setWindowDays] = useState("30")
  const [notifyAdmin, setNotifyAdmin] = useState(true)
  const [notifyInstructor, setNotifyInstructor] = useState(true)
  const [uploadedFile, setUploadedFile] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)

  const summaries = useMemo(() => [
    { label: "Kedaluwarsa", count: instructors.filter((item) => statusFor(daysUntil(item.expires)) === "expired").length, tone: "expired", detail: "Perlu diperbarui" },
    { label: "Kurang dari 30 hari", count: instructors.filter((item) => statusFor(daysUntil(item.expires)) === "urgent").length, tone: "urgent", detail: "Segera tindak lanjuti" },
    { label: "Kurang dari 90 hari", count: instructors.filter((item) => statusFor(daysUntil(item.expires)) === "soon").length, tone: "soon", detail: "Siapkan perpanjangan" },
    { label: "Aman", count: instructors.filter((item) => statusFor(daysUntil(item.expires)) === "safe").length, tone: "safe", detail: "Masa berlaku panjang" },
  ], [])

  const downloadHours = () => {
    if (!selected) return
    const rows = [["Bulan", "Jam mengajar", "Honor per jam (Rp)", "Total honor (Rp)"], ...selected.hours.map((item) => [item.month, String(item.hours), "150000", String(item.hours * 150000)])]
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n")
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `rekap-jam-${selected.name.toLowerCase().replaceAll(" ", "-")}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify(`Rekap jam ${selected.name} berhasil diunduh.`)
  }

  const openInstructor = (instructor: Instructor) => {
    setSelected(instructor)
    setTab("Sertifikasi")
    setUploadedFile("")
  }

  return <section className="page-section instructor-page">
    {!selected ? <>
      <div className="instructor-summary-grid" aria-label="Ringkasan masa berlaku sertifikat">
        {summaries.map((summary) => <article className={`instructor-summary-card ${summary.tone}`} key={summary.label}><div className="instructor-summary-top"><span>{summary.label}</span><span className="instructor-summary-mark"><ShieldCheck /></span></div><strong>{summary.count}<small>instruktur</small></strong><span className="instructor-summary-detail">{summary.detail}</span></article>)}
      </div>
      <section className="instructor-table-card panel-card">
        <div className="instructor-list-heading"><div><h2>Daftar instruktur</h2><p>Pantau sertifikasi dan masa berlaku instruktur</p></div><span className="instructor-total"><UserRound /> {instructors.length} instruktur</span></div>
        <div className="instructor-table-wrap"><table className="data-table instructor-table"><thead><tr><th>INSTRUKTUR</th><th>BIDANG</th><th>SERTIFIKASI TERDEKAT KEDALUWARSA</th><th>SISA WAKTU</th><th aria-label="Buka profil" /></tr></thead><tbody>{instructors.map((instructor) => {
          const days = daysUntil(instructor.expires)
          const status = statusFor(days)
          return <tr className="instructor-row" key={instructor.name} onClick={() => openInstructor(instructor)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openInstructor(instructor) } }}><td><div className="instructor-person"><span className={`instructor-avatar avatar-${status}`}>{instructor.name.split(" ").map((part) => part[0]).join("")}</span><span><strong>{instructor.name}</strong><small>{instructor.email}</small></span></div></td><td><span className="instructor-field">{instructor.field}</span></td><td><span className="instructor-cert-name">{instructor.certificate}</span><small className="instructor-expiry-date">Berlaku sampai {instructor.expires}</small></td><td><span className={`instructor-status ${status}`}><i />{daysLabel(days)}</span></td><td><button className="instructor-row-action" tabIndex={-1} aria-label={`Buka profil ${instructor.name}`}><ChevronRight /></button></td></tr>
        })}</tbody></table></div>
        <div className="instructor-list-footer"><span><i /> Data simulasi dihitung per 28 November 2026</span><span>Honor mengajar: Rp150.000 / jam</span></div>
      </section>
      <section className="reminder-settings-card panel-card"><div className="reminder-settings-icon"><Settings2 /></div><div className="reminder-settings-content"><div className="reminder-settings-heading"><div><h2>Pengaturan pengingat</h2><p>Atur kapan pengingat masa berlaku sertifikat dikirim.</p></div><button className="button-secondary reminder-email-button" onClick={() => setShowEmail(true)}><Mail />Lihat contoh email</button></div><div className="reminder-controls"><label className="reminder-select-label">Kirim pengingat sebelum kedaluwarsa<select aria-label="Waktu pengingat" value={windowDays} onChange={(event) => setWindowDays(event.target.value)}><option value="90">90 hari</option><option value="60">60 hari</option><option value="30">30 hari</option></select></label><fieldset className="reminder-recipients"><legend>Penerima pengingat</legend><label><input type="checkbox" checked={notifyAdmin} onChange={(event) => setNotifyAdmin(event.target.checked)} />Admin</label><label><input type="checkbox" checked={notifyInstructor} onChange={(event) => setNotifyInstructor(event.target.checked)} />Instruktur</label></fieldset><button className="button-primary reminder-save-button" onClick={() => notify(`Pengingat ${windowDays} hari disiapkan untuk ${[notifyAdmin && "admin", notifyInstructor && "instruktur"].filter(Boolean).join(" dan ") || "tidak ada penerima"}.`)}><Check />Simpan pengaturan</button></div></div></section>
    </> : <>
      <button className="instructor-back-button" onClick={() => setSelected(null)}><ArrowLeft />Kembali ke daftar instruktur</button>
      <section className="instructor-profile-card panel-card"><span className={`instructor-profile-avatar avatar-${statusFor(daysUntil(selected.expires))}`}>{selected.name.split(" ").map((part) => part[0]).join("")}</span><div className="instructor-profile-copy"><span className="instructor-profile-eyebrow">PROFIL INSTRUKTUR</span><h2>{selected.name}</h2><p>{selected.field} <span>·</span> {selected.email} <span>·</span> {selected.phone}</p></div><span className={`instructor-status ${statusFor(daysUntil(selected.expires))}`}><i />{daysLabel(daysUntil(selected.expires))}</span></section>
      <div className="instructor-profile-tabs" role="tablist" aria-label="Informasi profil instruktur">{(["Sertifikasi", "Riwayat Mengajar", "Rekap Jam Mengajar"] as Tab[]).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "Sertifikasi" ? <Award /> : item === "Riwayat Mengajar" ? <CalendarDays /> : <Clock3 />}{item}</button>)}</div>
      {tab === "Sertifikasi" && <section className="instructor-cert-panel panel-card"><div className="instructor-panel-heading"><div><h2>Sertifikasi aktif & sebelumnya</h2><p>Dokumen kompetensi dan tanggal masa berlaku</p></div><button className="button-primary" onClick={() => fileInput.current?.click()}><FileUp />Unggah sertifikat baru</button><input ref={fileInput} className="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png" aria-label="Pilih file sertifikat" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setUploadedFile(file.name); notify(`${file.name} siap ditinjau sebagai sertifikat terbaru.`) } }} /></div>{uploadedFile && <div className="instructor-uploaded-file"><Check />{uploadedFile}<button aria-label="Hapus file pilihan" onClick={() => setUploadedFile("")}><X /></button></div>}<article className="instructor-cert-detail"><span className="instructor-cert-icon"><Award /></span><div className="instructor-cert-copy"><div className="instructor-cert-title"><strong>{selected.certificate}</strong><span className={`instructor-status ${statusFor(daysUntil(selected.expires))}`}><i />{daysLabel(daysUntil(selected.expires))}</span></div><span>{selected.number}</span><div className="instructor-cert-dates"><span><small>TANGGAL TERBIT</small><strong>{selected.issued}</strong></span><span><small>TANGGAL BERLAKU SAMPAI</small><strong>{selected.expires}</strong></span><span><small>LEMBAGA PENERBIT</small><strong>Airport Training Center</strong></span></div></div></article><div className="instructor-cert-note"><BellRing /><span>Pengingat akan dikirim {windowDays} hari sebelum sertifikat kedaluwarsa kepada {[notifyAdmin && "admin", notifyInstructor && "instruktur"].filter(Boolean).join(" dan ") || "penerima yang dipilih"}.</span></div></section>}
      {tab === "Riwayat Mengajar" && <section className="panel-card instructor-history-panel"><div className="instructor-panel-heading"><div><h2>Riwayat mengajar</h2><p>Program dan kelas yang pernah ditangani</p></div><span className="instructor-total">{selected.history.length} kelas</span></div>{selected.history.map((item) => <article className="instructor-history-row" key={item.group}><span className="instructor-history-icon"><CalendarDays /></span><div className="instructor-history-copy"><strong>{item.title}</strong><span>{item.date}</span></div><span className="instructor-history-group">{item.group}</span><span className="instructor-history-hours">{item.hours} jam</span></article>)}</section>}
      {tab === "Rekap Jam Mengajar" && <section className="panel-card instructor-hours-panel"><div className="instructor-panel-heading"><div><h2>Rekap jam mengajar</h2><p>Dasar perhitungan honor instruktur · Rp150.000 per jam</p></div><button className="button-secondary" onClick={downloadHours}><Download />Unduh rekap</button></div><div className="instructor-table-wrap"><table className="data-table instructor-hours-table"><thead><tr><th>PERIODE</th><th>JAM MENGAJAR</th><th>HONOR PER JAM</th><th>ESTIMASI HONOR</th></tr></thead><tbody>{selected.hours.map((item) => <tr key={item.month}><td><strong>{item.month}</strong></td><td>{item.hours} jam</td><td>Rp150.000</td><td><strong>Rp{(item.hours * 150000).toLocaleString("id-ID")}</strong></td></tr>)}</tbody><tfoot><tr><td>Total periode</td><td><strong>{selected.hours.reduce((sum, item) => sum + item.hours, 0)} jam</strong></td><td>—</td><td><strong>Rp{(selected.hours.reduce((sum, item) => sum + item.hours, 0) * 150000).toLocaleString("id-ID")}</strong></td></tr></tfoot></table></div><div className="instructor-hours-footnote"><span><Clock3 />Periode Agustus–November 2026</span><span>Rekap ini merupakan dasar honor simulasi.</span></div></section>}
    </>}
    {showEmail && <div className="instructor-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowEmail(false) }}><section className="instructor-email-modal" role="dialog" aria-modal="true" aria-labelledby="instructor-email-title"><button className="instructor-modal-close" aria-label="Tutup contoh email" onClick={() => setShowEmail(false)}><X /></button><span className="instructor-email-icon"><Mail /></span><span className="instructor-profile-eyebrow">CONTOH NOTIFIKASI</span><h2 id="instructor-email-title">Pengingat masa berlaku sertifikat</h2><div className="instructor-email-meta"><span><strong>Kepada</strong> bambang.hermawan@atc-demo.id</span><span><strong>Subjek</strong> Pengingat: sertifikat Anda berakhir 17 hari lagi</span></div><div className="instructor-email-body"><p>Yth. Bambang Hermawan,</p><p>Sertifikat <strong>Instruktur AVSEC</strong> Anda akan berakhir pada <strong>15 Desember 2026</strong> (17 hari lagi).</p><p>Mohon unggah sertifikat terbaru melalui profil instruktur agar kelayakan mengajar tetap aktif.</p><p>Salam,<br />Admin Airport Training Center</p></div><button className="button-primary instructor-email-dismiss" onClick={() => setShowEmail(false)}>Tutup contoh</button></section></div>}
  </section>
}
