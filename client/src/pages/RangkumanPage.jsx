import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export default function RangkumanPage() {
  const [subtests, setSubtests] = useState([]);

  useEffect(() => {
    apiFetch('/subtests').then((d) => setSubtests(d.subtests)).catch(console.error);
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#2D1B2E]">
        Rangkuman &amp; Struktur 7 Subtes UTBK 2027
      </h1>
      <p className="mt-1 text-xs text-[#6F5A6A]">
        Ringkasan materi inti per subtes beserta struktur resmi 160 soal &amp; estimasi durasi 195 menit.
      </p>

      {/* Tabel Struktur */}
      <div className="mt-5 overflow-hidden rounded-3xl border border-[#EEDCE3] bg-white">
        <div className="flex items-center justify-between border-b border-[#EEDCE3] px-5 py-4">
          <h2 className="text-sm font-extrabold text-[#2D1B2E]">
            Tabel Struktur Subtes, Soal &amp; Waktu UTBK 2027
          </h2>
          <span className="rounded-full bg-[#FCEAF1] px-3 py-1 text-[11px] font-bold text-[#B81D64]">
            Total: 160 Soal • 195 Menit
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF4F6] text-[11px] font-bold text-[#6F5A6A]">
              <tr>
                <th className="px-5 py-3">Kode</th>
                <th className="px-5 py-3">Nama Subtes</th>
                <th className="px-5 py-3">Kelompok</th>
                <th className="px-5 py-3">Jumlah Soal</th>
                <th className="px-5 py-3">Estimasi Durasi</th>
                <th className="px-5 py-3">Rata-rata / Soal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4E8ED]">
              {subtests.map((s) => (
                <tr key={s.code} className={s.code === 'LIP' ? 'bg-[#FCEAF1]/40' : ''}>
                  <td className="px-5 py-3 font-extrabold text-[#B81D64]">{s.code}</td>
                  <td className="px-5 py-3 font-semibold text-[#2D1B2E]">{s.name}</td>
                  <td className="px-5 py-3 text-[#6F5A6A]">{s.group_name}</td>
                  <td className="px-5 py-3 font-bold text-[#2D1B2E]">{s.question_count} soal</td>
                  <td className="px-5 py-3 text-[#6F5A6A]">{s.duration_minutes} menit</td>
                  <td className="px-5 py-3 text-[#6F5A6A]">
                    {Math.round((s.duration_minutes * 60) / s.question_count)} detik
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cheatsheet Cards */}
      <h2 className="mt-7 text-base font-extrabold text-[#2D1B2E]">Modul Materi &amp; Cheatsheet</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subtests.map((s) => (
          <div
            key={s.code}
            className={`rounded-2xl border p-5 ${
              s.code === 'LIP'
                ? 'border-[#B81D64]/40 bg-[#FCEAF1]/50'
                : 'border-[#EEDCE3] bg-white'
            }`}
          >
            <div className="text-xs font-extrabold text-[#B81D64]">{s.cheatsheet_title}</div>
            <p className="mt-2 text-xs leading-relaxed text-[#6F5A6A]">{s.cheatsheet_body}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-[#EEDCE3] bg-white p-5">
          <div className="text-xs font-extrabold text-[#B81D64]">IRT &amp; Portofolio</div>
          <p className="mt-2 text-xs leading-relaxed text-[#6F5A6A]">
            Tidak ada sistem minus. Rentang nilai 200–1.000; prodi Seni/Olahraga ditambah nilai portofolio.
          </p>
        </div>
      </div>
    </main>
  );
}
