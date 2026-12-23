"use client"

import { useEffect, useState } from "react"
import { BarChart3, CheckCircle2, ClipboardCheck, Database, GraduationCap, Play, Printer, Rocket, UserPlus, Users, X, ChevronLeft, ChevronRight } from "lucide-react"

type PageProps = { notify: (message: string) => void }
type ChecklistStep = { title: string; detail: string; icon: typeof Rocket; done: boolean }
type GuideStep = { title: string; detail: string; icon: typeof Rocket }
type Guide = { title: string; summary: string; icon: typeof Rocket; steps: GuideStep[] }

const initialChecklist: ChecklistStep[] = [
  { title: "Data Excel dipindahkan", detail: "Salin data siswa, program, dan angkatan dari file Excel ke menu Import Excel.", icon: Database, done: false },
  { title: "Akun admin dan instruktur dibuat", detail: "Daftarkan akun admin dan instruktur agar setiap pengguna memiliki peran sendiri.", icon: UserPlus, done: false },
  { title: "Pelatihan sesi 1", detail: "Latih alur dasar: data siswa, program dan angkatan, serta jadwal kelas.", icon: GraduationCap, done: false },
  { title: "Pelatihan sesi 2", detail: "Latih input kehadiran, penilaian, dan cara membaca laporan.", icon: Users, done: false },
  { title: "Siap dipakai", detail: "Periksa kembali data yang sudah masuk, lalu mulai operasional harian.", icon: CheckCircle2, done: false },
]

const guides: Guide[] = [
  {
    title: "Cara input absensi",
    summary: "Catat kehadiran siswa per sesi dalam beberapa langkah.",
    icon: ClipboardCheck,
    steps: [
      { title: "Buka menu Kehadiran", detail: "Pilih sesi dan angkatan yang akan dicatat.", icon: ClipboardCheck },
      { title: "Pilih status tiap siswa", detail: "Tandai Hadir, Izin, Sakit, atau Alpa.", icon: Users },
      { title: "Simpan rekap sesi", detail: "Periksa ringkasan lalu simpan. Siswa di bawah batas hadir akan ditandai.", icon: CheckCircle2 },
    ],
  },
  {
    title: "Cara cetak sertifikat",
    summary: "Cetak sertifikat untuk siswa yang sudah dinyatakan lulus.",
    icon: Printer,
    steps: [
      { title: "Pilih siswa berstatus Lulus", detail: "Filter daftar siswa pada menu Data Siswa.", icon: Users },
      { title: "Pastikan data sertifikat benar", detail: "Cek nama, NIK, dan program sebelum mencetak.", icon: ClipboardCheck },
      { title: "Cetak atau unduh PDF", detail: "Klik cetak untuk menghasilkan sertifikat satu per satu.", icon: Printer },
    ],
  },
  {
    title: "Cara membaca laporan",
    summary: "Pahami ringkasan kehadiran, kelulusan, dan operasional.",
    icon: BarChart3,
    steps: [
      { title: "Pilih periode laporan", detail: "Tentukan bulan atau angkatan yang ingin dilihat.", icon: BarChart3 },
      { title: "Baca indikator utama", detail: "Perhatikan persentase kehadiran dan tingkat kelulusan.", icon: CheckCircle2 },
      { title: "Tindak lanjuti yang merah", detail: "Angka di bawah target menandakan siswa atau kelas yang perlu perhatian.", icon: ClipboardCheck },
    ],
  },
]

export function QuickStartGuide({ notify }: PageProps) {
  const [checklist, setChecklist] = useState(initialChecklist)
  const [activeGuide, setActiveGuide] = useState<Guide | null>(null)
  const [guideStep, setGuideStep] = useState(0)

  const completed = checklist.filter((step) => step.done).length
  const progress = Math.round((completed / checklist.length) * 100)

  const toggleStep = (index: number) => {
    setChecklist((list) => list.map((step, i) => (i === index ? { ...step, done: !step.done } : step)))
    const target = checklist[index]
    notify(target.done ? `"${target.title}" dibatalkan.` : `"${target.title}" ditandai selesai.`)
  }

  const openGuide = (guide: Guide) => {
    setActiveGuide(guide)
    setGuideStep(0)
  }

  useEffect(() => {
    if (!activeGuide) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveGuide(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeGuide])

  const currentStep = activeGuide?.steps[guideStep]
  const StepIcon = currentStep?.icon

  return (
    <section className="page-section">
      <div className="section-intro">
        <div>
          <span className="eyebrow">ONBOARDING <i>·</i> ADMIN</span>
          <h2>Panduan Mulai Cepat</h2>
          <p>Ikuti langkah awal berikut agar sistem siap dipakai oleh seluruh tim.</p>
        </div>
      </div>

      <div className="panel-card" style={{ padding: 20, marginBottom: 18 }}>
        <div className="flex items-center justify-between gap-4" style={{ marginBottom: 10 }}>
          <div>
            <strong>Progres implementasi</strong>
            <p className="text-muted-foreground" style={{ margin: 0 }}>{completed} dari {checklist.length} langkah selesai</p>
          </div>
          <strong aria-hidden="true">{progress}%</strong>
        </div>
        <div
          role="progressbar"
          aria-label="Progres implementasi"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ height: 8, borderRadius: 999, background: "#e7ebf0", overflow: "hidden" }}
        >
          <div style={{ width: `${progress}%`, height: "100%", background: "#12325b", transition: "width .2s ease" }} />
        </div>
      </div>

      <ol className="flex flex-col gap-3" style={{ listStyle: "none", padding: 0, margin: "0 0 28px" }}>
        {checklist.map((step, index) => {
          const Icon = step.icon
          return (
            <li key={step.title} className="panel-card flex items-center gap-4" style={{ padding: 16, opacity: step.done ? 0.75 : 1 }}>
              <span className="flex items-center justify-center rounded-full" style={{ width: 36, height: 36, background: step.done ? "#e3f4ea" : "#eef2f7", color: step.done ? "#1f7a46" : "#12325b", flex: "0 0 36px" }} aria-hidden="true">
                {step.done ? <CheckCircle2 /> : <Icon />}
              </span>
              <div className="flex flex-col gap-1" style={{ flex: 1, minWidth: 0 }}>
                <span className="text-muted-foreground" style={{ fontSize: 11 }}>LANGKAH {index + 1}</span>
                <strong style={{ textDecoration: step.done ? "line-through" : "none" }}>{step.title}</strong>
                <p style={{ margin: 0 }}>{step.detail}</p>
              </div>
              <button className={step.done ? "button-secondary" : "button-primary"} onClick={() => toggleStep(index)} aria-pressed={step.done}>
                {step.done ? "Batalkan" : "Tandai selesai"}
              </button>
            </li>
          )
        })}
      </ol>

      <h3 style={{ margin: "0 0 12px" }}>Video dan panduan singkat</h3>
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
        {guides.map((guide) => {
          const Icon = guide.icon
          return (
            <article key={guide.title} className="panel-card flex flex-col gap-3" style={{ padding: 18 }}>
              <span className="flex items-center justify-center rounded-lg" style={{ width: 44, height: 44, background: "#eef2f7", color: "#12325b" }} aria-hidden="true"><Icon /></span>
              <strong>{guide.title}</strong>
              <p style={{ margin: 0 }}>{guide.summary}</p>
              <button className="button-secondary" onClick={() => openGuide(guide)} aria-label={`Buka ${guide.title}`}>
                <Play /> Tonton panduan
              </button>
            </article>
          )
        })}
      </div>

      {activeGuide && currentStep && StepIcon && (
        <div className="overlay" onMouseDown={() => setActiveGuide(null)}>
          <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="guide-title" style={{ maxWidth: 520 }} onMouseDown={(event) => event.stopPropagation()}>
            <header className="dialog-heading">
              <span className="dialog-symbol"><Rocket /></span>
              <div>
                <h2 id="guide-title">{activeGuide.title}</h2>
                <p>Langkah {guideStep + 1} dari {activeGuide.steps.length}</p>
              </div>
              <button type="button" className="icon-action" aria-label="Tutup panduan" onClick={() => setActiveGuide(null)}><X /></button>
            </header>
            <div className="flex flex-col items-center gap-3 rounded-lg" style={{ padding: 28, background: "#eef2f7", margin: "12px 0" }} aria-hidden="true">
              <StepIcon style={{ width: 56, height: 56, color: "#12325b" }} />
              <span className="text-muted-foreground">Ilustrasi langkah {guideStep + 1}</span>
            </div>
            <strong>{currentStep.title}</strong>
            <p>{currentStep.detail}</p>
            <div className="dialog-actions">
              <button type="button" className="button-secondary" onClick={() => setGuideStep((s) => Math.max(0, s - 1))} disabled={guideStep === 0}><ChevronLeft /> Sebelumnya</button>
              {guideStep < activeGuide.steps.length - 1 ? (
                <button type="button" className="button-primary" onClick={() => setGuideStep((s) => s + 1)}>Berikutnya <ChevronRight /></button>
              ) : (
                <button type="button" className="button-primary" onClick={() => setActiveGuide(null)}>Selesai</button>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
