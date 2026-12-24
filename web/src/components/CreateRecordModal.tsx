import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, X } from "lucide-react";

export type RecordKind = "client" | "lead" | "invoice";
type ClientOption = { id: number | string; name: string; company?: string };
type Props = {
  kind: RecordKind;
  clients: ClientOption[];
  onClose: () => void;
  onSubmit: (payload: Record<string, string>) => Promise<void>;
};

export default function CreateRecordModal({ kind, clients, onClose, onSubmit }: Props) {
  const [values,setValues] = useState({name:"",company:"",email:"",source:"Website",value:"12000",client:clients[0]?.id?.toString()||"",due_date:""});
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const title = kind === "client" ? "Add a client" : kind === "lead" ? "Create an opportunity" : "Create an invoice";
  const update = (key:string,value:string) => setValues(old=>({...old,[key]:value}));
  const submit = async (event:FormEvent) => {
    event.preventDefault();
    setBusy(true);setError("");
    try { await onSubmit(values); }
    catch (err) { setError(err instanceof Error?err.message:"Could not save this record."); }
    finally { setBusy(false); }
  };
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
    <div className="w-full max-w-[470px] rounded-2xl border border-white/10 bg-[#17151d] p-6 shadow-2xl" onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between"><div><div className="text-[15px] font-semibold">{title}</div><div className="mt-1 text-[10px] text-white/35">Add a new record to this workspace.</div></div><button onClick={onClose} className="rounded-lg p-2 text-white/35 hover:bg-white/[.05]"><X size={15}/></button></div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {kind === "client" && <>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Contact name *</span><input required value={values.name} onChange={e=>update("name",e.target.value)} placeholder="Jordan Ellis" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Company *</span><input required value={values.company} onChange={e=>update("company",e.target.value)} placeholder="Company or studio" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Email</span><input type="email" value={values.email} onChange={e=>update("email",e.target.value)} placeholder="jordan@company.com" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
        </>}
        {kind === "lead" && <>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Contact name *</span><input required value={values.name} onChange={e=>update("name",e.target.value)} placeholder="Jordan Ellis" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Company *</span><input required value={values.company} onChange={e=>update("company",e.target.value)} placeholder="Company or studio" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
          <div className="grid grid-cols-2 gap-3"><label className="block"><span className="mb-2 block text-[9px] text-white/45">Estimated value (USD)</span><input type="number" min="0" value={values.value} onChange={e=>update("value",e.target.value)} className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none"/></label><label className="block"><span className="mb-2 block text-[9px] text-white/45">Source</span><select value={values.source} onChange={e=>update("source",e.target.value)} className="h-10 w-full rounded-lg border border-white/[.09] bg-[#191820] px-3 text-xs text-white/70 outline-none"><option>Website</option><option>Referral</option><option>LinkedIn</option><option>Outbound</option><option>Other</option></select></label></div>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Email</span><input type="email" value={values.email} onChange={e=>update("email",e.target.value)} placeholder="jordan@company.com" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label>
        </>}
        {kind === "invoice" && <>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Client *</span><select required value={values.client} onChange={e=>update("client",e.target.value)} className="h-10 w-full rounded-lg border border-white/[.09] bg-[#191820] px-3 text-xs text-white/70 outline-none">{clients.map(c=><option key={c.id} value={c.id}>{c.company||c.name}</option>)}</select></label>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Invoice amount (USD) *</span><input required type="number" min="1" value={values.value} onChange={e=>update("value",e.target.value)} className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none"/></label>
          <label className="block"><span className="mb-2 block text-[9px] text-white/45">Due date</span><input type="date" value={values.due_date} onChange={e=>update("due_date",e.target.value)} className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none"/></label>
        </>}
        {error&&<div className="rounded-lg border border-rose-300/15 bg-rose-300/[.06] px-3 py-2 text-[10px] text-rose-200">{error}</div>}
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onClose} className="btn-secondary !py-2.5">Cancel</button><button type="submit" disabled={busy} className="btn-primary !py-2.5">{busy?"Saving...":"Create record"} <ArrowRight size={13}/></button></div>
      </form>
    </div>
  </div>;
}
