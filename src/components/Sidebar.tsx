import { useLayoutEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen, CalendarDays, ChevronLeft, ChevronRight, ClipboardCheck, ClipboardList,
  LayoutDashboard, ListTodo, Megaphone, ShieldCheck, X, type LucideIcon,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useMe } from '@/hooks/useMe';
import { initials } from '@/utils/format';
import { BrandMark } from './BrandMark';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  permission?: string;
  roles?: string[];
}

const GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Menu utama',
    items: [
      { to: '/beranda', label: 'Beranda', icon: LayoutDashboard, permission: 'profile.view' },
      { to: '/tugas', label: 'Tugas & PR', icon: ListTodo, permission: 'task.view' },
      { to: '/praktikum', label: 'Jadwal Kuliah', icon: CalendarDays, permission: 'schedule.view' },
      { to: '/matkul', label: 'Mata Kuliah', icon: BookOpen, permission: 'course.view' },
      { to: '/pengumuman', label: 'Pengumuman', icon: Megaphone, permission: 'announcement.view' },
    ],
  },
  {
    label: 'Pengajar',
    items: [
      { to: '/dosen/tugas', label: 'Broadcast Tugas', icon: ClipboardList, permission: 'task.create', roles: ['dosen', 'admin'] },
      { to: '/dosen/matkul', label: 'Kelola Matkul', icon: BookOpen, permission: 'course.create', roles: ['dosen', 'admin'] },
      { to: '/dosen/jadwal', label: 'Kelola Jadwal', icon: CalendarDays, permission: 'schedule.create', roles: ['dosen', 'admin'] },
      { to: '/dosen/penilaian', label: 'Penilaian', icon: ClipboardCheck, permission: 'task.grade', roles: ['dosen', 'admin'] },
    ],
  },
  {
    label: 'Administrasi',
    items: [
      { to: '/admin', label: 'Halaman Admin', icon: ShieldCheck, permission: 'role.manage', roles: ['admin'] },
    ],
  },
];

export function Sidebar({
  collapsed,
  mobileOpen,
  onToggle,
  onCloseMobile,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onCloseMobile: () => void;
}) {
  const { data: user } = useMe();
  const location = useLocation();
  const asideRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const visible = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      (!item.permission || user?.permissions.includes(item.permission)) &&
      (!item.roles || (user && item.roles.includes(user.role)))),
  })).filter((group) => group.items.length > 0);

  const navKey = visible.map((group) => group.items.map((item) => item.to).join(',')).join('|');
  const footerTitle = user?.role === 'admin'
    ? 'Administrator'
    : user?.role === 'dosen'
      ? 'Pengajar'
      : `Semester ${user?.semesterCode ?? '—'}`;
  const footerSubtitle = user?.role === 'mahasiswa' ? user.className ?? 'Kelas belum diisi' : user?.major ?? '';
  const roleLabel = user?.role === 'admin' ? 'Administrator' : user?.role === 'dosen' ? 'Dosen' : 'Mahasiswa';
  const identity = user?.role === 'mahasiswa' ? user.className : user?.major;
  const profileMeta = [user?.nimOrNidn, identity].filter(Boolean).join(' · ') || roleLabel;

  // Indikator aktif meluncur ke menu yang sedang dibuka.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;

    const active = nav.querySelector<HTMLElement>('.nav-item--active');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!active) {
      gsap.to(pill, { opacity: 0, duration: reduce ? 0 : .2 });
      return;
    }

    const navBox = nav.getBoundingClientRect();
    const activeBox = active.getBoundingClientRect();
    const top = activeBox.top - navBox.top + nav.scrollTop;
    const height = activeBox.height;

    if (reduce) {
      gsap.set(pill, { y: top, height, opacity: 1 });
      return;
    }

    gsap.to(pill, {
      y: top,
      height,
      opacity: 1,
      duration: .45,
      ease: 'power3.out',
      overwrite: true,
    });
  }, [location.pathname, collapsed, navKey]);

  // Animasi masuk untuk profil dan grup menu.
  useLayoutEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.sidebar__group', {
        opacity: 0,
        x: -8,
        duration: .45,
        stagger: .07,
        delay: .06,
        ease: 'power2.out',
      });
    }, aside);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} aria-hidden />}
      <aside
        ref={asideRef}
        className={`sidebar sidebar--premium${collapsed ? ' sidebar--collapsed' : ''}${mobileOpen ? ' sidebar--open' : ''}`}
        id="primary-navigation"
        aria-label="Navigasi utama"
      >
        <div className="sidebar__brand">
          <NavLink to="/beranda" className="sidebar__brand-link" onClick={onCloseMobile}>
            <BrandMark size={38} />
            <div className="sidebar__brand-text">
              <div className="sidebar__brand-name">Kuliahku</div>
              <div className="sidebar__brand-sub">Study manager</div>
            </div>
          </NavLink>
          <button type="button" className="sidebar__mobile-close" onClick={onCloseMobile} aria-label="Tutup menu">
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          className="sidebar__handle"
          onClick={onToggle}
          aria-label={collapsed ? 'Perbesar sidebar' : 'Perkecil sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Perbesar sidebar' : 'Perkecil sidebar'}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>

        <NavLink
          to="/profil"
          className="sidebar-profile"
          onClick={onCloseMobile}
          title={collapsed ? (user?.fullName ?? 'Profil') : undefined}
        >
          <span className="sidebar-profile__avatar" aria-hidden>{initials(user?.fullName ?? '?')}</span>
          <span className="sidebar-profile__body">
            <span className="sidebar-profile__name">{user?.fullName ?? 'Pengguna'}</span>
            <span className="sidebar-profile__meta">{profileMeta}</span>
          </span>
          <ChevronRight size={14} className="sidebar-profile__chevron" aria-hidden />
        </NavLink>

        <nav className="sidebar__nav" ref={navRef}>
          <span className="nav-active-pill" ref={pillRef} aria-hidden />
          {visible.map((group) => (
            <div className="sidebar__group" key={group.label}>
              <div className="sidebar__group-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/admin'}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}
                  >
                    <Icon size={19} aria-hidden />
                    <span className="nav-item__label">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar__footer sidebar__footer--premium">
          <div className="sidebar-semester" title={collapsed ? footerTitle : undefined}>
            <span className="sidebar-semester__dot" aria-hidden />
            <span className="sidebar-semester__text">
              <strong>{footerTitle}</strong>
              {footerSubtitle && <small>{footerSubtitle}</small>}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
