import { useState, useEffect } from 'react';
import { 
  Users, 
  Database, 
  ShieldCheck, 
  AlertTriangle,
  Search,
  Settings,
  Activity,
  ShieldAlert
} from 'lucide-react';
import { User } from '../types';

export default function AdminPanel({ user }: { user: User }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]"></div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-serif italic mb-2">Quản trị hệ thống</h1>
          <p className="text-sm opacity-50 font-medium">Quản lý người dùng, cấu hình hệ thống và giám sát hoạt động.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-[#141414] text-[#E4E3E0] rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg">
            <ShieldCheck size={20} /> Cấu hình hệ thống
          </button>
        </div>
      </div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2rem] border border-[#141414]/5 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <Database size={24} />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-widest opacity-40">Cơ sở dữ liệu</p>
              <h4 className="text-xl font-bold">Hoạt động tốt</h4>
            </div>
          </div>
          <div className="w-full h-2 bg-[#E4E3E0] rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-[92%]"></div>
          </div>
          <p className="text-[10px] mt-2 opacity-40 font-mono">Dung lượng: 124MB / 1GB</p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-[#141414]/5 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-widest opacity-40">Lưu lượng API</p>
              <h4 className="text-xl font-bold">Bình thường</h4>
            </div>
          </div>
          <div className="flex items-end gap-1 h-8">
            {[40, 70, 45, 90, 65, 80, 50, 85, 60, 95].map((h, i) => (
              <div key={i} className="flex-1 bg-blue-500/20 rounded-t-sm" style={{ height: `${h}%` }}></div>
            ))}
          </div>
          <p className="text-[10px] mt-2 opacity-40 font-mono">2.4k requests / giờ</p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-[#141414]/5 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-widest opacity-40">Cảnh báo hệ thống</p>
              <h4 className="text-xl font-bold">0 Cảnh báo</h4>
            </div>
          </div>
          <p className="text-sm font-medium text-emerald-600 italic">Hệ thống đang vận hành ổn định.</p>
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-white rounded-[2.5rem] border border-[#141414]/5 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-[#141414]/5 flex items-center justify-between">
          <h3 className="text-2xl font-serif italic">Quản lý người dùng</h3>
          <div className="flex gap-3">
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" />
              <input 
                type="text" 
                placeholder="Tìm kiếm người dùng..." 
                className="pl-12 pr-6 py-3 bg-[#E4E3E0]/30 rounded-2xl text-sm focus:outline-none focus:ring-2 ring-[#141414]/10 w-64"
              />
            </div>
          </div>
        </div>
        
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#141414]/5 text-[10px] font-mono uppercase tracking-widest opacity-40">
              <th className="px-8 py-4">Người dùng</th>
              <th className="px-8 py-4">Vai trò</th>
              <th className="px-8 py-4">Lớp học</th>
              <th className="px-8 py-4">Ngày tham gia</th>
              <th className="px-8 py-4">Trạng thái</th>
              <th className="px-8 py-4">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141414]/5">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-[#141414]/5 transition-colors group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#141414] text-[#E4E3E0] rounded-xl flex items-center justify-center font-bold">
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold">{u.name}</p>
                      <p className="text-xs opacity-40">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    u.role === 'admin' ? 'bg-purple-50 text-purple-600' :
                    u.role === 'teacher' ? 'bg-blue-50 text-blue-600' :
                    'bg-emerald-50 text-emerald-600'
                  }`}>
                    {u.role === 'admin' ? 'Quản trị' : u.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}
                  </span>
                </td>
                <td className="px-8 py-6 text-sm opacity-60 font-medium">
                  {u.class_id ? `Lớp #${u.class_id}` : '—'}
                </td>
                <td className="px-8 py-6 text-sm opacity-60 font-mono">
                  {new Date(u.created_at).toLocaleDateString('vi-VN')}
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-xs font-bold text-emerald-600">Trực tuyến</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <button className="p-2 hover:bg-[#141414] hover:text-[#E4E3E0] rounded-lg transition-all">
                    <Settings size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="p-8 border-t border-[#141414]/5 flex items-center justify-between">
          <p className="text-xs opacity-40 font-medium">Hiển thị {users.length} người dùng</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[#E4E3E0]/50 rounded-lg text-xs font-bold opacity-50 cursor-not-allowed">Trước</button>
            <button className="px-4 py-2 bg-[#E4E3E0]/50 rounded-lg text-xs font-bold">Sau</button>
          </div>
        </div>
      </div>
    </div>
  );
}
