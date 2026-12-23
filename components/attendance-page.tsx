"use client"

import { useMemo, useState } from "react"
import { CalendarDays, Check, CheckCheck, ChevronDown, Clock3, Download, FileSpreadsheet, Users } from "lucide-react"

type AttendanceStatus = "Hadir" | "Izin" | "Sakit" | "Alpha"
type Student = { id: string; name: string; initials: string; attendance: number; cohort: string; status: AttendanceStatus; note: string }
type Props = { notify: (message: string) => void }

const sessions = [
  { id: "gh12-marshalling", label: "GH-12, Marshalling, 28 Nov 2026, 08.00", cohort: "GH-12", topic: "Marshalling", date: "28 Nov 2026", time: "08.00–10.00" },
  { id: "gh12-apron", label: "GH-12, Keselamatan Apron, 25 Nov 2026, 09.00", cohort: "GH-12", topic: "Keselamatan Apron", date: "25 Nov 2026", time: "09.00–11.00" },
  { id: "av08-safety", label: "AV-08, Keamanan Terminal, 28 Nov 2026, 13.00", cohort: "AV-08", topic: "Keamanan Terminal", date: "28 Nov 2026", time: "13.00–15.00" },
]
const roster = [
  { id: "ATC-26001", name: "Andi Pratama", initials: "AP", attendance: 92, cohort: "GH-12" },
  { id: "ATC-26002", name: "Siti Rahmawati", initials: "SR", attendance: 88, cohort: "GH-12" },
  { id: "ATC-26003", name: "Budi Santoso", initials: "BS", attendance: 71, cohort: "GH-12" },
  { id: "ATC-26009", name: "Dimas Saputra", initials: "DS", attendance: 86, cohort: "GH-12" },
  { id: "ATC-26010", name: "Rani Kusuma", initials: "RK", attendance: 94, cohort: "GH-12" },
  { id: "ATC-26011", name: "Fikri Ramadhan", initials: "FR", attendance: 82, cohort: "GH-12" },
  { id: "ATC-26012", name: "Nabila Putri", initials: "NP", attendance: 97, cohort: "GH-12" },
  { id: "ATC-26013", name: "Yoga Pratama", initials: "YP", attendance: 89, cohort: "GH-12" },
  { id: "ATC-26014", name: "Citra Maharani", initials: "CM", attendance: 91, cohort: "GH-12" },
  { id: "ATC-26004", name: "Dewi Lestari", initials: "DL", attendance: 95, cohort: "AV-08" },
  { id: "ATC-26005", name: "Rizky Firmansyah", initials: "RF", attendance: 78, cohort: "AV-08" },
  { id: "ATC-26015", name: "Taufik Akbar", initials: "TA", attendance: 84, cohort: "AV-08" },
]
const statusOptions: AttendanceStatus[] = ["Hadir", "Izin", "Sakit", "Alpha"]
const statusClass: Record<AttendanceStatus, string> = { Hadir: "attendance-present", Izin: "attendance-permission", Sakit: "attendance-sick", Alpha: "attendance-absent" }
const recapSessionDates = ["2026-10-01", "2026-10-08", "2026-10-15", "2026-10-22", "2026-10-29", "2026-11-05", "2026-11-12"]
const attendanceForRange = (student: (typeof roster)[number], start: string, end: string) => {
  const includedDates = recapSessionDates.filter((date) => date >= start && date <= end)
  if (!includedDates.length || start > end) return 0
  const attendedSessions = Math.round((student.attendance / 100) * recapSessionDates.length)
  return Math.round((includedDates.filter((date) => recapSessionDates.indexOf(date) < attendedSessions).length / includedDates.length) * 100)
}

export function AttendancePage({ notify }: Props) {
  const [sessionId, setSessionId] = useState(sessions[0].id)
  const [tab, setTab] = useState<"Absensi" | "Rekap">("Absensi")
  const [students, setStudents] = useState<Student[]>(roster.map((student) => ({ ...student, status: "Hadir", note: "" })))
  const [saved, setSaved] = useState(false)
  const [cohort, setCohort] = useState("Semua angkatan")
  const [from, setFrom] = useState("2026-10-01")
  const [to, setTo] = useState("2026-11-28")
  const session = sessions.find((item) => item.id === sessionId) ?? sessions[0]
  const activeStudents = useMemo(() => students.filter((student) => student.cohort === session.cohort), [students, session.cohort])
  const totals = useMemo(() => activeStudents.reduce((result, student) => ({ ...result, [student.status]: result[student.status] + 1 }), { Hadir: 0, Izin: 0, Sakit: 0, Alpha: 0 }), [activeStudents])
  const recapStudents = useMemo(() => roster.filter((student) => cohort === "Semua angkatan" || cohort === student.cohort), [cohort])
  const markAllPresent = () => { setStudents((list) => list.map((student) => ({ ...student, status: "Hadir" }))); setSaved(false) }
  const updateStudent = (id: string, updates: Partial<Student>) => { setStudents((list) => list.map((student) => student.id === id ? { ...student, ...updates } : student)); setSaved(false) }
  const saveAttendance = () => { setSaved(true); notify("Absensi berhasil disimpan.") }

  return <section className="page-section attendance-page">
    <div className="attendance-tabs" role="tablist" aria-label="Tampilan absensi">
      {(["Absensi", "Rekap"] as const).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? "attendance-tab active" : "attendance-tab"} onClick={() => setTab(item)}>{item === "Absensi" ? <CheckCheck/> : <FileSpreadsheet/>}{item}</button>)}
    </div>
    {tab === "Absensi" ? <>
      <div className="attendance-session-card panel-card">
        <div className="attendance-session-title"><div className="attendance-icon"><CalendarDays/></div><div><span className="eyebrow">SESI PELATIHAN</span><h2>Pilih sesi untuk mulai</h2><p>Daftar siswa akan mengikuti angkatan sesi yang dipilih.</p></div></div>
        <label className="attendance-select"><span>Sesi kelas</span><div><select aria-label="Pilih sesi kelas" value={sessionId} onChange={(event) => { setSessionId(event.target.value); setSaved(false) }}>{sessions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select><ChevronDown/></div></label>
        <div className="session-meta"><span><Users/>{session.cohort} · {session.topic}</span><span><CalendarDays/>{session.date}</span><span><Clock3/>{session.time}</span></div>
      </div>
      <div className="attendance-roster-head"><div><span className="eyebrow">DAFTAR PESERTA</span><h2>Siswa kelas <strong>{session.cohort}</strong></h2><p>{activeStudents.length} siswa terdaftar · Tap status untuk menandai kehadiran</p></div><button className="button-secondary attendance-all" onClick={markAllPresent}><CheckCheck/> Semua hadir</button></div>
      {saved && <div className="attendance-save-summary" role="status"><span className="summary-check"><Check/></span><div><strong>Absensi tersimpan</strong><p>{totals.Hadir} hadir <i>·</i> {totals.Izin} izin <i>·</i> {totals.Sakit} sakit <i>·</i> {totals.Alpha} alpha</p></div><span className="summary-session">{session.date}</span></div>}
      <div className="attendance-student-list">{activeStudents.map((student, index) => <article className="attendance-student panel-card" key={student.id}>
        <div className="attendance-student-top"><span className="initial-avatar attendance-avatar">{student.initials}</span><div className="attendance-student-name"><strong>{student.name}</strong><span>{student.id}</span></div><span className="student-number">{String(index + 1).padStart(2, "0")}</span></div>
        <div className="attendance-options" role="group" aria-label={`Status kehadiran ${student.name}`}>{statusOptions.map((status) => <button key={status} type="button" aria-pressed={student.status === status} className={`attendance-choice ${statusClass[status]} ${student.status === status ? "selected" : ""}`} onClick={() => updateStudent(student.id, { status })}>{student.status === status && <Check/>}{status}</button>)}</div>
        <label className="attendance-note"><span>Catatan <small>opsional</small></span><input value={student.note} onChange={(event) => updateStudent(student.id, { note: event.target.value })} placeholder="Tambahkan keterangan..." aria-label={`Catatan ${student.name}`}/></label>
      </article>)}</div>
      <div className="attendance-submit-bar"><span><strong>{totals.Hadir + totals.Izin + totals.Sakit + totals.Alpha} siswa</strong><small>{totals.Hadir} hadir · {totals.Izin} izin · {totals.Sakit} sakit · {totals.Alpha} alpha</small></span><button className="button-primary" onClick={saveAttendance}><Check/> Simpan Absensi</button></div>
    </> : <>
      <div className="recap-heading"><div><span className="eyebrow">RINGKASAN KEHADIRAN</span><h2>Pantau kehadiran siswa</h2><p>Persentase kehadiran berdasarkan sesi dalam rentang yang dipilih.</p></div><button className="button-primary recap-download" onClick={() => notify("Unduhan Excel simulasi berhasil disiapkan.")}><Download/> Unduh Excel</button></div>
      <div className="recap-filters panel-card"><label className="select-control"><span>Angkatan</span><select value={cohort} onChange={(event) => setCohort(event.target.value)}><option>Semua angkatan</option><option>GH-12</option><option>AV-08</option></select><ChevronDown/></label><label className="recap-date"><span>Dari tanggal</span><input aria-label="Dari tanggal" type="date" value={from} onChange={(event) => setFrom(event.target.value)}/></label><label className="recap-date"><span>Sampai tanggal</span><input aria-label="Sampai tanggal" type="date" value={to} onChange={(event) => setTo(event.target.value)}/></label><span className="recap-period"><CalendarDays/> {from && to ? `${new Date(`${from}T12:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} – ${new Date(`${to}T12:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}` : "Pilih rentang"}</span></div>
      <div className="recap-stat-strip"><div><span>Total siswa</span><strong>{recapStudents.length}</strong></div><div><span>Rata-rata hadir</span><strong>{recapStudents.length ? Math.round(recapStudents.reduce((sum, student) => sum + attendanceForRange(student, from, to), 0) / recapStudents.length) : 0}%</strong></div><div className="recap-warning-stat"><span>Di bawah batas</span><strong>{recapStudents.filter((student) => attendanceForRange(student, from, to) < 75).length} siswa</strong></div></div>
      <div className="panel-card recap-table-card"><div className="recap-table-head"><div><h3>Rekap per siswa</h3><span>{recapStudents.length} peserta · batas minimum 75%</span></div><span className="recap-live"><i/> Data diperbarui hari ini</span></div><div className="table-scroll"><table className="data-table recap-table"><thead><tr><th>SISWA</th><th>ANGKATAN</th><th>KEHADIRAN</th><th>STATUS</th></tr></thead><tbody>{recapStudents.map((student) => { const percentage = attendanceForRange(student, from, to); const belowLimit = percentage < 75; return <tr key={student.id}><td><div className="student-identity"><span className="initial-avatar">{student.initials}</span><span><strong>{student.name}</strong><small>{student.id}</small></span></div></td><td><span className="cohort-chip">{student.cohort}</span></td><td><div className="attendance-progress"><div className="attendance-progress-label"><strong>{percentage}%</strong><span>{percentage >= 90 ? "Sangat baik" : belowLimit ? "Perlu perhatian" : "Memenuhi"}</span></div><div className="progress-track"><span className={belowLimit ? "progress-low" : ""} style={{ width: `${percentage}%` }}/></div></div></td><td>{belowLimit ? <span className="below-limit-badge">Di bawah batas</span> : <span className="recap-ok"><Check/> Aman</span>}</td></tr> })}</tbody></table>{recapStudents.length === 0 && <div className="empty-table">Tidak ada siswa pada angkatan ini.</div>}</div><div className="recap-table-foot">Persentase dihitung dari sesi pelatihan yang tercatat pada rentang tanggal aktif.</div></div>
    </>}
  </section>
}
