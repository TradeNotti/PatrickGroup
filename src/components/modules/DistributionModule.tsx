import { useId, useState } from 'react';
import { MUT_50, MUT_55 } from '../../lib/colors';
import { todayStr } from '../../lib/format';
import { useAddDistributor, useDeleteDelivery, useDeleteDistributor, useDeliveries, useDistributors, useRecordDelivery } from '../../state/queries';
import { useRole } from '../../state/role';
import { ChevronLeftIcon, ChevronRightLgIcon, LinkIcon } from '../icons';
import { DeleteButton } from '../ui/DeleteButton';
import { FormError } from '../ui/FormError';
import { SectionLabel } from '../ui/SectionLabel';
import { TileGrid } from '../ui/TileGrid';
import { Tag } from '../ui/Tag';
import type { Distributor } from '../../types';

const STATUS_TAG: Record<string, string> = { Delivered: 'tag-neutral', 'In transit': 'tag-accent', Loading: 'tag-outline' };

function DeliveryForm({ distributorId, onSaved }: { distributorId?: number; onSaved?: () => void }) {
  const uid = useId();
  const recordDelivery = useRecordDelivery();
  const { canEdit } = useRole();
  const [route, setRoute] = useState('');
  const [driver, setDriver] = useState('');
  const [status, setStatus] = useState('In transit');
  const [date, setDate] = useState(todayStr());

  if (!canEdit) return null;

  function save() {
    if (!route.trim() || !driver.trim() || !date) return;
    recordDelivery.mutate(
      { distributorId, route: route.trim(), driver: driver.trim(), status, date },
      { onSuccess: () => { setRoute(''); setDriver(''); setStatus('In transit'); setDate(todayStr()); onSaved?.(); } },
    );
  }

  return (
    <div style={{ border: '1px solid var(--color-divider)', background: 'var(--color-surface)', padding: 12, marginBottom: 22 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-heading)', fontWeight: 600, marginBottom: 10 }}>
        Record delivery
      </div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor={`${uid}-route`}>Route</label>
          <input id={`${uid}-route`} className="input" value={route} onChange={(e) => setRoute(e.target.value)} placeholder="e.g. Dar — Central" />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor={`${uid}-driver`}>Driver</label>
          <input id={`${uid}-driver`} className="input" value={driver} onChange={(e) => setDriver(e.target.value)} placeholder="Name" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor={`${uid}-status`}>Status</label>
          <select id={`${uid}-status`} className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>In transit</option>
            <option>Delivered</option>
            <option>Loading</option>
          </select>
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor={`${uid}-date`}>Date</label>
          <input id={`${uid}-date`} className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      <FormError show={recordDelivery.isError} />
      <button onClick={save} disabled={!route.trim() || !driver.trim() || !date || recordDelivery.isPending} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
        {recordDelivery.isPending ? 'Saving…' : 'Save delivery'}
      </button>
    </div>
  );
}

function DeliveryList({ distributorId }: { distributorId?: number }) {
  const { data: deliveries } = useDeliveries(distributorId);
  const deleteDelivery = useDeleteDelivery();
  const { canEdit } = useRole();
  const list = deliveries ?? [];
  return (
    <div style={{ borderTop: '2px solid var(--color-divider)' }}>
      {list.length === 0 && <div style={{ padding: '14px 2px', fontSize: 13, color: MUT_50 }}>No deliveries recorded yet.</div>}
      {list.map((d) => (
        <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 2px', borderBottom: '1px solid var(--color-divider)' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 14 }}>{d.route}</div>
            <div style={{ fontSize: 11, color: MUT_50 }}>{d.driver} · {new Date(d.created_at).toLocaleDateString()}</div>
          </div>
          <Tag cls={STATUS_TAG[d.status] || 'tag-neutral'}>{d.status}</Tag>
          {canEdit && <DeleteButton label="delivery" onConfirm={() => deleteDelivery.mutate(d.id)} pending={deleteDelivery.isPending} failed={deleteDelivery.isError} />}
        </div>
      ))}
    </div>
  );
}

function CopyRankingLink({ token }: { token: string | null }) {
  const [copied, setCopied] = useState(false);
  const base = import.meta.env.VITE_RANKINGS_URL;

  if (!base) return null;
  if (!token) {
    return <div style={{ fontSize: 12, color: MUT_50, marginBottom: 18 }}>Ranking link not generated yet.</div>;
  }
  const rankingsBase = base;

  function copyLink() {
    navigator.clipboard.writeText(`${rankingsBase.replace(/\/+$/, '')}/d/${token}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      onClick={copyLink}
      className="btn btn-secondary"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 18 }}
    >
      <LinkIcon />
      {copied ? 'Link copied' : 'Copy ranking link'}
    </button>
  );
}

function DistributorDetail({ distributor, onBack }: { distributor: Distributor; onBack: () => void }) {
  return (
    <>
      <button
        onClick={onBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', padding: '0 0 12px', cursor: 'pointer', color: 'var(--color-accent)', fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}
      >
        <ChevronLeftIcon />Distributors
      </button>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18 }}>{distributor.name}</div>
        <div style={{ fontSize: 12, color: MUT_55, marginTop: 2 }}>
          {[distributor.territory, distributor.phone].filter(Boolean).join(' · ') || 'No territory or phone on file'}
        </div>
      </div>
      <CopyRankingLink token={distributor.access_token} />
      <DeliveryForm distributorId={distributor.id} />
      <SectionLabel margin="0 0 8px">Records</SectionLabel>
      <DeliveryList distributorId={distributor.id} />
    </>
  );
}

export function DistributionModule() {
  const uid = useId();
  const { data: distributors } = useDistributors();
  const { data: allDeliveries } = useDeliveries();
  const addDistributor = useAddDistributor();
  const deleteDistributor = useDeleteDistributor();
  const { canEdit } = useRole();
  const [selected, setSelected] = useState<Distributor | null>(null);

  const [name, setName] = useState('');
  const [territory, setTerritory] = useState('');
  const [phone, setPhone] = useState('');

  function saveDistributor() {
    if (!name.trim()) return;
    addDistributor.mutate(
      { name: name.trim(), territory: territory.trim() || undefined, phone: phone.trim() || undefined },
      { onSuccess: () => { setName(''); setTerritory(''); setPhone(''); } },
    );
  }

  if (selected) {
    return <DistributorDetail distributor={selected} onBack={() => setSelected(null)} />;
  }

  const distList = distributors ?? [];
  const deliveries = allDeliveries ?? [];
  const tiles = [
    { label: 'Distributors', value: String(distList.length) },
    { label: 'Deliveries', value: String(deliveries.length) },
    { label: 'Delivered', value: String(deliveries.filter((d) => d.status === 'Delivered').length) },
  ];

  return (
    <>
      {canEdit && (
        <div style={{ border: '1px solid var(--color-divider)', background: 'var(--color-surface)', padding: 12, marginBottom: 22 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-heading)', fontWeight: 600, marginBottom: 10 }}>
            Add distributor
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor={`${uid}-name`}>Name</label>
            <input id={`${uid}-name`} className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kariakoo Bulk Traders" />
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-territory`}>Territory</label>
              <input id={`${uid}-territory`} className="input" value={territory} onChange={(e) => setTerritory(e.target.value)} placeholder="Optional" />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-phone`}>Phone</label>
              <input id={`${uid}-phone`} className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <FormError show={addDistributor.isError} />
          <button onClick={saveDistributor} disabled={!name.trim() || addDistributor.isPending} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            {addDistributor.isPending ? 'Saving…' : 'Save distributor'}
          </button>
        </div>
      )}

      <TileGrid tiles={tiles} columns={3} />

      <SectionLabel margin="0 0 8px">Distributors</SectionLabel>
      <div style={{ borderTop: '2px solid var(--color-divider)', marginBottom: 24 }}>
        {distList.length === 0 && <div style={{ padding: '14px 2px', fontSize: 13, color: MUT_50 }}>No distributors added yet.</div>}
        {distList.map((d) => (
          <div key={d.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--color-divider)' }}>
            <button
              onClick={() => setSelected(d)}
              style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, padding: '13px 2px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'inherit' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                <div style={{ fontSize: 11, color: MUT_50, marginTop: 2 }}>
                  {d.territory ? `${d.territory} · ` : ''}{d.delivery_count} record{d.delivery_count === 1 ? '' : 's'} · added {new Date(d.created_at).toLocaleDateString()}
                </div>
              </div>
              <ChevronRightLgIcon />
            </button>
            {canEdit && <DeleteButton label="distributor" onConfirm={() => deleteDistributor.mutate(d.id)} pending={deleteDistributor.isPending} failed={deleteDistributor.isError} />}
          </div>
        ))}
      </div>

      <SectionLabel margin="0 0 8px">Recent deliveries</SectionLabel>
      <DeliveryList />
    </>
  );
}
