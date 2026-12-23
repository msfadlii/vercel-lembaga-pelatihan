"use client"

import { useMemo, useState } from "react"
import { Award, BookOpenCheck, Check, ClipboardList, MessageSquareText, RotateCcw, X } from "lucide-react"

type CompetencyStatus = "Kompeten" | "Belum kompeten" | "Belum dinilai"
type Student = { id: string; name: string; initials: string; attendance: number; scores: [number, number, number]; competencies: CompetencyStatus[]; graduated: boolean }
type Props = { notify: (message: string) => void }

const units = ["Pemeriksaan area apron", "Komunikasi radio", "Pemanduan pesawat", "Keselamatan marshalling", "Penanganan keadaan darurat"]
const initialStudents: Student[] = [
  { id: "ATC-26001", name: "Andi Pratama", initials: "AP", attendance: 92, scores: [84, 78, 88], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26002", name: "Siti Rahmawati", initials: "SR", attendance: 88, scores: [90, 86, 92], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26003", name: "Budi Santoso", initials: "BS", attendance: 71, scores: [82, 76, 84], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26009", name: "Dimas Saputra", initials: "DS", attendance: 86, scores: [78, 74, 82], competencies: ["Kompeten", "Belum kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26010", name: "Rani Kusuma", initials: "RK", attendance: 94, scores: [88, 91, 87], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26011", name: "Fikri Ramadhan", initials: "FR", attendance: 82, scores: [72, 68, 70], competencies: ["Kompeten", "Kompeten", "Belum dinilai", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26012", name: "Nabila Putri", initials: "NP", attendance: 97, scores: [94, 90, 96], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26013", name: "Yoga Pratama", initials: "YP", attendance: 89, scores: [76, 80, 74], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
  { id: "ATC-26014", name: "Citra Maharani", initials: "CM", attendance: 91, scores: [86, 82, 88], competencies: ["Kompeten", "Kompeten", "Kompeten", "Kompeten", "Kompeten"], graduated: false },
]
const scoreLabels = ["Tugas", "UTS", "UAS"] as const
const gradeFor = (score: number) => score >= 85 ? "A" : score >= 75 ? "B" : score >= 70 ? "C" : "D"

export function AssessmentPage({ notify }: Props) {
  const [tab, setTab] = useState<"theory" | "practice">("theory")
  const [students, setStudents] = useState(initialStudents)
  const [noteTarget, setNoteTarget] = useState<{ studentId: string; studentName: string; unitIndex: number } | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [noteDraft, setNoteDraft] = useState("")
  const [retrying, setRetrying] = useState<string[]>([])
  const [confirmTarget, setConfirmTarget] = useState<string | null>(null)
  const updateStudent = (id: string, updates: Partial<Student>) => setStudents((current) => current.map((student) => student.id === id ? { ...student, ...updates } : student))
  const eligibleCount = useMemo(() => students.filter((student) => student.attendance >= 75 && student.scores[0] * .2 + student.scores[1] * .3 + student.scores[2] * .5 >= 70 && student.competencies.every((status) => status === "Kompeten")).length, [students])
  const average = (student: Student) => student.scores[0] * .2 + student.scores[1] * .3 + student.scores[2] * .5
  const requirements = (student: Student) => [student.attendance >= 75, average(student) >= 70, student.competencies.every((status) => status === "Kompeten")]
  const unmetReason = (student: Student) => {
    const checks = requirements(student)
    if (!checks[0]) return "kehadiran"
    if (!checks[1]) return "nilai teori"
    if (!checks[2]) return "kompetensi praktik"
    return ""
  }
  const setScore = (student: Student, index: number, value: string) => {
    const next = [...student.scores] as Student["scores"]
    next[index] = value === "" ? 0 : Math.min(100, Math.max(0, Number(value)))
    updateStudent(student.id, { scores: next })
  }
  const updateCompetency = (student: Student, unitIndex: number, status: CompetencyStatus) => {
    const competencies = [...student.competencies]
    competencies[unitIndex] = status
    updateStudent(student.id, { competencies })
    setRetrying((current) => current.filter((item) => item !== `${student.id}-${unitIndex}`))
  }
  const submitNote = () => {
    if (!noteTarget) return
    setNotes((current) => ({ ...current, [`${noteTarget.studentId}-${noteTarget.unitIndex}`]: noteDraft.trim() }))
    setNoteTarget(null)
    notify("Catatan instruktur berhasil disimpan.")
  }

  return <section className="page-section assessment-page">
    <div className="assessment-class-card panel-card">
      <div className="assessment-class-copy"><span className="assessment-class-icon"><BookOpenCheck /></span><span><small>KELAS AKTIF</small><strong>Ground Handling <span>GH-12</span></strong><em>Angkatan 12 · 9 siswa · Nov 2026</em></span></div>
      <label className="assessment-class-select"><span>Pilih kelas</span><select aria-label="Pilih kelas"><option value="GH-12">GH-12 · Ground Handling</option></select></label>
      <div className="assessment-class-stat"><span>{eligibleCount}</span><small>layak lulus</small></div>
    </div>

    <div className="assessment-tabs" role="tablist" aria-label="Jenis penilaian">
      <button role="tab" aria-selected={tab === "theory"} className={tab === "theory" ? "assessment-tab active" : "assessment-tab"} onClick={() => setTab("theory")}><ClipboardList/>Nilai Teori</button>
      <button role="tab" aria-selected={tab === "practice"} className={tab === "practice" ? "assessment-tab active" : "assessment-tab"} onClick={() => setTab("practice")}><Award/>Praktik (Kompetensi)</button>
    </div>

    {tab === "theory" ? <>
      <div className="assessment-section-heading"><div><span className="eyebrow">PENILAIAN AKADEMIK</span><h2>Nilai teori</h2><p>Masukkan nilai setiap komponen. Nilai akhir dihitung otomatis sesuai bobot.</p></div><span className="assessment-weight-note">Tugas <b>20%</b><i/> UTS <b>30%</b><i/> UAS <b>50%</b></span></div>
      <div className="panel-card assessment-table-card"><div className="table-scroll"><table className="data-table assessment-table"><thead><tr><th>SISWA</th><th>TUGAS <small>20%</small></th><th>UTS <small>30%</small></th><th>UAS <small>50%</small></th><th>NILAI AKHIR</th><th>HURUF MUTU</th></tr></thead><tbody>{students.map((student) => { const final = average(student); const grade = gradeFor(final); return <tr key={student.id}><td><div className="student-identity"><span className="initial-avatar">{student.initials}</span><span><strong>{student.name}</strong><small>{student.id}</small></span></div></td>{student.scores.map((score, index) => <td key={scoreLabels[index]}><label className="score-input-wrap"><input type="number" min="0" max="100" aria-label={`${scoreLabels[index]} ${student.name}`} value={score || ""} onChange={(event) => setScore(student, index, event.target.value)}/><span>/ 100</span></label></td>)}<td><strong className="final-score">{final.toFixed(1)}</strong></td><td><span className={`grade-chip grade-${grade.toLowerCase()}`}>{grade}</span></td></tr>})}</tbody></table></div><div className="assessment-table-foot">Nilai akhir = Tugas × 20% + UTS × 30% + UAS × 50%</div></div>
    </> : <>
      <div className="assessment-section-heading"><div><span className="eyebrow">UJI KETERAMPILAN</span><h2>Matriks kompetensi praktik</h2><p>Pilih status untuk setiap unit dan tambahkan catatan instruktur bila diperlukan.</p></div><span className="competency-legend"><i className="legend-competent"/> Kompeten <i className="legend-incomplete"/> Belum kompeten <i className="legend-unrated"/> Belum dinilai</span></div>
      <div className="panel-card assessment-table-card"><div className="table-scroll"><table className="data-table competency-table"><thead><tr><th>SISWA</th>{units.map((unit, index) => <th key={unit}><span className="unit-index">UNIT 0{index + 1}</span>{unit}</th>)}</tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><div className="student-identity"><span className="initial-avatar">{student.initials}</span><span><strong>{student.name}</strong><small>{student.id}</small></span></div></td>{student.competencies.map((status, unitIndex) => { const key = `${student.id}-${unitIndex}`; return <td key={key}><div className="competency-cell"><select aria-label={`${units[unitIndex]} — ${student.name}`} className={`competency-select competency-${status === "Kompeten" ? "ok" : status === "Belum kompeten" ? "retry" : "pending"}`} value={status} onChange={(event) => updateCompetency(student, unitIndex, event.target.value as CompetencyStatus)}><option>Kompeten</option><option>Belum kompeten</option><option>Belum dinilai</option></select><button type="button" className={`competency-note-button ${notes[key] ? "has-note" : ""}`} aria-label={`Catatan instruktur ${student.name}, ${units[unitIndex]}`} title={notes[key] || "Catatan instruktur"} onClick={() => { setNoteTarget({ studentId: student.id, studentName: student.name, unitIndex }); setNoteDraft(notes[key] || "") }}><MessageSquareText/>{notes[key] && <i/>}</button>{status === "Belum kompeten" && <button type="button" className="retry-practice-button" onClick={() => { setRetrying((current) => current.includes(key) ? current : [...current, key]); notify(`Ulang praktik dijadwalkan: ${student.name} · Unit 0${unitIndex + 1}.`) }}>{retrying.includes(key) ? <><Check/>Terjadwal</> : <><RotateCcw/>Ulang praktik</>}</button>}</div></td>})}</tr>)}</tbody></table></div><div className="assessment-table-foot">5 unit kompetensi wajib dinyatakan kompeten sebelum siswa dapat lulus.</div></div>
    </>}

    <div className="assessment-section-heading graduation-heading"><div><span className="eyebrow">RINGKASAN KELAS</span><h2>Status kelulusan</h2><p>Semua tiga syarat harus terpenuhi sebelum kelulusan dapat ditetapkan.</p></div><span className="graduation-summary"><Check/>{eligibleCount} dari {students.length} layak lulus</span></div>
    <div className="graduation-grid">{students.map((student) => { const checks = requirements(student); const eligible = checks.every(Boolean); return <article key={student.id} className={`graduation-card panel-card ${eligible ? "graduation-eligible" : ""}`}><div className="graduation-card-top"><div className="student-identity"><span className="initial-avatar">{student.initials}</span><span><strong>{student.name}</strong><small>{student.id}</small></span></div>{student.graduated ? <span className="graduation-status graduated-status"><Check/> Lulus ditetapkan</span> : eligible ? <span className="graduation-status eligible-status"><Check/> Layak Lulus</span> : <span className="graduation-status pending-status">Belum memenuhi</span>}</div><div className="graduation-checks"><span className={checks[0] ? "requirement-met" : "requirement-unmet"}><i>{checks[0] && <Check/>}</i>Kehadiran <b>{student.attendance}%</b></span><span className={checks[1] ? "requirement-met" : "requirement-unmet"}><i>{checks[1] && <Check/>}</i>Nilai akhir <b>{average(student).toFixed(1)}</b></span><span className={checks[2] ? "requirement-met" : "requirement-unmet"}><i>{checks[2] && <Check/>}</i>5 unit kompetensi</span></div>{!eligible && !student.graduated && <p className="unmet-reason">Belum memenuhi: {unmetReason(student)}</p>}{eligible && !student.graduated && <button className="graduate-button" onClick={() => setConfirmTarget(student.id)}>Tetapkan Lulus <span>→</span></button>}</article>})}</div>

    {noteTarget && <div className="assessment-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setNoteTarget(null) }}><section className="assessment-dialog" role="dialog" aria-modal="true" aria-labelledby="note-dialog-title"><div className="assessment-dialog-heading"><span className="assessment-class-icon"><MessageSquareText/></span><div><h2 id="note-dialog-title">Catatan instruktur</h2><p>{noteTarget.studentName} · Unit 0{noteTarget.unitIndex + 1}</p></div><button type="button" className="icon-action" aria-label="Tutup modal" onClick={() => setNoteTarget(null)}><X/></button></div><label className="assessment-note-label" htmlFor="instructor-note">Catatan evaluasi</label><textarea id="instructor-note" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Tuliskan observasi atau arahan untuk siswa..." rows={4}/><div className="assessment-dialog-actions"><button className="button-secondary" onClick={() => setNoteTarget(null)}>Batal</button><button className="button-primary" onClick={submitNote}>Simpan catatan</button></div></section></div>}
    {confirmTarget && (() => { const student = students.find((item) => item.id === confirmTarget); if (!student) return null; return <div className="assessment-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmTarget(null) }}><section className="assessment-dialog graduation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="graduate-dialog-title"><span className="confirmation-icon"><Award/></span><h2 id="graduate-dialog-title">Tetapkan kelulusan?</h2><p>Anda akan menetapkan <strong>{student.name}</strong> sebagai lulus dari kelas GH-12. Tindakan ini dapat ditinjau kembali.</p><div className="assessment-dialog-actions"><button className="button-secondary" onClick={() => setConfirmTarget(null)}>Batal</button><button className="button-primary" onClick={() => { updateStudent(student.id, { graduated: true }); setConfirmTarget(null); notify(`${student.name} berhasil ditetapkan lulus.`) }}>Ya, tetapkan lulus</button></div></section></div>})()}
  </section>
}
