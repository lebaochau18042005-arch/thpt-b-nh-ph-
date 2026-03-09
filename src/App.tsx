import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  BarChart3, 
  Users, 
  Settings, 
  LogOut,
  GraduationCap,
  PlusCircle,
  Trophy,
  Clock,
  ChevronRight,
  BrainCircuit,
  Target,
  Mail,
  Lock,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from './types';

// Components
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import AdminPanel from './components/AdminPanel';
import PracticeView from './components/PracticeView';
import ExamView from './components/ExamView';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [authData, setAuthData] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleAuth = async (e: any) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/login' : '/api/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authData)
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
    } else {
      alert(data.error);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#E4E3E0]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <BrainCircuit className="w-12 h-12 text-[#141414]" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#E4E3E0] p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white rounded-[2.5rem] p-12 border border-[#141414]/5 shadow-xl"
        >
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-[#141414] rounded-[1.25rem] flex items-center justify-center mb-6">
              <BrainCircuit className="text-[#E4E3E0] w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold font-serif italic">GeoMaster AI</h1>
            <p className="text-sm opacity-50 mt-2 tracking-widest uppercase">Địa lí 12</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase opacity-40 ml-4">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                  <input 
                    type="text" 
                    required
                    className="w-full pl-12 pr-4 py-4 bg-[#E4E3E0]/30 rounded-2xl focus:outline-none focus:ring-2 ring-[#141414]/10 transition-all"
                    placeholder="Nguyễn Văn A"
                    value={authData.name}
                    onChange={e => setAuthData({...authData, name: e.target.value})}
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase opacity-40 ml-4">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                <input 
                  type="email" 
                  required
                  className="w-full pl-12 pr-4 py-4 bg-[#E4E3E0]/30 rounded-2xl focus:outline-none focus:ring-2 ring-[#141414]/10 transition-all"
                  placeholder="name@example.com"
                  value={authData.email}
                  onChange={e => setAuthData({...authData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase opacity-40 ml-4">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                <input 
                  type="password" 
                  required
                  className="w-full pl-12 pr-4 py-4 bg-[#E4E3E0]/30 rounded-2xl focus:outline-none focus:ring-2 ring-[#141414]/10 transition-all"
                  placeholder="••••••••"
                  value={authData.password}
                  onChange={e => setAuthData({...authData, password: e.target.value})}
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-5 bg-[#141414] text-[#E4E3E0] rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
            >
              {isLogin ? 'Đăng nhập' : 'Đăng ký'}
            </button>
          </form>

          <div className="mt-10 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
            >
              {isLogin ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Đăng nhập'}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return user.role === 'student' ? <StudentDashboard user={user} /> : <TeacherDashboard user={user} />;
      case 'practice':
        return <PracticeView user={user} />;
      case 'exams':
        return <ExamView user={user} />;
      case 'admin':
        return <AdminPanel user={user} />;
      default:
        return <StudentDashboard user={user} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#E4E3E0] text-[#141414] font-sans">
      {/* Sidebar */}
      <aside className="w-72 border-r border-[#141414]/10 flex flex-col p-8">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-12 bg-[#141414] rounded-2xl flex items-center justify-center shadow-lg">
            <BrainCircuit className="text-[#E4E3E0] w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-serif italic leading-none">GeoMaster</h1>
            <p className="text-[10px] font-mono uppercase tracking-widest opacity-40 mt-1">Địa lí 12</p>
          </div>
        </div>

        <nav className="flex-1 space-y-3">
          <NavItem 
            icon={<LayoutDashboard size={22} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={<BookOpen size={22} />} 
            label="Luyện tập" 
            active={activeTab === 'practice'} 
            onClick={() => setActiveTab('practice')} 
          />
          <NavItem 
            icon={<FileText size={22} />} 
            label="Thi thử" 
            active={activeTab === 'exams'} 
            onClick={() => setActiveTab('exams')} 
          />
          {user.role === 'admin' && (
            <NavItem 
              icon={<Settings size={22} />} 
              label="Hệ thống" 
              active={activeTab === 'admin'} 
              onClick={() => setActiveTab('admin')} 
            />
          )}
        </nav>

        <div className="mt-auto pt-8 border-t border-[#141414]/10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[#141414]/5 flex items-center justify-center">
              <UserIcon size={20} className="opacity-60" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{user.name}</p>
              <p className="text-[10px] opacity-40 uppercase tracking-widest">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-20 border-bottom border-[#141414]/10 flex items-center justify-between px-10 bg-[#E4E3E0]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] opacity-40">
              {activeTab}
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-1.5 bg-white rounded-full border border-[#141414]/5 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold uppercase tracking-wider">2025 Exam Season</span>
            </div>
          </div>
        </header>

        <div className="p-10 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group ${
        active 
          ? 'bg-[#141414] text-[#E4E3E0] shadow-lg shadow-[#141414]/20' 
          : 'hover:bg-[#141414]/5 opacity-50 hover:opacity-100'
      }`}
    >
      <span className={`${active ? 'text-[#E4E3E0]' : 'text-[#141414]'} transition-colors`}>
        {icon}
      </span>
      <span className="font-bold text-sm tracking-wide">{label}</span>
      {active && (
        <motion.div layoutId="active-pill" className="ml-auto">
          <ChevronRight size={18} className="opacity-40" />
        </motion.div>
      )}
    </button>
  );
}
