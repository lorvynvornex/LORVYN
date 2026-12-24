import { Link } from "react-router-dom";

export function Mark({ size = 34 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M8 8V32.5C8 36.6421 11.3579 40 15.5 40H21" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round"/>
    <path d="M22 8L36.5 22.5L22 37" stroke="#A58AFF" strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M27 40H32.5C36.6421 40 40 36.6421 40 32.5V27" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round"/>
    <circle cx="8" cy="8" r="2.2" fill="#A58AFF"/>
  </svg>;
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to="/" className="inline-flex items-center gap-2.5 text-white">
    <span className="flex items-center justify-center text-violet-300"><Mark size={compact ? 30 : 36}/></span>
    {!compact && <span className="font-semibold tracking-[.18em] text-[16px]">LORVYN</span>}
  </Link>;
}
