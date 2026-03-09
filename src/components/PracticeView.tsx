import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  BrainCircuit,
  ArrowLeft,
  Lightbulb
} from 'lucide-react';
import { Question, User } from '../types';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function PracticeView({ user }: { user: User }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [aiExplanation, setAiExplanation] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    fetch('/api/questions')
      .then(res => res.json())
      .then(data => setQuestions(data));
  }, []);

  const handleAnswer = (letter: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(letter);
    const correct = letter === questions[currentIndex].correct_answer;
    setIsCorrect(correct);
    
    if (!correct) {
      fetchAiExplanation(questions[currentIndex], letter);
    }
  };

  const fetchAiExplanation = async (q: Question, wrongLetter: string) => {
    setLoadingAi(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Giải thích tại sao đáp án "${wrongLetter}" là sai và tại sao "${q.correct_answer}" là đúng cho câu hỏi Địa lí 12 sau:
        Câu hỏi: ${q.question_text}
        Chủ đề: ${q.topic}
        Bài học: ${q.lesson}`,
        config: {
          systemInstruction: "Bạn là một giáo viên Địa lí chuyên nghiệp. Giải thích ngắn gọn, dễ hiểu, bám sát kiến thức Atlat và SGK."
        }
      });
      setAiExplanation(response.text || "");
    } catch (err) {
      setAiExplanation("Có lỗi khi tải giải thích từ AI.");
    } finally {
      setLoadingAi(false);
    }
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setIsCorrect(null);
    setAiExplanation("");
    setCurrentIndex(prev => (prev + 1) % questions.length);
  };

  if (questions.length === 0) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]"></div>
    </div>
  );

  const currentQ = questions[currentIndex];
  const options = [
    { letter: 'A', text: currentQ.option_a },
    { letter: 'B', text: currentQ.option_b },
    { letter: 'C', text: currentQ.option_c },
    { letter: 'D', text: currentQ.option_d },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-[#141414]/5 shadow-sm">
            <BookOpen className="text-[#141414]" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold">Luyện tập theo bài</h3>
            <p className="text-xs opacity-40 font-mono uppercase tracking-widest">{currentQ.lesson}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold font-mono">{currentIndex + 1} / {questions.length}</p>
          <div className="w-32 h-1.5 bg-white rounded-full mt-2 overflow-hidden">
            <motion.div 
              className="h-full bg-[#141414]"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] p-12 border border-[#141414]/5 shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <span className="px-4 py-1.5 bg-[#141414]/5 rounded-full text-[10px] font-bold uppercase tracking-widest">
              {currentQ.topic}
            </span>
            <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
              currentQ.difficulty === 'Nhận biết' ? 'bg-blue-50 text-blue-600' :
              currentQ.difficulty === 'Thông hiểu' ? 'bg-emerald-50 text-emerald-600' :
              'bg-amber-50 text-amber-600'
            }`}>
              {currentQ.difficulty}
            </span>
          </div>

          <h2 className="text-3xl font-serif italic mb-12 leading-relaxed">
            {currentQ.question_text}
          </h2>

          <div className="grid grid-cols-1 gap-5">
            {options.map((opt, idx) => {
              const isSelected = selectedAnswer === opt.letter;
              const isCorrectOption = opt.letter === currentQ.correct_answer;
              
              let buttonClass = "w-full p-6 text-left rounded-2xl border-2 transition-all flex items-center justify-between group ";
              if (!selectedAnswer) {
                buttonClass += "border-[#141414]/5 hover:border-[#141414] hover:bg-[#141414]/5";
              } else if (isCorrectOption) {
                buttonClass += "border-emerald-500 bg-emerald-50 text-emerald-900";
              } else if (isSelected && !isCorrect) {
                buttonClass += "border-red-500 bg-red-50 text-red-900";
              } else {
                buttonClass += "border-[#141414]/5 opacity-40";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(opt.letter)}
                  disabled={!!selectedAnswer}
                  className={buttonClass}
                >
                  <div className="flex items-center gap-5">
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${
                      isSelected ? 'bg-current text-white' : 'bg-[#E4E3E0]/50 text-[#141414] group-hover:bg-[#141414] group-hover:text-[#E4E3E0]'
                    }`}>
                      {opt.letter}
                    </span>
                    <span className="font-medium text-lg">{opt.text}</span>
                  </div>
                  {selectedAnswer && isCorrectOption && <CheckCircle2 size={24} />}
                  {selectedAnswer && isSelected && !isCorrect && <XCircle size={24} />}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {selectedAnswer && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-12 space-y-8 overflow-hidden"
              >
                <div className={`p-8 rounded-3xl ${isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
                  <div className="flex items-center gap-3 mb-4">
                    {isCorrect ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                    <span className="text-xl font-bold">{isCorrect ? 'Chính xác!' : 'Chưa đúng rồi!'}</span>
                  </div>
                  <p className="text-lg leading-relaxed opacity-80">{currentQ.explanation}</p>
                </div>

                {!isCorrect && (
                  <div className="bg-[#141414] text-[#E4E3E0] p-10 rounded-3xl relative overflow-hidden shadow-2xl">
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-500/20 rounded-lg">
                          <BrainCircuit className="text-emerald-400" size={24} />
                        </div>
                        <h4 className="text-xl font-serif italic">AI Tutor Giải thích</h4>
                      </div>
                      {loadingAi ? (
                        <div className="animate-pulse space-y-3">
                          <div className="h-4 bg-white/10 rounded w-full"></div>
                          <div className="h-4 bg-white/10 rounded w-5/6"></div>
                          <div className="h-4 bg-white/10 rounded w-4/6"></div>
                        </div>
                      ) : (
                        <p className="text-lg leading-relaxed opacity-90 font-medium">{aiExplanation}</p>
                      )}
                    </div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full -mr-32 -mt-32"></div>
                  </div>
                )}

                <button
                  onClick={nextQuestion}
                  className="w-full py-6 bg-[#141414] text-[#E4E3E0] rounded-3xl font-bold text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3"
                >
                  Câu tiếp theo
                  <ChevronRight size={24} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function AlertCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
