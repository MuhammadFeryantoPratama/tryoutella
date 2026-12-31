import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, FileText, CheckCircle2, Sparkles, Calendar, Lock } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

const JADWAL_SNPMB = [
  { label: 'Registrasi Akun SNPMB', date: '12 Jan – 6 Apr' },
  { label: 'Pendaftaran UTBK-SNBT', date: '25 Mar – 6 Apr' },
  { label: 'Pelaksanaan UTBK', date: '20 – 29 Apr' },
  { label: 'Masa Sanggah (Baru)', date: '7 – 11 Mei' },
  { label: 'Pengumuman Hasil', date: '1 Juni 2027' },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [packages, setPackages] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'done' | 'todo'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/packages')
      .then((d) => setPackages(d.packages))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const doneCount = packages.filter((p) => p.completed).length;
  const todoCount = packages.length - doneCount;
  const avgIrt = doneCount
    ? (
        packages
          .filter((p) => p.completed)
          .reduce((sum, p) => sum + (p.attempt?.irt_score || 0), 0) / doneCount
      ).toFixed(1)
    : '0';

  const filtered = packages.filter((p) => {
    if (filter === 'done') return p.completed;
    if (filter === 'todo') return !p.completed;
    return true;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Hero + Jadwal SNPMB */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#EEDCE3] bg-gradient-to-br from-[#FCEAF1] via-white to-white p-6 lg:col-span-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#B81D64] shadow-sm">
            <Sparkles className="h-3 w-3" /> Edisi UTBK-SNBT 2027
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#2D1B2E] sm:text-3xl">
            Hai {user?.name?.split(' ')[0] || 'Pejuang'}, Pilih Paket Tryoutmu!
          </h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#6F5A6A]">
            Setiap paket TO1–TO9+ disusun langsung oleh Bu Ella dengan 7 subtes resmi (160 soal,
            195 menit), skor IRT 200–1.000, dan pemisahan skor LIP Saintek &amp; Soshum.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#EEDCE3] bg-white p-3.5">
              <div className="text-[11px] font-medium text-[#6F5A6A]">TO Selesai</div>
              <div className="mt-1 text-lg font-extrabold text-[#2D1B2E]">
                {doneCount} / {packages.length || 9} <span className="text-xs font-semibold text-[#6F5A6A]">Paket</span>
              </div>
            </div>
            <div className="rounded-2xl border border-[#EEDCE3] bg-white p-3.5">
              <div className="text-[11px] font-medium text-[#6F5A6A]">Rata-rata IRT</div>
              <div className="mt-1 text-lg font-extrabold text-[#B81D64]">{avgIrt}</div>
            </div>
            <div className="rounded-2xl border border-[#EEDCE3] bg-white p-3.5">
              <div className="text-[11px] font-medium text-[#6F5A6A]">Target LIP 2027</div>
              <div className="mt-1 text-lg font-extrabold text-[#2D1B2E]">
                {user?.target_score || 725}+
              </div>
            </div>
          </div>
        </div>

        {/* Jadwal SNPMB Card */}
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#2D1B2E]">
              <Calendar className="h-4 w-4 text-[#B81D64]" />
              Jadwal SNPMB 2027
            </div>
            <span className="rounded-full bg-[#FCEAF1] px-2.5 py-0.5 text-[10px] font-bold text-[#B81D64]">
              Resmi
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {JADWAL_SNPMB.map((j) => (
              <li
                key={j.label}
                className="flex items-center justify-between border-b border-dashed border-[#EEDCE3] pb-2 text-xs last:border-0 last:pb-0"
              >
                <span className="text-[#6F5A6A]">{j.label}</span>
                <span className="font-bold text-[#2D1B2E]">{j.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#2D1B2E]">Daftar Paket Tryout (TO1 – TO9+)</h2>
          <p className="text-xs text-[#6F5A6A]">
            Pilih paket untuk memulai simulasi atau lihat pembahasan lengkap Bu Ella.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-[#EEDCE3] bg-white p-1">
          {[
            { key: 'all', label: `Semua (${packages.length})` },
            { key: 'done', label: `Selesai (${doneCount})` },
            { key: 'todo', label: `Belum (${todoCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                filter === tab.key
                  ? 'bg-[#B81D64] text-white'
                  : 'text-[#6F5A6A] hover:bg-[#FCEAF1] hover:text-[#B81D64]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Tryout Packages */}
      {loading ? (
        <div className="mt-8 text-center text-sm text-[#6F5A6A]">Memuat daftar tryout...</div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pkg) => {
            const isLocked = !pkg.is_published;
            return (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                isLocked
                  ? 'border-[#EEDCE3] bg-[#FAF4F6]/80 opacity-75'
                  : 'border-[#EEDCE3] bg-white hover:border-[#D9A7BD] hover:shadow-md hover:shadow-[#B81D64]/5'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  {isLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEDCE3]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#6F5A6A]">
                      <Lock className="h-3 w-3" />
                      Terkunci
                    </span>
                  ) : pkg.completed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Selesai • Skor {pkg.attempt?.irt_score}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#FCEAF1] px-2.5 py-0.5 text-[11px] font-bold text-[#B81D64]">
                      {pkg.badge}
                    </span>
                  )}
                  <span className="text-[11px] font-semibold text-[#6F5A6A]">
                    {pkg.available_questions > 0 ? `${pkg.available_questions} Soal Siap` : '0 Soal'}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-extrabold text-[#2D1B2E]">{pkg.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6F5A6A]">{pkg.description}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#F4E8ED] pt-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6F5A6A]">
                  {pkg.completed ? (
                    <span>LIP Saintek: <strong className="text-[#2D1B2E]">{pkg.attempt?.lip_saintek}</strong></span>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5 text-[#B81D64]" />
                      <span>{pkg.duration_minutes} Menit</span>
                    </>
                  )}
                </div>

                {isLocked ? (
                  <button
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-[#EEDCE3] bg-white px-3.5 py-1.5 text-xs font-bold text-[#6F5A6A]"
                  >
                    <Lock className="h-3 w-3" />
                    Terkunci
                  </button>
                ) : pkg.completed ? (
                  <Link
                    to={`/pembahasan/${pkg.id}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3.5 py-1.5 text-xs font-bold text-[#B81D64] transition hover:bg-[#FCEAF1]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Lihat Pembahasan
                  </Link>
                ) : (
                  <Link
                    to={`/exam/${pkg.id}`}
                    className="rounded-xl bg-[#B81D64] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#961450]"
                  >
                    Mulai {pkg.code}
                  </Link>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
