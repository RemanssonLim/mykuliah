import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, ChevronDown, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import { authService } from '@/services/authService';
import type { AuthUser } from '@/types';
import { initials } from '@/utils/format';
import { toast } from 'sonner';
import { ThemeToggle } from './ThemeToggle';

export function Topbar({
  mobileMenuOpen,
  onToggleMenu,
}: {
  mobileMenuOpen: boolean;
  onToggleMenu: () => void;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user } = useQuery<AuthUser>({ queryKey: ['me'], queryFn: authService.me, staleTime: Infinity });
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const logout = async () => {
    try {
      await authService.logout();
      queryClient.clear();
      navigate('/login', { replace: true });
      toast.success('Anda telah logout.');
    } catch {
      toast.error('Gagal logout. Coba lagi.');
    }
  };

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onToggleMenu}
        aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
        aria-expanded={mobileMenuOpen}
        aria-controls="primary-navigation"
      >
        {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
      </button>
      <form
        className="topbar__search"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(`/tugas?q=${encodeURIComponent(term.trim())}`);
        }}
      >
        <Search size={17} aria-hidden />
        <label className="sr-only" htmlFor="global-search">Cari tugas</label>
        <input id="global-search" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Cari tugas…" />
        {term && <button type="button" className="topbar__search-clear" onClick={() => setTerm('')} aria-label="Hapus keyword"><X size={14} /></button>}
      </form>

      <div className="topbar__actions">
        <ThemeToggle />
        <button className="icon-btn" onClick={() => navigate('/pengumuman')} aria-label="Lihat pengumuman" title="Pengumuman">
          <Bell size={18} />
        </button>
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button className="topbar__user" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu">
            <span className="avatar">{user ? initials(user.fullName) : 'K'}</span>
            <span className="hide-mobile">
              <span className="topbar__user-name" style={{ display: 'block' }}>{user?.fullName ?? 'Pengguna'}</span>
              <span className="topbar__user-role" style={{ display: 'block' }}>{user?.role}</span>
            </span>
            <ChevronDown size={15} className="muted hide-mobile" />
          </button>
          {open && (
            <div className="card" role="menu" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 210, padding: 8, zIndex: 50, boxShadow: 'var(--shadow-lg)' }}>
              <button role="menuitem" className="nav-item" onClick={() => { setOpen(false); navigate('/profil'); }}>
                <UserRound size={17} /> <span className="nav-item__label">Profil saya</span>
              </button>
              <button role="menuitem" className="nav-item" onClick={logout}>
                <LogOut size={17} /> <span className="nav-item__label">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
