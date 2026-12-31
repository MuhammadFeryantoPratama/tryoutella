import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Calculator, LineChart, LayoutGrid, LogOut, ShieldCheck, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const studentTabs = [
    { to: '/', label: 'Tryout TO1–TO9', icon: LayoutGrid },
    { to: '/rangkuman', label: 'Rangkuman', icon: BookOpen },
    { to: '/kalkulator', label: 'Kalkulator IRT', icon: Calculator },
    { to: '/grafik', label: 'Grafik Skor', icon: LineChart },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#EEDCE3] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={user?.role === 'admin' ? '/admin' : '/'} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCEAF1] text-[#B81D64]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold text-[#2D1B2E]">Tryout Bu Ella</div>
            <div className="text-[11px] font-medium text-[#6F5A6A]">UTBK-SNBT 2027</div>
          </div>
        </Link>

        {user?.role !== 'admin' && (
          <nav className="hidden items-center gap-1 rounded-full bg-[#FAF4F6] p-1 md:flex">
            {studentTabs.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#B81D64] text-white shadow-sm'
                      : 'text-[#6F5A6A] hover:bg-[#FCEAF1] hover:text-[#B81D64]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {user?.role === 'admin' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEAF1] px-3 py-1.5 text-xs font-bold text-[#B81D64]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin: {user.name}
            </span>
          )}
          {user?.role !== 'admin' && (
            <div className="hidden items-center gap-2 rounded-full border border-[#EEDCE3] bg-[#FAF4F6] px-3 py-1 text-xs font-semibold text-[#2D1B2E] sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B81D64] text-[10px] font-bold text-white">
                {user?.name?.charAt(0) || 'S'}
              </span>
              {user?.name}
            </div>
          )}
          <ThemeToggle />
          <button
            onClick={handleLogout}
            title="Keluar"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EEDCE3] text-[#6F5A6A] transition hover:bg-[#FCEAF1] hover:text-[#B81D64]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile bottom-style tab strip */}
      {user?.role !== 'admin' && (
        <nav className="flex items-center justify-around border-t border-[#EEDCE3] bg-white px-2 py-1.5 md:hidden">
          {studentTabs.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-semibold ${
                  active ? 'text-[#B81D64]' : 'text-[#6F5A6A]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
