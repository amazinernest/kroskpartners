'use client';

import { ActionForm, Notice, Submit } from './ui';
import type { ActionState } from '@/app/admin/actions';
import type { MarketQuote } from '@/lib/db/schema';

const CATS = ['Bonds', 'T-Bills', 'Eurobonds', 'Money Market', 'Macro'];

export function QuoteRow({ q, action, onDelete }: { q?: MarketQuote; action: (s: ActionState, fd: FormData) => Promise<ActionState>; onDelete?: () => Promise<void> }) {
  return (
    <ActionForm action={action} resetOnOk={!q} className="grid grid-cols-2 items-end gap-3 border-b border-rule p-4 last:border-0 md:grid-cols-[3.5rem_1.6fr_1fr_0.8fr_0.7fr_0.7fr_0.7fr_auto_auto]">
      {(state) => (
        <>
          <label className="text-xs text-slate">Order<input name="sortOrder" type="number" min={0} defaultValue={q?.sortOrder ?? 99} className="field !min-h-10 mt-1 !px-2" /></label>
          <label className="col-span-2 text-xs text-slate md:col-span-1">Instrument<input name="code" defaultValue={q?.code} required className="field !min-h-10 mt-1" placeholder="FGN 2034" /></label>
          <label className="text-xs text-slate">Category<select name="category" defaultValue={q?.category ?? 'Bonds'} className="field !min-h-10 mt-1">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="text-xs text-slate">Yield %<input name="yieldPct" defaultValue={q?.yieldPct} required inputMode="decimal" className="field num !min-h-10 mt-1" placeholder="18.45" /></label>
          <label className="text-xs text-slate">Δ bps<input name="changeBps" type="number" defaultValue={q?.changeBps ?? 0} className="field num !min-h-10 mt-1" /></label>
          <label className="text-xs text-slate">Tenor<input name="tenor" defaultValue={q?.tenor ?? ''} className="field !min-h-10 mt-1" placeholder="10Y" /></label>
          <label className="text-xs text-slate">Price<input name="price" defaultValue={q?.price ?? ''} inputMode="decimal" className="field num !min-h-10 mt-1" placeholder="0.00" /></label>
          <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="visible" defaultChecked={q?.visible ?? true} /> Show</label>
          <div className="flex gap-2">
            <Submit variant={q ? 'light' : 'ink'}>{q ? 'Save' : 'Add'}</Submit>
            {onDelete && <button type="button" onClick={() => confirm(`Remove ${q?.code}?`) && onDelete()} className="min-h-11 rounded-sm px-3 text-sm text-down hover:bg-[#fbe9e4]">Remove</button>}
          </div>
          {(state?.error || state?.ok) && <div className="col-span-full"><Notice state={state} /></div>}
        </>
      )}
    </ActionForm>
  );
}
