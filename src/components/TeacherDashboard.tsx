import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Plus, 
  FileText, 
  BarChart3, 
  ChevronRight,
  Upload,
  BrainCircuit,
  GraduationCap,
  CheckCircle2,
  X,
  Clock,
  Hash,
  BookOpen
} from 'lucide-react';
import { User, Class, Test } from '../types';
import ResultDetailView from './ResultDetailView';

export default function TeacherDashboard({ user }: { user: User }) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [studentResults, setStudentResults] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isAIGeneration, setIsAIGeneration] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newTest, setNewTest] = useState({
    name: '',
    topic: 'Tổng hợp',
    number_question: 40,
    time_limit: 50
  });

  const fetchData = async () => {
    try {
      const [classesRes, testsRes, resultsRes] = await Promise.all([
        fetch('/api/classes'),
        fetch('/api/tests'),
        fetch('/api/results')
      ]);
      const [classesData, testsData, resultsData] = await Promise.all([
        classesRes.json(),
        testsRes.json(),
        resultsRes.json()
      ]);
      setClasses(classesData);
      setTests(testsData);
      setStudentResults(resultsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTest = async (e: FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;
    
    try {
      setIsGenerating(true);
      const endpoint = isAIGeneration ? '/api/create-test-ai' : '/api/create-test';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTest,
          created_by: user.id
        })
      });
      if (res.ok) {
        setShowCreateModal(false);
        setNewTest({ name: '', topic: 'Tổng hợp', number_question: 40, time_limit: 50 });
        setIsAIGeneration(false);
        fetchData();
      } else {
        alert("Có lỗi xảy ra khi tạo đề thi. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi tạo đề thi. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]"></div>
    </div>
  );

  if (selectedResult) {
    return <ResultDetailView result={selectedResult} user={user} onBack={() => setSelectedResult(null)} />;
  }

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-serif italic mb-2">Chào Giáo viên, {user.name}</h1>
          <p className="text-sm opacity-50 font-medium">Quản lý lớp học, ngân hàng câu hỏi và đề thi của bạn.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              setIsAIGeneration(false);
              setShowCreateModal(true);
            }}
            className="px-6 py-3 bg-[#141414] text-[#E4E3E0] rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg"
          >
            <Plus size={20} /> Tạo đề thi mới
          </button>
          <button className="px-6 py-3 bg-white border border-[#141414]/10 rounded-2xl font-bold flex items-center gap-2 hover:bg-[#141414]/5 transition-all">
            <Upload size={20} /> Nhập câu hỏi
          </button>
        </div>
      </div>

      {/* Create Test Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-[#141414]/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-[3rem] p-12 shadow-2xl border border-[#141414]/5"
            >
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-8 right-8 p-3 hover:bg-[#141414]/5 rounded-full transition-colors"
              >
                <X size={24} />
              </button>

              <div className="mb-10">
                <h2 className="text-3xl font-serif italic mb-2">
                  {isAIGeneration ? "Tạo đề thi bằng AI" : "Tạo đề thi mới"}
                </h2>
                <p className="text-sm opacity-50">
                  {isAIGeneration ? "Hệ thống sẽ tự động tạo câu hỏi dựa trên chủ đề bạn chọn." : "Thiết lập thông tin cơ bản cho bài kiểm tra của bạn."}
                </p>
              </div>

              <form onSubmit={handleCreateTest} className="space-y-8">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-widest opacity-40 ml-1">Tên đề thi</label>
                  <div className="relative">
                    <FileText className="absolute left-5 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                    <input 
                      required
                      type="text"
                      placeholder="Ví dụ: Kiểm tra 1 tiết - Chương 1"
                      className="w-full pl-14 pr-6 py-5 bg-[#E4E3E0]/30 rounded-2xl border-2 border-transparent focus:border-[#141414] focus:bg-white transition-all outline-none font-bold"
                      value={newTest.name}
                      onChange={e => setNewTest({...newTest, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-widest opacity-40 ml-1">Chủ đề</label>
                    <div className="relative">
                      <BookOpen className="absolute left-5 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                      <select 
                        className="w-full pl-14 pr-6 py-5 bg-[#E4E3E0]/30 rounded-2xl border-2 border-transparent focus:border-[#141414] focus:bg-white transition-all outline-none font-bold appearance-none"
                        value={newTest.topic}
                        onChange={e => setNewTest({...newTest, topic: e.target.value})}
                      >
                        <option value="Tổng hợp">Tổng hợp</option>
                        <option value="Thiên nhiên">Thiên nhiên</option>
                        <option value="Dân cư">Dân cư</option>
                        <option value="Kinh tế">Kinh tế</option>
                        <option value="Vùng kinh tế">Vùng kinh tế</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase tracking-widest opacity-40 ml-1">Số câu hỏi</label>
                    <div className="relative">
                      <Hash className="absolute left-5 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                      <input 
                        required
                        type="number"
                        className="w-full pl-14 pr-6 py-5 bg-[#E4E3E0]/30 rounded-2xl border-2 border-transparent focus:border-[#141414] focus:bg-white transition-all outline-none font-bold"
                        value={newTest.number_question}
                        onChange={e => setNewTest({...newTest, number_question: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-widest opacity-40 ml-1">Thời gian (phút)</label>
                  <div className="relative">
                    <Clock className="absolute left-5 top-1/2 -translate-y-1/2 opacity-30" size={20} />
                    <input 
                      required
                      type="number"
                      className="w-full pl-14 pr-6 py-5 bg-[#E4E3E0]/30 rounded-2xl border-2 border-transparent focus:border-[#141414] focus:bg-white transition-all outline-none font-bold"
                      value={newTest.time_limit}
                      onChange={e => setNewTest({...newTest, time_limit: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isGenerating}
                  className={`w-full py-6 rounded-3xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${
                    isGenerating 
                      ? 'bg-[#141414]/50 text-[#E4E3E0] cursor-not-allowed' 
                      : isAIGeneration 
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-[1.02] active:scale-98 shadow-emerald-500/20'
                        : 'bg-[#141414] text-[#E4E3E0] hover:scale-[1.02] active:scale-98 shadow-[#141414]/20'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Đang tạo đề thi...
                    </>
                  ) : isAIGeneration ? (
                    <>
                      <BrainCircuit size={24} />
                      Tạo đề thi bằng AI
                    </>
                  ) : (
                    "Xác nhận tạo đề thi"
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: 'Tổng số lớp', value: classes.length, icon: Users, color: 'bg-blue-50 text-blue-600' },
          { label: 'Tổng số đề thi', value: tests.length, icon: FileText, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Học sinh đang học', value: '124', icon: GraduationCap, color: 'bg-amber-50 text-amber-600' },
          { label: 'Tỉ lệ hoàn thành', value: '85%', icon: CheckCircle2, color: 'bg-purple-50 text-purple-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-[#141414]/5 shadow-sm">
            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-6`}>
              <stat.icon size={24} />
            </div>
            <p className="text-xs font-mono uppercase tracking-widest opacity-40 mb-1">{stat.label}</p>
            <h4 className="text-3xl font-black">{stat.value}</h4>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Classes List */}
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif italic">Danh sách lớp học</h2>
              <button className="text-sm font-bold underline underline-offset-4">Xem tất cả</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {classes.map(cls => (
                <div key={cls.id} className="bg-white p-8 rounded-[2.5rem] border border-[#141414]/5 hover:border-[#141414] transition-all group shadow-sm hover:shadow-xl">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 bg-[#E4E3E0]/50 rounded-2xl flex items-center justify-center group-hover:bg-[#141414] group-hover:text-[#E4E3E0] transition-colors">
                      <Users size={28} />
                    </div>
                    <span className="px-4 py-1.5 bg-[#141414]/5 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      Mã: {cls.code}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold mb-2 group-hover:italic transition-all">{cls.name}</h3>
                  <p className="text-sm opacity-50 mb-8 font-medium">Năm học: 2024 - 2025</p>
                  
                  <div className="flex items-center justify-between pt-8 border-t border-[#141414]/5">
                    <div className="flex -space-x-3">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-[#E4E3E0] flex items-center justify-center text-[10px] font-bold">
                          HS
                        </div>
                      ))}
                      <div className="w-10 h-10 rounded-full border-2 border-white bg-[#141414] text-[#E4E3E0] flex items-center justify-center text-[10px] font-bold">
                        +32
                      </div>
                    </div>
                    <button className="p-3 bg-[#141414] text-[#E4E3E0] rounded-xl hover:scale-110 active:scale-95 transition-all">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Results Table */}
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif italic">Kết quả bài thi gần đây</h2>
            </div>
            <div className="bg-white rounded-[2.5rem] p-10 border border-[#141414]/5 shadow-sm">
              {studentResults.length === 0 ? (
                <div className="text-center py-16 opacity-30 italic">
                  Chưa có dữ liệu bài thi.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#141414]/10">
                        <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50">Học sinh</th>
                        <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50">Đề thi</th>
                        <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50">Ngày nộp</th>
                        <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50 text-right">Điểm</th>
                        <th className="py-4 px-4 text-xs font-mono uppercase tracking-widest opacity-50 text-right">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentResults.slice(0, 10).map((res: any) => (
                        <tr key={res.id} className="border-b border-[#141414]/5 hover:bg-[#E4E3E0]/20 transition-colors">
                          <td className="py-4 px-4 font-bold">Học sinh #{res.user_id}</td>
                          <td className="py-4 px-4 font-medium">{res.test_name || `Bài thi #${res.test_id}`}</td>
                          <td className="py-4 px-4 text-sm opacity-70">
                            {new Date(res.date).toLocaleDateString('vi-VN', {
                              year: 'numeric', month: '2-digit', day: '2-digit',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </td>
                          <td className="py-4 px-4 text-right font-black text-lg">{res.score.toFixed(1)}</td>
                          <td className="py-4 px-4 text-right">
                            <button 
                              onClick={() => setSelectedResult(res)}
                              className="p-2 bg-[#141414]/5 hover:bg-[#141414] hover:text-[#E4E3E0] rounded-xl transition-colors inline-flex"
                            >
                              <ChevronRight size={18} />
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
        </div>

        {/* Quick Actions & Recent Tests */}
        <div className="space-y-8">
          <h2 className="text-2xl font-serif italic">Đề thi gần đây</h2>
          <div className="bg-white rounded-[2.5rem] border border-[#141414]/5 overflow-hidden shadow-sm">
            {tests.slice(0, 5).map((test, i) => (
              <div key={test.id} className={`p-6 flex items-center gap-4 hover:bg-[#141414]/5 transition-colors cursor-pointer ${i !== 4 ? 'border-b border-[#141414]/5' : ''}`}>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate">{test.name}</h4>
                  <p className="text-[10px] opacity-40 font-mono uppercase tracking-widest">{test.topic}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold">{test.number_question} câu</p>
                  <p className="text-[10px] opacity-40">{test.time_limit} ph</p>
                </div>
              </div>
            ))}
            <button className="w-full py-4 text-sm font-bold opacity-50 hover:opacity-100 transition-opacity">
              Xem tất cả đề thi
            </button>
          </div>

          <div className="bg-[#141414] text-[#E4E3E0] p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-serif italic mb-4">Tạo đề thi bằng AI</h3>
              <p className="text-sm opacity-70 mb-8 leading-relaxed">Hệ thống sẽ tự động chọn lọc câu hỏi từ ngân hàng dựa trên ma trận kiến thức bạn yêu cầu.</p>
              <button 
                onClick={() => {
                  setIsAIGeneration(true);
                  setShowCreateModal(true);
                }}
                className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all"
              >
                <BrainCircuit size={20} /> Bắt đầu ngay
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-2xl rounded-full -mr-16 -mt-16"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
