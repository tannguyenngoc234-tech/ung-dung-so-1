import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Download, 
  Plus, 
  Minus, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  Loader2,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { generateQuiz } from './services/geminiService';
import { exportToWord } from './services/exportService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState('12');
  const [counts, setCounts] = useState({ mc: 5, tf: 3, sa: 2 });
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Vui lòng nhập chủ đề bài học');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await generateQuiz(topic, grade, counts);
      setQuizData(data);
    } catch (err) {
      console.error(err);
      setError('Có lỗi xảy ra khi tạo đề. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!quizData) return;
    try {
      await exportToWord(quizData);
    } catch (err) {
      console.error(err);
      alert('Lỗi khi xuất file Word');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <GraduationCap size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">MathGenius</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">GDPT 2018 Edition</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {quizData && (
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all shadow-sm text-sm font-medium"
              >
                <Download size={16} />
                <span>Tải file Word</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Controls */}
          <aside className="lg:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <BookOpen size={14} />
                  Chủ đề bài học
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Đạo hàm, Tích phân, Hình học không gian..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  Lớp học
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['10', '11', '12'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={cn(
                        "py-2 rounded-lg text-sm font-medium border transition-all",
                        grade === g 
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      Lớp {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Số lượng câu hỏi</h3>
                
                <Counter 
                  label="Trắc nghiệm 4 lựa chọn" 
                  value={counts.mc} 
                  onChange={(v) => setCounts({...counts, mc: v})} 
                  max={12}
                />
                <Counter 
                  label="Trắc nghiệm Đúng/Sai" 
                  value={counts.tf} 
                  onChange={(v) => setCounts({...counts, tf: v})} 
                  max={4}
                />
                <Counter 
                  label="Trả lời ngắn" 
                  value={counts.sa} 
                  onChange={(v) => setCounts({...counts, sa: v})} 
                  max={6}
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2 group"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <Sparkles size={20} className="group-hover:scale-110 transition-transform" />
                    Tạo đề ngay
                  </>
                )}
              </button>

              {error && (
                <p className="text-red-500 text-xs text-center font-medium animate-pulse">{error}</p>
              )}
            </section>

            <div className="bg-indigo-900 rounded-2xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h4 className="font-bold text-sm mb-2">Mẹo nhỏ</h4>
                <p className="text-xs text-indigo-200 leading-relaxed">
                  Bạn có thể nhập chi tiết hơn như "Đạo hàm của hàm số lượng giác" để có kết quả chính xác nhất.
                </p>
              </div>
              <Sparkles className="absolute -right-4 -bottom-4 text-indigo-800 w-24 h-24 opacity-50" />
            </div>
          </aside>

          {/* Main Content Area */}
          <section className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {!quizData && !loading ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border-2 border-dashed border-slate-200"
                >
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <FileText className="text-slate-300" size={40} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 mb-2">Chưa có đề nào được tạo</h2>
                  <p className="text-slate-500 max-w-xs mx-auto text-sm">
                    Nhập chủ đề và nhấn nút "Tạo đề ngay" để bắt đầu thiết kế bộ đề của bạn.
                  </p>
                </motion.div>
              ) : loading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-200"
                >
                  <div className="relative">
                    <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
                    <Sparkles className="absolute -top-2 -right-2 text-amber-400 animate-bounce" size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">Đang biên soạn đề...</h2>
                  <p className="text-slate-500 text-sm mt-2">Gemini đang suy nghĩ và tạo câu hỏi chất lượng cho bạn.</p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex items-center justify-between">
                      <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">
                        {quizData.title}
                      </h2>
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                        Lớp {grade}
                      </span>
                    </div>

                    <div className="p-8 space-y-12">
                      {/* Part I */}
                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">I</div>
                          <h3 className="font-bold text-slate-800">Câu trắc nghiệm nhiều phương án lựa chọn</h3>
                        </div>
                        <div className="space-y-8 pl-11">
                          {quizData.multipleChoice.map((q: any, i: number) => (
                            <div key={i} className="space-y-4">
                              <div className="flex gap-2">
                                <span className="font-bold text-indigo-600">Câu {i + 1}:</span>
                                <div className="markdown-body">
                                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                    {q.question}
                                  </ReactMarkdown>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {q.options.map((opt: string, idx: number) => (
                                  <div key={idx} className={cn(
                                    "p-3 rounded-xl border text-sm flex items-center gap-3 transition-colors",
                                    q.answer === ['A', 'B', 'C', 'D'][idx] 
                                      ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                                      : "bg-slate-50 border-slate-100 text-slate-600"
                                  )}>
                                    <span className="w-6 h-6 rounded-md bg-white border border-inherit flex items-center justify-center font-bold text-[10px]">
                                      {['A', 'B', 'C', 'D'][idx]}
                                    </span>
                                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                      {opt}
                                    </ReactMarkdown>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Part II */}
                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">II</div>
                          <h3 className="font-bold text-slate-800">Câu trắc nghiệm đúng sai</h3>
                        </div>
                        <div className="space-y-8 pl-11">
                          {quizData.trueFalse.map((q: any, i: number) => (
                            <div key={i} className="space-y-4">
                              <div className="flex gap-2">
                                <span className="font-bold text-indigo-600">Câu {i + 1}:</span>
                                <div className="markdown-body">
                                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                    {q.question}
                                  </ReactMarkdown>
                                </div>
                              </div>
                              <div className="space-y-2">
                                {q.statements.map((s: any, idx: number) => (
                                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm">
                                    <div className="flex gap-2">
                                      <span className="font-bold text-slate-400">{['a', 'b', 'c', 'd'][idx]})</span>
                                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                        {s.text}
                                      </ReactMarkdown>
                                    </div>
                                    <div className="flex gap-2">
                                      {s.isTrue ? (
                                        <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2 py-1 rounded-md">
                                          <CheckCircle2 size={12} /> Đúng
                                        </span>
                                      ) : (
                                        <span className="flex items-center gap-1 text-red-600 font-bold text-xs bg-red-50 px-2 py-1 rounded-md">
                                          <XCircle size={12} /> Sai
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Part III */}
                      <section className="space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">III</div>
                          <h3 className="font-bold text-slate-800">Câu trắc nghiệm trả lời ngắn</h3>
                        </div>
                        <div className="space-y-8 pl-11">
                          {quizData.shortAnswer.map((q: any, i: number) => (
                            <div key={i} className="space-y-3">
                              <div className="flex gap-2">
                                <span className="font-bold text-indigo-600">Câu {i + 1}:</span>
                                <div className="markdown-body">
                                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                    {q.question}
                                  </ReactMarkdown>
                                </div>
                              </div>
                              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-sm flex items-center gap-2">
                                <span className="text-amber-700 font-bold">Đáp án:</span>
                                <span className="font-mono bg-white px-3 py-1 rounded-lg border border-amber-200 shadow-sm">{q.answer}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-slate-400">
            <GraduationCap size={20} />
            <span className="font-bold tracking-widest text-xs uppercase">MathGenius AI Assistant</span>
          </div>
          <p className="text-slate-500 text-xs">
            Được thiết kế cho giáo viên và học sinh Việt Nam theo chương trình GDPT 2018.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Counter({ label, value, onChange, max }: { label: string, value: number, onChange: (v: number) => void, max: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-600 font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onChange(Math.max(1, value - 1))}
          className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
        >
          <Minus size={14} />
        </button>
        <span className="w-6 text-center font-bold text-sm">{value}</span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
