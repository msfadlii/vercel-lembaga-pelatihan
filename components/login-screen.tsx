"use client"

import { useState } from "react"
import { ArrowRight, LockKeyhole, Plane, X } from "lucide-react"

type Role = "Admin" | "Instruktur" | "Siswa"

export function LoginScreen({ onLogin }: { onLogin: (role: Role) => void }) {
  const [forgotOpen, setForgotOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [role, setRole] = useState<Role>("Admin")
  const [email, setEmail] = useState("rina@airporttraining.id")
  const [password, setPassword] = useState("password-demo")

  return <main className="login-shell">
    <section className="login-brand-panel">
      <div className="login-brand"><span className="brand-monogram">AT</span><span><strong>Airport Training</strong><small>Center · Sistem Informasi</small></span></div>
      <div className="login-brand-copy"><span className="login-overline">PLATFORM PELATIHAN TERPADU</span><h1>Mempersiapkan<br />generasi profesional<br /><em>di dunia penerbangan.</em></h1><p>Kelola program, siswa, dan kegiatan pelatihan dalam satu ruang kerja yang terhubung.</p></div>
      <div className="login-panel-footer"><span>© 2026 Airport Training Center</span><span>AMAN · TERINTEGRASI · TERPERCAYA</span></div>
      <div className="login-orbit login-orbit-one"/><div className="login-orbit login-orbit-two"/>
    </section>
    <section className="login-form-panel"><form className="login-card" onSubmit={(event) => { event.preventDefault(); onLogin(role) }}>
      <span className="login-mobile-brand"><Plane size={18}/> AIRPORT TRAINING CENTER</span>
      <div className="login-heading"><span className="login-overline">SELAMAT DATANG KEMBALI</span><h2>Masuk ke akun Anda</h2><p>Gunakan akun lembaga untuk melanjutkan ke ruang kerja.</p></div>
      <label className="form-field">Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="nama@lembaga.id" /></label>
      <label className="form-field">Kata sandi<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Masukkan kata sandi" /></label>
      <button type="button" className="forgot-link" onClick={() => { setForgotOpen(true); setSent(false) }}>Lupa kata sandi?</button>
      <label className="form-field">Masuk sebagai<select value={role} onChange={(event) => setRole(event.target.value as Role)}><option>Admin</option><option>Instruktur</option><option>Siswa</option></select></label>
      <button className="login-submit" type="submit">Masuk <ArrowRight size={17}/></button>
      <div className="login-demo-note"><LockKeyhole size={15}/><span>Mode demo — gunakan data contoh untuk menjelajahi fitur.</span></div>
    </form><div className="login-form-footer">Butuh bantuan masuk? <a href="mailto:admin@airporttraining.id">Hubungi administrator</a></div></section>
    {forgotOpen && <div className="overlay" onMouseDown={() => setForgotOpen(false)}><section className="dialog-card forgot-dialog" role="dialog" aria-modal="true" aria-labelledby="forgot-title" onMouseDown={(event) => event.stopPropagation()}><button className="icon-action dialog-x" onClick={() => setForgotOpen(false)} aria-label="Tutup"><X/></button><span className="dialog-symbol"><LockKeyhole/></span><h2 id="forgot-title">Lupa kata sandi?</h2><p>Masukkan email akun Anda. Kami akan mengirimkan instruksi pemulihan.</p>{sent ? <div className="inline-success" role="status">Instruksi pemulihan demo telah disiapkan untuk {email}.</div> : <label className="form-field">Email terdaftar<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>}<div className="dialog-actions"><button className="button-secondary" onClick={() => setForgotOpen(false)}>Tutup</button>{!sent && <button className="button-primary" onClick={() => setSent(true)} disabled={!email.includes("@")}>Kirim instruksi</button>}</div></section></div>}
  </main>
}
