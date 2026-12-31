import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Flag, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useExamStore } from '../store/useExamStore';
import { useDialogStore } from '../store/useDialogStore';

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pkgId = Number(id);

  const [pkg, setPkg] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    answers,
    flagged,
    currentIndex,
    secondsLeft,
    startExam,
    setAnswer,
    toggleFlag,
    setCurrentIndex,
    tick,
    resetExam,
  } = useExamStore();

  useEffect(() => {
    apiFetch(`/packages/${pkgId}/questions`)
      .then((d) => {
        setPkg(d.package);
        setQuestions(d.questions);
        startExam(pkgId, 30 * 60);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [pkgId, startExam]);

  useEffect(() => {
    const timer = setInterval(() => tick(), 1000);
    return () => clearInterval(timer);
  }, [tick]);

  const showConfirm = useDialogStore((s) => s.showConfirm);
  const showAlert = useDialogStore((s) => s.showAlert);

  const handleSubmit = async () => {
    const ok = await showConfirm({
      title: 'Kumpulkan Tryout?',
      message: 'Yakin ingin mengumpulkan seluruh jawaban tryout ini sekarang?',
      confirmText: 'Ya, Kumpulkan',
      cancelText: 'Cek Lagi',
      skipKey: 'submit_exam',
    });
    if (!ok) return;
    setSubmitting(true);
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id] || null,
          isFlagged: Boolean(flagged[q.id]),
        })),
      };
      await apiFetch(`/packages/${pkgId}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      resetExam();
      navigate(`/pembahasan/${pkgId}`);
    } catch (err) {
      await showAlert({
        title: 'Gagal Mengumpulkan',
        message: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-sm text-[#6F5A6A]">Menyiapkan soal ujian...</div>;
  }

  if (!questions.length) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-8">
          <h2 className="text-lg font-extrabold text-[#2D1B2E]">Belum Ada Soal</h2>
          <p className="mt-2 text-xs text-[#6F5A6A]">
            Paket {pkg?.title} belum memiliki soal di Bank Soal. Silakan coba TO3 atau tambahkan soal lewat Panel Admin Bu Ella.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1 rounded-xl bg-[#B81D64] px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex] || questions[0];
  const opts = [
    ['A', q.option_a],
    ['B', q.option_b],
    ['C', q.option_c],
    ['D', q.option_d],
    ['E', q.option_e],
  ];

  const blocks = [
    { code: 'PU', label: '30:00' },
    { code: 'PPU', label: '15:00' },
    { code: 'PBM', label: '25:00' },
    { code: 'PK', label: '20:00' },
    { code: 'LIP', label: '42:30' },
    { code: 'LBE', label: '20:00' },
    { code: 'PM', label: '42:30' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF4F6]">
      {/* Exam Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#EEDCE3] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCE3] px-3 py-1.5 text-xs font-bold text-[#6F5A6A] hover:bg-[#FCEAF1] hover:text-[#B81D64]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Keluar TO
            </Link>
            <div>
              <div className="text-sm font-extrabold text-[#2D1B2E]">
                {pkg?.title} • Subtes {q.subtest_code}
              </div>
              <div className="text-[11px] text-[#6F5A6A]">{q.topic} • {q.difficulty}</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-full border border-[#EEDCE3] bg-[#FCEAF1] px-3.5 py-1.5 text-xs font-extrabold text-[#B81D64]">
              <Clock className="h-3.5 w-3.5" />
              {formatTimer(secondsLeft)}
            </div>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B81D64] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#961450] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Menilai...' : 'Kumpulkan Tryout'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-3">
        {/* Main Question Card */}
        <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#B81D64] px-3 py-1 text-[11px] font-bold text-white">
              Soal {currentIndex + 1} / {questions.length}
            </span>
            <span className="text-[11px] font-semibold text-[#6F5A6A]">Disusun oleh Bu Ella</span>
          </div>

          <p className="mt-5 text-sm font-semibold leading-relaxed text-[#2D1B2E] sm:text-base">
            {q.question_text}
          </p>

          <div className="mt-6 space-y-2.5">
            {opts.map(([letter, text]) => {
              const selected = answers[q.id] === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setAnswer(q.id, letter)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-xs transition sm:text-sm ${
                    selected
                      ? 'border-[#B81D64] bg-[#FCEAF1] font-semibold text-[#2D1B2E]'
                      : 'border-[#EEDCE3] bg-white text-[#2D1B2E] hover:bg-[#FAF4F6]'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                      selected ? 'bg-[#B81D64] text-white' : 'bg-[#FAF4F6] text-[#6F5A6A]'
                    }`}
                  >
                    {letter}
                  </span>
                  <span>{text}</span>
                </button>
              );
            })}
          </div>

          {/* Nav Controls */}
          <div className="mt-7 flex items-center justify-between border-t border-[#F4E8ED] pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCE3] px-4 py-2 text-xs font-bold text-[#6F5A6A] hover:bg-[#FAF4F6] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>

            <button
              type="button"
              onClick={() => toggleFlag(q.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                flagged[q.id]
                  ? 'border-amber-400 bg-amber-50 text-amber-700'
                  : 'border-[#EEDCE3] bg-white text-[#6F5A6A] hover:bg-[#FAF4F6]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" /> Ragu-ragu
            </button>

            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
              className="inline-flex items-center gap-1 rounded-xl bg-[#B81D64] px-4 py-2 text-xs font-bold text-white hover:bg-[#961450] disabled:opacity-40"
            >
              Selanjutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Sidebar: Navigasi Nomor + Urutan Blok */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-[#EEDCE3] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#2D1B2E]">Navigasi Nomor</h3>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const isActive = idx === currentIndex;
                const isAns = Boolean(answers[item.id]);
                const isFlag = Boolean(flagged[item.id]);
                let cls = 'border-[#EEDCE3] bg-white text-[#6F5A6A]';
                if (isFlag) cls = 'border-amber-400 bg-amber-100 text-amber-800';
                else if (isAns) cls = 'border-emerald-600 bg-emerald-600 text-white';
                if (isActive) cls = 'border-[#B81D64] bg-[#B81D64] text-white ring-2 ring-[#FCEAF1]';
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-xl border text-xs font-extrabold transition ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-[#6F5A6A]">
              Tidak ada pengurangan poin (sistem IRT). Jawaban tersimpan otomatis di browser.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EEDCE3] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#2D1B2E]">Urutan Blok Waktu (195 Menit)</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {blocks.map((b) => {
                const active = q.subtest_code === b.code;
                return (
                  <li
                    key={b.code}
                    className={`flex items-center justify-between rounded-xl px-3 py-1.5 ${
                      active ? 'bg-[#FCEAF1] font-bold text-[#B81D64]' : 'text-[#6F5A6A]'
                    }`}
                  >
                    <span>
                      {b.code} {active ? '(Aktif)' : ''}
                    </span>
                    <span>{b.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
