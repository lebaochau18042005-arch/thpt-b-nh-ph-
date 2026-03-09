import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, 
  Target, 
  Clock, 
  TrendingUp, 
  BrainCircuit,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Eye
} from 'lucide-react';
import { User } from '../types';
import { GoogleGenAI } from "@google/genai";
import ResultDetailView from './ResultDetailView';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function StudentDashboard({ user }: { user: User }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [selectedResult, setSelectedResult] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/analytics/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setAnalytics(data);
        generateAiAdvice(data);
      });
  }, [user.id]);

  const generateAiAdvice = async (data: any) => {
    if (!data.results || data.results.length === 0) {
      setAiAdvice("Chào mừng bạn đến với GeoMaster AI! Hãy bắt đầu bằng cách làm một bài thi thử để AI có thể phân tích năng lực của bạn.");
      return;
    }
    setLoadingAdvice(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Phân tích kết quả học tập môn Địa lí 12 của học sinh sau và đưa ra 3 lời khuyên học tập ngắn gọn, cụ thể bằng tiếng Việt.
        Dữ liệu kết quả: ${JSON.stringify(data.results)}
        Học sinh: ${user.name}`,
        config: {
          systemInstruction: "Bạn là một chuyên gia giáo dục Địa lí 12. Hãy phân tích tỉ lệ chính xác theo từng chủ đề, tìm ra điểm yếu và gợi ý bài học cụ thể (ví dụ: Bài 11, Bài 17)."
        }
      });
      setAiAdvice(response.text || "Hãy tiếp tục luyện tập để cải thiện điểm số!");
    } catch (err) {
      console.error(err);
      setAiAdvice("AI đang bận, nhưng lời khuyên chung là hãy tập trung vào kỹ năng đọc Atlat trang 15-20.");
    } finally {
      setLoadingAdvice(false);
    }
  };

  const avgScore = analytics?.results?.length > 0 
    ? (analytics.results.reduce((a: any, b: any) => a + b.score, 0) / analytics.results.length).toFixed(1) 
    : "0.0";

  if (selectedResult) {
    return <ResultDetailView result={selectedResult} user={user} onBack={() => setSelectedResult(null)} />;
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-serif italic mb-2">Xin chào, {user.name.split(' ').pop()}</h2>
          <p className="opacity-50 font-medium">Hôm nay bạn muốn chinh phục chủ đề nào?</p>
        </div>
        <div className="flex -space-x-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="w-10 h-10 rounded-full border-4 border-[#E4E3E0] bg-[#141414]/10 flex items-center justify-center overflow-hidden">
              <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="user" referrerPolicy="no-referrer" />
            </div>
          ))}
          <div className="w-10 h-10 rounded-full border-4 border-[#E4E3E0] bg-[#141414] text-[#E4E3E0] text-[10px] font-bold flex items-center justify-center">
            +12
          </div>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          icon={<Trophy className="text-amber-600" />} 
          label="Điểm trung bình" 
          value={avgScore} 
          sub="Trên thang điểm 10"
        />
        <StatCard 
          icon={<Target className="text-blue-600" />} 
          label="Bài thi đã làm" 
          value={analytics?.results?.length || 0} 
          sub="Tổng số lượt thi"
        />
        <StatCard 
          icon={<Clock className="text-purple-600" />} 
          label="Thời gian học" 
          value="12.5h" 
          sub="Tuần này"
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-600" />} 
          label="Xếp hạng" 
          value="#12" 
          sub="Lớp 12A1"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* AI Analysis Panel */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[#141414] text-[#E4E3E0] p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-emerald-500/20 rounded-2xl">
                  <BrainCircuit className="text-emerald-400 w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif italic">AI Phân tích năng lực</h3>
                  <p className="text-xs text-emerald-400 font-mono uppercase tracking-widest mt-1">Personalized Insights</p>
                </div>
              </div>
              
              {loadingAdvice ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-white/10 rounded w-full"></div>
                  <div className="h-4 bg-white/10 rounded w-5/6"></div>
                  <div className="h-4 bg-white/10 rounded w-4/6"></div>
                </div>
              ) : (
                <div className="prose prose-invert max-w-none">
                  <p className="text-xl leading-relaxed opacity-90 font-medium">
                    {aiAdvice}
                  </p>
                </div>
              )}

              <div className="mt-10 grid grid-cols-3 gap-6 pt-10 border-t border-white/10">
                <div className="text-center">
                  <p className="text-xs opacity-40 uppercase mb-2">Accuracy</p>
                  <p className="text-2xl font-bold">78%</p>
                </div>
                <div className="text-center">
                  <p className="text-xs opacity-40 uppercase mb-2">Weakness</p>
                  <p className="text-2xl font-bold text-red-400">Kinh tế</p>
                </div>
                <div className="text-center">
                  <p className="text-xs opacity-40 uppercase mb-2">Trend</p>
                  <p className="text-2xl font-bold text-emerald-400">↑ 12%</p>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full -mr-48 -mt-48"></div>
          </div>

          {/* Recent Results Table */}
          <div className="bg-white rounded-[2.5rem] p-10 border border-[#141414]/5 shadow-sm mt-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold flex items-center gap-3">
                <Clock size={24} className="opacity-30" />
                Lịch sử làm bài
              </h3>
            </div>
            
            {(!analytics?.results || analytics.results.length === 0) ? (
              <div className="text-center py-16 opacity-30 italic">
                Chưa có dữ liệu bài thi. Hãy bắt đầu luyện tập ngay!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#141414]/10">
                      <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50">Tên đề thi</th>
                      <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50">Ngày làm</th>
                      <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50 text-right">Điểm số</th>
                      <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50 text-right">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.results.map((res: any) => (
                      <tr key={res.id} className="border-b border-[#141414]/5 hover:bg-[#E4E3E0]/20 transition-colors">
                        <td className="py-4 px-4 font-bold">{res.test_name || `Bài thi #${res.test_id}`}</td>
                        <td className="py-4 px-4 text-sm opacity-70">
                          {new Date(res.date).toLocaleDateString('vi-VN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="py-4 px-4 text-right font-black text-lg">{res.score.toFixed(1)}</td>
                        <td className="py-4 px-4 text-right">
                          <button 
                            onClick={() => setSelectedResult(res)}
                            className="p-2 bg-[#141414]/5 hover:bg-[#141414] hover:text-[#E4E3E0] rounded-xl transition-colors inline-flex"
                          >
                            <Eye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Analytics */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] p-10 border border-[#141414]/5 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Tỉ lệ chính xác</h3>
            <div className="space-y-8">
              <TopicProgress label="Thiên nhiên" progress={80} color="bg-blue-500" />
              <TopicProgress label="Dân cư" progress={60} color="bg-purple-500" />
              <TopicProgress label="Kinh tế" progress={50} color="bg-amber-500" />
              <TopicProgress label="Vùng kinh tế" progress={35} color="bg-red-500" />
            </div>
            <button className="w-full mt-10 py-4 border-2 border-[#141414]/5 rounded-2xl text-sm font-bold hover:bg-[#141414] hover:text-[#E4E3E0] transition-all flex items-center justify-center gap-3">
              Chi tiết năng lực
              <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="bg-emerald-600 text-white p-10 rounded-[2.5rem] shadow-xl shadow-emerald-600/20 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-3">Mục tiêu ngày</h3>
              <p className="text-sm opacity-80 mb-8 leading-relaxed">Hoàn thành 20 câu hỏi hôm nay để duy trì chuỗi học tập!</p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold">12 / 20 CÂU</span>
                <span className="text-xs font-mono font-bold">60%</span>
              </div>
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '60%' }}
                  className="h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                />
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/10 blur-2xl rounded-full -mb-16 -mr-16"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: any, label: string, value: string | number, sub: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-[#141414]/5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-[#E4E3E0]/50 rounded-lg">{icon}</div>
        <ArrowUpRight size={16} className="opacity-20" />
      </div>
      <div>
        <p className="text-sm opacity-50 mb-1">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs opacity-40 mt-1">{sub}</p>
      </div>
    </div>
  );
}

function TopicProgress({ label, progress, color }: { label: string, progress: number, color: string }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm items-center">
        <span className="font-bold">{label}</span>
        <span className="opacity-40 font-mono font-black">{progress}%</span>
      </div>
      <div className="h-2 bg-[#E4E3E0] rounded-full overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={`h-full ${color} shadow-lg shadow-current/20`}
        />
      </div>
    </div>
  );
}
