import { AlertTriangle, Trash2, X } from "lucide-react";

type Props = {
  title: string;
  description: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDeleteModal({title,description,busy=false,onCancel,onConfirm}:Props){
  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={onCancel}>
    <div role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-[420px] rounded-2xl border border-rose-300/15 bg-[#17151d] p-6 shadow-2xl" onClick={event=>event.stopPropagation()}>
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-300/15 bg-rose-300/[.08] text-rose-200"><AlertTriangle size={19}/></div>
        <button type="button" onClick={onCancel} aria-label="Close dialog" className="rounded-lg p-2 text-white/35 hover:bg-white/[.05]"><X size={15}/></button>
      </div>
      <h2 id="delete-title" className="mt-5 text-[16px] font-semibold text-white">{title}</h2>
      <p className="mt-2 text-[12px] leading-6 text-white/45">{description}</p>
      <div className="mt-7 flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className="btn-secondary !py-2.5">Keep it</button>
        <button type="button" onClick={onConfirm} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-rose-300/20 bg-rose-400/15 px-4 py-2.5 text-[11px] font-semibold text-rose-100 transition hover:bg-rose-400/25 disabled:opacity-50"><Trash2 size={13}/>{busy?"Deleting...":"Delete permanently"}</button>
      </div>
    </div>
  </div>;
}
