import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  GraduationCap,
  Mail,
  Lock,
  User,
  LogIn,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';
import ThemeToggle from '../components/ThemeToggle';
import { useDialogStore } from '../store/useDialogStore';

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setAuth = useAuthStore((s) => s.setAuth);
  const showAlert = useDialogStore((s) => s.showAlert);
  const navigate = useNavigate();

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setMode('login');
    setError('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const body =
        mode === 'register'
          ? { name, email, password }
          : { email, password, role };
      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setAuth(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#FAF4F6] px-4 py-8">
      <div className="fixed right-5 top-5 z-40">
        <ThemeToggle className="h-10 w-10 shadow-sm" />
      </div>

      <div className="grid w-full max-w-5xl gap-6 md:grid-cols-2">
        {/* Left Hero Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#EEDCE3] bg-gradient-to-br from-[#FCEAF1] via-[#FDF6F9] to-white p-8 shadow-sm">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B81D64] text-white shadow-sm">
                <Heart className="h-5 w-5 fill-white" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold text-[#B81D64]">Tryout Bu Ella</div>
                <div className="text-[11px] font-medium text-[#6F5A6A]">UTBK-SNBT 2027 • TO1–TO9+</div>
              </div>
            </div>

            {/* Mascot Image */}
            <div className="my-7 flex justify-center">
              <div className="overflow-hidden rounded-3xl border-2 border-[#E9BFD1] bg-white p-2 shadow-sm">
                <img
                  src="/maskot.jpeg"
                  alt="Maskot Tryout Bu Ella"
                  className="h-52 w-52 rounded-2xl object-cover sm:h-56 sm:w-56"
                />
              </div>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight text-[#2D1B2E]">
              Siap Taklukkan <br />
              UTBK-SNBT 2027!
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#6F5A6A]">
              Latihan soal TO1 sampai TO9+ buatan Bu Ella lengkap dengan rangkuman 7 subtes,
              timer simulasi per blok, dan estimasi skor IRT + LIP 2027.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-2.5">
            {[
              { top: 'TO1–TO9+', sub: 'Paket Tryout' },
              { top: '160 Soal', sub: '7 Subtes Resmi' },
              { top: '195 Menit', sub: 'Skor IRT & LIP' },
            ].map((item) => (
              <div
                key={item.top}
                className="rounded-2xl border border-[#EEDCE3] bg-white px-3 py-2.5 text-left"
              >
                <div className="text-xs font-extrabold text-[#B81D64]">{item.top}</div>
                <div className="text-[10px] font-medium text-[#6F5A6A]">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Card */}
        <div className="flex flex-col justify-center rounded-3xl border border-[#EEDCE3] bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-extrabold text-[#2D1B2E]">Selamat Datang, Pejuang PTN!</h2>
          <p className="mt-1.5 text-xs text-[#6F5A6A]">
            Masuk atau buat akun baru untuk mulai mengerjakan tryout dan membaca rangkuman.
          </p>

          {/* Role Toggle */}
          <div className="mt-6">
            <div className="mb-1.5 text-[11px] font-bold text-[#6F5A6A]">Masuk sebagai:</div>
            <div className="grid grid-cols-2 rounded-full bg-[#FCEAF1] p-1">
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition ${
                  role === 'student'
                    ? 'bg-white text-[#B81D64] shadow-sm'
                    : 'text-[#6F5A6A] hover:text-[#B81D64]'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Siswa
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition ${
                  role === 'admin'
                    ? 'bg-white text-[#B81D64] shadow-sm'
                    : 'text-[#6F5A6A] hover:text-[#B81D64]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Bu Ella
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          {role === 'student' && (
            <div className="mt-4 grid grid-cols-2 rounded-full bg-[#FCEAF1] p-1">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  mode === 'login' ? 'bg-[#B81D64] text-white shadow-sm' : 'text-[#6F5A6A]'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); setEmail(''); setPassword(''); }}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  mode === 'register' ? 'bg-[#B81D64] text-white shadow-sm' : 'text-[#6F5A6A]'
                }`}
              >
                Daftar Akun
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && role === 'student' && (
              <div>
                <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-2.5 h-4 w-4 text-[#9C8494]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Nabila Putri"
                    className="w-full rounded-full border border-[#EEDCE3] bg-[#FAF4F6] py-2.5 pl-10 pr-4 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">
                {role === 'admin' ? 'Email Admin' : 'Email Siswa'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-[#9C8494]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'admin' ? 'Contoh: admin@tryoutbuella.id' : 'Contoh: nabila@siswa.sch.id'}
                  className="w-full rounded-full border border-[#EEDCE3] bg-[#FAF4F6] py-2.5 pl-10 pr-4 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">Kata Sandi</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-[#9C8494]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-full border border-[#EEDCE3] bg-[#FAF4F6] py-2.5 pl-10 pr-10 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-2.5 text-[#9C8494] hover:text-[#B81D64]"
                  aria-label="Lihat atau sembunyikan kata sandi"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <label className="flex cursor-pointer items-center gap-2 text-[#6F5A6A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#B81D64]"
                />
                Ingat akun saya
              </label>
              <button
                type="button"
                onClick={() =>
                  showAlert({
                    title: 'Lupa Kata Sandi?',
                    message: 'Silakan hubungi Admin Bu Ella untuk reset kata sandi akunmu ya!',
                  })
                }
                className="font-bold text-[#B81D64] hover:underline"
              >
                Lupa kata sandi?
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B81D64] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#961450] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Memproses...' : mode === 'register' ? 'Daftar & Mulai Tryout' : 'Masuk ke Tryout'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#EEDCE3] pt-4 text-[11px] text-[#6F5A6A]">
            <span>Akun ini bakal digunakan untuk aplikasi ini seterusnya, mohon diingat ya!</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCEAF1] px-2.5 py-0.5 font-bold text-[#B81D64]">
              <ShieldCheck className="h-3 w-3" /> Acuan SNPMB
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
