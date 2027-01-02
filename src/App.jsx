import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import {
  Shield, Users, BookOpen, CalendarCheck, LogOut, Menu, X,
  Eye, EyeOff, Lock, KeyRound, CheckCircle2, School,
  GraduationCap, ClipboardList, BarChart3, MessageCircle,
  Bell, Search, Plus, Building2, Activity, Award, Trash2
} from 'lucide-react';

// --- KONSTANTA 4 ROLE & DATA AWAL ---
const ROLES = [
  {
    id: 'operator_sekolah',
    label: 'Operator Sekolah',
    desc: 'Akses pengelolaan operasional sekolah',
    badge: 'bg-sky-100 text-sky-800 border border-sky-200'
  },
  {
    id: 'kepala_sekolah',
    label: 'Kepala Sekolah',
    desc: 'Pengawasan dan pengelolaan sekolah',
    badge: 'bg-amber-100 text-amber-800 border border-amber-200'
  },
  {
    id: 'guru_kelas',
    label: 'Guru Kelas',
    desc: 'Wali kelas dan pembelajaran',
    badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200'
  },
  {
    id: 'guru_mapel',
    label: 'Guru Mata Pelajaran',
    desc: 'Pengampu mata pelajaran',
    badge: 'bg-teal-100 text-teal-800 border border-teal-200'
  }
];

const INITIAL_USERS = [
  { id: 4, name: 'Siti Rahmawati, S.Kom.', username: 'operator.pekayon2', email: 'operator@sdnpekayon2.sch.id', school: 'SDN Pekayon II', role: 'operator', status: 'Aktif', lastLogin: 'Baru saja' },
  { id: 3, name: 'H. Ahmad Suryadi, S.Pd.', username: 'kepsek.pekayon2', email: 'kepsek@sdnpekayon2.sch.id', school: 'SDN Pekayon II', role: 'kepsek', status: 'Aktif', lastLogin: '1 jam lalu' },
  { id: 5, name: 'Budi Santoso, S.Pd.', username: 'guru.kelas4a', email: 'budi@sdnpekayon2.sch.id', school: 'SDN Pekayon II', role: 'guru_kelas', status: 'Aktif', lastLogin: '30 mnt lalu' },
  { id: 6, name: 'Rina Marlina, S.Pd.I.', username: 'guru.pai', email: 'rina@sdnpekayon2.sch.id', school: 'SDN Pekayon II', role: 'guru_mapel', status: 'Aktif', lastLogin: '3 jam lalu' },
];

const INITIAL_AUDIT_LOGS = [
  { id: 1, user: 'Siti Rahmawati, S.Kom.', role: 'Operator Sekolah', school: 'SDN Pekayon II', action: 'Inisialisasi arsitektur RBAC & Multi-Tenant', time: 'Hari ini, 08:00', status: 'Berhasil' },
  { id: 2, user: 'H. Ahmad Suryadi, S.Pd.', role: 'Kepala Sekolah', school: 'SDN Pekayon II', action: 'Memeriksa kelengkapan profil SDN Pekayon II', time: 'Hari ini, 08:15', status: 'Berhasil' },
];

function SchoolIllustration() {
  return (
    <div className="relative w-full max-w-md mx-auto flex flex-col items-center">
      <div className="absolute -top-4 -left-4 w-12 h-12 bg-amber-300 rounded-2xl rotate-12 flex items-center justify-center shadow-lg border border-amber-200">
        <Award className="w-6 h-6 text-emerald-900" />
      </div>
      <div className="absolute top-6 -right-2 w-12 h-12 bg-emerald-400 rounded-full flex items-center justify-center shadow-lg border border-emerald-200">
        <BookOpen className="w-6 h-6 text-white" />
      </div>
      <svg viewBox="0 0 360 285" className="w-full h-auto drop-shadow-2xl" xmlns="http://www.w3.org/2000/svg">
        <circle cx="180" cy="145" r="126" fill="#FEF9C3" opacity="0.9" />
        <ellipse cx="180" cy="232" rx="134" ry="26" fill="#10B981" />
        <rect x="116" y="108" width="128" height="108" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <rect x="116" y="186" width="128" height="30" fill="#047857" />
        <polygon points="104,112 180,68 256,112" fill="#DC2626" />
        <rect x="134" y="102" width="92" height="20" rx="5" fill="#065F46" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="180" y="115.5" textAnchor="middle" fill="#FEF08A" fontSize="9.5" fontWeight="bold">SDN PEKAYON II</text>
        <path d="M161 216 v-36 a19 19 0 0 1 38 0 v36 z" fill="#92400E" stroke="#FDE68A" strokeWidth="2" />
        <rect x="70" y="255" width="220" height="25" rx="12.5" fill="#065F46" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="180" y="271.5" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="bold">SIM-TEACH • KAB. TANGERANG</text>
      </svg>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('guru_kelas');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [modalMessage, setModalMessage] = useState(null);
  const loadUsers = async () => {
    if (!currentUser?.school_id) return;
    
    setUsersLoading(true);
    setUsersError('');
    
    try {
      const { data, error } = await supabase
        .from('school_memberships')
        .select(`
        user_id,
        school_id,
        role,
        profiles (
          id,
          full_name,
          email,
          is_active
        )
      `)
      .eq('school_id', currentUser.school_id);

    if (error) throw error;

    const formattedUsers = (data || []).map((item) => ({
      id: item.user_id,
      name: item.profiles?.full_name || item.profiles?.email || 'Tanpa nama',
      email: item.profiles?.email || '',
      role: item.role,
      status: item.profiles?.is_active ? 'Aktif' : 'Tidak Aktif',
    }));

    setUsers(formattedUsers);
  } catch (error) {
    setUsersError(error.message || 'Gagal mengambil data pengguna.');
  } finally {
    setUsersLoading(false);
  }
};
  const handleCreateUser = async () => {
  if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword) {
    setModalMessage({
      title: 'Data Belum Lengkap',
      body: 'Nama, email, dan kata sandi wajib diisi.',
    });
    return;
  }

  if (newUserPassword.length < 12) {
    setModalMessage({
      title: 'Kata Sandi Tidak Valid',
      body: 'Kata sandi harus terdiri dari minimal 12 karakter.',
    });
    return;
  }

  setSavingUser(true);

  try {
    const { data, error } = await supabase.functions.invoke(
      'create-school-user',
      {
        body: {
          full_name: newUserName.trim(),
          email: newUserEmail.trim().toLowerCase(),
          password: newUserPassword,
          role: newUserRole,
        },
      }
    );

    if (error) {
      let message = error.message;

      try {
        if (error.context?.json) {
          const details = await error.context.json();
          message = details.error || message;
        }
      } catch {
        // Gunakan pesan error awal jika respons tidak dapat dibaca.
      }

      throw new Error(message);
    }

    if (!data?.success) {
      throw new Error(data?.error || 'Gagal membuat akun pengguna.');
    }

    await loadUsers();

    setShowAddUserModal(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserRole('guru_kelas');

    setModalMessage({
      title: 'Berhasil',
      body: 'Akun pengguna baru berhasil dibuat dan ditambahkan ke sekolah.',
    });
  } catch (error) {
    setModalMessage({
      title: 'Gagal Menyimpan Pengguna',
      body: error.message || 'Terjadi kesalahan. Silakan coba kembali.',
    });
  } finally {
    setSavingUser(false);
  }
};
  
useEffect(() => {
  let mounted = true;

  const restoreSession = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) return;

    const userId = session.user.id;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    const { data: membership, error: membershipError } = await supabase
      .from('school_memberships')
      .select('school_id, role')
      .eq('user_id', userId)
      .single();

    if (
      profileError ||
      membershipError ||
      profile?.is_active === false ||
      !ROLES.some((r) => r.id === membership?.role)
    ) {
      await supabase.auth.signOut();
      return;
    }

    const { data: school, error: schoolError } = await supabase
      .from('schools')
      .select('id, name')
      .eq('id', membership.school_id)
      .single();

    if (schoolError || !school) {
      await supabase.auth.signOut();
      return;
    }

    if (mounted) {
      setCurrentUser({
        id: userId,
        name: profile.full_name || profile.email,
        email: session.user.email,
        school: school.name,
        school_id: school.id,
        role: membership.role,
      });
    }
  };

  restoreSession();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT' && mounted) {
      setCurrentUser(null);
    }
  });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);
  
  useEffect(() => {
    if (currentUser && activeMenu === 'users') {
    loadUsers();
    }
  }, [currentUser, activeMenu]);
  
  const handleLogin = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    setLoginError('');
    
    try {
      // 1. Verifikasi email dan password melalui Supabase Auth
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });
      
      if (authError) throw authError;

      const userId = authData.user.id;

      // 2. Ambil profil pengguna
      const { data: profile, error: profileError } =
        await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;

      if (profile.is_active === false) {
        throw new Error('Akun Anda tidak aktif. Hubungi Operator Sekolah.');
      }

      // 3. Periksa keanggotaan dan role pengguna
      const { data: membership, error: membershipError } =
        await supabase
        .from('school_memberships')
        .select('school_id, role')
        .eq('user_id', userId)
        .single();

      if (membershipError) {
        throw new Error('Hak akses sekolah tidak ditemukan.');
      }

      // 4. Pastikan role terdaftar
      const roleInfo = ROLES.find(
        (role) => role.id === membership.role
      );

      if (!roleInfo) {
        throw new Error('Role akun tidak dikenali oleh sistem.');
      }

      // 5. Ambil identitas sekolah
      const { data: school, error: schoolError } =
        await supabase
        .from('schools')
        .select('id, name')
        .eq('id', membership.school_id)
        .single();

      if (schoolError) throw schoolError;

      // 6. Masukkan identitas pengguna ke aplikasi
      setCurrentUser({
        id: userId,
        name: profile.full_name || profile.email,
        email: authData.user.email,
        school: school.name,
        school_id: school.id,
        role: membership.role,
      });

      setActiveMenu('dashboard');

    } catch (error) {
      setLoginError(
        error.message || 'Login gagal. Silakan periksa akun Anda.'
      );

      await supabase.auth.signOut();

    } finally {
      setLoading(false);
    }
};

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-100 via-yellow-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-amber-200">
          <div className="bg-gradient-to-br from-emerald-800 via-emerald-600 to-amber-500 p-8 lg:p-10 flex flex-col justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-300/25 flex items-center justify-center border border-amber-200/40">
                <GraduationCap className="w-7 h-7 text-amber-200" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-amber-100">SIM-Teach</h1>
                <p className="text-xs text-emerald-50">Smart Education • Happy Learning</p>
              </div>
            </div>
            <div className="my-6"><SchoolIllustration /></div>
            <p className="text-xs text-emerald-50/90 text-center lg:text-left">
              Sistem Informasi Manajemen Pembelajaran & Administrasi Guru SD — SDN Pekayon II, Sukadiri.
            </p>
          </div>

          <div className="p-8 lg:p-12 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 w-fit">
              <Shield className="w-3.5 h-3.5 text-amber-600" /> Portal Autentikasi Aman (RBAC)
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-3">Masuk ke SIM-Teach</h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Masuk menggunakan akun resmi SIM-Teach yang telah terdaftar.
            </p>
          
      {loginError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          {loginError}
        </div>
      )}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Pengguna
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email terdaftar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm pr-10" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-slate-400">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <button
                 type="submit"
                 disabled={loading}
                 className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-amber-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Memverifikasi akun...' : 'Masuk Sekarang'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const roleInfo = ROLES.find((r) => r.id === currentUser.role);
  const canManageUsers = [
  'operator_sekolah',
  'kepala_sekolah',
].includes(currentUser.role);
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, show: true },
    { id: 'users', label: 'Manajemen Pengguna', icon: Users, show: canManageUsers },
    { id: 'audit', label: 'Audit Log', icon: Activity, show: canManageUsers },
    { id: 'school', label: 'Profil Sekolah', icon: School, show: true },
    { id: 'learning', label: 'CP, TP, ATP & Modul', icon: BookOpen, show: true },
    { id: 'attendance', label: 'Presensi & Jurnal', icon: CalendarCheck, show: true },
    { id: 'assessments', label: 'Asesmen & Rapor', icon: ClipboardList, show: true },
    { id: 'integrations', label: 'WA & Google Sheets', icon: MessageCircle, show: canManageUsers },
  ].filter((i) => i.show);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-emerald-950 text-white flex flex-col transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm block">SIM-Teach</span>
              <span className="text-[10px] text-emerald-300 block">SDN Pekayon II</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden"><X className="w-5 h-5" /></button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveMenu(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium ${activeMenu === item.id ? 'bg-amber-400 text-emerald-950 font-bold' : 'text-emerald-100 hover:bg-emerald-900'}`}
              >
                <Icon className="w-4 h-4" /> <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-emerald-900">
          <button
            onClick={async () => {
              const { error } = await supabase.auth.signOut();
              
              if (error) {
                setLoginError('Gagal keluar dari sistem: ' + error.message);
                return;
              }
              
              setCurrentUser(null);
              setEmail('');
              setPassword('');
              setLoginError('');
              setActiveMenu('dashboard');
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-900 hover:bg-red-600 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"><Menu className="w-5 h-5" /></button>
            <h1 className="text-base font-bold text-slate-900">{navItems.find((n) => n.id === activeMenu)?.label}</h1>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${roleInfo?.badge}`}>{roleInfo?.label}</span>
        </header>

        <main className="p-4 lg:p-8 flex-1">
          {activeMenu === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-emerald-800 to-amber-500 rounded-2xl p-6 text-white shadow-lg">
                <p className="text-xs text-amber-200 font-semibold">Selamat Datang</p>
                <h2 className="text-2xl font-bold mt-1">{currentUser.name}</h2>
                <p className="text-sm text-emerald-50 mt-1">Role: <strong>{roleInfo?.label}</strong> • {currentUser.school}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Sekolah Pilot', value: 'SDN Pekayon II', icon: Building2 },
                  { label: 'Pengguna Aktif', value: users.length, icon: Users },
                  { label: 'Status RBAC', value: '4 Role', icon: Shield },
                  { label: 'Audit Log', value: auditLogs.length, icon: Activity },
                ].map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500">{s.label}</p>
                        <p className="text-xl font-bold text-slate-900 mt-1">{s.value}</p>
                      </div>
                      <Icon className="w-6 h-6 text-emerald-700" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeMenu === 'users' && canManageUsers && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm overflow-x-auto text-xs">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div className="relative w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
                  <input
                    type="text"
                    placeholder="Cari pengguna..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Pengguna
                </button>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b text-slate-600">
                    <th className="p-3">Nama</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {usersLoading ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-slate-500">
                  Memuat data pengguna dari Supabase...
                </td>
              </tr>
            ) : usersError ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-red-600">
                  Gagal memuat data: {usersError}
                </td>
              </tr>
            ) : users.filter((u) =>
              u.name.toLowerCase().includes(searchQuery.toLowerCase())
                            ).length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-slate-500">
                  Belum ada data pengguna.
                </td>
              </tr>
            ) : (
              users
              .filter((u) =>
                u.name.toLowerCase().includes(searchQuery.toLowerCase())
                     )
              .map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-bold">{u.name}</td>
                  <td className="p-3 font-mono">{u.email}</td>
                  <td className="p-3">
                    {ROLES.find((r) => r.id === u.role)?.label || u.role}
                  </td>
                  <td className="p-3 font-semibold">
                    {u.status}
                  </td>
                </tr>
              ))
            )}
                </tbody>
              </table>
            </div>
          )}

          {activeMenu !== 'dashboard' && activeMenu !== 'users' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-sm text-slate-600">
              Modul <strong>{navItems.find((n) => n.id === activeMenu)?.label}</strong> siap digunakan dan terhubung dengan repository SIM-Teach.
            </div>
          )}
        </main>
      </div>
            {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Tambah Pengguna
              </h2>

              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-500 hover:text-red-600 text-xl"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full p-3 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Masukkan email pengguna"
                  className="w-full p-3 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Role / Hak Akses
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl"
                >
                  <option value="kepala_sekolah">
                    Kepala Sekolah
                  </option>
                  <option value="guru_kelas">
                    Guru Kelas
                  </option>
                  <option value="guru_mapel">
                    Guru Mata Pelajaran
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Kata Sandi Awal
                </label>
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Minimal 12 karakter"
                  minLength={12}
                  autoComplete="new-password"
                  className="w-full p-3 border border-slate-200 rounded-xl"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Berikan kata sandi awal ini secara pribadi kepada pemilik akun.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-800">
                  Akun pengguna akan dibuat melalui proses pendaftaran
                  yang aman dan terhubung dengan Supabase.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCreateUser}
                disabled={savingUser}
                className={`w-full py-3 rounded-xl text-white font-semibold transition ${
                  savingUser
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                {savingUser ? 'Menyimpan Pengguna...' : 'Simpan Pengguna'}
              </button>

              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="w-full py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Batal
              </button>

            </div>
          </div>
        </div>
      )}
      {modalMessage && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="font-bold text-slate-900">{modalMessage.title}</h3>
            <p className="text-sm text-slate-600 mt-2">{modalMessage.body}</p>
            <button onClick={() => setModalMessage(null)} className="mt-4 w-full py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold">Tutup</button>
          </div>
        </div>
      )}
    </div>
  );
}
