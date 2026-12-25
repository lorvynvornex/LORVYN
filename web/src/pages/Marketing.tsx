import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight, ArrowUpRight, Check, CirclePlay, Command, Layers3,
  Workflow, Users2, ChartNoAxesCombined, MessageSquareText,
  FileCheck2, WalletCards, Menu, X,
  CheckCircle2, Zap, Globe2, BriefcaseBusiness
} from "lucide-react";
import { Brand } from "../components/Brand";
import { enterDemo } from "../lib/api";

const fade = { hidden:{opacity:0,y:22}, show:{opacity:1,y:0,transition:{duration:.62,ease:[.2,.7,.2,1] as const}} };

function ProductPreview() {
  return <div className="relative mx-auto w-full max-w-[690px]">
    <div className="absolute -inset-8 rounded-[36px] bg-violet-500/10 blur-3xl"/>
    <div className="relative overflow-hidden rounded-[19px] border border-white/10 bg-[#111116] shadow-[0_35px_110px_rgba(0,0,0,.62)]">
      <div className="flex h-11 items-center gap-2 border-b border-white/[.07] px-4">
        <div className="flex gap-1.5"><i className="h-2 w-2 rounded-full bg-[#F16F73]"/><i className="h-2 w-2 rounded-full bg-[#D9B66D]"/><i className="h-2 w-2 rounded-full bg-[#77C69B]"/></div>
        <div className="mx-auto flex h-6 w-[45%] items-center justify-center rounded-md bg-white/[.035] text-[8px] tracking-wide text-white/30">app.lorvyn.com / overview</div>
        <span className="text-[9px] text-white/30">•••</span>
      </div>
      <div className="grid min-h-[365px] grid-cols-[128px_1fr] sm:grid-cols-[150px_1fr]">
        <aside className="border-r border-white/[.06] bg-[#0e0e13] p-3">
          <div className="mb-7 flex items-center gap-2"><div className="grid h-6 w-6 place-items-center rounded-md bg-violet-400/15 text-violet-300"><Layers3 size={13}/></div><b className="text-[10px] tracking-[.13em]">LORVYN</b></div>
          <div className="mb-2 px-2 text-[7px] font-semibold uppercase tracking-[.18em] text-white/25">Workspace</div>
          {["Overview","Projects","Clients","Tasks","Calendar"].map((item,i)=><div key={item} className={`mb-1 flex items-center gap-2 rounded-md px-2 py-2 text-[9px] ${i===0?"bg-violet-400/10 text-violet-200":"text-white/40"}`}><span className="h-1 w-1 rounded-full bg-current"/>{item}</div>)}
          <div className="mb-2 mt-7 px-2 text-[7px] font-semibold uppercase tracking-[.18em] text-white/25">Manage</div>
          {["Team","Finance","Reports"].map(item=><div key={item} className="mb-1 px-2 py-2 text-[9px] text-white/35">{item}</div>)}
          <div className="mt-10 rounded-lg border border-white/[.07] bg-white/[.025] p-2"><div className="mb-1 text-[8px] text-white/45">Studio plan</div><div className="h-1 overflow-hidden rounded bg-white/10"><div className="h-full w-[72%] rounded bg-violet-400"/></div><div className="mt-1 text-[7px] text-white/25">72% capacity used</div></div>
        </aside>
        <main className="min-w-0 p-4 sm:p-5">
          <div className="mb-5 flex items-center justify-between"><div><div className="text-[8px] text-white/35">THURSDAY, 24 DECEMBER 2026</div><div className="mt-1 text-[17px] font-semibold tracking-tight">Good morning, Alex <span>✦</span></div></div><div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-violet-400/15 text-[8px] text-violet-200">AL</div></div>
          <div className="grid grid-cols-3 gap-2">
            {[["Revenue","$48,290","+12.8%"],["Active projects","18","+3 this month"],["Delivery health","94%","+4.2%"]].map((item)=><div key={item[0]} className="rounded-lg border border-white/[.07] bg-white/[.025] p-2.5"><div className="text-[7px] text-white/40">{item[0]}</div><div className="mt-2 text-[14px] font-semibold tracking-tight sm:text-[17px]">{item[1]}</div><div className="mt-1 text-[7px] text-emerald-300">{item[2]}</div></div>)}
          </div>
          <div className="mt-3 grid grid-cols-[1.4fr_1fr] gap-2">
            <div className="rounded-lg border border-white/[.07] bg-white/[.025] p-3"><div className="flex items-center justify-between"><b className="text-[9px]">Revenue overview</b><span className="text-[7px] text-white/30">Last 6 months⌄</span></div><div className="relative mt-3 h-[102px]"><div className="absolute inset-0 flex flex-col justify-between">{[0,1,2,3].map(x=><div key={x} className="border-t border-dashed border-white/[.07]"/>)}</div><svg viewBox="0 0 320 100" preserveAspectRatio="none" className="relative h-full w-full overflow-visible"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9b7afa" stopOpacity=".35"/><stop offset="1" stopColor="#9b7afa" stopOpacity="0"/></linearGradient></defs><path d="M0 78 C28 74 40 56 65 62 S105 54 130 46 S166 59 190 36 S226 42 250 22 S286 24 320 8 L320 100 L0 100Z" fill="url(#chartFill)"/><path d="M0 78 C28 74 40 56 65 62 S105 54 130 46 S166 59 190 36 S226 42 250 22 S286 24 320 8" stroke="#a78bfa" strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke"/></svg></div><div className="mt-2 flex justify-between text-[7px] text-white/25"><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span></div></div>
            <div className="rounded-lg border border-white/[.07] bg-white/[.025] p-3"><b className="text-[9px]">Project health</b><div className="mx-auto mt-4 grid h-[88px] w-[88px] place-items-center rounded-full" style={{background:"conic-gradient(#a78bfa 0 78%,rgba(255,255,255,.07) 78% 100%)"}}><div className="grid h-[69px] w-[69px] place-items-center rounded-full bg-[#17161e] text-center"><div><div className="text-[15px] font-semibold">78%</div><div className="text-[7px] text-white/35">On track</div></div></div></div><div className="mt-3 text-center text-[7px] text-white/35">14 of 18 projects healthy</div></div>
          </div>
          <div className="mt-3 rounded-lg border border-white/[.07] bg-white/[.025] p-3"><div className="mb-3 flex items-center justify-between"><b className="text-[9px]">Projects in motion</b><span className="text-[7px] text-violet-300">View all ↗</span></div>{[["Aether / Brand platform","Brand identity","76%","#A78BFA"],["Morrow Commerce","E-commerce","54%","#7C9BEB"],["Northline Digital","Web experience","91%","#69B99C"]].map(p=><div key={p[0]} className="mb-3 grid grid-cols-[1.3fr_1fr_30px] items-center gap-3 last:mb-0"><div className="min-w-0"><div className="truncate text-[8px] text-white/80">{p[0]}</div><div className="text-[7px] text-white/30">{p[1]}</div></div><div className="h-1 rounded bg-white/[.08]"><div className="h-full rounded" style={{width:p[2],background:p[3]}}/></div><span className="text-right text-[7px] text-white/45">{p[2]}</span></div>)}</div>
        </main>
      </div>
    </div>
    <div className="absolute -bottom-5 -left-7 hidden rounded-xl border border-white/10 bg-[#17151f]/95 p-3 shadow-2xl backdrop-blur-xl sm:block"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300"><CheckCircle2 size={14}/></span><div><div className="text-[9px] font-semibold">Milestone approved</div><div className="text-[8px] text-white/35">Brand system · just now</div></div></div></div>
    <div className="absolute -right-4 top-[24%] hidden rounded-xl border border-white/10 bg-[#17151f]/95 p-3 shadow-2xl backdrop-blur-xl sm:block"><div className="text-[8px] text-white/40">Monthly recurring</div><div className="mt-1 text-[16px] font-semibold">$12,840</div><div className="mt-1 text-[8px] text-emerald-300">↗ 18.6% vs last month</div></div>
  </div>;
}

function MiniWorkflow() {
  const steps: Array<[string,string,string,LucideIcon]>=[["01","Win the work","Lead → proposal → signed client",BriefcaseBusiness],["02","Run the studio","Projects, people, time & delivery",Workflow],["03","Keep clients close","Feedback, approvals & updates",MessageSquareText],["04","Know your numbers","Profitability, invoices & insight",ChartNoAxesCombined]];
  return <div className="grid gap-3 md:grid-cols-4">{steps.map(([n,t,d,Icon],i)=><motion.div variants={fade} key={String(n)} className="relative rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><div className="mb-8 flex items-center justify-between"><span className="font-mono text-[11px] text-violet-300">{n}</span><Icon size={18} className="text-white/45"/></div><h3 className="text-[15px] font-semibold">{String(t)}</h3><p className="mt-2 text-[12px] leading-5 text-white/40">{String(d)}</p>{i!==3&&<div className="absolute -right-2 top-7 z-10 hidden h-4 w-4 items-center justify-center rounded-full border border-white/10 bg-[#101014] text-[9px] text-violet-200 md:flex">→</div>}</motion.div>)}</div>;
}

export default function Marketing() {
  const [menuOpen,setMenuOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const navigate=useNavigate();
  const startDemo=async()=>{setBusy(true);try{await enterDemo();navigate("/app");}catch{navigate("/app?preview=1");}finally{setBusy(false);}};
  const nav=[["Platform","/platform"],["Solutions","/solutions"],["Resources","/resources"],["Pricing","/pricing"]];
  return <div className="marketing-ui overflow-hidden bg-[#09090d] text-[#f4f1fa]">
    <div className="relative border-b border-white/[.07] bg-[#0c0b11]">
      <div className="absolute inset-0 grid-overlay opacity-60"/>
      <header className="relative z-30 mx-auto flex h-[78px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
        <Brand/>
        <nav className="hidden items-center gap-8 md:flex">{nav.map(([label,url])=><Link key={label} to={url} className="text-[12px] text-white/55 transition hover:text-white">{label}</Link>)}</nav>
        <div className="hidden items-center gap-4 md:flex"><Link to="/login" className="text-[12px] font-medium text-white/65 hover:text-white">Log in</Link><Link to="/signup" className="btn-primary !py-[10px]">Start your workspace <ArrowUpRight size={14}/></Link></div>
        <button onClick={()=>setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 md:hidden" aria-label="Toggle menu">{menuOpen?<X size={18}/>:<Menu size={18}/>}</button>
      </header>
      {menuOpen&&<div className="absolute left-4 right-4 top-[68px] z-40 rounded-xl border border-white/10 bg-[#14131a] p-4 shadow-2xl md:hidden">{nav.map(([label,url])=><Link onClick={()=>setMenuOpen(false)} key={label} to={url} className="block border-b border-white/[.06] py-3 text-sm text-white/70">{label}</Link>)}<Link to="/login" className="block py-3 text-sm">Log in</Link><Link to="/signup" className="btn-primary mt-2 w-full">Start your workspace</Link></div>}
      <section className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-24 pt-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-10 lg:px-8 lg:pb-32 lg:pt-24">
        <div className="ambient -left-48 top-0"/>
        <div className="relative z-10 reveal">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-violet-200"><span className="h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_10px_#a78bfa]"/>The operating system for modern agencies</div>
          <h1 className="display-font max-w-[650px] text-[46px] font-semibold leading-[1.04] sm:text-[58px] lg:text-[67px]">Run your agency.<br/><span className="text-gradient">Not around it.</span></h1>
          <p className="mt-7 max-w-[470px] text-[15px] leading-7 text-white/48">The work, the people, the clients and the numbers — finally moving as one. LORVYN gives ambitious studios the clarity to deliver better work and grow with intention.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3"><button onClick={startDemo} disabled={busy} className="btn-primary">{busy?"Opening workspace":"Explore the live demo"}<ArrowRight size={15}/></button><Link to="/platform" className="btn-secondary"><CirclePlay size={15}/>See how it works</Link></div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-white/35"><span className="flex items-center gap-1.5"><Check size={12} className="text-violet-300"/>No credit card required</span><span className="flex items-center gap-1.5"><Check size={12} className="text-violet-300"/>Built for service businesses</span></div>
        </div>
        <div className="relative z-10 lg:translate-x-5"><ProductPreview/></div>
      </section>
      <div className="relative z-10 border-t border-white/[.06] bg-[#0b0a10]/75">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5 px-5 py-5 lg:px-8"><span className="text-[9px] uppercase tracking-[.2em] text-white/25">One connected studio</span>{["CLIENT RELATIONSHIPS","PROJECT DELIVERY","TEAM OPERATIONS","FINANCIAL CLARITY"].map(x=><span key={x} className="text-[9px] font-semibold tracking-[.12em] text-white/35">{x}</span>)}</div>
      </div>
    </div>

    <section className="mx-auto max-w-[1240px] px-5 py-24 lg:px-8 lg:py-32">
      <div className="max-w-[740px]"><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">The agency stack, rethought</div><h2 className="display-font text-4xl font-semibold leading-[1.12] sm:text-5xl">Less coordination.<br/><span className="text-white/35">More craft.</span></h2><p className="mt-6 max-w-[600px] text-sm leading-7 text-white/45">Most studios don't have a work problem. They have a visibility problem. The truth is scattered across inboxes, spreadsheets, project boards and finance tools. LORVYN brings the whole operation into focus.</p></div>
      <div className="mt-14 grid gap-3 md:grid-cols-3">
        {[{n:"01",title:"The context is connected",desc:"A client conversation, a project milestone and an invoice aren't separate records. They're parts of the same relationship.",icon:Layers3},{n:"02",title:"Delivery feels deliberate",desc:"Know what's moving, what's blocked and what needs approval — before a deadline turns into a difficult conversation.",icon:Workflow},{n:"03",title:"Growth has a clear picture",desc:"Understand utilization, delivery health, outstanding revenue and the real shape of your studio.",icon:ChartNoAxesCombined}].map((x)=><motion.div initial="hidden" whileInView="show" viewport={{once:true,amount:.2}} variants={fade} key={x.n} className="group rounded-2xl border border-white/[.08] bg-gradient-to-br from-white/[.045] to-white/[.012] p-6 transition hover:border-violet-300/25"><div className="mb-12 flex items-center justify-between"><span className="font-mono text-[10px] text-white/30">{x.n} / PRINCIPLE</span><x.icon size={20} className="text-violet-300 transition group-hover:scale-110"/></div><h3 className="text-lg font-semibold">{x.title}</h3><p className="mt-3 text-[13px] leading-6 text-white/42">{x.desc}</p></motion.div>)}
      </div>
    </section>

    <section className="relative overflow-hidden border-y border-white/[.06] bg-[#0d0c12] py-20 lg:py-28">
      <div className="absolute inset-0 grid-overlay opacity-25"/>
      <div className="relative mx-auto max-w-[1240px] px-5 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[.72fr_1.28fr] lg:gap-14">
          <div className="max-w-[470px]">
            <div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">A studio, in its element</div>
            <h2 className="display-font text-4xl font-semibold leading-[1.08] sm:text-5xl">Less time managing the noise <span className="text-white/35">more room for the work.</span></h2>
            <p className="mt-6 text-[14px] leading-7 text-white/45">A considered workspace for the people behind the projects — from the first planning session to the final client handoff.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/demo" className="btn-primary">Explore the workspace <ArrowRight size={14}/></Link><Link to="/platform" className="btn-secondary">See how it works</Link></div>
          </div>
          <div className="editorial-image-wrap relative aspect-[1.48] rounded-[22px] border border-white/10 shadow-[0_35px_110px_rgba(0,0,0,.5)]">
            <img className="editorial-image" src="/images/studio-desk.jpg" alt="A calm, well-organized creative studio workspace" loading="lazy" decoding="async"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090d]/70 via-transparent to-[#09090d]/5"/>
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
              <div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-violet-200">The working environment</div><div className="mt-1 text-[16px] font-semibold sm:text-xl">One view. A lot less friction.</div></div>
              <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] text-white/75 backdrop-blur">LORVYN / STUDIO OPERATIONS</span>
            </div>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="editorial-image-wrap relative h-[150px] rounded-xl border border-white/[.08] sm:h-[175px]"><img className="editorial-image" src="/images/creative-team.jpg" alt="A creative team collaborating around a project" loading="lazy" decoding="async"/><div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent"/><span className="absolute bottom-4 left-4 text-[12px] font-semibold">People, aligned</span></div>
          <div className="editorial-image-wrap relative h-[150px] rounded-xl border border-white/[.08] sm:h-[175px]"><img className="editorial-image" src="/images/project-planning.jpg" alt="Project planning and review materials on a desk" loading="lazy" decoding="async"/><div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent"/><span className="absolute bottom-4 left-4 text-[12px] font-semibold">Work, in context</span></div>
          <div className="editorial-image-wrap relative h-[150px] rounded-xl border border-white/[.08] sm:h-[175px]"><img className="editorial-image" src="/images/agency-interior.jpg" alt="A light-filled modern agency studio interior" loading="lazy" decoding="async"/><div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent"/><span className="absolute bottom-4 left-4 text-[12px] font-semibold">Room to create</span></div>
        </div>
      </div>
    </section>

    <section className="relative border-y border-white/[.06] bg-[#0e0d13] py-24 lg:py-32">
      <div className="absolute inset-0 grid-overlay opacity-30"/>
      <div className="relative mx-auto max-w-[1240px] px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end"><div><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">The entire operation</div><h2 className="display-font max-w-[650px] text-4xl font-semibold leading-[1.12] sm:text-5xl">One workspace.<br/><span className="text-white/35">Every moving part.</span></h2></div><p className="max-w-[340px] text-sm leading-6 text-white/42">Designed around the way creative and digital service businesses actually work — from first conversation to final approval.</p></div>
        <div className="mt-14 grid gap-3 lg:grid-cols-12">
          <div className="card relative overflow-hidden p-7 lg:col-span-7"><div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl"/><div className="relative"><div className="mb-12 flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><BriefcaseBusiness size={19}/></div><span className="text-[9px] tracking-[.14em] text-white/30">01 — RELATIONSHIPS</span></div><h3 className="text-2xl font-semibold">From first hello<br/>to long-term partner.</h3><p className="mt-4 max-w-[390px] text-[13px] leading-6 text-white/40">A CRM that understands the full client lifecycle. Keep every lead, proposal, note and next step connected to the work that follows.</p><div className="mt-9 grid grid-cols-3 gap-2">{[["Leads","24"],["Qualified","11"],["Won this month","06"]].map(x=><div key={x[0]} className="rounded-xl border border-white/[.07] bg-black/20 p-3"><div className="text-xl font-semibold">{x[1]}</div><div className="mt-1 text-[9px] text-white/35">{x[0]}</div></div>)}</div></div></div>
          <div className="card relative overflow-hidden p-7 lg:col-span-5"><div className="absolute -bottom-28 -right-14 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl"/><div className="relative"><div className="mb-12 flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-violet-200"><FileCheck2 size={19}/></div><span className="text-[9px] tracking-[.14em] text-white/30">02 — DELIVERY</span></div><h3 className="text-2xl font-semibold">Make great work<br/>visible.</h3><p className="mt-4 text-[13px] leading-6 text-white/40">Projects, milestones, task ownership, time logs and client approvals — with one source of truth for everyone.</p><div className="mt-9 space-y-3">{[["Brand platform","82%"],["Commerce experience","64%"],["Digital flagship","38%"]].map((x)=><div key={x[0]}><div className="mb-1.5 flex justify-between text-[10px]"><span className="text-white/55">{x[0]}</span><span className="text-white/35">{x[1]}</span></div><div className="h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#c3b0ff]" style={{width:x[1]}}/></div></div>)}</div></div></div>
          <div className="card p-7 lg:col-span-5"><div className="mb-10 flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-violet-200"><Users2 size={19}/></div><span className="text-[9px] tracking-[.14em] text-white/30">03 — PEOPLE</span></div><h3 className="text-2xl font-semibold">Give good people<br/>room to do good work.</h3><p className="mt-3 text-[13px] leading-6 text-white/40">Capacity, assignments, roles and time — enough structure to keep teams aligned, without slowing creative momentum.</p><div className="mt-7 flex -space-x-2">{["AL","JM","RK","TS","NV"].map((x,i)=><div key={x} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#15141b] text-[9px] font-semibold" style={{background:["#5e4d83","#3a5369","#6a435d","#4f6654","#685b42"][i]}}>{x}</div>)}<div className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#15141b] bg-white/10 text-[9px]">+4</div></div><div className="mt-5 text-[10px] text-white/35">9 collaborators · 3 active projects</div></div>
          <div className="card relative overflow-hidden p-7 lg:col-span-7"><div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-fuchsia-500/[.07] blur-3xl"/><div className="relative"><div className="mb-10 flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-violet-200"><WalletCards size={19}/></div><span className="text-[9px] tracking-[.14em] text-white/30">04 — FINANCIALS</span></div><div className="grid items-end gap-6 sm:grid-cols-[1fr_1fr]"><div><h3 className="text-2xl font-semibold">Know what the work<br/>is really worth.</h3><p className="mt-3 text-[13px] leading-6 text-white/40">Quotes, invoices, billable time, outstanding payments and project-level profitability. A healthier studio starts with better visibility.</p></div><div className="rounded-xl border border-white/[.07] bg-black/25 p-4"><div className="text-[9px] text-white/35">Collected revenue</div><div className="mt-1 text-2xl font-semibold">$86,420</div><div className="mt-3 flex h-12 items-end gap-1">{[28,38,33,53,43,65,57,76,68,88,78,100].map((h,i)=><div key={i} className="flex-1 rounded-t-sm bg-violet-400/70" style={{height:`${h}%`,opacity:.45+h/190}}/>)}</div></div></div></div></div>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-[1240px] px-5 py-24 lg:px-8 lg:py-32">
      <div className="mb-12 max-w-[680px]"><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">A better rhythm</div><h2 className="display-font text-4xl font-semibold leading-[1.12] sm:text-5xl">The whole client journey,<br/><span className="text-white/35">without the loose ends.</span></h2></div>
      <MiniWorkflow/>
      <div className="mt-14 grid gap-5 rounded-2xl border border-white/[.08] bg-gradient-to-r from-violet-500/[.10] via-[#181420] to-transparent p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10"><div><div className="mb-2 text-[10px] font-semibold uppercase tracking-[.17em] text-violet-200">A client experience that feels like yours</div><h3 className="text-2xl font-semibold">A calmer client relationship starts here.</h3><p className="mt-3 max-w-[550px] text-[13px] leading-6 text-white/45">Give every client a dedicated space to follow progress, review deliverables, share feedback and keep decisions moving.</p></div><div className="flex h-24 w-24 items-center justify-center rounded-full border border-violet-300/20 bg-violet-400/[.06]"><div className="grid h-16 w-16 place-items-center rounded-full border border-violet-300/20 bg-violet-400/[.12] text-violet-200"><MessageSquareText size={25}/></div></div></div>
    </section>

    <section className="border-y border-white/[.06] bg-[#0e0d13] py-24 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-5 lg:px-8"><div className="mb-12 flex flex-col justify-between gap-7 md:flex-row md:items-end"><div><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">Built for the way you work</div><h2 className="display-font text-4xl font-semibold sm:text-5xl">Your kind of studio.<br/><span className="text-white/35">Your kind of clarity.</span></h2></div><p className="max-w-[330px] text-[13px] leading-6 text-white/40">From specialist design practices to multi-disciplinary digital agencies, LORVYN gives the whole team a shared operating picture.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{icon:Layers3,title:"Design studios",desc:"Protect the craft. Organize reviews, versions and approvals."},{icon:Globe2,title:"Web development",desc:"Connect scopes, sprints, QA, handoff and client sign-off."},{icon:Zap,title:"Creative agencies",desc:"Keep campaigns, collaborators and deliverables in sync."},{icon:BriefcaseBusiness,title:"Digital consultancies",desc:"Bring relationships, engagements and commercial clarity together."}].map(x=><div key={x.title} className="rounded-xl border border-white/[.08] bg-white/[.025] p-5"><x.icon size={19} className="mb-8 text-violet-300"/><h3 className="text-sm font-semibold">{x.title}</h3><p className="mt-2 text-[12px] leading-5 text-white/40">{x.desc}</p></div>)}</div>
      </div>
    </section>

    <section className="mx-auto max-w-[1240px] px-5 py-24 lg:px-8 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center"><div><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">Designed for focus</div><h2 className="display-font text-4xl font-semibold leading-[1.12] sm:text-5xl">Quietly powerful.<br/><span className="text-white/35">Intentionally clear.</span></h2><p className="mt-6 text-sm leading-7 text-white/42">The best operating tools don't compete for attention. They make the important things easier to see, easier to decide and easier to move forward.</p><div className="mt-8 space-y-4">{["A workspace that adapts to your roles","A consistent client-facing experience","Clear permissions and accountable ownership","Useful reporting without spreadsheet archaeology"].map(x=><div key={x} className="flex items-center gap-3 text-[12px] text-white/65"><span className="grid h-5 w-5 place-items-center rounded-full bg-violet-400/10 text-violet-200"><Check size={12}/></span>{x}</div>)}</div></div><div className="relative rounded-2xl border border-white/[.08] bg-[#131219] p-5 sm:p-7"><div className="absolute -inset-10 -z-10 rounded-full bg-violet-500/[.08] blur-3xl"/><div className="flex items-center justify-between border-b border-white/[.07] pb-4"><div><div className="text-[10px] text-white/35">WORKSPACE PULSE</div><div className="mt-1 text-sm font-semibold">Studio at a glance</div></div><div className="rounded-full border border-emerald-300/15 bg-emerald-300/[.07] px-2.5 py-1 text-[9px] text-emerald-200">Live overview</div></div><div className="mt-5 grid grid-cols-2 gap-3">{[["Projects on track","14 / 18","78%"],["Team utilization","81%","Healthy"],["Client satisfaction","4.9 / 5","+0.3"],["Unbilled time","26.5h","This week"]].map(x=><div key={x[0]} className="rounded-xl border border-white/[.07] bg-white/[.025] p-4"><div className="text-[10px] text-white/35">{x[0]}</div><div className="mt-3 text-2xl font-semibold tracking-tight">{x[1]}</div><div className="mt-1 text-[9px] text-violet-200">{x[2]}</div></div>)}</div><div className="mt-3 rounded-xl border border-white/[.07] bg-white/[.025] p-4"><div className="mb-4 flex justify-between text-[10px]"><span className="text-white/65">Delivery activity</span><span className="text-white/30">Last 7 days</span></div><div className="flex h-20 items-end gap-2">{[38,55,43,69,57,84,66,92,72,61,79,100,73,88].map((h,i)=><div key={i} className="flex-1 rounded-t-sm" style={{height:`${h}%`,background:i>10?"#a78bfa":"rgba(167,139,250,.34)"}}/>)}</div></div></div></div>
    </section>

    <section className="relative mx-auto max-w-[1240px] px-5 pb-24 lg:px-8 lg:pb-32">
      <div className="noise relative overflow-hidden rounded-[26px] border border-violet-300/15 bg-[#15121e] px-7 py-16 text-center sm:px-12"><div className="ambient -left-24 -top-48 !h-[450px] !w-[450px]"/><div className="ambient -bottom-64 -right-20 !h-[450px] !w-[450px]"/><div className="relative"><div className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-2xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><Command size={22}/></div><div className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-200">Make room for better work</div><h2 className="display-font mx-auto max-w-[680px] text-4xl font-semibold leading-[1.1] sm:text-5xl">The studio you want to run<br/><span className="text-gradient">starts with one workspace.</span></h2><p className="mx-auto mt-5 max-w-[510px] text-[13px] leading-6 text-white/45">Get a feel for the full LORVYN experience. Step into the workspace and see how the pieces connect.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><button onClick={startDemo} disabled={busy} className="btn-primary">{busy?"Opening demo":"Explore the live demo"}<ArrowRight size={15}/></button><Link to="/signup" className="btn-secondary">Create your workspace</Link></div></div></div>
    </section>

    <footer className="border-t border-white/[.07] bg-[#08080b]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8"><div><Brand/><p className="mt-5 max-w-[260px] text-[12px] leading-6 text-white/35">The operating system for modern agencies, design studios and digital teams.</p><div className="mt-6 text-[9px] uppercase tracking-[.14em] text-white/25">Built for better work.</div></div>
        {[{title:"Product",links:[["Platform","/platform"],["Solutions","/solutions"],["Pricing","/pricing"],["Live demo","/app?preview=1"]]},{title:"Company",links:[["About","/about"],["Resources","/resources"],["Contact","/contact"]]},{title:"Account",links:[["Log in","/login"],["Create workspace","/signup"],["Client portal","/client"]]}].map(g=><div key={g.title}><div className="mb-5 text-[10px] font-semibold uppercase tracking-[.16em] text-white/55">{g.title}</div><div className="space-y-3">{g.links.map(([l,u])=><Link key={l} to={u} className="block text-[11px] text-white/35 transition hover:text-white">{l}</Link>)}</div></div>)}
      </div>
      <div className="border-t border-white/[.06]"><div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-3 px-5 py-5 text-[10px] text-white/30 sm:flex-row lg:px-8"><span>© 2026 LORVYN. All rights reserved.</span><span>Made by <b className="font-semibold tracking-[.14em] text-white/65">VORNEX</b></span></div></div>
    </footer>
  </div>;
}
