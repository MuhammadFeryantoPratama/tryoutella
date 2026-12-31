import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function PembahasanPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all'); // all | wrong | right
  const [index, setIndex] = useState(0);

  useEffect(() => {
    apiFetch(`/packages/${id}/review`).then(setData).catch(console.error);
  }, [id]);

  if (!data) {
    return <div className="p-10 text-center text-sm text-[#6F5A6A]">Memuat pembahasan...</div>;
  }

  const allItems = data.items || [];
  const filtered = allItems.filter((item) => {
    if (filter === 'wrong') return !item.is_correct;
    if (filter === 'right') return item.is_correct;
    return true;
  });

  const current = filtered[index] || filtered[0];
  const wrongCount = allItems.filter((i) => !i.is_correct).length;
  const rightCount = allItems.filter((i) => i.is_correct).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCE3] bg-white px-3 py-1.5 text-xs font-bold text-[#6F5A6A] hover:bg-[#FCEAF1] hover:text-[#B81D64]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali
          </Link>
          <div>
            <h1 className="text-lg font-extrabold text-[#2D1B2E]">
              Pembahasan {data.package?.title}
            </h1>
            <p className="text-[11px] text-[#6F5A6A]">Pembahasan lengkap buatan Bu Ella</p>
          </div>
        </div>
        {data.attempt && (
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#FCEAF1] px-3.5 py-1 text-xs font-extrabold text-[#B81D64]">
              Skor IRT: {data.attempt.irt_score}
            </span>
            <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-700">
              {data.attempt.correct_count} / {data.attempt.total_questions} Benar
            </span>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mt-5 flex items-center gap-2">
        {[
          { k: 'all', label: `Semua (${allItems.length})` },
          { k: 'wrong', label: `Salah Saja (${wrongCount})` },
          { k: 'right', label: `Benar Saja (${rightCount})` },
        ].map((f) => (
          <button
            key={f.k}
            onClick={() => { setFilter(f.k); setIndex(0); }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === f.k
                ? 'bg-[#B81D64] text-white'
                : 'border border-[#EEDCE3] bg-white text-[#6F5A6A] hover:bg-[#FCEAF1]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        {/* Card Pembahasan */}
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6 lg:col-span-2">
          {!current ? (
            <div className="py-10 text-center text-xs text-[#6F5A6A]">Tidak ada soal pada filter ini.</div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FCEAF1] px-3 py-1 text-[11px] font-bold text-[#B81D64]">
                    Soal #{index + 1}
                  </span>
                  <span className="text-[11px] font-semibold text-[#6F5A6A]">
                    {current.subtest_code} • {current.topic}
                  </span>
                </div>
                {current.is_correct ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Jawabanmu Benar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700">
                    <XCircle className="h-3.5 w-3.5" /> Perlu Dipelajari
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm font-semibold leading-relaxed text-[#2D1B2E]">
                {current.question_text}
              </p>

              <div className="mt-4 space-y-2">
                {['A', 'B', 'C', 'D', 'E'].map((letter) => {
                  const text = current[`option_${letter.toLowerCase()}`];
                  const isCorrectOpt = current.correct_option === letter;
                  const isUserPick = current.selected_option === letter;
                  let style = 'border-[#EEDCE3] bg-white text-[#2D1B2E]';
                  if (isCorrectOpt) style = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                  else if (isUserPick && !isCorrectOpt) style = 'border-rose-300 bg-rose-50 text-rose-900';
                  return (
                    <div key={letter} className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${style}`}>
                      <span>
                        <strong>{letter}.</strong> {text}
                      </span>
                      {isCorrectOpt && <span className="text-[10px] font-extrabold text-emerald-700">Kunci Jawaban</span>}
                      {isUserPick && !isCorrectOpt && <span className="text-[10px] font-extrabold text-rose-700">Jawabanmu</span>}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-[#EEDCE3] bg-[#FCEAF1]/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#B81D64]">
                  <Sparkles className="h-3.5 w-3.5" /> Pembahasan Bu Ella
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2D1B2E]">{current.explanation}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#F4E8ED] pt-4">
                <button
                  disabled={index === 0}
                  onClick={() => setIndex(Math.max(0, index - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCE3] px-4 py-2 text-xs font-bold text-[#6F5A6A] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Sebelumnya
                </button>
                <button
                  disabled={index >= filtered.length - 1}
                  onClick={() => setIndex(Math.min(filtered.length - 1, index + 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#B81D64] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  Soal Berikutnya <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Navigasi Nomor */}
        <div className="h-fit rounded-3xl border border-[#EEDCE3] bg-white p-5">
          <h3 className="text-sm font-extrabold text-[#2D1B2E]">Navigasi Nomor</h3>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {filtered.map((item, i) => (
              <button
                key={item.id}
                onClick={() => setIndex(i)}
                className={`h-9 rounded-xl border text-xs font-extrabold ${
                  i === index
                    ? 'border-[#B81D64] bg-[#B81D64] text-white'
                    : item.is_correct
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
