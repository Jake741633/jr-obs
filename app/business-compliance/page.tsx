"use client";
/* eslint-disable @next/next/no-img-element -- private local data URLs, never sent to an image optimizer */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, ClipboardCheck, Download, FileText, LockKeyhole, PenLine, Plus, Search } from "lucide-react";
import { useCloudIdentity } from "../../lib/cloud/useCloudIdentity";
import { useJobsCollection, useCustomersCollection, useBuildersCollection } from "../../lib/cloud/coreBusinessCollections";
import { organisationStorageKey } from "../../lib/cloud/adapter";
import { accountScope, readBusinessWorkspace, writeBusinessWorkspace } from "../../lib/businessComplianceStorage";
import { createRecord, definitions, dueRecords, editRecord, fillJobDetails, fillRecordDetails, labelFor, legacyDrafts, mergeStarterWorkspace, prepareJobPack, prepareStandardWorkspace, reviseRecord, signRecord, signingErrors, validSignatureImage, type BusinessRecord, type Evidence, type Profile, type Risk, type Snapshot, type Workspace } from "../../lib/businessCompliance-core.mjs";
import { downloadEvidence, evidenceFromFile, exportWorkspace, MAX_BACKUP, parseWorkspaceBackup, readFileData } from "../../lib/businessComplianceBackup";

const input="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none disabled:opacity-75";
const panel="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5";
const action="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-100 hover:border-cyan-400 focus-visible:outline-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-40";
const primary="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-40";
const groups=[
  {title:"Job paperwork",kinds:["rams","isolation","completion"]},
  {title:"People & safety",kinds:["competence","cpd","incidents","instrumentChecks"]},
  {title:"Management",kinds:["policies","complaints","complaintReviews","reviews","insurance","assessments"]},
];
const links=[
  ["Job register","/jobs","Existing jobs and client records"],
  ["Certificates","/certificates","Electrical certificates and issue workflow"],
  ["Test equipment","/test-equipment","Calibration dates and instruments"],
  ["RAMS workspace","/rams","Existing operational RAMS records"],
  ["Completion packs","/completion-packs","Existing job handover packs"],
];
const formatDate=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)?value.split("-").reverse().join("/"):value;
type SaveStatus="loading"|"saved"|"saving"|"error";
function Label({children,title}:{children:ReactNode;title:string}){return <label className="block min-w-0 space-y-1.5"><span className="block text-sm font-medium text-slate-300">{title}</span>{children}</label>;}
function Tag({signed}:{signed:boolean}){return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${signed?"bg-emerald-500/15 text-emerald-300":"bg-amber-400/10 text-amber-200"}`}>{signed?"Signed":"Draft"}</span>;}

export default function BusinessCompliancePage(){
  const {identity,isReady,mode}=useCloudIdentity();
  const scope=accountScope(mode,identity);
  if(!isReady)return <p className="p-6 text-slate-400">Checking secure account access…</p>;
  if(!scope)return <div className={panel}><LockKeyhole className="mb-3 size-7 text-cyan-300"/><h1 className="text-xl font-bold">Private business compliance</h1><p className="my-3 text-sm text-slate-400">Sign in with an owner or administrator account to manage your private records.</p><Link href="/cloud" className={action}>Account</Link></div>;
  return <ComplianceWorkspace key={scope} scope={scope} localMode={mode==="local"} organisationId={identity?.organisationId} ownerAccount={identity?.role==="owner"}/>;
}

function ComplianceWorkspace({scope,localMode,organisationId,ownerAccount}:{scope:string;localMode:boolean;organisationId?:string;ownerAccount:boolean}){
  const jobs=useJobsCollection(), customers=useCustomersCollection(), builders=useBuildersCollection();
  const [packJob,setPackJob]=useState("");
  const jobDetails=(id:string)=>{
    const j=jobs.items.find(x=>x.id===id);
    if(!j)return undefined;
    const customer=customers.items.find(c=>c.id===j.customerId),builder=builders.items.find(b=>b.id===j.builderId);
    return {...j,customerName:customer?.name||builder?.companyName||""};
  };
  const [workspace,setWorkspace]=useState<Workspace|null>(null);
  const [save,setSave]=useState<SaveStatus>("loading"),[error,setError]=useState(""),[notice,setNotice]=useState("");
  const [view,setView]=useState("overview"),[selected,setSelected]=useState(""),[filter,setFilter]=useState(""),[print,setPrint]=useState<Snapshot|null>(null);
  const [busy,setBusy]=useState(false),[confirmSign,setConfirmSign]=useState(false);
  const latest=useRef<Workspace|null>(null),revision=useRef(0),pending=useRef(false),running=useRef(false),failed=useRef(false),mounted=useRef(false);
  const flush=useCallback(async()=>{
    if(running.current||failed.current)return;
    running.current=true;
    if(mounted.current)setSave("saving");
    try{
      while(pending.current&&latest.current){
        pending.current=false;
        const next={...latest.current,revision:revision.current+1};
        await writeBusinessWorkspace(scope,revision.current,next);
        revision.current=next.revision;
      }
      if(mounted.current)setSave("saved");
    }catch(e){failed.current=true;pending.current=true;if(mounted.current){setError(e instanceof Error?e.message:String(e));setSave("error");}}
    finally{running.current=false;}
  },[scope]);
  const change=useCallback((fn:(w:Workspace)=>Workspace)=>{
    if(failed.current||!latest.current)return;
    const next=fn(latest.current);latest.current=next;pending.current=true;setWorkspace(next);void flush();
  },[flush]);
  useEffect(()=>{
    mounted.current=true;let active=true;
    readBusinessWorkspace(scope).then(value=>{
      if(!active)return;
      const details:Partial<Profile>={};
      if(organisationId){
        try{
          const raw=window.localStorage.getItem(organisationStorageKey("jr-os-ai-profile",organisationId));
          const parsed=raw?JSON.parse(raw):null;
          if(typeof parsed?.businessName==="string")details.businessName=parsed.businessName;
          if(ownerAccount&&typeof parsed?.ownerName==="string")details.signerName=parsed.ownerName;
        }catch{/* Unavailable optional settings do not prevent opening the workspace. */}
      }
      let next=value;
      if(!value.starterPrepared)next=prepareStandardWorkspace(value,details);
      else {
        const profile={...value.profile,businessName:value.profile.businessName||details.businessName||"",signerName:value.profile.signerName||details.signerName||""};
        next={...value,profile,records:value.records.map(r=>fillRecordDetails(r,profile))};
      }
      latest.current=next;revision.current=value.revision;setWorkspace(next);
      if(value.revision===0||JSON.stringify(next)!==JSON.stringify(value)){
        pending.current=true;void flush();
      }else setSave("saved");
    }).catch(e=>{if(active){failed.current=true;setError(String(e));setSave("error");}});
    return()=>{active=false;mounted.current=false;};
  },[scope,organisationId,ownerAccount,flush]);
  useEffect(()=>{
    const warn=(e:BeforeUnloadEvent)=>{if(pending.current||running.current){e.preventDefault();e.returnValue="";}};
    window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
  },[]);
  useEffect(()=>{if(!print)return;const timeout=window.setTimeout(()=>window.print(),100);const after=()=>setPrint(null);window.addEventListener("afterprint",after);return()=>{window.clearTimeout(timeout);window.removeEventListener("afterprint",after);};},[print]);
  const jobLabel=(id:string)=>{const job=jobs.items.find(j=>j.id===id);return job?job.title+(job.siteAddress?" — "+job.siteAddress:""):id?"Previously linked job ("+id+")":"";};
  const navigate=(next:string)=>{setView(next);setSelected("");setFilter("");setConfirmSign(false);setNotice("");};
  const open=(r:BusinessRecord)=>{setView(r.kind);setSelected(r.id);setConfirmSign(false);setNotice("");};
  const add=(kind:string)=>{
    if(save==="error"||!latest.current)return;
    const r=fillRecordDetails(createRecord(kind,latest.current.profile.signerName),latest.current.profile);change(w=>({...w,records:[r,...w.records]}));open(r);
  };
  const update=(r:BusinessRecord,patch:Parameters<typeof editRecord>[1])=>{change(w=>({...w,records:w.records.map(x=>x.id===r.id?editRecord(x,patch):x)}));setConfirmSign(false);};
  const updateField=(r:BusinessRecord,key:string,value:string)=>{
    if(key==="job"&&value&&latest.current){
      if(r.fields.job&&r.fields.job!==value&&!window.confirm("Change the linked job? Review any existing job-specific text before signing."))return;
      const j=jobDetails(value);
      if(j){update(r,{fields:fillJobDetails(r,j,latest.current.profile).fields});return;}
    }
    update(r,{fields:{...r.fields,[key]:value}});
  };
  const persistProfile=(patch:Partial<Profile>)=>change(w=>({...w,profile:{...w.profile,...patch}}));
  const signatureUpload=async(file:File)=>{
    try{
      if(!["image/png","image/jpeg"].includes(file.type)||file.size>2*1024*1024)throw Error("Choose a PNG or JPEG image up to 2 MB.");
      const data=await readFileData(file);if(!validSignatureImage(data))throw Error("Invalid signature image.");
      if(!mounted.current)return;persistProfile({image:data});setNotice("Signature ready for future confirmed signing.");
    }catch(e){setNotice(String(e));}
  };
  const addFiles=async (files:File[],recordId="",jobId="",category="Evidence")=>{
    setBusy(true);setNotice("");
    try{
      const attachments=await Promise.all(files.map(f=>evidenceFromFile(f,recordId,jobId,category)));
      if(!mounted.current)return;
      if(recordId&&latest.current?.records.find(r=>r.id===recordId)?.signature)throw Error("This version is signed; create a revision before adding evidence.");
      change(w=>({...w,evidence:[...attachments,...w.evidence]}));setNotice("Evidence added to your private workspace.");
    }catch(e){setNotice(String(e));}finally{if(mounted.current)setBusy(false);}
  };
  const restore=async (file:File,starter=false)=>{
    setBusy(true);setNotice("");
    try{
      if(file.size>MAX_BACKUP)throw Error("Backup is too large.");
      const parsed=JSON.parse(await file.text());
      if(!mounted.current)return;
      if(parsed?.application==="JR Business Desk"){
        const rows=legacyDrafts(parsed);const original=await evidenceFromFile(file,"","","Imported source backup");
        if(!mounted.current)return;
        if(!window.confirm(`Import ${rows.length} working copies and retain the original backup as evidence? Signatures and old completion statuses will not be adopted. Match linked jobs again in JR OS.`))return;
        change(w=>({...w,records:[...rows,...w.records],evidence:[original,...w.evidence]}));setNotice("Drafts imported. The original backup is retained in Evidence; re-check records before signing.");
      }else{
        const restored=parseWorkspaceBackup(parsed);
        if(starter){
          if(!window.confirm("Add the prepared draft paperwork and private evidence to this workspace? Existing signed records and edited fields will be kept."))return;
          change(w=>mergeStarterWorkspace(w,restored));
          setSelected("");setView("overview");setNotice("Your prepared paperwork and evidence are now in the workspace. No checks have been confirmed or signed.");
          return;
        }
        if(!window.confirm("Replace this browser’s private workspace with this backup? Export your current records first. The active reusable signature must be set up again."))return;
        change(w=>({...restored,revision:w.revision}));setSelected("");setNotice("Backup restored. Review imported signed history and re-enrol your signature.");
      }
    }catch(e){setNotice(e instanceof Error?e.message:String(e));}finally{if(mounted.current)setBusy(false);}
  };
  if(!workspace)return <div className={panel}><h1 className="text-2xl font-bold">Business compliance</h1><p className="mt-3 text-slate-400">{error||"Opening private workspace…"}</p>{error?<button className={action} onClick={()=>window.location.reload()}>Retry</button>:null}</div>;
  const w=workspace, current=w.records.find(r=>r.id===selected),due=dueRecords(w.records);
  const canEdit=save!=="error"&&!busy, canSign=save==="saved"&&!busy;
  const filtered=w.records.filter(r=>r.kind===view&&[labelFor(r),jobLabel(r.fields.job),r.fields.status,r.fields.ref].join(" ").toLowerCase().includes(filter.toLowerCase()));
  const related=(id:string)=>w.evidence.filter(e=>e.recordId===id);
  const doSign=()=>{
    if(!current||!canSign||!confirmSign)return;
    try{
      const signed=signRecord(current,w.profile,jobLabel(current.fields.job),related(current.id).map(e=>e.id+" · "+e.name),true);
      change(state=>({...state,records:state.records.map(r=>r.id===signed.id?signed:r)}));setConfirmSign(false);setNotice("Signature applied; waiting for local save.");
    }catch(e){setNotice(String(e));}
  };
  const hasSignedEvidence=(e:Evidence)=>w.records.some(r=>[r,...r.history].some(s=>s.signature?.evidenceRefs.some(x=>x.startsWith(e.id+" · "))));
  function evidenceList(items:Evidence[]){
    return <div className="space-y-2">{items.length===0?<p className="text-sm text-slate-500">No files added.</p>:items.map(e=><div key={e.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/40 p-3"><FileText className="size-5 shrink-0 text-cyan-300"/><div className="min-w-0 flex-1"><p className="break-all text-sm font-semibold">{e.name}</p><p className="text-xs text-slate-400">{e.category} · {(e.size/1024).toFixed(0)} KB{e.jobId?" · "+jobLabel(e.jobId):""}</p></div><button className={action} onClick={()=>{try{downloadEvidence(e);}catch(err){setNotice(String(err));}}}><Download className="size-4"/>Download</button>{!hasSignedEvidence(e)&&!w.records.find(r=>r.id===e.recordId)?.signature&&<button className={action} disabled={!canEdit} onClick={()=>{if(window.confirm("Remove this local copy? Keep the original evidence separately."))change(s=>({...s,evidence:s.evidence.filter(f=>f.id!==e.id)}));}}>Remove</button>}</div>)}</div>;
  }
  return <div className="space-y-5 pb-8">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">JR OS / Business</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Compliance workspace</h1><p className="mt-2 max-w-2xl text-sm text-slate-400">Paperwork, assessment preparation and business records in one place.</p></div>
      <div className="flex flex-wrap gap-2"><span role="status" className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm ${save==="saved"?"border-emerald-500/30 text-emerald-300":save==="error"?"border-rose-500/50 text-rose-300":"border-slate-700 text-slate-300"}`}><CheckCircle2 className="size-4"/>{save==="saved"?"Saved on this browser":save==="error"?"Saving stopped":"Saving…"}</span><button className={action} onClick={()=>exportWorkspace(latest.current??w)}><Download className="size-4"/>Backup</button></div>
    </header>
    <p className="rounded-xl border border-slate-700 bg-slate-950/50 p-3 text-xs leading-relaxed text-slate-400"><LockKeyhole className="mr-1 inline size-4"/> {localMode?"Local mode: anyone with access to this browser profile may access these records.":"Records are scoped to your signed-in JR OS account on this browser."} Local device storage is not encrypted by JR OS or synced between devices. Keep secure backups; do not use a shared browser. Signing records is not NAPIT approval or official electrical certification.</p>
    {error?<div role="alert" className="rounded-xl border border-rose-500/50 bg-rose-950/30 p-4 text-sm text-rose-200">{error} Export a backup of your working copy before reloading. <button className={action} onClick={()=>window.location.reload()}>Reload</button></div>:null}
    {notice?<div role="status" className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3 text-sm text-cyan-100">{notice}</div>:null}
    <nav aria-label="Business compliance workspace" className="flex gap-2 overflow-x-auto pb-1">{[["overview","My paperwork"],["policies","Health & safety / policies"],["assessments","NAPIT assessment"],["evidence","Documents & evidence"],["settings","Signature & backup"]].map(([id,label])=><button key={id} onClick={()=>navigate(id)} className={`${action} shrink-0 ${view===id?"border-cyan-400 bg-cyan-400/10 text-cyan-200":""}`}>{label}</button>)}</nav>
    {view==="overview"?<>
      <section className="rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-cyan-950/30 to-slate-900 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-bold">Your prepared business paperwork</h2><p className="mt-1 text-sm text-slate-300">Open any pre-written policy to review it. Your signature is added only when you confirm.</p></div><button className={primary} disabled={!canEdit} onClick={()=>{change(s=>prepareStandardWorkspace(s));setNotice("Standard drafts prepared. Review details and sign only when accurate.");}}><ClipboardCheck className="size-4"/>Prepare all standard forms</button></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{w.records.filter(r=>r.kind==="policies").map(r=><button key={r.id} onClick={()=>open(r)} className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/65 p-3 text-left hover:border-cyan-400"><span className="flex items-center gap-2"><FileText className="size-5 shrink-0 text-cyan-300"/><span className="text-sm font-semibold">{labelFor(r)}</span></span><Tag signed={!!r.signature}/></button>)}</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{w.records.filter(r=>r.kind==="assessments"||r.kind==="reviews"||r.kind==="complaintReviews").map(r=><button key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/60 p-3 text-left text-sm hover:border-cyan-400" onClick={()=>open(r)}><span>{labelFor(r)}</span><Tag signed={!!r.signature}/></button>)}</div>
      </section>
      <section className={panel}><h2 className="font-bold">Business details & original paperwork</h2><p className="mt-1 text-sm text-slate-400">Import your prepared business pack once, or set your details once and apply them to the unsigned standard forms.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2"><Label title="Business name"><input className={input} value={w.profile.businessName} disabled={!canEdit} onChange={e=>persistProfile({businessName:e.target.value})}/></Label><Label title="Responsible signer / your name"><input className={input} value={w.profile.signerName} disabled={!canEdit} onChange={e=>persistProfile({signerName:e.target.value})}/></Label><Label title="Business telephone"><input className={input} value={w.profile.phone||""} disabled={!canEdit} onChange={e=>persistProfile({phone:e.target.value})}/></Label><Label title="Business email"><input className={input} type="email" value={w.profile.email||""} disabled={!canEdit} onChange={e=>persistProfile({email:e.target.value})}/></Label></div>
        <div className="mt-3 flex flex-wrap gap-2"><button className={action} disabled={!canEdit} onClick={()=>{change(s=>prepareStandardWorkspace(s));setNotice("Business details applied to blank fields and template placeholders. Existing signed versions have not changed.");}}>Apply details to all drafts</button><button className={action} onClick={()=>navigate("settings")}><PenLine className="size-4"/>Set up signature</button></div>
        <div className="mt-4 rounded-xl border border-dashed border-slate-600 p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(canEdit&&f)void restore(f,true);}}><Label title="Import my prepared business paperwork (JSON)"><input className={input} type="file" accept=".json,application/json" disabled={!canEdit} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void restore(f,true);}}/></Label><p className="mt-1 text-xs text-slate-400">Adds your original documents and prepared records without replacing existing signed records.</p></div>
      </section>
      <section className={panel}><h2 className="font-bold">Prepare a job pack</h2><p className="mt-1 text-sm text-slate-400">Select an existing JR OS job to prepare RAMS, safe isolation and completion drafts with its recorded client and site details. Verify job-specific risks and checks before signing.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><select aria-label="Choose an existing job" className={input} value={packJob} disabled={!canEdit} onChange={e=>setPackJob(e.target.value)}><option value="">Choose an existing job</option>{jobs.items.map(j=><option key={j.id} value={j.id}>{j.title} — {j.siteAddress}</option>)}</select><button className={primary} disabled={!canEdit||!packJob} onClick={()=>{const j=jobDetails(packJob);if(j){change(s=>prepareJobPack(s,j));setNotice("Job paperwork prepared. Open the RAMS, isolation and completion sections to review it.");}}}><Plus className="size-4 shrink-0"/>Prepare job paperwork</button></div></section>
      <div className="grid gap-3 sm:grid-cols-3">{[["Draft records",w.records.filter(r=>!r.signature).length],["Signed records",w.records.filter(r=>r.signature).length],["Due in 30 days / overdue",due.length]].map(([label,count])=><div key={label} className={panel}><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-3xl font-black text-cyan-300">{count}</p></div>)}</div>
      <div className="grid gap-4 xl:grid-cols-2"><section className={panel}><div className="flex items-center justify-between"><h2 className="font-bold">Upcoming reviews & renewals</h2><CalendarClock className="size-5 text-cyan-300"/></div><div className="mt-4 space-y-2">{due.length===0?<p className="text-sm text-slate-400">No deadlines recorded within 30 days. Enter actual expiry and review dates in your records.</p>:due.map((d,i)=><button key={d.id+d.key+i} className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 px-3 py-2 text-left text-sm" onClick={()=>{const r=w.records.find(x=>x.id===d.id);if(r)open(r);}}><span>{d.label}<span className="block text-xs text-slate-500">{d.key==="appointment"?"Appointment":d.key==="due"?"Action due":"Review / renewal"}</span></span><span className={d.overdue?"font-semibold text-rose-300":"text-amber-200"}>{formatDate(d.date)}</span></button>)}</div></section>
      <section className={panel}><h2 className="font-bold">Existing JR OS tools</h2><div className="mt-3 space-y-2">{links.map(([title,href,desc])=><Link key={href} href={href} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 p-3 hover:border-cyan-500/50"><span className="text-sm font-semibold">{title}<span className="block text-xs font-normal text-slate-400">{desc}</span></span><ArrowRight className="size-4 shrink-0 text-cyan-300"/></Link>)}</div></section></div>
      {groups.map(group=><section key={group.title}><h2 className="mb-3 text-lg font-bold">{group.title}</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{group.kinds.map(k=><button key={k} onClick={()=>navigate(k)} className={`${panel} flex min-h-28 flex-col items-start gap-2 text-left hover:border-cyan-400/50`}><ClipboardCheck className="size-6 text-cyan-300"/><span className="font-semibold">{definitions[k].title}</span><span className="text-xs text-slate-400">{w.records.filter(r=>r.kind===k).length} records</span></button>)}</div></section>)}
    </>:view==="settings"?<section className={panel}><h2 className="text-xl font-bold">Signature & private backups</h2><p className="mt-2 text-sm text-slate-400">Set your own signature once. It is only placed on a document after you review it and explicitly choose Sign & date. Existing signed copies retain their original signer and time.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2"><Label title="Business name"><input className={input} disabled={!canEdit} value={w.profile.businessName} onChange={e=>persistProfile({businessName:e.target.value})}/></Label><Label title="Your full name"><input className={input} disabled={!canEdit} value={w.profile.signerName} onChange={e=>persistProfile({signerName:e.target.value})}/></Label><Label title="Business telephone"><input className={input} disabled={!canEdit} value={w.profile.phone||""} onChange={e=>persistProfile({phone:e.target.value})}/></Label><Label title="Business email"><input className={input} type="email" disabled={!canEdit} value={w.profile.email||""} onChange={e=>persistProfile({email:e.target.value})}/></Label></div>
      <button className={`${action} mt-3`} disabled={!canEdit} onClick={()=>{change(s=>prepareStandardWorkspace(s));setNotice("Business details applied to unsigned standard drafts.");}}>Apply details to drafts</button>
      <div className="mt-5 space-y-3">{w.profile.image?<div className="flex flex-wrap items-center gap-3"><img alt="Your saved signature" src={w.profile.image} className="max-h-32 max-w-full rounded-xl bg-white p-2"/><button className={action} disabled={!canEdit} onClick={()=>{if(window.confirm("Remove the reusable signature? Signed historical records are not changed."))persistProfile({image:""});}}>Remove saved signature</button></div>:<p className="text-sm text-amber-200">No reusable signature set up.</p>}
      <div className="rounded-xl border border-dashed border-slate-700 p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(canEdit&&f)void signatureUpload(f);}}><Label title="Upload or drop a cropped signature (PNG or JPEG, up to 2 MB)"><input className={input} type="file" accept="image/png,image/jpeg" disabled={!canEdit} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void signatureUpload(f);}}/></Label></div><SignaturePad disabled={!canEdit} onSave={image=>{persistProfile({image});setNotice("Signature ready for future confirmed signing.");}}/></div>
      <div className="mt-6 border-t border-slate-800 pt-5"><h3 className="font-bold">Backups and import</h3><p className="mt-2 text-sm text-slate-400">Export to a secure location. The active signature image is excluded; signed snapshots still include their signatures and private evidence. Import a prior JR Business Desk JSON backup as working drafts, or restore a JR OS compliance backup.</p><button className={`${action} my-3`} onClick={()=>exportWorkspace(latest.current??w)}><Download className="size-4"/>Export private backup</button><Label title="Import / restore a JSON backup"><input className={input} type="file" accept=".json,application/json" disabled={!canEdit} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void restore(f);}}/></Label></div>
    </section>:view==="evidence"?<section className={panel}><h2 className="text-xl font-bold">Documents & evidence</h2><p className="mt-2 text-sm text-slate-400">Add private copies of qualification certificates, insurance, calibration certificates, original completed paperwork, photographs and other supporting documents. Each file up to 25 MB.</p>
      <div className="my-4 rounded-xl border border-dashed border-slate-700 p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(canEdit&&e.dataTransfer.files.length)void addFiles(Array.from(e.dataTransfer.files));}}><Label title="Add or drop evidence files"><input type="file" multiple className={input} disabled={!canEdit} onChange={e=>{const files=Array.from(e.target.files??[]);e.target.value="";if(files.length)void addFiles(files);}}/></Label></div>{evidenceList(w.evidence)}
    </section>:current?<section className="space-y-4"><button className={action} onClick={()=>{setSelected("");setConfirmSign(false);}}><ArrowLeft className="size-4"/> Back to {definitions[current.kind].title}</button>
      <div className={panel}><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-xs font-semibold text-cyan-300">{definitions[current.kind].code}</div><h2 className="mt-1 text-2xl font-bold break-words">{labelFor(current)}</h2><p className="mt-2 text-sm text-slate-400">{definitions[current.kind].desc}</p></div><Tag signed={!!current.signature}/></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{definitions[current.kind].fields.map(f=><div key={f.key} className={f.type==="textarea"?"md:col-span-2":""}><Label title={f.label}>{f.type==="textarea"?<textarea className={input} rows={f.key==="body"||f.key==="method"?10:3} disabled={!canEdit||!!current.signature} value={current.fields[f.key]||""} onChange={e=>updateField(current,f.key,e.target.value)}/>:f.type==="job"?<select className={input} disabled={!canEdit||!!current.signature} value={current.fields[f.key]||""} onChange={e=>updateField(current,f.key,e.target.value)}><option value="">No linked job</option>{current.fields[f.key]&&!jobs.items.some(j=>j.id===current.fields[f.key])&&<option value={current.fields[f.key]}>{jobLabel(current.fields[f.key])}</option>}{jobs.items.map(job=><option key={job.id} value={job.id}>{job.title} — {job.siteAddress}</option>)}</select>:f.type==="select"?<select className={input} disabled={!canEdit||!!current.signature} value={current.fields[f.key]||""} onChange={e=>updateField(current,f.key,e.target.value)}><option value="">Not recorded</option>{(f.options??[]).map(o=><option key={o}>{o}</option>)}</select>:<input className={input} type={f.type} disabled={!canEdit||!!current.signature} value={current.fields[f.key]||""} onChange={e=>updateField(current,f.key,e.target.value)}/>}</Label>{f.help&&<p className="mt-1 text-xs text-slate-500">{f.help}</p>}</div>)}</div></div>
      {current.checks.length>0&&<section className={panel}><h3 className="font-bold">{definitions[current.kind].checkTitle||"Checklist"}</h3><p className="mb-3 mt-1 text-sm text-slate-400">Record your actual checks. Blank entries are not verified.</p>{current.checks.map((c,i)=><div key={i} className="grid gap-2 border-t border-slate-800 py-3 md:grid-cols-[1fr_170px_1fr] md:items-center"><span className="text-sm">{c.label}</span><select aria-label={c.label+" result"} className={input} disabled={!canEdit||!!current.signature} value={c.result} onChange={e=>update(current,{checks:current.checks.map((x,j)=>j===i?{...x,result:e.target.value}:x)})}><option value="">Not checked</option>{["Verified","Action required","Not applicable"].map(o=><option key={o}>{o}</option>)}</select><input aria-label={c.label+" evidence or explanation"} className={input} placeholder="Evidence / explanation" disabled={!canEdit||!!current.signature} value={c.notes} onChange={e=>update(current,{checks:current.checks.map((x,j)=>j===i?{...x,notes:e.target.value}:x)})}/></div>)}</section>}
      {definitions[current.kind].risks&&<section className={panel}><h3 className="font-bold">Site-specific risk assessment</h3><p className="my-2 text-sm text-slate-400">Template controls are suggestions only. Edit for the actual site; record your own risk ratings and verify controls.</p><div className="space-y-3">{current.risks.map((r,i)=><div key={i} className="grid gap-3 rounded-xl border border-slate-800 p-3 sm:grid-cols-2">{(["hazard","who","controls","initial","residual","verified"] as Array<keyof Risk>).map(key=><Label key={key} title={{hazard:"Hazard",who:"People at risk",controls:"Actual controls",initial:"Initial risk",residual:"Residual risk",verified:"Controls verified"}[key]}>{key==="verified"?<select className={input} disabled={!canEdit||!!current.signature} value={r[key]} onChange={e=>update(current,{risks:current.risks.map((x,j)=>j===i?{...x,[key]:e.target.value}:x)})}><option value="">Not checked</option>{["Verified","Action required","Not applicable"].map(o=><option key={o}>{o}</option>)}</select>:<textarea rows={key==="controls"?3:1} className={input} disabled={!canEdit||!!current.signature} value={r[key]} onChange={e=>update(current,{risks:current.risks.map((x,j)=>j===i?{...x,[key]:e.target.value}:x)})}/>}</Label>)}</div>)}</div><button className={`${action} mt-3`} disabled={!canEdit||!!current.signature} onClick={()=>update(current,{risks:[...current.risks,{hazard:"",who:"",controls:"",initial:"",residual:"",verified:""}]})}><Plus className="size-4"/>Add site hazard</button></section>}
      <section className={panel}><h3 className="font-bold">Linked evidence</h3><p className="mt-1 text-sm text-slate-400">Attach actual documents or photos. Signed evidence references are retained with each signed version.</p>{!current.signature&&<div className="my-3 rounded-xl border border-dashed border-slate-700 p-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(canEdit&&e.dataTransfer.files.length)void addFiles(Array.from(e.dataTransfer.files),current.id,current.fields.job||"","Record evidence");}}><Label title="Attach or drop evidence for this record"><input type="file" multiple className={input} disabled={!canEdit} onChange={e=>{const files=Array.from(e.target.files??[]);e.target.value="";if(files.length)void addFiles(files,current.id,current.fields.job||"","Record evidence");}}/></Label></div>}{evidenceList(related(current.id))}</section>
      <section className={panel}><h3 className="flex items-center gap-2 font-bold"><PenLine className="size-5 text-cyan-300"/>Signature & record issue</h3>{current.signature?<div className="mt-3 space-y-3"><p className="text-sm text-emerald-300">Signed by {current.signature.name} on {formatDate(current.signature.date)} · {new Date(current.signature.signedAt).toLocaleString("en-GB")}. This version is locked.</p><img className="max-h-28 max-w-full rounded-lg bg-white p-2" src={current.signature.image} alt="Recorded signature"/><button className={action} disabled={!canSign} onClick={()=>{if(window.confirm("Create a new draft revision? The signed version is retained in history and the new version requires review."))change(s=>({...s,records:s.records.map(r=>r.id===current.id?reviseRecord(r):r)}));}}>Create new revision</button></div>:<div className="mt-3 space-y-3"><p className="text-sm text-slate-400">You can keep editing drafts. Signing uses your saved handwritten signature and the actual current date and time; it never signs a record automatically without your approval.</p>{signingErrors(current,w.profile).length>0?<ul className="list-disc space-y-1 pl-5 text-sm text-amber-200">{signingErrors(current,w.profile).map(e=><li key={e}>{e}</li>)}</ul>:<p className="text-sm text-emerald-300">Required record fields are filled. Independently verify all information before signing.</p>}{!validSignatureImage(w.profile.image)&&<button className={action} onClick={()=>navigate("settings")}>Set up my signature</button>}<label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 size-4" checked={confirmSign} disabled={!canSign||signingErrors(current,w.profile).length>0} onChange={e=>setConfirmSign(e.target.checked)}/><span>I, {w.profile.signerName||"the responsible signer"}, confirm that I personally reviewed this record, the recorded evidence is accurate, and {current.kind==="policies"?"I adopt this policy":"I authorise this version"}.</span></label><button className={primary} disabled={!canSign||!confirmSign||signingErrors(current,w.profile).length>0} onClick={doSign}><PenLine className="size-4"/>Sign & date</button></div>}
      <div className="mt-4 flex flex-wrap gap-2"><button className={action} disabled={!canSign} onClick={()=>setPrint(current)}><FileText className="size-4"/>Print / Save PDF</button>{!current.signature&&!current.history.length&&<button className={action} disabled={!canEdit} onClick={()=>{if(window.confirm("Delete this draft? Supporting files will remain in Evidence.")){change(s=>({...s,records:s.records.filter(r=>r.id!==current.id)}));setSelected("");}}}>Delete draft</button>}</div></section>
      {current.history.length>0&&<section className={panel}><h3 className="font-bold">Signed version history</h3>{current.history.map((s,i)=><div key={i} className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-slate-800 p-3 text-sm"><span>Version {i+1} · {s.signature?.name} · {formatDate(s.signature?.date||"")}</span><button className={action} disabled={!canSign} onClick={()=>setPrint(s)}>Print signed copy</button></div>)}</section>}
    </section>:definitions[view]?<section className={panel}><button className={action} onClick={()=>navigate("overview")}><ArrowLeft className="size-4"/>Overview</button><div className="my-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-bold">{definitions[view].title}</h2><p className="mt-1 max-w-2xl text-sm text-slate-400">{definitions[view].desc}</p></div><button className={primary} disabled={!canEdit} onClick={()=>add(view)}><Plus className="size-4"/>New record</button></div><div className="mb-3 flex gap-2"><Search className="my-auto size-5 shrink-0 text-slate-400"/><input aria-label="Search records" className={input} placeholder="Search records" value={filter} onChange={e=>setFilter(e.target.value)}/></div><div className="space-y-2">{filtered.length===0?<p className="py-6 text-center text-sm text-slate-400">No matching records. Create a record to get started.</p>:filtered.map(r=><button key={r.id} onClick={()=>open(r)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-left hover:border-cyan-400/50"><span className="min-w-0"><span className="block truncate font-semibold">{labelFor(r)}</span><span className="block truncate text-xs text-slate-400">{r.signature?formatDate(r.signature.date):r.fields.status||"Working copy"}{r.fields.job?" · "+jobLabel(r.fields.job):""}</span></span><Tag signed={!!r.signature}/></button>)}</div></section>:null}
    {print&&createPortal(<PrintRecord record={print} businessName={w.profile.businessName} jobLabel={jobLabel(print.fields.job)} evidence={related(print.id)}/>,document.body)}
  </div>;
}

function SignaturePad({onSave,disabled}:{onSave:(image:string)=>void;disabled:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),drawing=useRef(false),[ink,setInk]=useState(false);
 const point=(e:PointerEvent<HTMLCanvasElement>)=>{const c=e.currentTarget,b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height] as const;};
 const start=(e:PointerEvent<HTMLCanvasElement>)=>{if(disabled)return;const c=e.currentTarget,ctx=c.getContext("2d");if(!ctx)return;c.setPointerCapture(e.pointerId);drawing.current=true;const [x,y]=point(e);ctx.strokeStyle="#0f172a";ctx.lineWidth=4;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();setInk(true);};
 const move=(e:PointerEvent<HTMLCanvasElement>)=>{if(!drawing.current||disabled)return;const ctx=e.currentTarget.getContext("2d");if(ctx){const [x,y]=point(e);ctx.lineTo(x,y);ctx.stroke();}};
 const clear=()=>{const c=canvas.current;c?.getContext("2d")?.clearRect(0,0,c.width,c.height);setInk(false);};
 return <div><p className="mb-2 text-sm font-medium text-slate-300">Or draw your signature below</p><canvas aria-label="Draw your own signature using a mouse or touch" ref={canvas} width={620} height={190} onPointerDown={start} onPointerMove={move} onPointerUp={()=>{drawing.current=false;}} onPointerCancel={()=>{drawing.current=false;}} className="h-32 w-full max-w-xl touch-none rounded-xl border border-slate-600 bg-white"/><div className="mt-2 flex gap-2"><button className={action} disabled={disabled||!ink} onClick={clear}>Clear drawing</button><button className={primary} disabled={disabled||!ink} onClick={()=>{const c=canvas.current;if(c)onSave(c.toDataURL("image/png"));}}>Save signature</button></div></div>;
}

function PrintRecord({record,businessName,jobLabel,evidence}:{record:Snapshot;businessName:string;jobLabel:string;evidence:Evidence[]}){
 const def=definitions[record.kind];
 return <div id="jr-business-print" className="hidden"><style>{`@media print { @page { size:A4; margin:15mm; } body > *:not(#jr-business-print) { display:none !important; } html,body { background:white !important;color:#111827 !important; overflow:visible !important; } #jr-business-print { display:block !important; position:static !important; color:#111827 !important; background:white !important; font-size:11pt; } #jr-business-print h1 { font-size:20pt;font-weight:bold; margin:8pt 0; } #jr-business-print h2 { font-size:14pt;font-weight:bold; margin:10pt 0; } #jr-business-print dl > div, #jr-business-print li { break-inside:avoid; } #jr-business-print dd { white-space:pre-wrap;overflow-wrap:anywhere; } #jr-business-print dt { font-weight:bold; } #jr-business-print img { max-height:85px; max-width:260px; } }`}</style>
 <p>{record.signature?.business||businessName||"Business compliance record"}</p><h1>{def.title} — {labelFor(record)}</h1><p>{def.code} · {record.signature?"SIGNED RECORD":"DRAFT — NOT SIGNED"}</p><p>Record ID: {record.id}</p><hr/><dl>{def.fields.map(f=><div key={f.key} style={{padding:"5pt 0",borderBottom:"1px solid #ddd"}}><dt>{f.label}</dt><dd>{f.type==="job"?record.signature?.jobLabel||jobLabel:record.fields[f.key]?(f.type==="date"?formatDate(record.fields[f.key]):record.fields[f.key]):"Not recorded"}</dd></div>)}</dl>
 {record.checks.length>0&&<><h2>{def.checkTitle||"Checklist"}</h2><ul>{record.checks.map((c,i)=><li key={i} style={{marginBottom:6}}>{c.label} — {c.result||"Not checked"}{c.notes?" · "+c.notes:""}</li>)}</ul></>}
 {record.risks.length>0&&<><h2>Risk assessment</h2>{record.risks.map((r,i)=><div key={i} style={{borderBottom:"1px solid #ddd",padding:"5pt 0",breakInside:"avoid"}}><strong>{r.hazard}</strong><p>People at risk: {r.who}</p><p style={{whiteSpace:"pre-wrap"}}>Controls: {r.controls}</p><p>Initial: {r.initial||"Not recorded"} · Residual: {r.residual||"Not recorded"} · {r.verified||"Not verified"}</p></div>)}</>}
 <h2>Evidence references</h2><ul>{(record.signature?record.signature.evidenceRefs:evidence.map(e=>e.id+" · "+e.name)).map((name,i)=><li key={i}>{name}</li>)}</ul>
 {record.signature?<div style={{marginTop:"12pt",breakInside:"avoid"}}><h2>Signature</h2><img src={record.signature.image} alt="Signed signature"/><p>{record.signature.name} — {formatDate(record.signature.date)}</p><p>Signed at {record.signature.signedAt}</p><p>Signer confirmed review of this version.</p></div>:<p style={{marginTop:"12pt",fontWeight:"bold"}}>Unsigned working draft.</p>}<p style={{fontSize:"9pt",marginTop:"12pt"}}>Internal business record. Not an official electrical certificate, scheme approval, or independently verified digital signature.</p></div>;
}
