import React, { useEffect, useRef, useState } from 'react';
import {
  Trash2,
  PlusCircle,
  Users,
  BookOpenCheck,
  UploadCloud,
  Sparkles,
  FileText,
  Search,
  Lock,
  Unlock,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useDialogStore } from '../store/useDialogStore';

const SUBTEST_META = [
  { code: 'PU', name: 'Penalaran Umum', target: 30 },
  { code: 'PPU', name: 'Pengetahuan Umum', target: 20 },
  { code: 'PBM', name: 'Bacaan & Menulis', target: 20 },
  { code: 'PK', name: 'Pengetahuan Kuantitatif', target: 20 },
  { code: 'LIP', name: 'Saintek & Soshum', target: 30 },
  { code: 'LBE', name: 'Bahasa Inggris', target: 20 },
  { code: 'PM', name: 'Penalaran Matematika', target: 20 },
];

const EMPTY_FORM = {
  package_id: 1,
  subtest_code: 'PU',
  topic: 'Penalaran Umum',
  difficulty: 'Sedang',
  question_text: '',
  option_a: '',
  option_b: '',
  option_c: '',
  option_d: '',
  option_e: '',
  correct_option: 'A',
  explanation: '',
};

const SAMPLE_PREVIEW = [
  {
    difficulty: 'Sedang',
    topic: 'Membaca Grafik Eksperimen',
    question_text:
      'Berdasarkan grafik laju fotosintesis terhadap intensitas cahaya pada daun bayam, titik jenuh cahaya tercapai pada intensitas 800 lux.',
    option_a: '400 lux',
    option_b: '800 lux',
    option_c: '1.000 lux',
    option_d: '1.200 lux',
    option_e: '1.600 lux',
    correct_option: 'B',
    explanation: 'Kurva laju fotosintesis mulai mendatar tepat pada intensitas cahaya 800 lux.',
  },
  {
    difficulty: 'Sulit',
    topic: 'Analisis Eksperimen HOTS',
    question_text:
      'Jika konsentrasi CO₂ diturunkan separuhnya saat suhu tetap 25°C, kesimpulan eksperimen yang paling tepat adalah...',
    option_a: 'Laju fotosintesis meningkat dua kali lipat.',
    option_b: 'Titik jenuh cahaya bergeser ke intensitas lebih tinggi.',
    option_c: 'Tidak ada perubahan pada laju fotosintesis.',
    option_d: 'Laju fotosintesis maksimum menurun karena CO₂ menjadi faktor pembatas.',
    option_e: 'Daun berhenti menyerap cahaya sama sekali.',
    correct_option: 'D',
    explanation:
      'CO₂ adalah reaktan utama fotosintesis. Menurunkan CO₂ akan membatasi laju maksimum fotosintesis meski cahaya cukup.',
  },
];

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell !== ''));
}

function parseUploadedText(filename, content) {
  const ext = filename.split('.').pop().toLowerCase();
  const clean = content.replace(/^\uFEFF/, '');

  if (ext === 'json') {
    const data = JSON.parse(clean);
    const list = Array.isArray(data) ? data : [data];
    return list.map((item) => ({
      difficulty: item.difficulty || 'Sedang',
      topic: item.topic || item.tipe || 'Hasil Impor',
      subtest_code: item.subtest_code || item.subtes || undefined,
      question_text: item.question_text || item.soal || item.question || '',
      option_a: item.option_a || item.opsi_a || item.A || 'Opsi A',
      option_b: item.option_b || item.opsi_b || item.B || 'Opsi B',
      option_c: item.option_c || item.opsi_c || item.C || 'Opsi C',
      option_d: item.option_d || item.opsi_d || item.D || 'Opsi D',
      option_e: item.option_e || item.opsi_e || item.E || 'Opsi E',
      correct_option: String(item.correct_option || item.kunci || item.answer || 'A').toUpperCase().slice(0, 1),
      explanation: item.explanation || item.pembahasan || 'Pembahasan dari file impor.',
    }));
  }

  if (ext === 'csv') {
    const rows = parseCsvRows(clean);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.toLowerCase().trim());
    const idx = (...names) => headers.findIndex((h) => names.includes(h));

    const iSubtes = idx('subtes', 'subtest', 'subtest_code');
    const iTipe = idx('tipe', 'topic', 'topik', 'materi');
    const iDiff = idx('difficulty', 'kesulitan', 'tingkat');
    const iSoal = idx('soal', 'pertanyaan', 'question', 'question_text');
    const iA = idx('opsi_a', 'option_a', 'a');
    const iB = idx('opsi_b', 'option_b', 'b');
    const iC = idx('opsi_c', 'option_c', 'c');
    const iD = idx('opsi_d', 'option_d', 'd');
    const iE = idx('opsi_e', 'option_e', 'e');
    const iKunci = idx('kunci', 'jawaban', 'answer', 'correct_option');
    const iPemb = idx('pembahasan', 'explanation');

    return rows
      .slice(1)
      .map((r) => {
        const key = String(iKunci >= 0 ? r[iKunci] : 'A').trim().toUpperCase().slice(0, 1);
        return {
          subtest_code: iSubtes >= 0 && r[iSubtes] ? r[iSubtes].trim().toUpperCase() : undefined,
          topic: iTipe >= 0 && r[iTipe] ? r[iTipe].trim() : 'Hasil Impor CSV',
          difficulty: iDiff >= 0 && ['Mudah', 'Sedang', 'Sulit'].includes(r[iDiff]) ? r[iDiff] : 'Sedang',
          question_text: iSoal >= 0 ? r[iSoal] || '' : '',
          option_a: iA >= 0 ? r[iA] || 'Opsi A' : 'Opsi A',
          option_b: iB >= 0 ? r[iB] || 'Opsi B' : 'Opsi B',
          option_c: iC >= 0 ? r[iC] || 'Opsi C' : 'Opsi C',
          option_d: iD >= 0 ? r[iD] || 'Opsi D' : 'Opsi D',
          option_e: iE >= 0 ? r[iE] || 'Opsi E' : 'Opsi E',
          correct_option: ['A', 'B', 'C', 'D', 'E'].includes(key) ? key : 'A',
          explanation: iPemb >= 0 && r[iPemb] ? r[iPemb] : 'Pembahasan dari file CSV.',
        };
      })
      .filter((q) => q.question_text.length >= 5);
  }

  // Simple block parser for .txt (separated by blank line)
  const blocks = clean
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const qLine = lines[0] || '';
      const getOpt = (letter) => {
        const found = lines.find((l) => new RegExp(`^${letter}[\\.)\\]]\\s*`, 'i').test(l));
        return found ? found.replace(new RegExp(`^${letter}[\\.)\\]]\\s*`, 'i'), '') : `Opsi ${letter}`;
      };
      const ansLine = lines.find((l) => /^(kunci|jawaban|answer)\s*[:=]/i.test(l));
      const key = ansLine ? ansLine.split(/[:=]/)[1].trim().toUpperCase().slice(0, 1) : 'A';
      const expLine = lines.find((l) => /^(pembahasan|explanation)\s*[:=]/i.test(l));
      return {
        difficulty: 'Sedang',
        topic: 'Hasil Ekstrak File',
        question_text: qLine.replace(/^\d+[\.)]\s*/, ''),
        option_a: getOpt('A'),
        option_b: getOpt('B'),
        option_c: getOpt('C'),
        option_d: getOpt('D'),
        option_e: getOpt('E'),
        correct_option: ['A', 'B', 'C', 'D', 'E'].includes(key) ? key : 'A',
        explanation: expLine ? expLine.split(/[:=]/).slice(1).join(':').trim() : 'Disusun otomatis dari file.',
      };
    })
    .filter((q) => q.question_text.length >= 5);
}

export default function AdminPage() {
  const [tab, setTab] = useState('questions'); // 'questions' | 'packages' | 'scores'
  const [createMode, setCreateMode] = useState('upload'); // 'upload' | 'manual'
  const [questions, setQuestions] = useState([]);
  const [scores, setScores] = useState([]);
  const [packages, setPackages] = useState([]);
  const [togglingPkgId, setTogglingPkgId] = useState(null);

  const [targetPkg, setTargetPkg] = useState(1);
  const [targetSubtest, setTargetSubtest] = useState('PU');
  const [previewList, setPreviewList] = useState(SAMPLE_PREVIEW);

  const [filterPkg, setFilterPkg] = useState('');
  const [filterSubtest, setFilterSubtest] = useState('');
  const [searchText, setSearchText] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [savingBatch, setSavingBatch] = useState(false);

  const fileInputRef = useRef(null);

  const loadQuestions = () =>
    apiFetch('/admin/questions').then((d) => setQuestions(d.questions)).catch(console.error);
  const loadScores = () =>
    apiFetch('/admin/scores').then((d) => setScores(d.scores)).catch(console.error);
  const loadPackages = () =>
    apiFetch('/admin/packages').then((d) => setPackages(d.packages)).catch(console.error);

  useEffect(() => {
    loadQuestions();
    loadScores();
    loadPackages();
  }, []);

  const handleTogglePackage = async (pkg) => {
    setTogglingPkgId(pkg.id);
    try {
      const nextStatus = pkg.is_published ? 0 : 1;
      const res = await apiFetch(`/admin/packages/${pkg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_published: nextStatus }),
      });
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, ...res.package } : p))
      );
    } catch (error) {
      setErr(error.message);
    } finally {
      setTogglingPkgId(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    setErr('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseUploadedText(file.name, String(reader.result || ''));
        if (!parsed.length) {
          setErr('Tidak ada soal yang berhasil dibaca dari file. Coba format .TXT atau .JSON.');
          return;
        }
        if (parsed[0]?.subtest_code) {
          setTargetSubtest(parsed[0].subtest_code);
        }
        setPreviewList(parsed);
        setMsg(`Berhasil mengekstrak ${parsed.length} soal dari ${file.name}!`);
      } catch {
        setErr('Gagal membaca file. Pastikan format .JSON / .TXT valid.');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveBatch = async () => {
    if (!previewList.length) return;
    setSavingBatch(true);
    setMsg('');
    setErr('');
    try {
      for (const item of previewList) {
        await apiFetch('/admin/questions', {
          method: 'POST',
          body: JSON.stringify({
            ...item,
            package_id: Number(targetPkg),
            subtest_code: item.subtest_code || targetSubtest,
          }),
        });
      }
      setMsg(`${previewList.length} soal berhasil disimpan ke Paket TO${targetPkg} (${targetSubtest})!`);
      setPreviewList([]);
      loadQuestions();
    } catch (error) {
      setErr(error.message);
    } finally {
      setSavingBatch(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/admin/questions', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setMsg(`Soal berhasil disimpan ke Paket TO${form.package_id}!`);
      setForm(EMPTY_FORM);
      loadQuestions();
    } catch (error) {
      setErr(error.message);
    }
  };

  const showConfirm = useDialogStore((s) => s.showConfirm);

  const handleDelete = async (id) => {
    const ok = await showConfirm({
      title: 'Hapus Soal?',
      message: 'Soal ini akan dihapus permanen dari Bank Soal dan tidak bisa dikembalikan.',
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      variant: 'danger',
      skipKey: 'delete_question',
    });
    if (!ok) return;
    await apiFetch(`/admin/questions/${id}`, { method: 'DELETE' });
    loadQuestions();
  };

  const handleClearAll = async () => {
    if (!filteredQuestions.length) return;
    const scopeLabel = [
      filterPkg ? `TO${filterPkg}` : 'Semua TO',
      filterSubtest || 'Semua Subtes',
    ].join(' • ');
    const ok = await showConfirm({
      title: 'Hapus Semua Soal?',
      message: `${filteredQuestions.length} soal pada filter (${scopeLabel}) akan dihapus sekaligus secara permanen.`,
      confirmText: 'Ya, Hapus Semua',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (!ok) return;
    const params = new URLSearchParams();
    if (filterPkg) params.set('package_id', filterPkg);
    if (filterSubtest) params.set('subtest_code', filterSubtest);
    const qs = params.toString();
    await apiFetch(`/admin/questions${qs ? `?${qs}` : ''}`, { method: 'DELETE' });
    setMsg(`Berhasil menghapus ${filteredQuestions.length} soal (${scopeLabel}).`);
    loadQuestions();
  };

  const subtestOrder = Object.fromEntries(SUBTEST_META.map((s, i) => [s.code, i]));

  const filteredQuestions = questions
    .filter((q) => {
      if (filterPkg && String(q.package_id) !== filterPkg) return false;
      if (filterSubtest && q.subtest_code !== filterSubtest) return false;
      if (searchText && !q.question_text.toLowerCase().includes(searchText.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.package_id !== b.package_id) return a.package_id - b.package_id;
      const sa = subtestOrder[a.subtest_code] ?? 99;
      const sb = subtestOrder[b.subtest_code] ?? 99;
      if (sa !== sb) return sa - sb;
      return a.id - b.id;
    });

  const progressForPkg = SUBTEST_META.map((meta) => {
    const count = questions.filter(
      (q) => Number(q.package_id) === Number(targetPkg) && q.subtest_code === meta.code
    ).length;
    return { ...meta, count };
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2D1B2E]">Panel Admin Bu Ella</h1>
          <p className="text-xs text-[#6F5A6A]">
            Unggah file soal otomatis, input manual untuk TO1–TO9+, dan pantau skor murid.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-[#EEDCE3] bg-white p-1">
          <button
            onClick={() => setTab('questions')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === 'questions' ? 'bg-[#B81D64] text-white' : 'text-[#6F5A6A]'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" /> Kelola Soal
          </button>
          <button
            onClick={() => setTab('packages')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === 'packages' ? 'bg-[#B81D64] text-white' : 'text-[#6F5A6A]'
            }`}
          >
            <Unlock className="h-3.5 w-3.5" /> Buka / Kunci TO
          </button>
          <button
            onClick={() => setTab('scores')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === 'scores' ? 'bg-[#B81D64] text-white' : 'text-[#6F5A6A]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Pantau Skor Murid
          </button>
        </div>
      </div>

      {tab === 'questions' ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          {/* Left: Buat Soal Baru (Upload Otomatis / Input Manual) */}
          <div className="rounded-3xl border border-[#EEDCE3] bg-white p-6 lg:col-span-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#2D1B2E]">Buat Soal Baru (Bu Ella)</h2>
                <p className="text-xs text-[#6F5A6A]">
                  Unggah file materi/soal untuk membuat soal otomatis, atau ketik manual untuk paket TO1–TO9+.
                </p>
              </div>
              <span className="rounded-full bg-[#FCEAF1] px-3 py-1 text-[11px] font-bold text-[#B81D64]">
                160 Soal / TO
              </span>
            </div>

            {/* Mode Switch */}
            <div className="mt-4 grid grid-cols-2 rounded-full bg-[#FAF4F6] p-1">
              <button
                type="button"
                onClick={() => { setCreateMode('upload'); setMsg(''); setErr(''); }}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition ${
                  createMode === 'upload' ? 'bg-[#B81D64] text-white shadow-sm' : 'text-[#6F5A6A]'
                }`}
              >
                <UploadCloud className="h-3.5 w-3.5" /> Upload File (Otomatis)
              </button>
              <button
                type="button"
                onClick={() => { setCreateMode('manual'); setMsg(''); setErr(''); }}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition ${
                  createMode === 'manual' ? 'bg-[#B81D64] text-white shadow-sm' : 'text-[#6F5A6A]'
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5" /> Input Manual
              </button>
            </div>

            {createMode === 'upload' ? (
              <div className="mt-5 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">Target Paket TO</label>
                    <select
                      value={targetPkg}
                      onChange={(e) => setTargetPkg(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs font-bold outline-none focus:border-[#B81D64]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <option key={n} value={n}>TO{n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#2D1B2E]">Target Subtes</label>
                    <select
                      value={targetSubtest}
                      onChange={(e) => setTargetSubtest(e.target.value)}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs font-bold outline-none focus:border-[#B81D64]"
                    >
                      {SUBTEST_META.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.code} • {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Dropzone */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.csv,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D9A7BD] bg-[#FAF4F6] px-4 py-8 text-center transition hover:bg-[#FCEAF1]"
                >
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#B81D64] shadow-sm">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <div className="text-sm font-extrabold text-[#2D1B2E]">
                    Pilih atau seret file soal ke sini
                  </div>
                  <div className="mt-1 text-[11px] text-[#6F5A6A]">
                    Mendukung .TXT, .CSV, atau .JSON — soal &amp; kunci jawaban diekstrak otomatis
                  </div>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewList(SAMPLE_PREVIEW);
                      setMsg('Berhasil memuat 2 contoh soal hasil ekstrak otomatis.');
                      setErr('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EEDCE3] bg-[#FCEAF1] px-3.5 py-1.5 text-xs font-bold text-[#B81D64] hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Simulasikan Ekstrak File Contoh
                  </button>
                  <span className="text-[11px] text-[#6F5A6A]">
                    Otomatis deteksi pertanyaan, opsi A–E, &amp; bobot IRT
                  </span>
                </div>

                {msg && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                    {msg}
                  </div>
                )}
                {err && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                    {err}
                  </div>
                )}

                {/* Pratinjau Soal Terbuat Otomatis */}
                <div className="rounded-2xl border border-[#EEDCE3] bg-[#FAF4F6] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2D1B2E]">
                      <FileText className="h-4 w-4 text-[#B81D64]" />
                      Pratinjau Soal Terbuat Otomatis ({previewList.length} Soal)
                    </div>
                    {previewList.length > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        Siap Simpan
                      </span>
                    )}
                  </div>

                  {previewList.length === 0 ? (
                    <p className="mt-3 text-center text-xs text-[#6F5A6A]">
                      Belum ada pratinjau. Unggah file atau klik tombol simulasi di atas.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {previewList.map((item, idx) => (
                        <div key={idx} className="rounded-xl border border-[#EEDCE3] bg-white p-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#B81D64]">
                              #{idx + 1} • {item.difficulty} (IRT)
                            </span>
                            <span className="font-extrabold text-emerald-700">
                              Kunci: {item.correct_option}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#2D1B2E]">
                            {item.question_text}
                          </p>
                          <div className="mt-1 text-[10px] text-[#6F5A6A]">
                            Opsi A–E terdeteksi lengkap • {targetSubtest}
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        disabled={savingBatch}
                        onClick={handleSaveBatch}
                        className="mt-2 w-full rounded-xl bg-[#B81D64] py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#961450] disabled:opacity-60"
                      >
                        {savingBatch
                          ? 'Menyimpan...'
                          : `Simpan Semua Soal ke Paket TO${targetPkg}`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleManualSubmit} className="mt-5 space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#6F5A6A]">Paket TO</label>
                    <select
                      value={form.package_id}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setForm({ ...form, package_id: val });
                        setTargetPkg(val);
                      }}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs font-bold"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <option key={n} value={n}>TO{n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#6F5A6A]">Subtes</label>
                    <select
                      value={form.subtest_code}
                      onChange={(e) => setForm({ ...form, subtest_code: e.target.value })}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs font-bold"
                    >
                      {SUBTEST_META.map((s) => (
                        <option key={s.code} value={s.code}>{s.code}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#6F5A6A]">Tingkat</label>
                    <select
                      value={form.difficulty}
                      onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs font-bold"
                    >
                      {['Mudah', 'Sedang', 'Sulit'].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <textarea
                  required
                  rows={3}
                  placeholder="Tulis teks soal di sini..."
                  value={form.question_text}
                  onChange={(e) => setForm({ ...form, question_text: e.target.value })}
                  className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] p-3 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                />

                <div className="grid gap-2 sm:grid-cols-2">
                  {['a', 'b', 'c', 'd', 'e'].map((opt) => (
                    <input
                      key={opt}
                      required
                      placeholder={`Opsi ${opt.toUpperCase()}`}
                      value={form[`option_${opt}`]}
                      onChange={(e) => setForm({ ...form, [`option_${opt}`]: e.target.value })}
                      className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-2 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                    />
                  ))}
                  <select
                    value={form.correct_option}
                    onChange={(e) => setForm({ ...form, correct_option: e.target.value })}
                    className="w-full rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800"
                  >
                    {['A', 'B', 'C', 'D', 'E'].map((o) => (
                      <option key={o} value={o}>Kunci Jawaban: {o}</option>
                    ))}
                  </select>
                </div>

                <textarea
                  required
                  rows={2}
                  placeholder="Pembahasan Bu Ella..."
                  value={form.explanation}
                  onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                  className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] p-3 text-xs outline-none focus:border-[#B81D64] focus:bg-white"
                />

                {msg && <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">{msg}</div>}
                {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{err}</div>}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#B81D64] py-2.5 text-xs font-bold text-white hover:bg-[#961450]"
                >
                  Simpan Soal ke Paket TO{form.package_id}
                </button>
              </form>
            )}
          </div>

          {/* Right: Bank Soal + Progres Soal TO */}
          <div className="space-y-5 lg:col-span-2">
            {/* Bank Soal */}
            <div className="rounded-3xl border border-[#EEDCE3] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[#2D1B2E]">Bank Soal</h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FCEAF1] px-2.5 py-0.5 text-[11px] font-bold text-[#B81D64]">
                    {filteredQuestions.length} Soal
                  </span>
                  {filteredQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Clear All
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <select
                  value={filterPkg}
                  onChange={(e) => {
                    setFilterPkg(e.target.value);
                    if (e.target.value) setTargetPkg(Number(e.target.value));
                  }}
                  className="rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  <option value="">Semua TO</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>TO{n}</option>
                  ))}
                </select>
                <select
                  value={filterSubtest}
                  onChange={(e) => setFilterSubtest(e.target.value)}
                  className="rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  <option value="">Semua Subtes</option>
                  {SUBTEST_META.map((s) => (
                    <option key={s.code} value={s.code}>{s.code}</option>
                  ))}
                </select>
              </div>

              <div className="relative mt-2">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#9C8494]" />
                <input
                  type="text"
                  placeholder="Cari teks soal..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full rounded-xl border border-[#EEDCE3] bg-[#FAF4F6] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#B81D64]"
                />
              </div>

              <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {filteredQuestions.map((q, idx) => (
                  <div key={q.id} className="rounded-2xl border border-[#EEDCE3] bg-[#FAF4F6] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-[#B81D64]">
                        #{idx + 1} • {q.package_code} • {q.subtest_code}
                      </span>
                      <span className="font-bold text-emerald-700">Kunci: {q.correct_option}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#2D1B2E]">{q.question_text}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-[#6F5A6A]">{q.difficulty}</span>
                      <button
                        onClick={() => handleDelete(q.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progres Soal TO */}
            <div className="rounded-3xl border border-[#EEDCE3] bg-white p-5">
              <h2 className="text-sm font-extrabold text-[#2D1B2E]">
                Progres Soal TO{targetPkg}
              </h2>
              <div className="mt-3 space-y-2.5">
                {progressForPkg.map((p) => {
                  const pct = Math.min(100, Math.round((p.count / p.target) * 100));
                  return (
                    <div key={p.code} className="rounded-xl border border-[#F4E8ED] bg-[#FAF4F6] px-3 py-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#2D1B2E]">
                          {p.code} • <span className="font-medium text-[#6F5A6A]">{p.name}</span>
                        </span>
                        <span className="font-extrabold text-[#B81D64]">
                          {p.count} / {p.target}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-[#B81D64]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : tab === 'packages' ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isOpen = Boolean(pkg.is_published);
            const busy = togglingPkgId === pkg.id;
            return (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EEDCE3] bg-white p-5 transition hover:border-[#D9A7BD]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isOpen
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#EEDCE3]/70 text-[#6F5A6A]'
                      }`}
                    >
                      {isOpen ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {isOpen ? 'Terbuka' : 'Terkunci'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#6F5A6A]">
                      {pkg.available_questions || 0} Soal
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[#2D1B2E]">{pkg.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6F5A6A]">{pkg.description}</p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleTogglePackage(pkg)}
                  className={`mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition disabled:opacity-60 ${
                    isOpen
                      ? 'border border-[#EEDCE3] bg-[#FAF4F6] text-[#6F5A6A] hover:bg-rose-50 hover:text-rose-600'
                      : 'bg-[#B81D64] text-white hover:bg-[#961450]'
                  }`}
                >
                  {isOpen ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {busy ? 'Menyimpan...' : isOpen ? `Kunci ${pkg.code}` : `Buka ${pkg.code}`}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-3xl border border-[#EEDCE3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF4F6] text-[11px] font-bold text-[#6F5A6A]">
                <tr>
                  <th className="px-5 py-3">Siswa</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Paket</th>
                  <th className="px-5 py-3">Skor IRT</th>
                  <th className="px-5 py-3">LIP Saintek</th>
                  <th className="px-5 py-3">LIP Soshum</th>
                  <th className="px-5 py-3">Benar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4E8ED]">
                {scores.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-bold text-[#2D1B2E]">{s.student_name}</td>
                    <td className="px-5 py-3 text-[#6F5A6A]">{s.email}</td>
                    <td className="px-5 py-3 font-bold text-[#B81D64]">{s.package_code}</td>
                    <td className="px-5 py-3 font-extrabold text-[#2D1B2E]">{s.irt_score}</td>
                    <td className="px-5 py-3">{s.lip_saintek}</td>
                    <td className="px-5 py-3">{s.lip_soshum}</td>
                    <td className="px-5 py-3 font-bold text-emerald-700">{s.correct_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
