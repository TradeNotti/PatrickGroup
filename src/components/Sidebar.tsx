import nzeiLogo from '../assets/nzei-logo.png';
import { moneyM } from '../lib/format';
import { MUT_50 } from '../lib/colors';
import { useCustomers } from '../state/queries';
import { ChevronDownIcon, ThemeIcon } from './icons';
import type { ModuleKey, Tab } from '../types';

interface Props {
  tab: Tab;
  module: ModuleKey | null;
  darkLabel: string;
  onToggleDark: () => void;
  roleLabel: string;
  onCycleRole: () => void;
  goHome: () => void;
  goCredit: () => void;
  goModule: (m: ModuleKey) => void;
  onSignOut: () => void;
}

const MODULE_ITEMS: { key: ModuleKey; label: string }[] = [
  { key: 'sales', label: 'Sales' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'distribution', label: 'Distribution' },
  { key: 'production', label: 'Production' },
  { key: 'purchasing', label: 'Purchasing' },
  { key: 'finance', label: 'Finance' },
];

function NavButton({ label, active, onClick, stat }: { label: string; active: boolean; onClick: () => void; stat?: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2,
        width: '100%', textAlign: 'left', padding: '9px 12px', cursor: 'pointer',
        background: active ? 'var(--color-accent-100)' : 'none',
        border: 'none', borderRadius: 'var(--radius-sm)',
        color: active ? 'var(--color-accent-800)' : 'inherit',
      }}
    >
      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14 }}>{label}</span>
      {stat && <span style={{ fontSize: 11, color: active ? 'var(--color-accent-700)' : MUT_50 }}>{stat}</span>}
    </button>
  );
}

export function Sidebar({ tab, module, darkLabel, onToggleDark, roleLabel, onCycleRole, goHome, goCredit, goModule, onSignOut }: Props) {
  const { data: customers } = useCustomers();
  const owed = (customers ?? []).reduce((a, c) => a + (c.balance > 0 ? c.balance : 0), 0);

  return (
    <aside className="pa-sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 22, padding: '0 4px' }}>
        <img src={nzeiLogo} alt="Nzei" style={{ height: 32, width: 'auto' }} />
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, lineHeight: 1 }}>Nzei</div>
          <div style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: MUT_50, marginTop: 3 }}>Management system</div>
        </div>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, overflowY: 'auto' }}>
        <NavButton label="Home" active={tab === 'home'} onClick={goHome} />
        <NavButton
          label="Credit"
          active={tab === 'credit'}
          onClick={goCredit}
          stat={owed > 0 ? `${moneyM(owed)} owed` : undefined}
        />
        <div style={{ height: 1, background: 'var(--color-divider)', margin: '10px 4px' }} />
        {MODULE_ITEMS.map((m) => (
          <NavButton key={m.key} label={m.label} active={tab === 'more' && module === m.key} onClick={() => goModule(m.key)} />
        ))}
      </nav>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onToggleDark}
            style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, padding: '7px 9px', background: 'var(--color-bg)', border: '1px solid var(--color-divider)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: 'inherit' }}
          >
            <ThemeIcon />
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 11, letterSpacing: '0.04em' }}>{darkLabel}</span>
          </button>
          <button
            onClick={onCycleRole}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, padding: '7px 9px', background: 'var(--color-bg)', border: '1px solid var(--color-divider)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: 'inherit' }}
          >
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 11 }}>{roleLabel}</span>
            <ChevronDownIcon />
          </button>
        </div>
        <button onClick={onSignOut} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
