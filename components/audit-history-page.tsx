"use client"

import { useMemo, useState } from "react"
import { ArrowDownToLine, ArrowRight, CalendarDays, Check, ChevronDown, Search, ShieldCheck, X } from "lucide-react"

const auditEntries = [
  { isoDate: "2026-11-28", date: "28 Nov 2026 09.14", user: "Admin Rina", action: "Ubah", subject: "Nilai UAS Andi Pratama", detail: "Ubah nilai UAS Andi Pratama dari 78 menjadi 85", old: "78", next: "85", category: "Penilaian" },
  { isoDate: "2026-11-28", date: "28 Nov 2026 08.42", user: "Admin Rina", action: "Tambah", subject: "Siswa · Maya Putri", detail: "Menambahkan siswa Maya Putri ke program AVSEC", old: "—", next: "Maya Putri · AV-09", category: "Data siswa" },
  { isoDate: "2026-11-27", date: "27 Nov 2026 16.08", user: "Hendra Wijaya", action: "Ubah", subject: "Kehadiran · Budi Santoso", detail: "Mengubah kehadiran Budi Santoso dari Izin menjadi Hadir", old: "Izin", next: "Hadir", category: "Kehadiran" },
  { isoDate: "2026-11-27", date: "27 Nov 2026 14.31", user: "Admin Rina", action: "Hapus", subject: "Tagihan · INV-2026-041", detail: "Menghapus tagihan duplikat INV-2026-041", old: "Rp 750.000 · Belum dibayar", next: "Dihapus", category: "Keuangan" },
  { isoDate: "2026-11-26", date: "26 Nov 2026 11.20", user: "Hendra Wijaya", action: "Ubah", subject: "Nilai praktik · Siti Rahmawati", detail: "Mengubah nilai praktik Siti Rahmawati dari 82 menjadi 88", old: "82", next: "88", category: "Penilaian" },
  { isoDate: "2026-11-25", date: "25 Nov 2026 10.05", user: "Admin Rina", action: "Tambah", subject: "Angkatan · GH-13", detail: "Membuat angkatan Ground Handling GH-13", old: "—", next: "GH-13 · 24 siswa", category: "Program" },
]

export function AuditHistoryPage({ notify }: { notify: (message: string) => void }) {
  const [user, setUser] = useState("Semua pengguna")
  const [action, setAction] = useState("Semua aksi")
  const [date, setDate] = useState("")
  const [selected, setSelected] = useState<(typeof auditEntries)[number] | null>(null)
  const filtered = useMemo(() => auditEntries.filter((entry) => (user === "Semua pengguna" || entry.user === user) && (action === "Semua aksi" || entry.action === action) && (!date || entry.isoDate === date)), [user, action, date])
  const download = () => {
    const rows = [["Waktu", "Pengguna", "Aksi", "Data berubah", "Nilai lama", "Nilai baru"], ...filtered.map((entry) => [entry.date, entry.user, entry.action, entry.subject, entry.old, entry.next])]
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n")}`
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "riwayat-perubahan-data.csv"
    anchor.click()
    URL.revokeObjectURL(url)
    notify("Log perubahan berhasil diunduh.")
  }
  return <section className="audit-page"><div className="audit-intro"><span className="audit-shield"><ShieldCheck /></span><div><strong>Setiap perubahan tercatat otomatis</strong><p>Telusuri siapa mengubah data, kapan perubahan terjadi, dan bandingkan nilai sebelum dengan sesudah.</p></div><span className="audit-count">{filtered.length} aktivitas</span></div><div className="audit-excel-note"><span><Check /></span><p><strong>Di Excel perubahan seperti ini tidak terlacak.</strong> Riwayat ini membantu menjaga akuntabilitas dan memudahkan audit data.</p></div>
    <article className="audit-table-card"><div className="audit-toolbar"><div className="audit-toolbar-title"><div><h2>Log perubahan</h2><p>Riwayat aktivitas pengguna pada data lembaga</p></div></div><div className="audit-filters"><label><span className="sr-only">Filter pengguna</span><select value={user} onChange={(event) => setUser(event.target.value)}><option>Semua pengguna</option><option>Admin Rina</option><option>Hendra Wijaya</option></select><ChevronDown /></label><label><span className="sr-only">Filter jenis aksi</span><select value={action} onChange={(event) => setAction(event.target.value)}><option>Semua aksi</option><option>Ubah</option><option>Hapus</option><option>Tambah</option></select><ChevronDown /></label><label className="audit-date"><CalendarDays /><span className="sr-only">Filter tanggal</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><button className="audit-download" onClick={download}><ArrowDownToLine />Unduh log</button></div></div>
      <div className="audit-table-scroll"><table className="audit-table"><thead><tr><th>WAKTU</th><th>PENGGUNA</th><th>AKSI</th><th>DATA YANG BERUBAH</th><th>NILAI LAMA → BARU</th><th><span className="sr-only">Detail</span></th></tr></thead><tbody>{filtered.map((entry) => <tr key={entry.date + entry.subject} onClick={() => setSelected(entry)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(entry) } }}><td className="audit-time">{entry.date}</td><td><span className="audit-user"><i>{entry.user.split(" ").at(-1)?.[0]}</i>{entry.user}</span></td><td><span className={`audit-action action-${entry.action.toLowerCase()}`}>{entry.action}</span></td><td><strong>{entry.subject}</strong><small>{entry.category}</small></td><td className="audit-change"><span>{entry.old}</span><ArrowRight /><strong>{entry.next}</strong></td><td><ArrowRight className="audit-row-arrow" /></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="audit-empty"><Search /><strong>Tidak ada aktivitas</strong><span>Coba ubah filter pengguna, aksi, atau tanggal.</span></div>}</div><footer className="audit-table-footer"><span>Menampilkan <strong>{filtered.length}</strong> dari <strong>{auditEntries.length}</strong> aktivitas terbaru</span><span>Log disimpan dengan aman dan tidak dapat diubah</span></footer>
    </article><p className="audit-footnote"><ShieldCheck /> Hanya admin yang dapat mengakses riwayat perubahan data.</p>
    {selected && <div className="audit-modal-backdrop" onClick={() => setSelected(null)}><section className="audit-detail-modal" role="dialog" aria-modal="true" aria-labelledby="audit-detail-title" onClick={(event) => event.stopPropagation()}><button className="audit-modal-close" aria-label="Tutup detail" onClick={() => setSelected(null)}><X /></button><span className={`audit-action action-${selected.action.toLowerCase()}`}>{selected.action}</span><h2 id="audit-detail-title">Perbandingan perubahan</h2><p className="audit-detail-summary">{selected.detail}</p><div className="audit-detail-meta"><span>WAKTU<strong>{selected.date}</strong></span><span>PENGGUNA<strong>{selected.user}</strong></span></div><div className="audit-diff"><div><span>NILAI SEBELUM</span><strong>{selected.old}</strong></div><ArrowRight /><div><span>NILAI SESUDAH</span><strong>{selected.next}</strong></div></div><button className="audit-modal-done" onClick={() => setSelected(null)}>Tutup detail</button></section></div>}
  </section>
}
