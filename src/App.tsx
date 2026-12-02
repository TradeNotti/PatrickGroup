import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './state/useAuth';
import { RoleProvider } from './state/role';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { Sidebar } from './components/Sidebar';
import { HomeScreen } from './components/HomeScreen';
import { CreditScreen } from './components/CreditScreen';
import { MoreScreen } from './components/MoreScreen';
import { EntryOverlay } from './components/EntryOverlay';
import { LoginScreen } from './components/LoginScreen';
import type { ModuleKey, Range, Tab } from './types';
import type { RoleLabel } from './state/role';

const queryClient = new QueryClient();

const ROLES: { label: RoleLabel; greet: string }[] = [
  { label: 'Owner', greet: 'Patrick' },
  { label: 'Manager', greet: 'Manager' },
];

function AppShell() {
  const { authed, loading, checkError, refetch, logout } = useAuth();
  const [dark, setDark] = useState(false);
  const [roleIdx, setRoleIdx] = useState(0);
  const [tab, setTab] = useState<Tab>('home');
  const [module, setModule] = useState<ModuleKey | null>(null);
  const [range, setRange] = useState<Range>('week');
  const [showEntry, setShowEntry] = useState(false);

  const role = ROLES[roleIdx];
  const acc = 'var(--color-accent)';
  const mut = 'color-mix(in srgb, var(--color-text) 45%, transparent)';

  function goTab(next: Tab) {
    setTab(next);
    setModule(null);
  }

  function goModule(m: ModuleKey) {
    setTab('more');
    setModule(m);
  }

  const darkLabel = dark ? 'Light' : 'Dark';
  const onToggleDark = () => setDark((d) => !d);
  const onCycleRole = () => setRoleIdx((i) => (i + 1) % ROLES.length);

  // Not signed in yet (or still checking / unreachable): a single centered
  // card works everywhere, phone through desktop, the way a login page
  // normally does — no nav chrome to show yet either way.
  if (loading || checkError || !authed) {
    return (
      <div className={dark ? 'pa-app pa-dark' : 'pa-app'}>
        <div className="pa-frame">
          <TopBar darkLabel={darkLabel} onToggleDark={onToggleDark} roleLabel={role.label} onCycleRole={onCycleRole} showLogo={false} />
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
            {loading ? (
              <div style={{ padding: 24, fontSize: 13, color: 'color-mix(in srgb, var(--color-text) 55%, transparent)' }}>Loading…</div>
            ) : checkError ? (
              <div style={{ padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16, marginBottom: 6 }}>Couldn't reach the server</div>
                <div style={{ fontSize: 13, color: 'color-mix(in srgb, var(--color-text) 55%, transparent)', marginBottom: 14 }}>{checkError}</div>
                <button onClick={() => refetch()} className="btn btn-secondary">Retry</button>
              </div>
            ) : (
              <LoginScreen />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Signed in: a real responsive shell — full-bleed with a bottom tab bar
  // on a phone, a persistent sidebar (like a desktop web app) on tablet and
  // up, instead of just shrinking the phone layout into a floating card.
  return (
    <div className={dark ? 'pa-app pa-authed pa-dark' : 'pa-app pa-authed'}>
      <Sidebar
        tab={tab}
        module={module}
        darkLabel={darkLabel}
        onToggleDark={onToggleDark}
        roleLabel={role.label}
        onCycleRole={onCycleRole}
        goHome={() => goTab('home')}
        goCredit={() => goTab('credit')}
        goModule={goModule}
        onSignOut={() => logout.mutate()}
      />
      <div className="pa-main">
        <div className="pa-mobile-only">
          <TopBar darkLabel={darkLabel} onToggleDark={onToggleDark} roleLabel={role.label} onCycleRole={onCycleRole} />
        </div>

        <div className="pa-content">
          <div className="pa-page">
            <RoleProvider role={role.label}>
              {tab === 'home' && <HomeScreen range={range} setRange={setRange} onOpenEntry={() => setShowEntry(true)} />}
              {tab === 'credit' && <CreditScreen />}
              {tab === 'more' && (
                <MoreScreen
                  module={module}
                  setModule={setModule}
                  goCredit={() => goTab('credit')}
                  onOpenEntry={() => setShowEntry(true)}
                  onSignOut={() => logout.mutate()}
                />
              )}
            </RoleProvider>
          </div>
        </div>

        <div className="pa-mobile-only">
          <BottomNav
            homeColor={tab === 'home' ? acc : mut}
            creditColor={tab === 'credit' ? acc : mut}
            moreColor={tab === 'more' ? acc : mut}
            goHome={() => goTab('home')}
            goCredit={() => goTab('credit')}
            goMore={() => goTab('more')}
          />
        </div>

        <RoleProvider role={role.label}>
          <EntryOverlay open={showEntry} onClose={() => setShowEntry(false)} />
        </RoleProvider>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}
