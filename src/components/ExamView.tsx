import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Clock, 
  Trophy, 
  Play, 
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Calendar,
  BrainCircuit
} from 'lucide-react';
import { Test, User, Question } from '../types';

export default function ExamView({ user }: { user: User }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [activeTest, setActiveTest] = useState<Test | null>(null);

  useEffect(() => {
    fetch('/api/tests')
      .then(res => res.json())
      .then(data => setTests(data));
  }, []);

  if (activeTest) {
    return <ExamRunner test={activeTest} user={user} onExit={() => setActiveTest(null)} />;
  }

  return (
    <div className="space-y-10">
      <div className="bg-[#141414] text-[#E4E3E0] p-16 rounded-[3.5rem] relative overflow-hidden shadow-2xl">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
              <Trophy className="text-white" size={20} />
            </div>
            <span className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-emerald-400">Official Mock Exams</span>
          </div>
          <h1 className="text-6xl font-serif italic mb-8 leading-tight">Thi thử tốt nghiệp THPT 2025</h1>
          <p className="text-xl opacity-70 mb-10 leading-relaxed max-w-2xl">
            Hệ thống đề thi chuẩn cấu trúc của Bộ Giáo dục & Đào tạo. Bao gồm đầy đủ các dạng câu hỏi: Trắc nghiệm, Đúng/Sai, Phân tích bảng số liệu và Biểu đồ.
          </p>
          <div className="flex gap-6">
            <div className="flex items-center gap-3 px-6 py-3 bg-white/10 rounded-2xl text-sm font-bold">
              <Clock size={20} className="text-emerald-400" /> 50 Phút
            </div>
            <div className="flex items-center gap-3 px-6 py-3 bg-white/10 rounded-2xl text-sm font-bold">
              <FileText size={20} className="text-emerald-400" /> 40 Câu hỏi
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[120px] rounded-full -mr-40 -mt-40"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {tests.map(test => (
          <div key={test.id} className="group bg-white rounded-[2.5rem] p-10 border border-[#141414]/5 hover:border-[#141414] transition-all flex flex-col shadow-sm hover:shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <div className="p-4 bg-[#E4E3E0]/50 rounded-2xl group-hover:bg-[#141414] group-hover:text-[#E4E3E0] transition-colors">
                <FileText size={24} />
              </div>
              <span className="text-xs font-mono font-bold opacity-30">MÃ ĐỀ: #{test.id}</span>
            </div>
            <h3 className="text-2xl font-bold mb-3 group-hover:italic transition-all leading-tight">{test.name}</h3>
            <p className="text-sm opacity-50 mb-10 flex-1 font-medium">Phạm vi kiến thức: {test.topic}. Đề thi bám sát ma trận đề minh họa 2025.</p>
            
            <div className="flex items-center justify-between pt-8 border-t border-[#141414]/5">
              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono uppercase opacity-40 mb-1">Thời gian</span>
                  <span className="text-lg font-black">{test.time_limit}'</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono uppercase opacity-40 mb-1">Số câu</span>
                  <span className="text-lg font-black">{test.number_question}</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveTest(test)}
                className="w-14 h-14 bg-[#141414] text-[#E4E3E0] rounded-full flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-lg"
              >
                <Play size={24} fill="currentColor" />
              </button>
            </div>
          </div>
        ))}

        <div className="bg-[#E4E3E0]/30 rounded-[2.5rem] p-10 border-2 border-dashed border-[#141414]/10 flex flex-col items-center justify-center text-center">
          <Calendar className="opacity-10 mb-6" size={64} />
          <p className="text-lg font-bold opacity-30 italic">Đề thi mới sẽ được cập nhật vào thứ 2 hàng tuần</p>
        </div>
      </div>
    </div>
  );
}

function ExamRunner({ test, user, onExit }: { test: Test, user: User, onExit: () => void }) {
  const [timeLeft, setTimeLeft] = useState(test.time_limit * 60);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/tests/${test.id}/questions`)
      .then(res => res.json())
      .then(data => setQuestions(data));

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const submitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct_answer) correct++;
    });
    
    const score = (correct / questions.length) * 10;
    
    await fetch('/api/submit-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id,
        test_id: test.id,
        score: score.toFixed(1),
        correct,
        wrong: questions.length - correct,
        time_spent: test.time_limit * 60 - timeLeft
      })
    });
    
    alert(`Chúc mừng! Bạn đã hoàn thành bài thi.\nĐiểm số: ${score.toFixed(1)}/10\nSố câu đúng: ${correct}/${questions.length}`);
    onExit();
  };

  if (questions.length === 0) return (
    <div className="fixed inset-0 bg-[#E4E3E0] z-[100] flex items-center justify-center">
      <div className="text-center">
        <BrainCircuit className="w-16 h-16 animate-pulse mb-4 mx-auto" />
        <p className="font-serif italic text-xl">Đang tải đề thi...</p>
      </div>
    </div>
  );

  const currentQ = questions[currentIdx];

  return (
    <div className="fixed inset-0 bg-[#E4E3E0] z-[100] flex flex-col font-sans">
      <header className="h-24 bg-white border-b border-[#141414]/10 flex items-center justify-between px-12 shadow-sm">
        <div className="flex items-center gap-8">
          <button onClick={onExit} className="p-3 hover:bg-[#E4E3E0] rounded-2xl transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-serif italic leading-none">{test.name}</h2>
            <p className="text-[10px] font-mono uppercase tracking-widest opacity-40 mt-2">Thí sinh: {user.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-10">
          <div className={`flex items-center gap-4 px-8 py-3 rounded-2xl font-mono text-xl font-black shadow-inner transition-colors ${
            timeLeft < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-[#141414] text-[#E4E3E0]'
          }`}>
            <Clock size={24} />
            {formatTime(timeLeft)}
          </div>
          <button 
            onClick={submitExam}
            className="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-black text-lg hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-600/20"
          >
            Nộp bài
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex">
        {/* Question Navigation */}
        <aside className="w-96 bg-white border-r border-[#141414]/10 p-10 overflow-y-auto">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] opacity-40 mb-8 font-bold">Danh sách câu hỏi</h3>
          <div className="grid grid-cols-5 gap-3">
            {questions.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                className={`w-12 h-12 rounded-xl text-sm font-black transition-all ${
                  currentIdx === idx 
                    ? 'bg-[#141414] text-[#E4E3E0] shadow-lg scale-110' 
                    : answers[idx] 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-[#E4E3E0]/50 hover:bg-[#E4E3E0]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="mt-16 p-8 bg-amber-50 rounded-3xl border border-amber-200 shadow-sm">
            <div className="flex items-center gap-3 text-amber-800 mb-4">
              <ShieldAlert size={20} />
              <span className="text-xs font-black uppercase tracking-widest">Quy chế thi</span>
            </div>
            <ul className="text-[11px] text-amber-700 space-y-3 font-medium leading-relaxed">
              <li className="flex gap-2">• <span>Không được tải lại trang web trong quá trình làm bài.</span></li>
              <li className="flex gap-2">• <span>Hệ thống sẽ tự động nộp bài khi hết thời gian.</span></li>
              <li className="flex gap-2">• <span>Sử dụng Atlat Địa lí Việt Nam để hỗ trợ làm bài.</span></li>
            </ul>
          </div>
        </aside>

        {/* Question Display */}
        <main className="flex-1 p-24 overflow-y-auto bg-[#E4E3E0]/30">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <span className="text-xs font-mono font-bold opacity-40 uppercase tracking-[0.3em]">CÂU HỎI {currentIdx + 1} / {questions.length}</span>
              <span className="px-4 py-1.5 bg-white rounded-full text-[10px] font-bold uppercase tracking-widest border border-[#141414]/5">
                {currentQ.difficulty}
              </span>
            </div>

            <h3 className="text-4xl font-serif italic mb-16 leading-relaxed">
              {currentQ.question_text}
            </h3>

            <div className="grid grid-cols-1 gap-5">
              {[
                { l: 'A', t: currentQ.option_a },
                { l: 'B', t: currentQ.option_b },
                { l: 'C', t: currentQ.option_c },
                { l: 'D', t: currentQ.option_d }
              ].map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setAnswers({ ...answers, [currentIdx]: opt.l })}
                  className={`w-full p-8 text-left rounded-[2rem] border-2 transition-all flex items-center gap-6 group ${
                    answers[currentIdx] === opt.l 
                      ? 'border-[#141414] bg-white shadow-xl scale-[1.02]' 
                      : 'border-[#141414]/5 bg-white/50 hover:border-[#141414]/20 hover:bg-white'
                  }`}
                >
                  <span className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-colors ${
                    answers[currentIdx] === opt.l ? 'bg-[#141414] text-[#E4E3E0]' : 'bg-[#E4E3E0] text-[#141414] group-hover:bg-[#141414] group-hover:text-[#E4E3E0]'
                  }`}>
                    {opt.l}
                  </span>
                  <span className="text-xl font-medium">{opt.t}</span>
                </button>
              ))}
            </div>

            <div className="mt-20 flex justify-between items-center">
              <button 
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(prev => prev - 1)}
                className="flex items-center gap-3 px-10 py-4 rounded-2xl border-2 border-[#141414]/10 disabled:opacity-20 font-bold text-lg hover:bg-white transition-all"
              >
                <ArrowLeft size={20} />
                Câu trước
              </button>
              <div className="flex gap-4">
                <button 
                  onClick={() => currentIdx < questions.length - 1 ? setCurrentIdx(prev => prev + 1) : submitExam()}
                  className="flex items-center gap-3 px-12 py-5 bg-[#141414] text-[#E4E3E0] rounded-2xl font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  {currentIdx === questions.length - 1 ? 'Hoàn thành' : 'Câu tiếp theo'}
                  <ArrowRight size={24} />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
