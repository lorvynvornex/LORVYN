import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bell, CheckCircle2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, ContactRound, Download, FileCheck2, FolderKanban, Gauge, LayoutDashboard, ListChecks, LogOut, Menu, MessageSquare, Plus, Search, Settings2, ShieldCheck, Sparkles, Target, Users2, Wallet, X, Trash2, ChartNoAxesCombined, CircleDollarSign, PanelLeftClose, PanelLeftOpen, ReceiptText, Globe2, Send } from "lucide-react";
import { Brand, Mark } from "../components/Brand";
import CreateRecordModal, { type RecordKind } from "../components/CreateRecordModal";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import { api, isAuthenticated } from "../lib/api";

type Screen = "overview"|"projects"|"leads"|"tasks"|"calendar"|"clients"|"team"|"deliverables"|"finance"|"reports"|"settings"|"portal";
type Project = {id:number|string;name:string;code:string;client?:number|string|null;client_name?:string;status:string;progress:number;budget:number|string;due_date?:string;description?:string};
type Task = {id:number|string;title:string;project?:number|string;project_name?:string;status:string;priority:string;due_date?:string;assignee_name?:string};
type Lead = {id:number|string;name:string;company:string;email:string;stage:string;value:number|string;source?:string};
type Client = {id:number|string;name:string;company:string;email:string;status:string};
type Invoice = {id:number|string;number:string;client?:number|string|null;project?:number|string|null;client_name?:string;status:string;amount:number|string;currency:string;due_date?:string};
type Deliverable = {id:number|string;title:string;project?:number|string;project_name?:string;sender_name?:string;status:string;feedback?:string;created_at?:string;updated_at?:string};
type DeleteKind = "project"|"task"|"client"|"lead"|"invoice"|"deliverable";
type Milestone = {id:number|string;title:string;project:number|string;project_name?:string;due_date?:string;status:string};
type TeamMember = {id:number|string;user:number;full_name:string;email:string;role:string;title:string;joined_at:string};
type ActivityItem = {id:number|string;actor_name?:string;action:string;target_type?:string;target_id?:number;created_at:string};
type WorkspaceMessage = {id:number|string;project:number|string;project_name?:string;sender_name?:string;body:string;created_at:string};

const seedProjects:Project[]=[
 {id:1,name:"Aether Brand System",code:"AE-024",client:1,client_name:"Aether Studio",status:"active",progress:78,budget:18400,due_date:"2027-01-08"},
 {id:2,name:"Morrow Commerce",code:"MO-018",client:2,client_name:"Morrow Goods",status:"active",progress:56,budget:26400,due_date:"2027-01-14"},
 {id:3,name:"Northline Digital",code:"NO-031",client:3,client_name:"Northline Group",status:"review",progress:91,budget:12800,due_date:"2027-01-03"},
 {id:4,name:"Forma Design System",code:"FO-012",client:4,client_name:"Forma Labs",status:"planning",progress:18,budget:9600,due_date:"2027-01-21"},
 {id:5,name:"Arcwell Platform",code:"AR-009",client:5,client_name:"Arcwell Health",status:"active",progress:43,budget:32200,due_date:"2027-01-28"},
];
const seedTasks:Task[]=[
 {id:1,title:"Finalize homepage motion study",project:1,project_name:"Aether Brand System",status:"in_progress",priority:"high",due_date:"2026-12-26",assignee_name:"Alex Morgan"},
 {id:2,title:"Review mobile checkout states",project:2,project_name:"Morrow Commerce",status:"review",priority:"urgent",due_date:"2026-12-27",assignee_name:"Jamie Lee"},
 {id:3,title:"Prepare stakeholder handoff",project:3,project_name:"Northline Digital",status:"todo",priority:"medium",due_date:"2026-12-29",assignee_name:"Riley Kim"},
 {id:4,title:"Map account permissions",project:5,project_name:"Arcwell Platform",status:"in_progress",priority:"medium",due_date:"2026-12-30",assignee_name:"Taylor Smith"},
 {id:5,title:"Export brand asset package",project:1,project_name:"Aether Brand System",status:"todo",priority:"low",due_date:"2027-01-02",assignee_name:"Alex Morgan"},
 {id:6,title:"Approve product photography",project:2,project_name:"Morrow Commerce",status:"done",priority:"medium",due_date:"2026-12-23",assignee_name:"Jamie Lee"},
];
const seedLeads:Lead[]=[
 {id:1,name:"Olivia Chen",company:"Arc & Anchor",email:"olivia@arcanchor.co",stage:"qualified",value:18500,source:"Referral"},
 {id:2,name:"Noah Williams",company:"Sonder Objects",email:"noah@sonder.io",stage:"proposal",value:24000,source:"Website"},
 {id:3,name:"Mia Patel",company:"Fieldwork Co.",email:"mia@fieldwork.co",stage:"new",value:12000,source:"LinkedIn"},
 {id:4,name:"Ethan Brooks",company:"Studio Meridian",email:"ethan@meridian.studio",stage:"negotiation",value:32000,source:"Referral"},
 {id:5,name:"Ava Laurent",company:"Maison Aster",email:"ava@aster.fr",stage:"qualified",value:14800,source:"Website"},
];
const seedClients:Client[]=[
 {id:1,name:"Lena Foster",company:"Aether Studio",email:"lena@aether.studio",status:"active"},
 {id:2,name:"Max Turner",company:"Morrow Goods",email:"max@morrow.co",status:"active"},
 {id:3,name:"Nina Park",company:"Northline Group",email:"nina@northline.io",status:"active"},
 {id:4,name:"Theo Martin",company:"Forma Labs",email:"theo@formalabs.design",status:"active"},
 {id:5,name:"Sara Wells",company:"Arcwell Health",email:"sara@arcwell.health",status:"active"},
];
const seedInvoices:Invoice[]=[
 {id:1,number:"INV-2609-014",client:1,client_name:"Aether Studio",status:"paid",amount:8400,currency:"USD",due_date:"2026-12-14"},
 {id:2,number:"INV-2610-003",client:2,client_name:"Morrow Goods",status:"sent",amount:6600,currency:"USD",due_date:"2026-12-30"},
 {id:3,number:"INV-2610-006",client:3,client_name:"Northline Group",status:"overdue",amount:3200,currency:"USD",due_date:"2026-12-18"},
 {id:4,number:"INV-2610-009",client:5,client_name:"Arcwell Health",status:"draft",amount:11200,currency:"USD",due_date:"2027-01-07"},
];

const previewTeamMembers:TeamMember[]=[
 {id:1,user:1,full_name:"Alex Morgan",email:"alex@northstar.studio",role:"owner",title:"Founder",joined_at:"2026-01-03T09:00:00Z"},
 {id:2,user:2,full_name:"Jamie Lee",email:"jamie@northstar.studio",role:"admin",title:"Design Lead",joined_at:"2026-02-10T09:00:00Z"},
 {id:3,user:3,full_name:"Riley Kim",email:"riley@northstar.studio",role:"member",title:"Senior Developer",joined_at:"2026-03-08T09:00:00Z"},
 {id:4,user:4,full_name:"Taylor Smith",email:"taylor@northstar.studio",role:"member",title:"Project Manager",joined_at:"2026-04-14T09:00:00Z"},
 {id:5,user:5,full_name:"Noah Davis",email:"noah@northstar.studio",role:"member",title:"Product Designer",joined_at:"2026-05-01T09:00:00Z"},
];
const previewMilestones:Milestone[]=[
 {id:1,title:"Homepage direction review",project:1,project_name:"Aether Brand System",due_date:"2026-12-26",status:"upcoming"},
 {id:2,title:"Checkout prototype sign-off",project:2,project_name:"Morrow Commerce",due_date:"2026-12-29",status:"upcoming"},
 {id:3,title:"Stakeholder handoff",project:3,project_name:"Northline Digital",due_date:"2027-01-03",status:"upcoming"},
 {id:4,title:"Brand asset package",project:1,project_name:"Aether Brand System",due_date:"2027-01-08",status:"upcoming"},
 {id:5,title:"Platform beta review",project:5,project_name:"Arcwell Platform",due_date:"2027-01-14",status:"upcoming"},
];
const previewDeliverables:Deliverable[]=[
 {id:1,title:"Homepage design — V3",project:1,project_name:"Aether Brand System",sender_name:"Jamie Lee",status:"in_review",created_at:"2026-12-24T09:00:00Z"},
 {id:2,title:"Brand identity system",project:1,project_name:"Aether Brand System",sender_name:"Alex Morgan",status:"approved",created_at:"2026-12-22T09:00:00Z"},
 {id:3,title:"Mobile checkout prototype",project:2,project_name:"Morrow Commerce",sender_name:"Riley Kim",status:"changes_requested",feedback:"Please refine the empty and error states.",created_at:"2026-12-23T09:00:00Z"},
];
const previewActivity:ActivityItem[]=[
 {id:1,actor_name:"Jamie Lee",action:"submitted a homepage direction for review",target_type:"Aether Brand System",created_at:"2026-12-25T09:40:00Z"},
 {id:2,actor_name:"Riley Kim",action:"updated the checkout prototype",target_type:"Morrow Commerce",created_at:"2026-12-25T08:55:00Z"},
 {id:3,actor_name:"Alex Morgan",action:"recorded a client approval",target_type:"Northline Digital",created_at:"2026-12-24T15:25:00Z"},
];
const previewMessages:WorkspaceMessage[]=[
 {id:1,project:1,project_name:"Aether Brand System",sender_name:"Alex Morgan",body:"The latest homepage direction is ready for your review.",created_at:"2026-12-25T09:42:00Z"},
 {id:2,project:1,project_name:"Aether Brand System",sender_name:"Lena Foster",body:"The updated direction looks great. One small note on the type scale.",created_at:"2026-12-25T10:06:00Z"},
 {id:3,project:2,project_name:"Morrow Commerce",sender_name:"Riley Kim",body:"The mobile checkout prototype is ready for another pass.",created_at:"2026-12-24T14:30:00Z"},
];

const navGroups: {label:string;items:[Screen,string,React.ElementType][] }[] = [
 {label:"WORKSPACE",items:[["overview","Overview",LayoutDashboard],["projects","Projects",FolderKanban],["leads","Pipeline",Target],["tasks","Tasks",ListChecks],["calendar","Calendar",CalendarDays]]},
 {label:"RELATIONSHIPS",items:[["clients","Clients",ContactRound],["team","Team",Users2],["portal","Client portal",Globe2]]},
 {label:"OPERATIONS",items:[["deliverables","Deliverables",FileCheck2],["finance","Finance",Wallet],["reports","Insights",ChartNoAxesCombined]]},
];
const screenTitles:Record<Screen,{title:string;eyebrow:string;description:string}> = {
 overview:{title:"Overview",eyebrow:new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"}).toUpperCase(),description:"A clear view of what's moving across your studio."},
 projects:{title:"Projects",eyebrow:"DELIVERY WORKSPACE",description:"Keep active engagements, milestones and ownership in one place."},
 leads:{title:"Pipeline",eyebrow:"BUSINESS DEVELOPMENT",description:"Turn promising conversations into work worth doing."},
 tasks:{title:"Tasks",eyebrow:"TEAM EXECUTION",description:"A focused view of commitments, priorities and next steps."},
 calendar:{title:"Calendar",eyebrow:"STUDIO SCHEDULE",description:"See milestones and team commitments in one timeline."},
 clients:{title:"Clients",eyebrow:"RELATIONSHIP MANAGEMENT",description:"Every relationship, with the full context behind it."},
 team:{title:"Team",eyebrow:"PEOPLE & CAPACITY",description:"Understand your team's focus, bandwidth and contribution."},
 portal:{title:"Client portal",eyebrow:"CLIENT EXPERIENCE",description:"A client-facing view of progress, approvals and conversations."},
 deliverables:{title:"Deliverables",eyebrow:"REVIEW & APPROVAL",description:"Keep feedback clear and sign-off moving."},
 finance:{title:"Finance",eyebrow:"COMMERCIAL CONTROL",description:"Connect project economics with the health of your studio."},
 reports:{title:"Insights",eyebrow:"STUDIO INTELLIGENCE",description:"Useful signals for better decisions, not more noise."},
 settings:{title:"Settings",eyebrow:"WORKSPACE PREFERENCES",description:"Configure your studio's space and operating preferences."},
};

function initials(name:string){return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}
function money(value:number|string,currency="USD"){return new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:0}).format(Number(value||0))}
function niceDate(value?:string){if(!value)return "No due date";const d=new Date(value+"T12:00:00");return d.toLocaleDateString("en-US",{month:"short",day:"numeric"})}
function Status({value}:{value:string}){const map:Record<string,string>={active:"bg-emerald-400/10 text-emerald-300",completed:"bg-emerald-400/10 text-emerald-300",paid:"bg-emerald-400/10 text-emerald-300",done:"bg-emerald-400/10 text-emerald-300",review:"bg-violet-400/10 text-violet-200",in_review:"bg-violet-400/10 text-violet-200",sent:"bg-sky-400/10 text-sky-200",planning:"bg-white/[.07] text-white/55",draft:"bg-white/[.07] text-white/55",todo:"bg-white/[.07] text-white/55",new:"bg-white/[.07] text-white/55",qualified:"bg-sky-400/10 text-sky-200",proposal:"bg-violet-400/10 text-violet-200",negotiation:"bg-amber-400/10 text-amber-200",overdue:"bg-rose-400/10 text-rose-200",on_hold:"bg-amber-400/10 text-amber-200",in_progress:"bg-blue-400/10 text-blue-200",urgent:"bg-rose-400/10 text-rose-200",high:"bg-orange-400/10 text-orange-200",medium:"bg-amber-400/10 text-amber-200",low:"bg-white/[.06] text-white/45",approved:"bg-emerald-400/10 text-emerald-300",changes_requested:"bg-amber-400/10 text-amber-200"};return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium capitalize ${map[value]||"bg-white/[.06] text-white/50"}`}><span className="h-1 w-1 rounded-full bg-current"/>{value.replaceAll("_"," ")}</span>}
function Avatar({name,color="violet",size="md"}:{name:string;color?:string;size?:"sm"|"md"|"lg"}){const palettes:Record<string,string>={violet:"bg-violet-400/15 text-violet-200",blue:"bg-blue-400/15 text-blue-200",green:"bg-emerald-400/15 text-emerald-200",orange:"bg-orange-400/15 text-orange-200",pink:"bg-pink-400/15 text-pink-200"};return <span className={`inline-grid shrink-0 place-items-center rounded-full font-semibold ${palettes[color]||palettes.violet} ${size==="sm"?"h-7 w-7 text-[8px]":size==="lg"?"h-11 w-11 text-xs":"h-8 w-8 text-[9px]"}`}>{initials(name)}</span>}
function PanelTitle({children,action}:{children:React.ReactNode;action?:React.ReactNode}){return <div className="mb-4 flex items-center justify-between"><h3 className="text-[13px] font-semibold text-white/85">{children}</h3>{action}</div>}
function EmptyState({title,desc}:{title:string;desc:string}){return <div className="grid min-h-[220px] place-items-center text-center"><div><div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[.03] text-violet-200"><FolderKanban size={18}/></div><div className="text-sm font-semibold">{title}</div><p className="mt-2 text-xs text-white/35">{desc}</p></div></div>}

function Overview({projects,tasks,invoices,onScreen,activity}:{projects:Project[];tasks:Task[];invoices:Invoice[];onScreen:(s:Screen)=>void;activity:ActivityItem[]}){
 const active=projects.filter(p=>p.status==="active").length;
 const open=tasks.filter(t=>t.status!=="done").length;
 const completed=tasks.filter(t=>t.status==="done").length;
 const completion=tasks.length?Math.round(completed/tasks.length*100):0;
 const onTrack=projects.filter(p=>["active","completed"].includes(p.status)).length;
 const review=projects.filter(p=>p.status==="review").length;
 const planning=projects.filter(p=>["planning","on_hold"].includes(p.status)).length;
 const total=Math.max(projects.length,1);
 const collected=invoices.filter(i=>i.status==="paid").reduce((n,i)=>n+Number(i.amount||0),0);
 const outstanding=invoices.filter(i=>!["paid","cancelled"].includes(i.status)).reduce((n,i)=>n+Number(i.amount||0),0);
 const revenueTotal=collected+outstanding;
 const paidShare=revenueTotal?Math.round(collected/revenueTotal*100):0;
 const metricCards=[
  {label:"Collected revenue",value:money(collected),change:"Paid invoices in this workspace",icon:CircleDollarSign,color:"text-emerald-300"},
  {label:"Active projects",value:String(active),change:projects.length+" total projects",icon:FolderKanban,color:"text-violet-200"},
  {label:"Open tasks",value:String(open),change:tasks.length+" total tasks",icon:ListChecks,color:"text-sky-200"},
  {label:"Task completion",value:completion+"%",change:completed+" completed tasks",icon:Gauge,color:"text-amber-200"}
 ];
 return <div className="space-y-5">
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metricCards.map(x=><div key={x.label} className="card p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-[12px] text-white/50">{x.label}</span><span className={"grid h-9 w-9 place-items-center rounded-lg bg-white/[.04] "+x.color}><x.icon size={18}/></span></div><div className="mt-3 text-[26px] font-semibold tracking-[-.05em]">{x.value}</div><div className="mt-1 text-[11px] text-white/40">{x.change}</div></div>)}</div>
  <div className="workspace-photo-banner min-h-[190px]">
   <img src="/images/creative-team.jpg" alt="A creative team reviewing a shared project" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70" loading="lazy" decoding="async"/>
   <div className="relative flex min-h-[190px] flex-col justify-end p-6 sm:p-8"><div className="text-[10px] font-semibold uppercase tracking-[.18em] text-violet-200">Your studio, in one view</div><h2 className="display-font mt-2 max-w-[540px] text-2xl font-semibold sm:text-3xl">Keep the work moving.<br/><span className="text-white/60">Keep the context close.</span></h2></div>
  </div>
  <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
   <div className="card p-5 sm:p-6">
    <PanelTitle action={<button onClick={()=>onScreen("finance")} className="text-[11px] text-violet-200">Open finance <ArrowUpRight size={12} className="inline"/></button>}>Revenue position</PanelTitle>
    <div className="mb-5 flex flex-wrap items-end gap-3"><div className="text-3xl font-semibold tracking-tight">{money(revenueTotal)}</div><span className="mb-1 text-[11px] text-white/40">Total invoice value</span></div>
    <div className="space-y-4">
     <div><div className="mb-2 flex justify-between text-[12px]"><span className="text-white/55">Collected</span><b className="text-emerald-200">{money(collected)}</b></div><div className="h-3 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-emerald-300" style={{width:paidShare+"%"}}/></div></div>
     <div><div className="mb-2 flex justify-between text-[12px]"><span className="text-white/55">Outstanding</span><b className="text-violet-100">{money(outstanding)}</b></div><div className="h-3 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-violet-300" style={{width:(100-paidShare)+"%"}}/></div></div>
    </div>
    <div className="mt-5 flex items-center justify-between border-t border-white/[.06] pt-4 text-[11px]"><span className="text-white/35">Paid share of invoice value</span><b>{paidShare}%</b></div>
   </div>
   <div className="card p-5 sm:p-6">
    <PanelTitle action={<button onClick={()=>onScreen("reports")} className="text-[11px] text-violet-200">Details <ArrowUpRight size={12} className="inline"/></button>}>Delivery overview</PanelTitle>
    <div className="flex items-center gap-5 py-2"><div className="relative grid h-[126px] w-[126px] shrink-0 place-items-center rounded-full" style={{background:"conic-gradient(#9b7afa 0 "+completion+"%,rgba(255,255,255,.07) "+completion+"% 100%)"}}><div className="grid h-[102px] w-[102px] place-items-center rounded-full bg-[#15141b] text-center"><div><div className="text-2xl font-semibold">{completion}%</div><div className="text-[10px] text-white/40">Tasks done</div></div></div></div>
     <div className="min-w-0 flex-1 space-y-3">{[["On track",onTrack,"#9b7afa"],["In review",review,"#80a3eb"],["Planning / hold",planning,"#4f4a5e"]].map(x=><div key={x[0]}><div className="mb-1 flex justify-between text-[11px]"><span className="text-white/50">{x[0]}</span><b className="font-medium">{x[1]}</b></div><div className="h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full" style={{width:(Number(x[1])/total*100)+"%",background:x[2]}}/></div></div>)}</div>
    </div>
    <div className="mt-4 rounded-lg border border-violet-300/10 bg-violet-300/[.045] p-3"><div className="flex items-center gap-2 text-[11px] font-medium text-violet-100"><Sparkles size={13}/>Workspace signal</div><p className="mt-1 text-[11px] leading-5 text-white/45">{review?review+" project(s) currently need review.":"No projects are currently in review."} {open?open+" open task(s) remain across the workspace.":"All tracked tasks are complete."}</p></div>
   </div>
  </div>
  <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
   <div className="card p-5 sm:p-6"><PanelTitle action={<button onClick={()=>onScreen("projects")} className="text-[11px] text-violet-200">All projects <ArrowRight size={12} className="inline"/></button>}>Projects in motion</PanelTitle>
    <div className="overflow-x-auto"><table className="w-full min-w-[510px] text-left"><thead><tr className="border-b border-white/[.06] text-[10px] uppercase tracking-[.12em] text-white/30"><th className="pb-3 font-medium">Project</th><th className="pb-3 font-medium">Status</th><th className="pb-3 font-medium">Progress</th><th className="pb-3 text-right font-medium">Due date</th></tr></thead><tbody>{projects.slice(0,4).map(p=><tr key={p.id} className="border-b border-white/[.045] last:border-0"><td className="py-3"><div className="text-[12px] font-medium">{p.name}</div><div className="mt-1 text-[10px] text-white/35">{p.client_name||p.code}</div></td><td className="py-3"><Status value={p.status}/></td><td className="py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-16 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-violet-300" style={{width:p.progress+"%"}}/></div><span className="text-[10px] text-white/45">{p.progress}%</span></div></td><td className="py-3 text-right text-[11px] text-white/45">{niceDate(p.due_date)}</td></tr>)}</tbody></table></div>
    {projects.length===0&&<EmptyState title="No projects yet" desc="Create a project to start tracking delivery here."/>}
   </div>
   <div className="card p-5 sm:p-6"><PanelTitle action={<button onClick={()=>onScreen("tasks")} className="text-[11px] text-violet-200">View all <ArrowRight size={12} className="inline"/></button>}>Up next</PanelTitle>
    <div className="space-y-1">{tasks.filter(t=>t.status!=="done").slice(0,5).map(t=><div key={t.id} className="flex items-start gap-3 rounded-lg px-2 py-2.5 transition hover:bg-white/[.025]"><div className="mt-1 h-4 w-4 rounded-full border border-white/20"/><div className="min-w-0 flex-1"><div className="truncate text-[12px] font-medium">{t.title}</div><div className="mt-1 text-[10px] text-white/35">{t.project_name}</div></div><div className="text-right"><Status value={t.priority}/><div className="mt-1 text-[9px] text-white/30">{niceDate(t.due_date)}</div></div></div>)}</div>
    {open===0&&<EmptyState title="All caught up" desc="New open tasks will show here."/>}
   </div>
  </div>
  <div className="card p-5 sm:p-6"><PanelTitle>Recent activity <span className="ml-1 rounded-full bg-white/[.05] px-2 py-0.5 text-[10px] text-white/40">{activity.length} records</span></PanelTitle>
   {activity.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{activity.slice(0,6).map(item=><div key={item.id} className="flex gap-3"><Avatar name={item.actor_name||"Workspace"} color="violet"/><div className="min-w-0"><p className="text-[12px] leading-5 text-white/65"><b className="font-semibold text-white/85">{item.actor_name||"Workspace"}</b> {item.action}</p><div className="mt-1 text-[10px] text-violet-200/75">{item.target_type||"Workspace activity"}</div><div className="mt-1 text-[9px] text-white/30">{new Date(item.created_at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</div></div></div>)}</div>:<EmptyState title="No recent activity" desc="Actions recorded in this workspace will appear here."/>}
  </div>
 </div>;
}
function ProjectsView({projects,onCreate,onDelete}:{projects:Project[];onCreate:()=>void;onDelete:(p:Project)=>void}){
 const [query,setQuery]=useState("");const [filter,setFilter]=useState("all");
 const filtered=projects.filter(p=>(p.name+" "+(p.client_name||"")).toLowerCase().includes(query.toLowerCase())&&(filter==="all"||p.status===filter));
 return <div className="space-y-4"><div className="flex flex-col justify-between gap-3 sm:flex-row"><div className="relative max-w-[330px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects..." className="h-10 w-full rounded-lg border border-white/[.08] bg-white/[.025] pl-9 pr-3 text-xs outline-none focus:border-violet-300/40"/></div><div className="flex flex-wrap gap-2"><select value={filter} onChange={e=>setFilter(e.target.value)} className="h-10 rounded-lg border border-white/[.08] bg-[#17161d] px-3 text-xs text-white/70 outline-none"><option value="all">All statuses</option><option value="active">Active</option><option value="planning">Planning</option><option value="review">In review</option><option value="completed">Completed</option></select><button onClick={onCreate} className="btn-primary !py-2.5"><Plus size={14}/>New project</button></div></div>
 <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">{filtered.map((p,i)=><div key={p.id} className="card group p-5 transition hover:-translate-y-0.5 hover:border-violet-300/20"><div className="flex items-start justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl border border-white/[.07] ${["bg-violet-400/10 text-violet-200","bg-sky-400/10 text-sky-200","bg-emerald-400/10 text-emerald-200"][i%3]}`}><FolderKanban size={18}/></div><button onClick={()=>onDelete(p)} aria-label={"Delete "+p.name} title="Delete project" className="rounded-md p-2 text-white/30 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={15}/></button></div><div className="mt-5 flex items-center justify-between gap-2"><h3 className="text-[14px] font-semibold">{p.name}</h3><Status value={p.status}/></div><div className="mt-1 text-[10px] text-white/35">{p.client_name||p.code} <span className="px-1 text-white/20">·</span>{p.code}</div><div className="mt-6 flex items-center justify-between text-[10px]"><span className="text-white/35">Project progress</span><b>{p.progress}%</b></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#c3b0ff] transition-all" style={{width:`${p.progress}%`}}/></div><div className="mt-5 flex items-center justify-between border-t border-white/[.06] pt-4"><div><div className="text-[8px] uppercase tracking-[.12em] text-white/25">Project budget</div><div className="mt-1 text-[12px] font-semibold">{money(p.budget)}</div></div><div className="text-right"><div className="text-[8px] uppercase tracking-[.12em] text-white/25">Due date</div><div className="mt-1 text-[11px] text-white/65">{niceDate(p.due_date)}</div></div></div></div>)}</div>{filtered.length===0&&<div className="card"><EmptyState title="No projects match" desc="Try another search or clear the selected filter."/></div>}</div>;
}

function TasksView({tasks,onToggle,onDelete}:{tasks:Task[];onToggle:(t:Task)=>void;onDelete:(t:Task)=>void}){
 const [tab,setTab]=useState("all");const [query,setQuery]=useState("");
 const filtered=tasks.filter(t=>(tab==="all"||t.status===tab)&&(t.title+" "+(t.project_name||"")).toLowerCase().includes(query.toLowerCase()));
 return <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-1 rounded-lg border border-white/[.07] bg-white/[.02] p-1">{[["all","All"],["todo","To do"],["in_progress","In progress"],["review","In review"],["done","Done"]].map(([v,l])=><button key={v} onClick={()=>setTab(v)} className={`rounded-md px-3 py-1.5 text-[10px] ${tab===v?"bg-violet-400/15 text-violet-100":"text-white/40 hover:text-white"}`}>{l}</button>)}</div><div className="relative w-full max-w-[250px]"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a task..." className="h-9 w-full rounded-lg border border-white/[.08] bg-white/[.025] pl-8 pr-3 text-xs outline-none"/></div></div>
 <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-white/[.07] bg-white/[.02] text-[9px] uppercase tracking-[.13em] text-white/30"><th className="px-5 py-4 font-medium">Task</th><th className="py-4 font-medium">Project</th><th className="py-4 font-medium">Assignee</th><th className="py-4 font-medium">Priority</th><th className="py-4 font-medium">Due</th><th className="py-4 pr-5 font-medium">Status</th></tr></thead><tbody>{filtered.map(t=><tr key={t.id} className="border-b border-white/[.045] last:border-0 hover:bg-white/[.018]"><td className="px-5 py-4"><div className="flex items-center gap-3"><button onClick={()=>onToggle(t)} className={`grid h-4 w-4 place-items-center rounded border ${t.status==="done"?"border-emerald-400 bg-emerald-400 text-[#0b0b0e]":"border-white/20 hover:border-violet-300"}`}>{t.status==="done"&&<Check size={10}/>}</button><span className={`text-[11px] ${t.status==="done"?"text-white/30 line-through":"text-white/80"}`}>{t.title}</span></div></td><td className="text-[10px] text-white/40">{t.project_name}</td><td><div className="flex items-center gap-2"><Avatar name={t.assignee_name||"Team Member"} size="sm"/><span className="text-[10px] text-white/45">{t.assignee_name||"Unassigned"}</span></div></td><td><Status value={t.priority}/></td><td className="text-[10px] text-white/40">{niceDate(t.due_date)}</td><td className="pr-5"><div className="flex items-center gap-3"><Status value={t.status}/><button onClick={()=>onDelete(t)} aria-label={"Delete "+t.title} title="Delete task" className="rounded-md p-1.5 text-white/25 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div>{filtered.length===0&&<EmptyState title="Nothing here yet" desc="Tasks matching these filters will appear here."/>}</div></div>;
}

function PipelineView({leads,onCreate,onDelete,onStageChange}:{leads:Lead[];onCreate:()=>void;onDelete:(l:Lead)=>void;onStageChange:(l:Lead,stage:string)=>void}){
 const closed=leads.filter(x=>x.stage==="won"||x.stage==="lost").length;
 const winRate=closed?Math.round(leads.filter(x=>x.stage==="won").length/closed*100):0;
 const columns=[["new","New"],["qualified","Qualified"],["proposal","Proposal"],["negotiation","Negotiation"],["won","Won"],["lost","Lost"]];
 return <div className="space-y-4"><div className="flex items-center justify-between"><div className="text-[11px] text-white/40">Opportunity pipeline</div><button onClick={onCreate} className="btn-primary !py-2"><Plus size={13}/>New lead</button></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[{l:"Pipeline value",v:money(leads.reduce((a,x)=>a+Number(x.value),0))},{l:"Open opportunities",v:leads.filter(x=>x.stage!=="won"&&x.stage!=="lost").length.toString()},{l:"Avg. deal size",v:money(leads.length?leads.reduce((a,x)=>a+Number(x.value),0)/leads.length:0)},{l:"Win rate",v:winRate+"%"}].map(x=><div key={x.l} className="card p-4"><div className="text-[10px] text-white/35">{x.l}</div><div className="mt-2 text-xl font-semibold">{x.v}</div></div>)}</div><div className="hide-scroll flex gap-3 overflow-x-auto pb-2">{columns.map(([key,title])=><div key={key} className="min-w-[220px] flex-1 rounded-xl border border-white/[.07] bg-white/[.018] p-3"><div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2 text-[11px] font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-violet-300"/>{title}</div><span className="rounded bg-white/[.05] px-1.5 py-0.5 text-[9px] text-white/40">{leads.filter(l=>l.stage===key).length}</span></div><div className="space-y-2">{leads.filter(l=>l.stage===key).map(l=><div key={l.id} className="rounded-lg border border-white/[.07] bg-[#15141b] p-3"><div className="text-[11px] font-semibold">{l.company}</div><div className="mt-1 text-[9px] text-white/35">{l.name}</div><div className="mt-4 flex items-center justify-between"><span className="text-[11px] font-semibold">{money(l.value)}</span><Avatar name={l.name} size="sm"/></div><div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[.06] pt-2"><span className="truncate text-[9px] text-white/35">{l.source||"Direct"}</span><div className="flex items-center gap-1"><select aria-label={"Move "+l.company+" to stage"} value={l.stage} onChange={e=>onStageChange(l,e.target.value)} className="max-w-[108px] rounded-md border border-white/[.08] bg-[#17161d] px-1.5 py-1 text-[9px] text-white/60 outline-none"><option value="new">New</option><option value="qualified">Qualified</option><option value="proposal">Proposal</option><option value="negotiation">Negotiation</option><option value="won">Won</option><option value="lost">Lost</option></select><button onClick={()=>onDelete(l)} aria-label={"Delete "+l.company} title="Delete lead" className="rounded-md p-1.5 text-white/25 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={13}/></button></div></div></div>)}</div></div>)}</div></div>;
}

function CalendarView({milestones}:{milestones:Milestone[]}){
 const [cursor,setCursor]=useState(()=>new Date());
 const year=cursor.getFullYear(),month=cursor.getMonth();
 const monthNames=["January","February","March","April","May","June","July","August","September","October","November","December"];
 const firstDay=new Date(year,month,1).getDay();
 const dayCount=new Date(year,month+1,0).getDate();
 const days=Array.from({length:Math.ceil((firstDay+dayCount)/7)*7},(_,i)=>i-firstDay+1);
 const byDay=(day:number)=>milestones.filter(m=>m.due_date&&new Date(m.due_date+"T12:00:00").getFullYear()===year&&new Date(m.due_date+"T12:00:00").getMonth()===month&&new Date(m.due_date+"T12:00:00").getDate()===day);
 const upcoming=milestones.filter(m=>m.due_date).slice().sort((a,b)=>(a.due_date||"").localeCompare(b.due_date||"")).filter(m=>new Date((m.due_date||"")+"T23:59:59")>=new Date()).slice(0,6);
 return <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
  <div className="card p-5">
   <div className="mb-5 flex items-center justify-between"><div><div className="text-[15px] font-semibold">{monthNames[month]} {year}</div><div className="mt-1 text-[10px] text-white/35">Project milestones from this workspace</div></div><div className="flex gap-1"><button onClick={()=>setCursor(new Date(year,month-1,1))} aria-label="Previous month" className="rounded-lg border border-white/10 p-2 text-white/55"><ChevronLeft size={14}/></button><button onClick={()=>setCursor(new Date(year,month+1,1))} aria-label="Next month" className="rounded-lg border border-white/10 p-2 text-white/55"><ChevronRight size={14}/></button></div></div>
   <div className="grid grid-cols-7 border-b border-white/[.07] pb-3 text-center text-[10px] uppercase text-white/35">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=><div key={x}>{x}</div>)}</div>
   <div className="grid grid-cols-7">{days.map((day,i)=>{const inMonth=day>0&&day<=dayCount;const entries=inMonth?byDay(day):[];const now=new Date();const today=inMonth&&year===now.getFullYear()&&month===now.getMonth()&&day===now.getDate();return <div key={i} className={"min-h-[82px] border-b border-r border-white/[.045] p-2 "+(!inMonth?"opacity-20":"")}><span className={"grid h-7 w-7 place-items-center rounded-full text-[11px] "+(today?"bg-violet-400 font-semibold text-[#120d20]":"text-white/60")}>{inMonth?day:""}</span>{entries.slice(0,2).map((m,index)=><div key={m.id} className="mt-1 flex items-center gap-1 overflow-hidden"><span className={"h-1.5 w-1.5 shrink-0 rounded-full "+(m.status==="completed"?"bg-emerald-300":index===0?"bg-violet-300":"bg-sky-300")}/><span className="truncate text-[9px] text-white/60" title={m.title}>{m.title}</span></div>)}</div>})}</div>
  </div>
  <div className="card p-5"><PanelTitle>Upcoming milestones</PanelTitle><div className="space-y-4">{upcoming.map(m=><div key={m.id} className="flex gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/[.07] bg-white/[.025]"><b className="text-sm">{m.due_date?new Date(m.due_date+"T12:00:00").getDate():"—"}</b><span className="text-[8px] uppercase text-white/35">{m.due_date?new Date(m.due_date+"T12:00:00").toLocaleDateString("en-US",{month:"short"}):"TBD"}</span></div><div className="min-w-0 flex-1 pt-1"><div className="text-[11px] font-medium">{m.title}</div><div className="mt-1 truncate text-[9px] text-white/35">{m.project_name||"Project"}</div></div><Status value={m.status}/></div>)}</div>{upcoming.length===0&&<EmptyState title="No upcoming milestones" desc="Project milestones with due dates will appear here."/>}</div>
 </div>;
}
function ClientsView({clients,projects,invoices,onCreate,onDelete}:{clients:Client[];projects:Project[];invoices:Invoice[];onCreate:()=>void;onDelete:(c:Client)=>void}){
 const active=clients.filter(c=>c.status==="active").length;
 const withEmail=clients.filter(c=>Boolean(c.email)).length;
 const companies=clients.filter(c=>Boolean(c.company)).length;
 return <div className="space-y-4">
  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
   {[["Total clients",clients.length],["Active clients",active],["With contact email",withEmail],["Company profiles",companies]].map(x=><div key={x[0]} className="card p-4"><div className="text-[11px] text-white/40">{x[0]}</div><div className="mt-2 text-2xl font-semibold">{x[1]}</div></div>)}
  </div>
  <div className="card overflow-hidden">
   <div className="flex items-center justify-between border-b border-white/[.06] p-5"><div><div className="text-[14px] font-semibold">All clients</div><div className="mt-1 text-[10px] text-white/35">Contacts and project relationships in this workspace</div></div><button onClick={onCreate} className="btn-primary !py-2"><Plus size={13}/>Add client</button></div>
   <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left">
    <thead><tr className="border-b border-white/[.06] text-[10px] uppercase text-white/30"><th className="px-5 py-3 font-medium">Client</th><th className="py-3 font-medium">Contact</th><th className="py-3 font-medium">Projects</th><th className="py-3 font-medium">Invoice volume</th><th className="py-3 pr-5 font-medium">Status / Action</th></tr></thead>
    <tbody>{clients.map((c,i)=>{
      const count=projects.filter(p=>String(p.client)===String(c.id)||(!p.client&&p.client_name===(c.company||c.name))).length;
      const volume=invoices.filter(inv=>String(inv.client)===String(c.id)||(!inv.client&&inv.client_name===(c.company||c.name))).reduce((sum,inv)=>sum+Number(inv.amount||0),0);
      return <tr key={c.id} className="border-b border-white/[.045] last:border-0">
       <td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar name={c.company||c.name} color={["violet","blue","green","orange"][i%4]}/><div><div className="text-[12px] font-medium">{c.company||c.name}</div><div className="mt-1 text-[10px] text-white/35">{c.name}</div></div></div></td>
       <td className="text-[11px] text-white/55">{c.email||"No email on file"}</td><td className="text-[11px] text-white/55">{count}</td><td className="text-[11px] font-medium">{money(volume)}</td>
       <td className="pr-5"><div className="flex items-center gap-3"><Status value={c.status}/><button onClick={()=>onDelete(c)} aria-label={"Delete "+(c.company||c.name)} title="Delete client" className="rounded-md p-1.5 text-white/25 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14}/></button></div></td>
      </tr>;
    })}</tbody>
   </table></div>
   {clients.length===0&&<EmptyState title="No clients yet" desc="Add the first client to this workspace to start tracking relationships."/>}
  </div>
 </div>;
}
function TeamView({members}:{members:TeamMember[]}){
 const roles=["owner","admin","manager","member","client"];
 const roleLabel=(role:string)=>role==="owner"?"Owner":role==="admin"?"Admin":role==="manager"?"Manager":role==="client"?"Client":"Member";
 const activeMembers=members.filter(m=>m.role!=="client");
 return <div className="space-y-4">
  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
   {[["Workspace people",members.length],["Internal team",activeMembers.length],["Managers",members.filter(m=>["owner","admin","manager"].includes(m.role)).length],["Client accounts",members.filter(m=>m.role==="client").length]].map(x=><div key={x[0]} className="card p-4"><div className="text-[11px] text-white/40">{x[0]}</div><div className="mt-2 text-2xl font-semibold">{x[1]}</div></div>)}
  </div>
  <div className="flex items-center justify-between gap-3"><div><h3 className="text-[14px] font-semibold">Workspace directory</h3><p className="mt-1 text-[10px] text-white/35">Memberships and roles returned by the workspace API.</p></div><div className="flex flex-wrap gap-1">{roles.filter(r=>members.some(m=>m.role===r)).map(r=><span key={r} className="rounded-full border border-white/[.08] px-2.5 py-1 text-[9px] text-white/45">{roleLabel(r)}</span>)}</div></div>
  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
   {members.map((m,i)=><div key={m.id} className="card p-5">
    <div className="flex items-center gap-3"><Avatar name={m.full_name||m.email} size="lg" color={["violet","blue","green","orange","pink"][i%5]}/><div className="min-w-0"><div className="truncate text-[13px] font-semibold">{m.full_name||m.email}</div><div className="mt-1 truncate text-[10px] text-white/40">{m.email}</div></div></div>
    <div className="mt-5 flex items-center justify-between border-t border-white/[.06] pt-4"><div><div className="text-[9px] text-white/30">{m.title||"Workspace member"}</div><div className="mt-1 text-[10px] text-white/60">{roleLabel(m.role)}</div></div></div>
   </div>)}
  </div>
  {members.length===0&&<div className="card"><EmptyState title="No workspace members" desc="Memberships will appear here as people join the workspace."/></div>}
 </div>;
}
function DeliverablesView({items,onApprove,onRequestChanges,onDelete}:{items:Deliverable[];onApprove:(item:Deliverable)=>void;onRequestChanges:(item:Deliverable)=>void;onDelete:(item:Deliverable)=>void}){
 return <div className="space-y-3">
  {items.map(item=><div key={item.id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
   <div className="flex min-w-0 items-center gap-4">
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/[.07] bg-white/[.03] text-violet-200"><FileCheck2 size={18}/></div>
    <div className="min-w-0"><div className="truncate text-[13px] font-semibold">{item.title}</div><div className="mt-1 text-[10px] text-white/40">{item.project_name||"Project"}{item.sender_name?" · "+item.sender_name:""}</div><div className="mt-1 text-[9px] text-white/25">{niceDate(item.updated_at?.slice(0,10)||item.created_at?.slice(0,10))}</div>{item.feedback&&<div className="mt-2 text-[10px] text-amber-200/75">{item.feedback}</div>}</div>
   </div>
   <div className="flex shrink-0 items-center gap-2">
    <Status value={item.status}/>
    {item.status==="in_review"&&<><button onClick={()=>onApprove(item)} className="rounded-lg border border-emerald-300/15 bg-emerald-300/[.07] p-2.5 text-emerald-200 transition hover:bg-emerald-300/15" title="Approve deliverable"><Check size={14}/></button><button onClick={()=>onRequestChanges(item)} className="rounded-lg border border-white/10 bg-white/[.03] p-2.5 text-white/55 transition hover:bg-white/[.07]" title="Request changes"><MessageSquare size={14}/></button></>}
    <button onClick={()=>onDelete(item)} aria-label={"Delete "+item.title} title="Delete deliverable" className="rounded-lg p-2 text-white/25 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14}/></button>
   </div>
  </div>)}
  {items.length===0&&<div className="card"><EmptyState title="No deliverables yet" desc="Files and review items shared with this studio will appear here."/></div>}
 </div>;
}
function FinanceView({invoices,onCreate,onDelete}:{invoices:Invoice[];onCreate?:()=>void;onDelete?:(i:Invoice)=>void}){
 const paid=invoices.filter(i=>i.status==="paid").reduce((n,i)=>n+Number(i.amount||0),0);
 const outstanding=invoices.filter(i=>!["paid","cancelled"].includes(i.status)).reduce((n,i)=>n+Number(i.amount||0),0);
 const overdue=invoices.filter(i=>i.status==="overdue").reduce((n,i)=>n+Number(i.amount||0),0);
 const average=invoices.length?invoices.reduce((n,i)=>n+Number(i.amount||0),0)/invoices.length:0;
 const stats=[{l:"Collected",v:money(paid),c:"Paid invoices",ic:Wallet},{l:"Outstanding",v:money(outstanding),c:"Unpaid invoices",ic:ReceiptText},{l:"Overdue",v:money(overdue),c:"Past-due invoices",ic:Clock3},{l:"Average invoice",v:money(average),c:invoices.length+" invoices",ic:ChartNoAxesCombined}];
 return <div className="space-y-4">
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(x=><div key={x.l} className="card p-4"><div className="flex justify-between"><span className="text-[11px] text-white/45">{x.l}</span><x.ic size={16} className="text-violet-200"/></div><div className="mt-3 text-2xl font-semibold tracking-tight">{x.v}</div><div className="mt-1 text-[10px] text-white/35">{x.c}</div></div>)}</div>
  <div className="card overflow-hidden"><div className="flex items-center justify-between border-b border-white/[.06] p-5"><div><div className="text-[14px] font-semibold">Invoices</div><div className="mt-1 text-[10px] text-white/35">Live billing records for this workspace</div></div><button onClick={onCreate} className="btn-primary !py-2"><Plus size={13}/>New invoice</button></div>
   <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left"><thead><tr className="border-b border-white/[.06] text-[10px] uppercase text-white/30"><th className="px-5 py-3 font-medium">Invoice</th><th className="py-3 font-medium">Client</th><th className="py-3 font-medium">Due date</th><th className="py-3 font-medium">Amount</th><th className="py-3 pr-5 font-medium">Status / Action</th></tr></thead><tbody>{invoices.map(x=><tr key={x.id} className="border-b border-white/[.045] last:border-0"><td className="px-5 py-4 text-[11px] font-medium text-violet-200">{x.number}</td><td className="text-[11px] text-white/60">{x.client_name||"Unlinked client"}</td><td className="text-[11px] text-white/40">{niceDate(x.due_date)}</td><td className="text-[12px] font-semibold">{money(x.amount,x.currency)}</td><td className="pr-5"><div className="flex items-center gap-3"><Status value={x.status}/>{onDelete&&<button onClick={()=>onDelete(x)} aria-label={"Delete "+x.number} title="Delete invoice" className="rounded-md p-1.5 text-white/25 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14}/></button>}</div></td></tr>)}</tbody></table></div>
   {invoices.length===0&&<EmptyState title="No invoices yet" desc="Create the first invoice to see live financial totals here."/>}
  </div>
 </div>;
}
function ReportsView({projects,invoices}:{projects:Project[];invoices:Invoice[]}){
 const totalBudget=projects.reduce((n,p)=>n+Number(p.budget||0),0);
 const totalBilled=invoices.reduce((n,i)=>n+Number(i.amount||0),0);
 const paid=invoices.filter(i=>i.status==="paid").reduce((n,i)=>n+Number(i.amount||0),0);
 const averageProgress=projects.length?Math.round(projects.reduce((n,p)=>n+p.progress,0)/projects.length):0;
 const projectStates=["planning","active","review","on_hold","completed"];
 return <div className="grid gap-4 xl:grid-cols-2">
  <div className="card p-5"><PanelTitle>Portfolio overview</PanelTitle><div className="mt-5 grid grid-cols-2 gap-3">{[["Projects",projects.length],["Total project budget",money(totalBudget)],["Invoiced",money(totalBilled)],["Collected",money(paid)]].map(x=><div key={x[0]} className="rounded-xl border border-white/[.06] bg-white/[.025] p-4"><div className="text-[10px] text-white/40">{x[0]}</div><div className="mt-2 text-xl font-semibold">{x[1]}</div></div>)}</div></div>
  <div className="card p-5"><PanelTitle>Project progress</PanelTitle><div className="mb-5 flex items-end gap-3"><div className="text-3xl font-semibold">{averageProgress}%</div><span className="mb-1 text-[10px] text-white/35">Average completion</span></div><div className="space-y-4">{projects.slice(0,6).map(p=><div key={p.id}><div className="mb-2 flex justify-between gap-3 text-[11px]"><span className="truncate text-white/60">{p.name}</span><b>{p.progress}%</b></div><div className="h-2 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-violet-300" style={{width:p.progress+"%"}}/></div></div>)}</div>{projects.length===0&&<EmptyState title="No project data" desc="Project delivery progress will appear here."/ >}</div>
  <div className="card p-5"><PanelTitle>Project status mix</PanelTitle><div className="space-y-4">{projectStates.map(state=>{const count=projects.filter(p=>p.status===state).length;const width=projects.length?count/projects.length*100:0;return <div key={state}><div className="mb-2 flex justify-between text-[11px]"><span className="capitalize text-white/50">{state.replaceAll("_"," ")}</span><b>{count}</b></div><div className="h-2 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-violet-300" style={{width:width+"%"}}/></div></div>})}</div></div>
  <div className="card p-5"><PanelTitle>Invoice status</PanelTitle><div className="space-y-4">{["draft","sent","paid","overdue","cancelled"].map(state=>{const items=invoices.filter(i=>i.status===state);const value=items.reduce((n,i)=>n+Number(i.amount||0),0);return <div key={state} className="flex items-center justify-between rounded-lg border border-white/[.06] bg-white/[.02] p-3"><div><div className="text-[11px] capitalize">{state}</div><div className="mt-1 text-[9px] text-white/35">{items.length} invoices</div></div><b className="text-[13px]">{money(value)}</b></div>})}</div></div>
 </div>;
}
function SettingsView(){const [toggles,setToggles]=useState([true,true,false,true]);return <div className="grid gap-4 xl:grid-cols-[220px_1fr]"><div className="card p-3">{["General","Members & roles","Notifications","Security","Integrations","Billing"].map((x,i)=><button key={x} className={`mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] ${i===0?"bg-violet-400/10 text-violet-100":"text-white/45 hover:bg-white/[.03]"}`}><Settings2 size={13}/>{x}</button>)}</div><div className="space-y-4"><div className="card p-5"><div className="text-sm font-semibold">Workspace profile</div><p className="mt-1 text-[10px] text-white/35">The details your team and clients see.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{[["Workspace name","Northstar Studio"],["Workspace URL","northstar.lorvyn.app"],["Default currency","USD · US Dollar"],["Time zone","Amsterdam (GMT+1)"]].map(x=><label key={x[0]} className="block"><span className="mb-2 block text-[9px] text-white/40">{x[0]}</span><input defaultValue={x[1]} className="h-10 w-full rounded-lg border border-white/[.08] bg-white/[.025] px-3 text-[11px] text-white/75 outline-none focus:border-violet-300/40"/></label>)}</div><button className="btn-primary mt-5 !py-2.5">Save changes</button></div><div className="card p-5"><div className="text-sm font-semibold">Notifications</div><p className="mt-1 text-[10px] text-white/35">Choose which updates reach you.</p><div className="mt-5 space-y-4">{["Project updates and milestones","Client comments and approvals","Invoice and payment activity","Weekly studio summary"].map((x,i)=><div key={x} className="flex items-center justify-between"><span className="text-[11px] text-white/65">{x}</span><button onClick={()=>setToggles(a=>a.map((v,j)=>j===i?!v:v))} className={`h-5 w-9 rounded-full p-0.5 transition ${toggles[i]?"bg-violet-400":"bg-white/15"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${toggles[i]?"translate-x-4":"translate-x-0"}`}/></button></div>)}</div></div></div></div>}

function PortalView({projects,deliverables,invoices,messages,messageDraft,onMessageDraftChange,onSendMessage,onApprove,onRequestChanges,onDelete}:{projects:Project[];deliverables:Deliverable[];invoices:Invoice[];messages:WorkspaceMessage[];messageDraft:string;onMessageDraftChange:(value:string)=>void;onSendMessage:(projectId:number|string,body:string)=>void;onApprove:(d:Deliverable)=>void;onRequestChanges:(d:Deliverable)=>void;onDelete:(d:Deliverable)=>void}){const [tab,setTab]=useState("overview");const [messageProject,setMessageProject]=useState(String(projects[0]?.id||""));const activeMessageProject=projects.some(p=>String(p.id)===messageProject)?messageProject:String(projects[0]?.id||"");return <div className="space-y-5"><div className="rounded-2xl border border-violet-300/15 bg-gradient-to-r from-violet-500/[.13] via-[#18151f] to-[#14131a] p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-[9px] font-semibold uppercase tracking-[.16em] text-violet-200">NORTHSTAR STUDIO · CLIENT SPACE</div><h2 className="mt-3 text-2xl font-semibold">Good morning, Lena.</h2><p className="mt-2 max-w-[520px] text-[11px] leading-5 text-white/45">Everything related to your work with Northstar, in one considered space.</p></div><div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3"><div className="text-[8px] text-white/35">YOUR ACCOUNT MANAGER</div><div className="mt-2 flex items-center gap-2"><Avatar name="Alex Morgan"/><div className="text-[10px] font-medium">Alex Morgan</div></div></div></div></div><div className="flex gap-1 border-b border-white/[.07]">{["overview","deliverables","messages","billing"].map(x=><button onClick={()=>setTab(x)} key={x} className={`border-b-2 px-4 py-3 text-[10px] capitalize ${tab===x?"border-violet-300 text-violet-100":"border-transparent text-white/35"}`}>{x}</button>)}</div>{tab==="overview"&&<div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]"><div className="card p-5"><PanelTitle>Project progress</PanelTitle>{projects.slice(0,3).map(p=><div key={p.id} className="mb-5 last:mb-0"><div className="flex justify-between"><div className="text-[11px] font-medium">{p.name}</div><span className="text-[10px] text-white/40">{p.progress}%</span></div><div className="mt-2 h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-violet-300" style={{width:`${p.progress}%`}}/></div><div className="mt-2 text-[9px] text-white/35">Next milestone · {niceDate(p.due_date)}</div></div>)}</div><div className="card p-5"><PanelTitle>Latest updates</PanelTitle>{["Homepage direction is ready for review","Your team shared 3 new design files","The discovery milestone has been completed"].map((x,i)=><div key={x} className="flex gap-3 border-b border-white/[.05] py-3 last:border-0"><div className="grid h-7 w-7 place-items-center rounded-lg bg-violet-300/10 text-violet-200"><Bell size={13}/></div><div><div className="text-[10px] text-white/65">{x}</div><div className="mt-1 text-[8px] text-white/30">{["12 min ago","Yesterday","Oct 16"][i]}</div></div></div>)}</div></div>}{tab==="deliverables"&&<DeliverablesView items={deliverables} onApprove={onApprove} onRequestChanges={onRequestChanges} onDelete={onDelete}/>} {tab==="messages"&&<div className="card p-5"><div className="flex flex-wrap items-center justify-between gap-3"><PanelTitle>Project conversation</PanelTitle><select aria-label="Select project conversation" value={activeMessageProject} onChange={e=>setMessageProject(e.target.value)} className="h-9 max-w-[260px] rounded-lg border border-white/[.08] bg-[#17161d] px-3 text-[11px] text-white/70 outline-none">{projects.map(p=><option key={p.id} value={String(p.id)}>{p.name}</option>)}</select></div><div className="max-h-[390px] space-y-3 overflow-y-auto py-2">{messages.filter(m=>String(m.project)===activeMessageProject).slice().sort((a,b)=>a.created_at.localeCompare(b.created_at)).map(m=><div key={m.id} className="flex gap-3"><Avatar name={m.sender_name||"Workspace member"}/><div className="max-w-[85%] rounded-xl border border-white/[.07] bg-white/[.025] p-3"><div className="text-[10px] text-violet-200">{m.sender_name||"Workspace member"} · {new Date(m.created_at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</div><div className="mt-1 text-[12px] leading-5 text-white/65">{m.body}</div></div></div>)}</div>{messages.filter(m=>String(m.project)===activeMessageProject).length===0&&<EmptyState title="No messages yet" desc="Start the conversation with this project's team."/>}<div className="mt-5 flex gap-2"><input value={messageDraft} onChange={e=>onMessageDraftChange(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(activeMessageProject&&messageDraft.trim())onSendMessage(activeMessageProject,messageDraft);}}} placeholder="Write a message..." disabled={!activeMessageProject} className="h-11 flex-1 rounded-lg border border-white/[.08] bg-white/[.025] px-3 text-[12px] outline-none"/><button disabled={!activeMessageProject||!messageDraft.trim()} onClick={()=>onSendMessage(activeMessageProject,messageDraft)} className="btn-primary !px-4 disabled:opacity-40"><Send size={14}/></button></div></div>}{tab==="billing"&&<FinanceView invoices={invoices}/>}</div>}

export default function Workspace({clientMode=false}:{clientMode?:boolean}){
 const navigate=useNavigate();
 const [screen,setScreen]=useState<Screen>(clientMode?"portal":"overview");
 const [projects,setProjects]=useState<Project[]>(seedProjects);const [tasks,setTasks]=useState<Task[]>(seedTasks);
 const [leads,setLeads]=useState<Lead[]>(seedLeads);const [clients,setClients]=useState<Client[]>(seedClients);const [invoices,setInvoices]=useState<Invoice[]>(seedInvoices);const [deliverables,setDeliverables]=useState<Deliverable[]>(previewDeliverables);const [teamMembers,setTeamMembers]=useState<TeamMember[]>(previewTeamMembers);const [milestones,setMilestones]=useState<Milestone[]>(previewMilestones);
 const [search,setSearch]=useState("");const [searchOpen,setSearchOpen]=useState(false);const [menuOpen,setMenuOpen]=useState(false);const [collapsed,setCollapsed]=useState(false);
 const [modal,setModal]=useState(false);const [createKind,setCreateKind]=useState<RecordKind|null>(null);const [pendingDelete,setPendingDelete]=useState<{kind:DeleteKind;id:number|string;label:string}|null>(null);const [deleteBusy,setDeleteBusy]=useState(false);const [form,setForm]=useState({name:"",client:"",budget:"12000",due_date:"2027-01-15"});
 const [toast,setToast]=useState("");const [live,setLive]=useState(false);const [activity,setActivity]=useState<ActivityItem[]>(previewActivity);const [messages,setMessages]=useState<WorkspaceMessage[]>(previewMessages);const [messageDraft,setMessageDraft]=useState("");
 const meta=screenTitles[screen];const user=JSON.parse(localStorage.getItem("lorvyn_user")||'{"name":"Alex Morgan"}') as {name?:string};
 useEffect(()=>{if(!isAuthenticated())return;api<{workspace:{name:string}}>("/auth/me/").then(r=>setLive(Boolean(r.workspace))).catch(()=>setLive(false));},[]);
 useEffect(()=>{if(!isAuthenticated())return;api<{projects:Project[];tasks:Task[];activity:ActivityItem[]}>("/dashboard/").then(r=>{setProjects(r.projects||[]);setTasks(r.tasks||[]);setActivity(r.activity||[])}).catch(()=>{});},[]);
  useEffect(()=>{if(!isAuthenticated())return;Promise.all([
    api<{results:Lead[]}>("/leads/"),
    api<{results:Client[]}>("/clients/"),
    api<{results:Invoice[]}>("/invoices/"),
    api<{results:Deliverable[]}>("/deliverables/"),
    api<{results:TeamMember[]}>("/members/"),
    api<{results:Milestone[]}>("/milestones/"),
    api<{results:WorkspaceMessage[]}>("/messages/"),
    api<{results:Project[]}>("/projects/"),
    api<{results:Task[]}>("/tasks/")
  ]).then(([l,c,i,d,m,ms,msg,pr,t])=>{
    setLeads(l.results||[]);
    setClients(c.results||[]);
    setInvoices(i.results||[]);
    setDeliverables(d.results||[]);
    setTeamMembers(m.results||[]);
    setMilestones(ms.results||[]);
    setMessages(msg.results||[]);
    setProjects(pr.results||[]);
    setTasks(t.results||[]);
  }).catch(()=>{});},[]);
 const activeTitle=meta.title;
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(""),2800)};
 const logout=()=>{localStorage.removeItem("lorvyn_access");localStorage.removeItem("lorvyn_refresh");localStorage.removeItem("lorvyn_user");navigate("/")};
 const createProject=async()=>{if(!form.name.trim())return;const linkedClient=clients.find(c=>(c.company||c.name).trim().toLowerCase()===form.client.trim().toLowerCase()||c.name.trim().toLowerCase()===form.client.trim().toLowerCase());const newProject:Project={id:Date.now(),name:form.name,code:"LV-"+String(projects.length+1).padStart(3,"0"),client:linkedClient?.id??null,client_name:linkedClient?.company||linkedClient?.name||form.client,status:"planning",progress:0,budget:Number(form.budget),due_date:form.due_date};try{if(isAuthenticated()){const remote=await api<Project>("/projects/",{method:"POST",body:JSON.stringify({name:form.name,code:newProject.code,client:linkedClient?.id??null,description:"",status:"planning",budget:Number(form.budget),currency:"USD",due_date:form.due_date,progress:0})});setProjects(p=>[remote,...p]);}else setProjects(p=>[newProject,...p]);setModal(false);setForm({name:"",client:"",budget:"12000",due_date:"2027-01-15"});notify("Project created successfully");}catch(error){notify(error instanceof Error?error.message:"Project could not be created");return}};
 const createRecord=async(payload:Record<string,string>)=>{
    if(createKind==="client"){
      const body={name:payload.name,company:payload.company,email:payload.email,status:"active"};
      if(isAuthenticated()){const record=await api<Client>("/clients/",{method:"POST",body:JSON.stringify(body)});setClients(a=>[record,...a]);}
      else setClients(a=>[{id:Date.now(),...body},...a]);
    }else if(createKind==="lead"){
      const body={name:payload.name,company:payload.company,email:payload.email,source:payload.source,stage:"new",value:Number(payload.value||0)};
      if(isAuthenticated()){const record=await api<Lead>("/leads/",{method:"POST",body:JSON.stringify(body)});setLeads(a=>[record,...a]);}
      else setLeads(a=>[{id:Date.now(),...body},...a]);
    }else if(createKind==="invoice"){
      const body={client:Number(payload.client),amount:Number(payload.value),currency:"USD",status:"draft",due_date:payload.due_date||null};
      if(isAuthenticated()){const record=await api<Invoice>("/invoices/",{method:"POST",body:JSON.stringify(body)});setInvoices(a=>[record,...a]);}
      else setInvoices(a=>[{id:Date.now(),number:"INV-DEMO-"+Date.now(),client:Number(payload.client),client_name:clients.find(c=>String(c.id)===payload.client)?.company||"Demo client",status:"draft",amount:body.amount,currency:"USD",due_date:payload.due_date},...a]);
    }
    setCreateKind(null);
    notify("Record saved to this workspace");
  };
const toggleTask=async(t:Task)=>{const next=t.status==="done"?"todo":"done";try{if(isAuthenticated())await api("/tasks/"+t.id+"/",{method:"PATCH",body:JSON.stringify({status:next})});setTasks(a=>a.map(x=>x.id===t.id?{...x,status:next}:x));}catch(error){notify(error instanceof Error?error.message:"Task status could not be updated");}};
 const requestDelete=(kind:DeleteKind,record:{id:number|string;name?:string;title?:string;company?:string;number?:string})=>{
  const label=record.name||record.title||record.company||record.number||"this record";
  setPendingDelete({kind,id:record.id,label});
 };
 const confirmDelete=async()=>{
  if(!pendingDelete||deleteBusy)return;
  const target=pendingDelete;setDeleteBusy(true);
  const routes:Record<DeleteKind,string>={project:"projects",task:"tasks",client:"clients",lead:"leads",invoice:"invoices",deliverable:"deliverables"};
  try{
    if(isAuthenticated())await api("/"+routes[target.kind]+"/"+target.id+"/",{method:"DELETE"});
    if(target.kind==="project"){
      setProjects(a=>a.filter(x=>String(x.id)!==String(target.id)));
      setTasks(a=>a.filter(x=>String(x.project)!==String(target.id)));
      setDeliverables(a=>a.filter(x=>String(x.project)!==String(target.id)));
      setMilestones(a=>a.filter(x=>String(x.project)!==String(target.id)));
      setInvoices(a=>a.map(x=>String(x.project)===String(target.id)?{...x,project:null}:x));
    }else if(target.kind==="task")setTasks(a=>a.filter(x=>String(x.id)!==String(target.id)));
    else if(target.kind==="client"){
      setClients(a=>a.filter(x=>String(x.id)!==String(target.id)));
      setProjects(a=>a.map(x=>String(x.client)===String(target.id)?{...x,client:null,client_name:""}:x));
      setInvoices(a=>a.map(x=>String(x.client)===String(target.id)?{...x,client:null,client_name:""}:x));
    }else if(target.kind==="lead")setLeads(a=>a.filter(x=>String(x.id)!==String(target.id)));
    else if(target.kind==="invoice")setInvoices(a=>a.filter(x=>String(x.id)!==String(target.id)));
    else if(target.kind==="deliverable")setDeliverables(a=>a.filter(x=>String(x.id)!==String(target.id)));
    setPendingDelete(null);
    notify(target.label+" deleted");
  }catch(error){notify(error instanceof Error?error.message:"The record could not be deleted");}
  finally{setDeleteBusy(false);}
 };
 const updateLeadStage=async(lead:Lead,stage:string)=>{
  try{if(isAuthenticated())await api("/leads/"+lead.id+"/",{method:"PATCH",body:JSON.stringify({stage})});setLeads(a=>a.map(x=>x.id===lead.id?{...x,stage}:x));}
  catch(error){notify(error instanceof Error?error.message:"Lead stage could not be updated");}
 };
 const approveDeliverable=async(item:Deliverable)=>{
  try{const updated=isAuthenticated()?await api<Deliverable>("/deliverables/"+item.id+"/approve/",{method:"POST",body:JSON.stringify({})}):{...item,status:"approved"};setDeliverables(a=>a.map(x=>x.id===item.id?{...x,...updated}:x));notify("Deliverable approved");}
  catch(error){notify(error instanceof Error?error.message:"Approval could not be saved");}
 };
 const requestDeliverableChanges=async(item:Deliverable)=>{
  try{const updated=isAuthenticated()?await api<Deliverable>("/deliverables/"+item.id+"/request_changes/",{method:"POST",body:JSON.stringify({feedback:"Please review the latest version and address the requested changes."})}):{...item,status:"changes_requested",feedback:"Changes requested"};setDeliverables(a=>a.map(x=>x.id===item.id?{...x,...updated}:x));notify("Changes requested");}
  catch(error){notify(error instanceof Error?error.message:"Feedback could not be saved");}
 };
  const sendPortalMessage=async(projectId:number|string,body:string)=>{
  const clean=body.trim();
  if(!clean||!projectId)return;
  try{
    const previewProject=projects.find(p=>String(p.id)===String(projectId));
    const message=isAuthenticated()
      ? await api<WorkspaceMessage>("/messages/",{method:"POST",body:JSON.stringify({project:Number(projectId),body:clean})})
      : {id:Date.now(),project:projectId,project_name:previewProject?.name||"Project",sender_name:user.name||"Alex Morgan",body:clean,created_at:new Date().toISOString()};
    setMessages(a=>[...a,message]);
    setMessageDraft("");
    notify("Message sent");
  }catch(error){notify(error instanceof Error?error.message:"Message could not be sent");}
 };
   const exportCurrentView=()=>{
    let rows:Record<string,unknown>[]=[];
    if(screen==="projects")rows=projects as unknown as Record<string,unknown>[];
    else if(screen==="tasks")rows=tasks as unknown as Record<string,unknown>[];
    else if(screen==="leads")rows=leads as unknown as Record<string,unknown>[];
    else if(screen==="clients")rows=clients as unknown as Record<string,unknown>[];
    else if(screen==="finance")rows=invoices as unknown as Record<string,unknown>[];
    else if(screen==="deliverables")rows=deliverables as unknown as Record<string,unknown>[];
    else if(screen==="team")rows=teamMembers as unknown as Record<string,unknown>[];
    else if(screen==="calendar")rows=milestones as unknown as Record<string,unknown>[];
    else if(screen==="portal")rows=messages as unknown as Record<string,unknown>[];
    else if(screen==="reports")rows=[...projects,...invoices] as unknown as Record<string,unknown>[];
    else rows=[...projects,...tasks] as unknown as Record<string,unknown>[];
    if(!rows.length){notify("There are no records to export on this screen");return;}
    const headers=Array.from(new Set(rows.flatMap(row=>Object.keys(row))));
    const quote=(value:unknown)=>'"'+String(value??"").replaceAll('"','""')+'"';
    const csv=[headers.map(quote).join(","),...rows.map(row=>headers.map(key=>quote(row[key])).join(","))].join("\r\n");
    const blob=new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="lorvyn-"+screen+"-"+new Date().toISOString().slice(0,10)+".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify("CSV exported");
 };
 const searchResults=[...projects.map(p=>({label:p.name,sub:"Project",s:"projects" as Screen})),...clients.map(c=>({label:c.company||c.name,sub:"Client",s:"clients" as Screen})),...tasks.map(t=>({label:t.title,sub:"Task",s:"tasks" as Screen}))].filter(x=>x.label.toLowerCase().includes(search.toLowerCase())).slice(0,7);
 const changeScreen=(s:Screen)=>{setScreen(s);setMenuOpen(false);};
 const navElement=(s:Screen,label:string,Icon:React.ElementType)=><button key={s} onClick={()=>changeScreen(s)} className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${screen===s?"bg-violet-400/[.13] text-violet-100":"text-white/43 hover:bg-white/[.04] hover:text-white/80"} `} title={collapsed?label:undefined}><Icon size={16} className={screen===s?"text-violet-200":"text-white/35 group-hover:text-white/65"}/>{!collapsed&&<span className="flex-1 text-[11px] font-medium">{label}</span>}{s==="tasks"&&!collapsed&&<span className="rounded bg-white/[.06] px-1.5 py-0.5 text-[8px] text-white/40">{tasks.filter(t=>t.status!=="done").length}</span>}</button>;
 return <div className="workspace-ui flex min-h-screen bg-[#0b0a0f] text-[#f3f0f8]">
  {menuOpen&&<button aria-label="Close menu" onClick={()=>setMenuOpen(false)} className="fixed inset-0 z-30 bg-black/60 lg:hidden"/>}
  <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/[.07] bg-[#0f0e14] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen ${menuOpen?"translate-x-0":"-translate-x-full lg:translate-x-0"} ${collapsed?"w-[76px]":"w-[248px]"}`}>
   <div className={`flex h-[70px] items-center border-b border-white/[.06] px-5 ${collapsed?"justify-center":"justify-between"}`}><Brand compact={collapsed}/>{!collapsed&&<button onClick={()=>setCollapsed(true)} className="hidden rounded-md p-1.5 text-white/30 hover:bg-white/[.05] lg:block"><PanelLeftClose size={15}/></button>}</div>
   {!collapsed&&<button className="mx-3 mt-4 flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-2.5 text-left"><div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-400/15 text-violet-200"><Mark size={22}/></div><div className="min-w-0 flex-1"><div className="truncate text-[10px] font-semibold">Northstar Studio</div><div className="mt-0.5 text-[8px] text-white/35">Studio plan</div></div><ChevronDown size={13} className="text-white/30"/></button>}
   <nav className="hide-scroll flex-1 overflow-y-auto px-3 pb-4 pt-5">{navGroups.map(g=><div key={g.label} className="mb-6"><div className={`mb-2 px-3 text-[8px] font-semibold tracking-[.16em] text-white/25 ${collapsed?"text-center":" "}`}>{collapsed?"···":g.label}</div><div className="space-y-1">{g.items.map(([s,l,I])=>navElement(s as Screen,l,I as React.ElementType))}</div></div>)}<div className="mb-2"><div className={`mb-2 px-3 text-[8px] font-semibold tracking-[.16em] text-white/25 ${collapsed?"text-center":""}`}>{collapsed?"···":"PREFERENCES"}</div>{navElement("settings","Settings",Settings2)}</div></nav>
   {!collapsed&&<div className="mx-3 mb-3 rounded-xl border border-violet-300/10 bg-violet-400/[.055] p-3"><div className="flex items-center gap-2 text-[9px] font-semibold text-violet-100"><Sparkles size={12}/>Studio snapshot</div><p className="mt-2 text-[9px] leading-4 text-white/40">See workload, milestones and delivery signals across your workspace.</p><button onClick={()=>changeScreen("reports")} className="mt-2 text-[9px] text-violet-200">Explore insights ↗</button></div>}
   <div className="border-t border-white/[.06] p-3">{collapsed?<button onClick={()=>setCollapsed(false)} className="grid w-full place-items-center rounded-lg p-2 text-white/35 hover:bg-white/[.04]"><PanelLeftOpen size={16}/></button>:<div className="flex items-center gap-2 rounded-lg p-2"><Avatar name={user.name||"Alex Morgan"}/><div className="min-w-0 flex-1"><div className="truncate text-[10px] font-medium">{user.name||"Alex Morgan"}</div><div className="text-[8px] text-white/35">Workspace owner</div></div><button onClick={logout} title="Sign out" className="rounded-md p-1.5 text-white/30 hover:bg-white/[.05] hover:text-white"><LogOut size={14}/></button></div>}</div>
  </aside>
  <main className="min-w-0 flex-1">
   <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-white/[.07] bg-[#0b0a0f]/90 px-4 backdrop-blur-xl sm:px-7">
    <div className="flex min-w-0 items-center gap-3"><button onClick={()=>setMenuOpen(true)} className="rounded-lg p-2 text-white/50 hover:bg-white/[.05] lg:hidden"><Menu size={17}/></button><div className="min-w-0"><div className="text-[8px] font-semibold tracking-[.16em] text-violet-200/75">{meta.eyebrow}</div><h1 className="mt-0.5 truncate text-[15px] font-semibold">{activeTitle}</h1></div></div>
    <div className="flex items-center gap-2 sm:gap-3"><span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] sm:flex ${live?"border-emerald-300/15 bg-emerald-300/[.06] text-emerald-200":"border-white/[.08] text-white/35"}`}><span className={`h-1.5 w-1.5 rounded-full ${live?"bg-emerald-300":"bg-white/25"}`}/>{live?"Connected workspace":"Preview workspace"}</span><button onClick={()=>setSearchOpen(!searchOpen)} className="flex h-8 items-center gap-2 rounded-lg border border-white/[.08] bg-white/[.025] px-2.5 text-white/35 hover:border-white/15"><Search size={13}/><span className="hidden text-[10px] sm:inline">Search</span><kbd className="hidden rounded border border-white/10 px-1 text-[8px] sm:inline">⌘ K</kbd></button><button className="relative grid h-8 w-8 place-items-center rounded-lg border border-white/[.08] bg-white/[.025] text-white/45"><Bell size={14}/><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-violet-300"/></button><Avatar name={user.name||"Alex Morgan"} size="sm"/></div>
   </header>
   <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] text-white/38">{meta.description}</p></div><div className="flex gap-2"><button onClick={exportCurrentView} className="btn-secondary !py-2 !text-[10px]"><Download size={12}/>Export CSV</button>{screen==="projects"&&<button onClick={()=>setModal(true)} className="btn-primary !py-2 !text-[10px]"><Plus size={13}/>New project</button>}</div></div>
    {screen==="overview"&&<Overview projects={projects} tasks={tasks} invoices={invoices} onScreen={changeScreen} activity={activity}/>}
    {screen==="projects"&&<ProjectsView projects={projects} onCreate={()=>setModal(true)} onDelete={p=>requestDelete("project",p)}/>}
    {screen==="tasks"&&<TasksView tasks={tasks} onToggle={toggleTask} onDelete={t=>requestDelete("task",t)}/>}
    {screen==="leads"&&<PipelineView leads={leads} onCreate={()=>setCreateKind("lead")} onDelete={l=>requestDelete("lead",l)} onStageChange={updateLeadStage}/>}
    {screen==="calendar"&&<CalendarView milestones={milestones}/>}
    {screen==="clients"&&<ClientsView clients={clients} projects={projects} invoices={invoices} onCreate={()=>setCreateKind("client")} onDelete={c=>requestDelete("client",c)}/>}
    {screen==="team"&&<TeamView members={teamMembers}/>}
    {screen==="deliverables"&&<DeliverablesView items={deliverables} onApprove={approveDeliverable} onRequestChanges={requestDeliverableChanges} onDelete={d=>requestDelete("deliverable",d)}/>}
    {screen==="finance"&&<FinanceView invoices={invoices} onCreate={()=>setCreateKind("invoice")} onDelete={i=>requestDelete("invoice",i)}/>}
    {screen==="reports"&&<ReportsView projects={projects} invoices={invoices}/>}
    {screen==="settings"&&<SettingsView/>}
    {screen==="portal"&&<PortalView projects={projects} deliverables={deliverables} invoices={invoices} messages={messages} messageDraft={messageDraft} onMessageDraftChange={setMessageDraft} onSendMessage={sendPortalMessage} onApprove={approveDeliverable} onRequestChanges={requestDeliverableChanges} onDelete={d=>requestDelete("deliverable",d)}/>}
    <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] pt-5 text-[8px] text-white/25"><span>© 2026 LORVYN · Northstar Studio</span><span className="flex items-center gap-2"><span className="flex items-center gap-1"><ShieldCheck size={10}/>Secure workspace</span><span className="text-white/10">·</span><b className="font-semibold tracking-[.13em] text-white/45">MADE BY VORNEX</b></span></div>
   </div>
  </main>
  {searchOpen&&<div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[15vh]" onClick={()=>setSearchOpen(false)}><div className="w-full max-w-[560px] rounded-2xl border border-white/10 bg-[#15141b] p-3 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-center gap-3 border-b border-white/[.07] px-2 pb-3"><Search size={16} className="text-violet-200"/><input autoFocus value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects, clients and tasks..." className="h-8 flex-1 bg-transparent text-sm outline-none placeholder:text-white/25"/><button onClick={()=>setSearchOpen(false)} className="rounded border border-white/10 px-1.5 py-1 text-[8px] text-white/30">ESC</button></div><div className="px-1 pt-3">{searchResults.map((x,i)=><button key={i} onClick={()=>{changeScreen(x.s);setSearchOpen(false);setSearch("")}} className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-white/[.05]"><span className="text-[11px]">{x.label}</span><span className="text-[9px] text-white/30">{x.sub}</span></button>)}{searchResults.length===0&&<div className="py-7 text-center text-xs text-white/35">No results found.</div>}</div></div></div>}
  {modal&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={()=>setModal(false)}><div className="w-full max-w-[460px] rounded-2xl border border-white/10 bg-[#17151d] p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between"><div><div className="text-[15px] font-semibold">Create a project</div><div className="mt-1 text-[10px] text-white/35">Set up a new client engagement.</div></div><button onClick={()=>setModal(false)} className="rounded-lg p-2 text-white/35 hover:bg-white/[.05]"><X size={15}/></button></div><form onSubmit={e=>{e.preventDefault();createProject()}} className="mt-6 space-y-4"><label className="block"><span className="mb-2 block text-[9px] text-white/45">Project name *</span><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Brand identity refresh" className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none focus:border-violet-300/40"/></label><label className="block"><span className="mb-2 block text-[9px] text-white/45">Client</span><select value={form.client} onChange={e=>setForm({...form,client:e.target.value})} className="h-10 w-full rounded-lg border border-white/[.09] bg-[#191820] px-3 text-xs text-white/70 outline-none"><option value="">No client linked</option>{clients.map(c=><option key={c.id} value={c.company||c.name}>{c.company||c.name} · {c.name}</option>)}</select></label><div className="grid grid-cols-2 gap-3"><label className="block"><span className="mb-2 block text-[9px] text-white/45">Budget (USD)</span><input type="number" min="0" value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})} className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none"/></label><label className="block"><span className="mb-2 block text-[9px] text-white/45">Target date</span><input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})} className="h-10 w-full rounded-lg border border-white/[.09] bg-white/[.025] px-3 text-xs outline-none"/></label></div><div className="flex justify-end gap-2 pt-2"><button type="button" onClick={()=>setModal(false)} className="btn-secondary !py-2.5">Cancel</button><button type="submit" className="btn-primary !py-2.5">Create project <ArrowRight size={13}/></button></div></form></div></div>}
  {createKind&&<CreateRecordModal kind={createKind} clients={clients} onClose={()=>setCreateKind(null)} onSubmit={createRecord}/>}
  {pendingDelete&&<ConfirmDeleteModal title={"Delete "+pendingDelete.kind+"?"} description={pendingDelete.label+" will be permanently removed from this workspace. Related records follow their database relationships. This action cannot be undone."} busy={deleteBusy} onCancel={()=>{if(!deleteBusy)setPendingDelete(null)}} onConfirm={confirmDelete}/>}
  {toast&&<div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-emerald-300/15 bg-[#151e1a] px-4 py-3 text-[11px] text-emerald-100 shadow-2xl"><CheckCircle2 size={14}/>{toast}</div>}
 </div>;
}
