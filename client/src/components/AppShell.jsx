import { useEffect, useRef, useState } from 'react';
import { Bell, BriefcaseBusiness, ChartNoAxesCombined, CircleUserRound, LayoutDashboard, LogOut, PanelLeftClose, UserRound } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationApi, queryKeys } from '../api/queries.js';
import { useAuthStore } from '../store/authStore.js';
import { formatDate, cx } from '../utils/format.js';
import ErrorBanner from './ErrorBanner.jsx';

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'My profile', icon: UserRound },
  { to: '/internships', label: 'Explore roles', icon: BriefcaseBusiness },
  { to: '/tracker', label: 'Application tracker', icon: PanelLeftClose },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined }
];

export default function AppShell() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const bellRef = useRef(null);
  const notificationQuery = useQuery({ queryKey: queryKeys.notifications, queryFn: notificationApi.list });
  const notifications = notificationQuery.data?.notifications || [];
  const unreadCount = notifications.filter((item) => !item.read).length;
  const markRead = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
  });

  useEffect(() => {
    function onPointerDown(event) {
      if (!bellRef.current?.contains(event.target)) setNotificationsOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setNotificationsOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  const navLink = ({ isActive }) => cx(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition',
    isActive ? 'bg-moss text-white shadow-sm' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'
  );

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-ink/10 bg-white px-4 py-6 lg:flex lg:flex-col">
        <NavLink to="/" className="flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-moss text-lg font-black text-white">C</span>
          <span><span className="block font-black leading-tight">CareerPilot</span><span className="text-[10px] font-bold uppercase tracking-[.15em] text-ink/45">AI career studio</span></span>
        </NavLink>
        <p className="mb-2 mt-10 px-3 text-[10px] font-black uppercase tracking-[.16em] text-ink/35">Workspace</p>
        <nav className="space-y-1">
          {navigation.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={navLink}><Icon size={18} /><span>{label}</span></NavLink>)}
        </nav>
        <div className="mt-auto rounded-xl bg-paper p-4">
          <div className="flex items-center gap-2"><CircleUserRound size={17} className="text-moss" /><p className="truncate text-sm font-bold">{user?.name || 'Candidate'}</p></div>
          <p className="mt-1 truncate text-xs text-ink/45">{user?.email}</p>
          <button onClick={signOut} className="mt-4 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-bold text-ink/55 hover:bg-white hover:text-coral"><LogOut size={16} />Sign out</button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/90 px-4 backdrop-blur-md sm:px-7">
          <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between gap-3">
            <NavLink to="/" className="flex items-center gap-2 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-moss font-black text-white">C</span><span className="font-black">CareerPilot</span>
            </NavLink>
            <div className="hidden sm:block">
              <p className="text-sm font-bold">{user?.name ? `Welcome back, ${user.name.split(' ')[0]}` : 'Welcome back'}</p>
              <p className="text-xs text-ink/45">Your next opportunity starts here.</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div ref={bellRef} className="relative">
                <button aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)} className="relative grid h-10 w-10 place-items-center rounded-xl border border-ink/10 bg-white text-ink/70 hover:bg-paper">
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-black text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 top-12 z-50 w-[min(90vw,380px)] overflow-hidden rounded-xl border border-ink/10 bg-white shadow-soft">
                    <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3"><h2 className="font-black">Notifications</h2><span className="text-xs text-ink/45">{unreadCount} unread</span></div>
                    <div className="max-h-[min(65vh,460px)] overflow-y-auto">
                      {notificationQuery.isLoading ? <p className="p-5 text-sm text-ink/50">Loading notifications…</p>
                        : notificationQuery.error ? <ErrorBanner error={notificationQuery.error} className="m-3" />
                          : notifications.length === 0 ? <p className="p-5 text-sm text-ink/50">You’re all caught up.</p>
                            : notifications.slice(0, 30).map((notification) => (
                              <button key={notification._id} onClick={() => !notification.read && markRead.mutate(notification._id)} className={cx('block w-full border-b border-ink/5 px-4 py-3 text-left hover:bg-paper', !notification.read && 'bg-moss/[0.035]')}>
                                <span className="flex items-center justify-between gap-2"><span className="text-sm font-extrabold">{notification.title}</span>{!notification.read && <span className="h-2 w-2 rounded-full bg-moss" />}</span>
                                <span className="mt-1 block text-xs leading-relaxed text-ink/65">{notification.message}</span>
                                <span className="mt-2 block text-[10px] text-ink/40">{formatDate(notification.createdAt)}</span>
                              </button>
                            ))}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={signOut} aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-xl border border-ink/10 bg-white text-ink/60 hover:text-coral lg:hidden"><LogOut size={17} /></button>
              <div className="hidden h-10 w-10 place-items-center rounded-full bg-moss/10 text-sm font-black text-moss sm:grid">{(user?.name || 'C').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8"><Outlet /></main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ink/10 bg-white/95 px-1 py-2 backdrop-blur lg:hidden">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex flex-col items-center gap-1 px-1 py-1 text-[10px] font-bold', isActive ? 'text-moss' : 'text-ink/45')}>
            <Icon size={19} /><span className="max-w-full truncate">{label === 'Application tracker' ? 'Tracker' : label === 'Explore roles' ? 'Explore' : label === 'My profile' ? 'Profile' : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
