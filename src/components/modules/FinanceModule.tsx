import { useId, useState } from 'react';
import { MUT_50, MUT_55 } from '../../lib/colors';
import { money, moneyM, todayStr } from '../../lib/format';
import { useDeleteLedgerEntry, useFinanceSummary, useLedger, useRecordLedgerEntry, useUpdateLedgerEntry } from '../../state/queries';
import { useRole } from '../../state/role';
import { DeleteButton } from '../ui/DeleteButton';
import { FormError } from '../ui/FormError';
import { SectionLabel } from '../ui/SectionLabel';
import { TileGrid } from '../ui/TileGrid';
import { Tag } from '../ui/Tag';
import { PencilIcon } from '../icons';
import type { LedgerEntry } from '../../types';

function dateInputValue(iso: string) {
  return new Date(iso).toISOString().slice(0, 10);
}

function LedgerRow({ entry, canEdit }: { entry: LedgerEntry; canEdit: boolean }) {
  const updateEntry = useUpdateLedgerEntry();
  const deleteEntry = useDeleteLedgerEntry();
  const [editing, setEditing] = useState(false);
  const [account, setAccount] = useState(entry.account);
  const [debit, setDebit] = useState(entry.debit ? String(entry.debit) : '');
  const [credit, setCredit] = useState(entry.credit ? String(entry.credit) : '');
  const [memo, setMemo] = useState(entry.memo ?? '');
  const [date, setDate] = useState(dateInputValue(entry.entry_date));

  function startEdit() {
    setAccount(entry.account);
    setDebit(entry.debit ? String(entry.debit) : '');
    setCredit(entry.credit ? String(entry.credit) : '');
    setMemo(entry.memo ?? '');
    setDate(dateInputValue(entry.entry_date));
    setEditing(true);
  }

  function save() {
    const debitN = parseFloat(debit) || 0;
    const creditN = parseFloat(credit) || 0;
    if (!account.trim() || (!(debitN > 0) && !(creditN > 0)) || (debitN > 0 && creditN > 0)) return;
    updateEntry.mutate(
      { id: entry.id, account: account.trim(), debit: debitN, credit: creditN, memo: memo.trim() || undefined, date },
      { onSuccess: () => setEditing(false) },
    );
  }

  if (editing) {
    return (
      <>
        <tr>
          <td><input aria-label="Date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ fontSize: 12 }} /></td>
          <td>
            <input aria-label="Account" className="input" value={account} onChange={(e) => setAccount(e.target.value)} style={{ fontSize: 13, marginBottom: 4 }} />
            <input aria-label="Memo" className="input" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Memo" style={{ fontSize: 12 }} />
          </td>
          <td style={{ textAlign: 'right' }}>
            <input
              aria-label="Debit" className="input" type="number" value={debit}
              onChange={(e) => { setDebit(e.target.value); if (e.target.value) setCredit(''); }}
              style={{ textAlign: 'right', fontSize: 13 }}
            />
          </td>
          <td style={{ textAlign: 'right' }}>
            <input
              aria-label="Credit" className="input" type="number" value={credit}
              onChange={(e) => { setCredit(e.target.value); if (e.target.value) setDebit(''); }}
              style={{ textAlign: 'right', fontSize: 13 }}
            />
          </td>
          {canEdit && (
            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              <button onClick={save} disabled={!account.trim() || !((parseFloat(debit) || 0) > 0 || (parseFloat(credit) || 0) > 0) || updateEntry.isPending} className="btn btn-primary" style={{ padding: '4px 10px', fontSize: 12 }}>
                {updateEntry.isPending ? 'Saving…' : 'Save'}
              </button>
              <button onClick={() => setEditing(false)} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12, marginLeft: 6 }}>Cancel</button>
            </td>
          )}
        </tr>
        {updateEntry.isError && (
          <tr>
            <td colSpan={canEdit ? 5 : 4}><FormError show message="Could not save this entry — check the fields and try again." /></td>
          </tr>
        )}
      </>
    );
  }

  return (
    <tr>
      <td style={{ fontSize: 12, color: MUT_55, whiteSpace: 'nowrap' }}>{new Date(entry.entry_date).toLocaleDateString()}</td>
      <td style={{ fontWeight: 600 }}>{entry.account}{entry.memo && <div style={{ fontWeight: 400, fontSize: 11, color: MUT_55 }}>{entry.memo}</div>}</td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{entry.debit ? money(entry.debit) : '—'}</td>
      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{entry.credit ? money(entry.credit) : '—'}</td>
      {canEdit && (
        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <button onClick={startEdit} aria-label="Edit ledger entry" style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: MUT_55, display: 'flex' }}>
              <PencilIcon />
            </button>
            <DeleteButton label="ledger entry" onConfirm={() => deleteEntry.mutate(entry.id)} pending={deleteEntry.isPending} failed={deleteEntry.isError} />
          </div>
        </td>
      )}
    </tr>
  );
}

export function FinanceModule() {
  const uid = useId();
  const { data: summary } = useFinanceSummary();
  const { data: ledger } = useLedger();
  const recordEntry = useRecordLedgerEntry();
  const { canEdit } = useRole();

  const [debitAccount, setDebitAccount] = useState('');
  const [creditAccount, setCreditAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [date, setDate] = useState(todayStr());

  const balanced = ledger ? Math.abs(ledger.totalDebit - ledger.totalCredit) < 0.01 : true;
  const amountN = parseFloat(amount) || 0;
  const canSave = debitAccount.trim() && creditAccount.trim() && amountN > 0 && date;

  function save() {
    if (!canSave) return;
    recordEntry.mutate(
      { debitAccount: debitAccount.trim(), creditAccount: creditAccount.trim(), amount: amountN, memo: memo.trim() || undefined, date },
      { onSuccess: () => { setDebitAccount(''); setCreditAccount(''); setAmount(''); setMemo(''); setDate(todayStr()); } },
    );
  }

  return (
    <>
      <TileGrid
        valueFontSize={19}
        tiles={summary ? [
          { label: 'Revenue (month)', value: moneyM(summary.revenue) },
          { label: 'Gross margin', value: Math.round(summary.grossMarginPct) + '%' },
          { label: 'Expenses (month)', value: moneyM(summary.expenses) },
          { label: 'Receivables', value: moneyM(summary.receivables) },
          { label: 'Cash position', value: moneyM(summary.cashPosition) },
          { label: 'Net profit', value: moneyM(summary.netProfit) },
        ] : []}
      />

      {canEdit && (
        <div style={{ border: '1px solid var(--color-divider)', background: 'var(--color-surface)', padding: 12, marginBottom: 22 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'var(--font-heading)', fontWeight: 600, marginBottom: 10 }}>
            Record ledger entry
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-debit-account`}>Debit account</label>
              <input id={`${uid}-debit-account`} className="input" value={debitAccount} onChange={(e) => setDebitAccount(e.target.value)} placeholder="e.g. Utilities expense" />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-credit-account`}>Credit account</label>
              <input id={`${uid}-credit-account`} className="input" value={creditAccount} onChange={(e) => setCreditAccount(e.target.value)} placeholder="e.g. Cash" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-amount`}>Amount (TSh)</label>
              <input id={`${uid}-amount`} className="input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor={`${uid}-date`}>Date</label>
              <input id={`${uid}-date`} className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor={`${uid}-memo`}>Memo</label>
            <input id={`${uid}-memo`} className="input" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Optional" />
          </div>
          <FormError show={recordEntry.isError} />
          <button onClick={save} disabled={!canSave || recordEntry.isPending} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            {recordEntry.isPending ? 'Saving…' : 'Save entry'}
          </button>
        </div>
      )}

      <SectionLabel margin="0 0 8px">General ledger · double-entry (TSh)</SectionLabel>
      {ledger && ledger.entries.length === 0 ? (
        <div style={{ fontSize: 13, color: MUT_50 }}>No ledger entries yet — record a sale, purchase, payment, or an entry above.</div>
      ) : (
        <>
          <div className="table-scroll">
            <table className="table" style={{ minWidth: 560 }}>
              <thead>
                <tr><th>Date</th><th>Account</th><th style={{ textAlign: 'right' }}>Debit</th><th style={{ textAlign: 'right' }}>Credit</th>{canEdit && <th></th>}</tr>
              </thead>
              <tbody>
                {ledger?.entries.map((j) => <LedgerRow key={j.id} entry={j} canEdit={canEdit} />)}
                <tr style={{ borderTop: '2px solid var(--color-divider)' }}>
                  <td></td>
                  <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 12 }}>Total</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-heading)', fontWeight: 800, whiteSpace: 'nowrap' }}>{money(ledger?.totalDebit ?? 0)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-heading)', fontWeight: 800, whiteSpace: 'nowrap' }}>{money(ledger?.totalCredit ?? 0)}</td>
                  {canEdit && <td></td>}
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 10 }}>
            <Tag cls={balanced ? 'tag-accent' : 'tag-outline'}>{balanced ? 'Debits = Credits · balanced' : 'Ledger out of balance'}</Tag>
          </div>
        </>
      )}
    </>
  );
}
