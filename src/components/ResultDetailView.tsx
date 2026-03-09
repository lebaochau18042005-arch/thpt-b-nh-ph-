import { useState, useEffect } from 'react';
import { ArrowLeft, MessageSquare, Send, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { User, Question } from '../types';

export default function ResultDetailView({ result, user, onBack }: { result: any, user: User, onBack: () => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);

  useEffect(() => {
    // Fetch questions for this test
    fetch(`/api/tests/${result.test_id}/questions`)
      .then(res => res.json())
      .then(data => {
        setQuestions(data);
      });

    // Fetch comments for this result
    fetch(`/api/results/${result.id}/comments`)
      .then(res => res.json())
      .then(data => setComments(data));
  }, [result.id, result.number_question]);

  const handleAddComment = async (e: React.FormEvent, questionId: number) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const res = await fetch(`/api/results/${result.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question_id: questionId,
        user_id: user.id,
        content: newComment
      })
    });

    if (res.ok) {
      const comment = await res.json();
      setComments([...comments, comment]);
      setNewComment("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-6">
        <button onClick={onBack} className="p-3 hover:bg-[#141414]/5 rounded-2xl transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h2 className="text-3xl font-serif italic">{result.test_name || `Bài thi #${result.test_id}`}</h2>
          <p className="opacity-50 font-medium mt-1">
            Ngày làm: {new Date(result.date).toLocaleDateString('vi-VN', {
              year: 'numeric', month: '2-digit', day: '2-digit',
              hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <div className="ml-auto flex gap-6">
          <div className="text-center">
            <p className="text-xs opacity-50 uppercase tracking-widest font-mono mb-1">Điểm số</p>
            <p className="text-2xl font-black">{result.score.toFixed(1)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs opacity-50 uppercase tracking-widest font-mono mb-1">Đúng</p>
            <p className="text-2xl font-black text-emerald-600">{result.correct}</p>
          </div>
          <div className="text-center">
            <p className="text-xs opacity-50 uppercase tracking-widest font-mono mb-1">Sai</p>
            <p className="text-2xl font-black text-red-600">{result.wrong}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {questions.map((q, idx) => {
          const qComments = comments.filter(c => c.question_id === q.id);
          const isExpanded = activeQuestion === q.id;

          return (
            <div key={q.id} className="bg-white rounded-[2.5rem] p-8 border border-[#141414]/5 shadow-sm">
              <div className="flex gap-6">
                <div className="w-12 h-12 bg-[#141414]/5 rounded-2xl flex items-center justify-center font-black text-lg shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-serif italic mb-6 leading-relaxed">{q.question_text}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {[
                      { l: 'A', t: q.option_a },
                      { l: 'B', t: q.option_b },
                      { l: 'C', t: q.option_c },
                      { l: 'D', t: q.option_d }
                    ].map(opt => (
                      <div key={opt.l} className={`p-4 rounded-2xl border-2 flex items-center gap-4 ${
                        opt.l === q.correct_answer 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-[#141414]/5 bg-[#141414]/5 opacity-60'
                      }`}>
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                          opt.l === q.correct_answer ? 'bg-emerald-500 text-white' : 'bg-white text-[#141414]'
                        }`}>
                          {opt.l}
                        </span>
                        <span className="font-medium">{opt.t}</span>
                        {opt.l === q.correct_answer && <CheckCircle2 className="ml-auto text-emerald-500" size={20} />}
                      </div>
                    ))}
                  </div>

                  <div className="p-6 bg-blue-50 text-blue-900 rounded-2xl mb-6">
                    <p className="text-sm font-bold uppercase tracking-widest mb-2 opacity-50">Giải thích</p>
                    <p className="font-medium leading-relaxed">{q.explanation}</p>
                  </div>

                  {/* Comments Section */}
                  <div className="border-t border-[#141414]/10 pt-6">
                    <button 
                      onClick={() => setActiveQuestion(isExpanded ? null : q.id)}
                      className="flex items-center gap-2 text-sm font-bold hover:text-emerald-600 transition-colors"
                    >
                      <MessageSquare size={18} />
                      {qComments.length > 0 ? `${qComments.length} Bình luận & Trao đổi` : 'Thêm bình luận / Hỏi đáp'}
                    </button>

                    {isExpanded && (
                      <div className="mt-6 space-y-6">
                        {qComments.length > 0 ? (
                          <div className="space-y-4">
                            {qComments.map(c => (
                              <div key={c.id} className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#141414]/10 flex items-center justify-center shrink-0 overflow-hidden">
                                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.user_name}`} alt="avatar" />
                                </div>
                                <div className="flex-1 bg-[#141414]/5 rounded-2xl p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-sm">{c.user_name}</span>
                                      {c.user_role === 'teacher' && (
                                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase">Giáo viên</span>
                                      )}
                                    </div>
                                    <span className="text-xs opacity-50">
                                      {new Date(c.created_at).toLocaleDateString('vi-VN')}
                                    </span>
                                  </div>
                                  <p className="text-sm leading-relaxed">{c.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm opacity-50 italic">Chưa có bình luận nào. Hãy đặt câu hỏi nếu bạn chưa hiểu rõ!</p>
                        )}

                        <form onSubmit={(e) => handleAddComment(e, q.id)} className="flex gap-3">
                          <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Nhập bình luận hoặc câu hỏi của bạn..."
                            className="flex-1 px-6 py-3 rounded-2xl border border-[#141414]/10 bg-white focus:outline-none focus:border-[#141414] transition-colors"
                          />
                          <button 
                            type="submit"
                            disabled={!newComment.trim()}
                            className="px-6 py-3 bg-[#141414] text-[#E4E3E0] rounded-2xl font-bold disabled:opacity-50 hover:bg-[#141414]/80 transition-colors flex items-center gap-2"
                          >
                            <Send size={18} />
                            Gửi
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
