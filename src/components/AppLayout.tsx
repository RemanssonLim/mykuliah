import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { gsap } from 'gsap';
import { SIDEBAR_KEY, storage } from '@/utils/storage';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const LABELS: Record<string, string> = {
  beranda: 'Beranda',
  tugas: 'Tugas & PR',
  praktikum: 'Jadwal Kuliah',
  matkul: 'Mata Kuliah',
  pengumuman: 'Pengumuman',
  profil: 'Profil',
  dosen: 'Pengajar',
  admin: 'Admin',
};

const PATH_LABELS: Record<string, string> = {
  '/dosen/tugas': 'Broadcast Tugas',
  '/dosen/matkul': 'Kelola Matkul',
  '/dosen/jadwal': 'Kelola Jadwal',
  '/dosen/penilaian': 'Penilaian',
};

export function AppLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => storage.get<boolean>(SIDEBAR_KEY, false));
  const [mobileOpen, setMobileOpen] = useState(false);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Transisi halaman hanya fade tipis agar tidak terasa kaku.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tween = gsap.fromTo(page, { opacity: 0 }, {
      opacity: 1,
      duration: .28,
      ease: 'power1.out',
      clearProps: 'opacity',
    });

    return () => { tween.kill(); };
  }, [location.pathname]);

  const segments = location.pathname.split('/').filter(Boolean);
  const first = segments[0] ?? 'beranda';
  const path = `/${segments.join('/')}`;
  const isDetail = segments[0] === 'tugas' && segments.length > 1;
  const currentLabel = isDetail ? 'Detail Tugas' : PATH_LABELS[path] ?? LABELS[first] ?? first;

  const toggle = () => {
    setCollapsed((value) => {
      storage.set(SIDEBAR_KEY, !value);
      return !value;
    });
  };

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={toggle}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`main${collapsed ? ' main--collapsed' : ''}`}>
        <Topbar
          mobileMenuOpen={mobileOpen}
          onToggleMenu={() => setMobileOpen((value) => !value)}
        />
        <main className="page" ref={pageRef}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/beranda">Kuliahku</Link>
            <ChevronRight size={13} />
            {segments.length > 1 && <span>{LABELS[first] ?? first}</span>}
            {segments.length > 1 && <ChevronRight size={13} />}
            <span aria-current="page">{currentLabel}</span>
          </nav>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
