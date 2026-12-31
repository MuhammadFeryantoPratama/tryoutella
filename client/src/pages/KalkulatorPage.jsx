import React, { useState } from 'react';

const SUBTEST_INPUTS = [
  { key: 'PU', label: 'PU Benar (maks 30)', max: 30, defaultVal: 22 },
  { key: 'PPU', label: 'PPU Benar (maks 20)', max: 20, defaultVal: 16 },
  { key: 'PBM', label: 'PBM Benar (maks 20)', max: 20, defaultVal: 14 },
  { key: 'PK', label: 'PK Benar (maks 20)', max: 20, defaultVal: 13 },
  { key: 'LIP_SAINTEK', label: 'LIP Saintek Benar (maks 15)', max: 15, defaultVal: 12 },
  { key: 'LIP_SOSHUM', label: 'LIP Soshum Benar (maks 15)', max: 15, defaultVal: 10 },
  { key: 'LBE', label: 'LBE Benar (maks 20)', max: 20, defaultVal: 15 },
  { key: 'PM', label: 'PM Benar (maks 20)', max: 20, defaultVal: 14 },
];

export default function KalkulatorPage() {
  const [kelompok, setKelompok] = useState('saintek');
  const [vals, setVals] = useState(
    Object.fromEntries(SUBTEST_INPUTS.map((s) => [s.key, s.defaultVal]))
  );

  const toScore = (val, max) => 200 + (Math.min(Math.max(val, 0), max) / max) * 800;

  const pu = toScore(vals.PU, 30);
  const ppu = toScore(vals.PPU, 20);
  const pbm = toScore(vals.PBM, 20);
  const pk = toScore(vals.PK, 20);
  const lipSaintek = Math.round(toScore(vals.LIP_SAINTEK, 15));
  const lipSoshum = Math.round(toScore(vals.LIP_SOSHUM, 15));
  const lbe = toScore(vals.LBE, 20);
  const pm = toScore(vals.PM, 20);

  const tpsAvg = Math.round((pu + ppu + pbm + pk) / 4);
  const lipWeighted =
    kelompok === 'saintek'
      ? lipSaintek * 0.7 + lipSoshum * 0.3
      : kelompok === 'soshum'
      ? lipSoshum * 0.7 + lipSaintek * 0.3
      : (lipSaintek + lipSoshum) / 2;

  const finalIrt = ((tpsAvg * 0.45 + lipWeighted * 0.25 + lbe * 0.15 + pm * 0.15)).toFixed(1);
  const tier =
    Number(finalIrt) >= 720
      ? 'Peluang Tinggi – PTN Top'
      : Number(finalIrt) >= 620
      ? 'Peluang Baik – PTN Favorit'
      : 'Perlu Latihan Intensif';

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6 lg:col-span-2">
          <h1 className="text-xl font-extrabold text-[#2D1B2E]">
            Kalkulator Simulasi Skor IRT &amp; LIP 2027
          </h1>
          <p className="mt-1 text-xs text-[#6F5A6A]">
            Masukkan jumlah jawaban benar per subtes (tidak ada sistem minus) untuk melihat
            estimasi skor skala 200–1.000 dengan pembobotan LIP Saintek/Soshum.
          </p>

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-bold text-[#2D1B2E]">
              Target Kelompok Prodi Tujuan
            </label>
            <select
              value={kelompok}
              onChange={(e) => setKelompok(e.target.value)}
              className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#B81D64] focus:bg-white"
            >
              <option value="saintek">Saintek (Bobot LIP Saintek lebih tinggi)</option>
              <option value="soshum">Soshum (Bobot LIP Soshum lebih tinggi)</option>
              <option value="campuran">Campuran (Bobot LIP seimbang)</option>
            </select>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {SUBTEST_INPUTS.map((s) => (
              <div key={s.key}>
                <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">{s.label}</label>
                <input
                  type="number"
                  min={0}
                  max={s.max}
                  value={vals[s.key]}
                  onChange={(e) =>
                    setVals((prev) => ({
                      ...prev,
                      [s.key]: Math.min(s.max, Math.max(0, Number(e.target.value) || 0)),
                    }))
                  }
                  className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3.5 py-2 text-sm font-bold text-[#2D1B2E] outline-none focus:border-[#B81D64] focus:bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Result Card */}
        <div className="h-fit rounded-3xl border border-[#EEDCE3] bg-gradient-to-br from-[#FCEAF1] to-white p-6">
          <div className="text-xs font-bold text-[#B81D64]">Estimasi Skor Akhir IRT (200–1.000)</div>
          <div className="mt-2 text-4xl font-extrabold text-[#2D1B2E]">{finalIrt}</div>
          <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            {tier}
          </span>

          <div className="mt-6 space-y-2.5 rounded-2xl border border-[#EEDCE3] bg-white p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#6F5A6A]">Skor LIP Saintek (2027)</span>
              <span className="font-extrabold text-[#2D1B2E]">{lipSaintek}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6F5A6A]">Skor LIP Soshum (2027)</span>
              <span className="font-extrabold text-[#2D1B2E]">{lipSoshum}</span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-[#EEDCE3] pt-2">
              <span className="text-[#6F5A6A]">Rata-rata TPS (PU, PPU, PBM, PK)</span>
              <span className="font-extrabold text-[#B81D64]">{tpsAvg}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
