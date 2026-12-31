import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { Target, X, Search, Check } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';
import { PTN_PRODI_DATA, REGIONS } from '../data/ptnProdi';

export default function GrafikPage() {
  const user = useAuthStore((s) => s.user);
  const [history, setHistory] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('Semua Wilayah');
  const [customPtn, setCustomPtn] = useState('');
  const [customProdi, setCustomProdi] = useState('');
  const [customScore, setCustomScore] = useState(650);

  const [selectedTarget, setSelectedTarget] = useState(() => {
    const saved = localStorage.getItem('tryoutella_target');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return {
      ptn: 'UI',
      prodi: 'Pendidikan Dokter',
      score: user?.target_score || 755,
    };
  });

  useEffect(() => {
    apiFetch('/progress').then((d) => setHistory(d.history)).catch(console.error);
  }, []);

  const handleSelectTarget = (item) => {
    setSelectedTarget(item);
    localStorage.setItem('tryoutella_target', JSON.stringify(item));
    setOpenModal(false);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customPtn.trim() || !customProdi.trim()) return;
    handleSelectTarget({
      region: 'Kustom',
      ptn: customPtn.trim(),
      prodi: customProdi.trim(),
      score: Math.min(1000, Math.max(200, Number(customScore) || 650)),
    });
    setCustomPtn('');
    setCustomProdi('');
  };

  const target = selectedTarget.score;
  const targetLabel = `${selectedTarget.prodi} - ${selectedTarget.ptn}`;
  const latest = history[history.length - 1];
  const avg = history.length
    ? Math.round(history.reduce((s, h) => s + (h.irt_score || 0), 0) / history.length)
    : 0;

  const subtestEntries = latest?.subtest_scores ? Object.entries(latest.subtest_scores) : [];

  const filteredTargets = PTN_PRODI_DATA.filter((item) => {
    if (region !== 'Semua Wilayah' && item.region !== region) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return item.ptn.toLowerCase().includes(q) || item.prodi.toLowerCase().includes(q);
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2D1B2E]">
            Grafik Skor Saya ({user?.name})
          </h1>
          <p className="text-xs text-[#6F5A6A]">
            Pantau perkembangan skor IRT pribadimu (200–1.000) dari TO1 hingga TO9+.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#EEDCE3] bg-[#FCEAF1] px-4 py-1.5 text-xs font-bold text-[#B81D64] transition hover:border-[#B81D64] hover:shadow-sm"
        >
          <Target className="h-3.5 w-3.5" />
          Target: {targetLabel} ({target})
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EEDCE3] bg-white p-5">
          <div className="text-[11px] font-semibold text-[#6F5A6A]">Skor IRT Terakhir</div>
          <div className="mt-1 text-2xl font-extrabold text-[#B81D64]">{latest?.irt_score || 0}</div>
          <div className="text-[10px] text-[#6F5A6A]">Skala UTBK 200–1.000</div>
        </div>
        <div className="rounded-2xl border border-[#EEDCE3] bg-white p-5">
          <div className="text-[11px] font-semibold text-[#6F5A6A]">Rata-rata TO</div>
          <div className="mt-1 text-2xl font-extrabold text-[#2D1B2E]">{avg}</div>
          <div className="text-[10px] text-[#6F5A6A]">{history.length} Paket Selesai</div>
        </div>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="rounded-2xl border border-[#EEDCE3] bg-white p-5 text-left transition hover:border-[#B81D64]"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6F5A6A]">
            <span>Target Skor Prodi</span>
            <span className="text-[10px] font-bold text-[#B81D64]">Ubah</span>
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#2D1B2E]">{target}</div>
          <div className="text-[10px] text-[#6F5A6A]">
            {targetLabel} • Selisih: {latest ? Math.round(latest.irt_score - target) : -target} poin
          </div>
        </button>
        <div className="rounded-2xl border border-[#EEDCE3] bg-white p-5">
          <div className="text-[11px] font-semibold text-[#6F5A6A]">Skor LIP 2027 (Terpisah)</div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-[#6F5A6A]">Saintek</span>
            <span className="font-extrabold text-[#2D1B2E]">{latest?.lip_saintek || '-'}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-[#6F5A6A]">Soshum</span>
            <span className="font-extrabold text-[#2D1B2E]">{latest?.lip_soshum || '-'}</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6 lg:col-span-2">
          <h2 className="text-sm font-extrabold text-[#2D1B2E]">Tren Skor IRT (TO1 – TO9)</h2>
          <div className="mt-4 h-72 w-full">
            {history.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[#6F5A6A]">
                Belum ada riwayat tryout yang selesai.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F4E8ED" />
                  <XAxis dataKey="package_code" tick={{ fontSize: 12, fill: '#6F5A6A' }} />
                  <YAxis domain={[200, 1000]} tick={{ fontSize: 11, fill: '#6F5A6A' }} />
                  <Tooltip />
                  <ReferenceLine
                    y={target}
                    stroke="#E11D48"
                    strokeDasharray="4 4"
                    label={{ value: `Target ${target}`, fontSize: 10, fill: '#E11D48' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="irt_score"
                    stroke="#B81D64"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#B81D64' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6">
          <h2 className="text-sm font-extrabold text-[#2D1B2E]">
            Skor 7 Subtes ({latest?.package_code || '-'})
          </h2>
          <div className="mt-4 space-y-3.5">
            {subtestEntries.length === 0 ? (
              <div className="text-xs text-[#6F5A6A]">Selesaikan minimal 1 paket tryout.</div>
            ) : (
              subtestEntries.map(([code, score]) => (
                <div key={code}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#2D1B2E]">{code}</span>
                    <span className="font-extrabold text-[#B81D64]">{score}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF4F6]">
                    <div
                      className="h-full rounded-full bg-[#B81D64]"
                      style={{ width: `${Math.min(100, (score / 1000) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal Pilih Target PTN & Prodi Seluruh Indonesia */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-[#EEDCE3] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#2D1B2E]">
                  Pilih Target PTN &amp; Prodi (Se-Indonesia)
                </h3>
                <p className="text-[11px] text-[#6F5A6A]">
                  {PTN_PRODI_DATA.length}+ pilihan PTN &amp; prodi dari seluruh wilayah Indonesia.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EEDCE3] text-[#6F5A6A] hover:bg-[#FCEAF1] hover:text-[#B81D64]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Region Filter Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegion(r)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    region === r
                      ? 'bg-[#B81D64] text-white'
                      : 'border border-[#EEDCE3] bg-[#FAF4F6] text-[#6F5A6A] hover:bg-[#FCEAF1]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="relative mt-3">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#9C8494]" />
              <input
                type="text"
                placeholder="Cari PTN atau prodi (misal: UNHAS, UDAYANA, USU, Kedokteran)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
              />
            </div>

            <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
              {filteredTargets.map((item) => {
                const active =
                  selectedTarget.ptn === item.ptn && selectedTarget.prodi === item.prodi;
                return (
                  <button
                    key={`${item.ptn}-${item.prodi}`}
                    type="button"
                    onClick={() => handleSelectTarget(item)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                      active
                        ? 'border-[#B81D64] bg-[#FCEAF1]'
                        : 'border-[#EEDCE3] bg-[#FAF4F6] hover:border-[#D9A7BD]'
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-[#2D1B2E]">{item.prodi}</div>
                      <div className="text-[11px] font-semibold text-[#6F5A6A]">
                        {item.ptn} • <span className="text-[10px]">{item.region}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#B81D64]">
                        {item.score}
                      </span>
                      {active && <Check className="h-4 w-4 text-[#B81D64]" />}
                    </div>
                  </button>
                );
              })}
              {filteredTargets.length === 0 && (
                <div className="py-6 text-center text-xs text-[#6F5A6A]">
                  Tidak ditemukan. Tambahkan target kustom di bawah.
                </div>
              )}
            </div>

            {/* Custom PTN / Prodi fallback */}
            <form onSubmit={handleCustomSubmit} className="mt-4 border-t border-[#EEDCE3] pt-3">
              <div className="mb-2 text-[11px] font-bold text-[#6F5A6A]">
                Atau masukkan PTN / Prodi lain secara manual:
              </div>
              <div className="grid grid-cols-5 gap-2">
                <input
                  type="text"
                  placeholder="PTN"
                  value={customPtn}
                  onChange={(e) => setCustomPtn(e.target.value)}
                  className="col-span-1 rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-2.5 py-1.5 text-xs outline-none focus:border-[#B81D64]"
                />
                <input
                  type="text"
                  placeholder="Nama Prodi"
                  value={customProdi}
                  onChange={(e) => setCustomProdi(e.target.value)}
                  className="col-span-2 rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-2.5 py-1.5 text-xs outline-none focus:border-[#B81D64]"
                />
                <input
                  type="number"
                  min={200}
                  max={1000}
                  value={customScore}
                  onChange={(e) => setCustomScore(e.target.value)}
                  className="col-span-1 rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-2 py-1.5 text-xs font-bold outline-none focus:border-[#B81D64]"
                />
                <button
                  type="submit"
                  className="col-span-1 rounded-xl bg-[#B81D64] py-1.5 text-xs font-bold text-white hover:bg-[#961450]"
                >
                  Pilih
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
