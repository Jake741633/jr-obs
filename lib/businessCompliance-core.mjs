/** Private, user-confirmed business record lifecycle. No signature or real evidence is bundled. */
import templates from "./businessComplianceTemplates.mjs";

export const definitions = templates.defs;
export const templateData = templates;
export const localDate = (d = new Date()) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
export const newId = () => globalThis.crypto.randomUUID();
const copy = value => JSON.parse(JSON.stringify(value));
export const validSignatureImage = value => typeof value === "string" && value.length <= 2_800_000 && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
export function createRecord(kind, user = "", now = new Date()) {
  const def = definitions[kind];
  if (!def) throw Error("Unknown record type");
  const fields = Object.fromEntries(def.fields.map(f => [f.key, ""]));
  // Only drafting/review dates are suggested. Real events and expiry dates must be entered.
  if (["rams"].includes(kind)) fields.date = localDate(now);
  if ("owner" in fields) fields.owner = user;
  if (kind === "policies") { fields.status = "Draft / not adopted"; fields.version = "1"; }
  if (kind === "rams") Object.assign(fields,{ status:"Draft",method:templates.method,ppe:templates.ppe,emergency:templates.emergency,siteConsiderations:templates.siteConsiderations });
  const checks = def.checklist ? templates[def.checklist].map(label=>({label,result:"",notes:""})) : [];
  const risks = def.risks ? templates.hazards.map(h=>({hazard:h.hazard,who:h.who,controls:h.controls,initial:"",residual:"",verified:""})) : [];
  return {id:newId(),kind,fields,checks,risks,signature:null,history:[],createdAt:now.toISOString(),updatedAt:now.toISOString()};
}
// Standard documents are fully drafted; factual events and declarations stay blank.
const starterSpecs = [
  ["assessments","NAPIT assessment preparation",{scope:"Electrical work — confirm your actual assessment scope and demonstration job.",notes:"Review the existing business paperwork, qualifications, past certificates, insurance and instrument records. Record only checks you actually complete."}],
  ["reviews","Business compliance review",{status:"Draft",notes:"Review policies, insurance, scheme registration, competence, calibration, certification, complaints and follow-up actions. Do not mark as completed until reviewed."}],
  ["complaintReviews","Complaints register review",{status:"Draft",notes:"Review the actual complaints register. Enter verified dates, counts and outcomes, including zero only if confirmed."}],
  ["insurance","Public liability insurance",{status:"Unverified",notes:"Record the insurer, policy reference, confirmed cover and renewal date from the actual schedule."}],
  ["insurance","Professional indemnity insurance",{status:"Unverified",notes:"Check the actual insurance schedule; enter the confirmed cover and expiry date."}],
  ["insurance","Scheme registration / NAPIT application",{status:"Unverified",notes:"Record the actual current membership or application status and scope. Do not claim approval before it is granted."}],
];
const profileFields={businessName:"",signerName:"",image:"",phone:"",email:""};
export function nextReviewDate(now = new Date()) {
  const d = new Date(now);
  d.setFullYear(d.getFullYear()+1);
  return localDate(d);
}
export function fillRecordDetails(record,profile,now=new Date()) {
  if(record.signature) return record;
  const fields={...record.fields};
  if("owner" in fields && !fields.owner && profile.signerName) fields.owner=profile.signerName;
  if(record.kind==="policies"){
    if(!fields.next)fields.next=nextReviewDate(now);
    if(fields.body){
      fields.body=fields.body
        .replace(/\[Business name\]/g,()=>profile.businessName||"[Business name]")
        .replace(/\[Responsible person\]/g,()=>profile.signerName||"[Responsible person]")
        .replace(/\[Business telephone\]/g,()=>profile.phone||"[Business telephone]")
        .replace(/\[Business email\]/g,()=>profile.email||"[Business email]");
      if(profile.businessName && templates.policyTemplates.some(p=>p.code===fields.code)){
        fields.body=fields.body.replace(/^The business(?= is committed| aims to)/,()=>profile.businessName);
      }
    }
  }
  if(record.kind==="cpd"&&!fields.person&&profile.signerName) fields.person=profile.signerName;
  return JSON.stringify(fields)===JSON.stringify(record.fields)?record:editRecord(record,{fields},now);
}
export function prepareStandardWorkspace(workspace, details={},now=new Date()) {
  const profile={...profileFields,...workspace.profile};
  for (const k of ["businessName","signerName","phone","email"]) if(!profile[k]&&details[k])profile[k]=details[k];
  const records=[...workspace.records];
  for(const p of templates.policyTemplates){
    if(records.some(r=>r.kind==="policies"&&r.fields.code===p.code))continue;
    const r=createRecord("policies",profile.signerName,now);
    Object.assign(r.fields,{title:p.title,code:p.code,body:p.body});
    records.push(r);
  }
  for(const [kind,title,fields] of starterSpecs){
    if(records.some(r=>r.kind===kind&&r.fields.title===title))continue;
    const r=createRecord(kind,profile.signerName,now);
    Object.assign(r.fields,{title,...fields});
    // These are unreviewed starter records, not evidence of an event.
    if("date" in r.fields)r.fields.date="";
    records.push(r);
  }
  return {...workspace,profile,starterPrepared:true,records:records.map(r=>fillRecordDetails(r,profile,now))};
}
export function freshWorkspace(now = new Date()) {
  return prepareStandardWorkspace({schema:1,revision:0,profile:{...profileFields},records:[],evidence:[]},{},now);
}
// Job details come from actual existing JR OS data, never from a guessed result.
export function fillJobDetails(record,job,profile,now=new Date()) {
  if(record.signature||!job?.id)return record;
  const filled=fillRecordDetails(record,profile,now);
  const fields={...filled.fields};
  if("job" in fields)fields.job=job.id;
  if("title" in fields&&!fields.title)fields.title=job.title||"";
  if("site" in fields&&!fields.site)fields.site=job.siteAddress||"";
  if("address" in fields&&!fields.address)fields.address=job.siteAddress||"";
  if("customer" in fields&&!fields.customer)fields.customer=job.customerName||"";
  if(record.kind==="rams"&&!fields.scope)fields.scope=job.title||"";
  if(record.kind==="rams"&&!fields.workDates&&job.startDate)fields.workDates=job.targetCompletionDate?job.startDate+" to "+job.targetCompletionDate:job.startDate;
  return editRecord(filled,{fields},now);
}
export function prepareJobPack(workspace,job,now=new Date()){
  if(!job?.id)return workspace;
  const added=[];
  for(const kind of ["rams","isolation","completion"]){
    if(workspace.records.some(r=>r.kind===kind&&r.fields.job===job.id))continue;
    const r=createRecord(kind,workspace.profile.signerName,now);
    // A proposed RAMS date is a drafting date; a completion date is an actual event.
    if(kind==="completion")r.fields.date="";
    r.fields.status="Draft";
    added.push(fillJobDetails(r,job,workspace.profile,now));
  }
  return {...workspace,records:[...added,...workspace.records]};
}
export function mergeStarterWorkspace(current,incoming,now=new Date()){
  const profile={...profileFields,...current.profile};
  for(const key of ["businessName","signerName","phone","email"])if(!profile[key]&&incoming.profile[key])profile[key]=incoming.profile[key];
  const records=[...current.records], evidence=[...current.evidence], ids=new Map();
  for(const draft of incoming.records){
    if(draft.signature||draft.history.length)continue;
    const index=records.findIndex(r=>r.id===draft.id || (r.kind===draft.kind && (draft.kind==="policies"&&draft.fields.code ? r.fields.code===draft.fields.code : draft.fields.title&&r.fields.title===draft.fields.title&&!r.fields.job&&!draft.fields.job)));
    if(index<0){records.push(draft);ids.set(draft.id,draft.id);continue;}
    const old=records[index];ids.set(draft.id,old.id);
    if(old.signature||old.history.length)continue;
    const fields={...old.fields};
    for(const [key,value] of Object.entries(draft.fields)){
      if(["status","adopted","reviewed"].includes(key))continue;
      if(!fields[key]&&value)fields[key]=value;
      else if(key==="body"&&templates.policyTemplates.some(p=>p.code===fields.code&&p.body===fields.body)&&value)fields.body=value;
    }
    records[index]=editRecord(old,{fields},now);
  }
  for(const source of incoming.evidence){
    if(evidence.some(e=>e.id===source.id||e.name===source.name&&e.data===source.data))continue;
    evidence.push({...source,recordId:source.recordId?ids.get(source.recordId)||"":"",jobId:""});
  }
  return {...current,profile,records:records.map(r=>fillRecordDetails(r,profile,now)),evidence};
}
export function labelFor(r) { return r.fields.title || r.fields.ref || r.fields.person || r.fields.customer || definitions[r.kind]?.sing || "Untitled record"; }
export function editRecord(record, patch, now = new Date()) {
  if (record.signature) throw Error("Signed records are locked. Create a revision first.");
  return {...record,...copy(patch),id:record.id,kind:record.kind,history:record.history,signature:null,updatedAt:now.toISOString()};
}
export function signingErrors(record, profile) {
  const f=record.fields, errors=[];
  if (record.signature) errors.push("This version is already signed.");
  if (!profile.businessName?.trim() || !profile.signerName?.trim() || !validSignatureImage(profile.image)) errors.push("Set your business name, signer name and saved signature first.");
  if (![f.title,f.ref,f.person,f.customer].some(v=>v?.trim())) errors.push("Give the record a title or reference.");
  if (record.checks.some(c=>!["Verified","Not applicable"].includes(c.result) || (c.result==="Not applicable"&&!c.notes.trim()))) errors.push("Resolve each checklist item or explain why it is not applicable.");
  if (record.kind==="policies" && (!f.body?.trim() || !f.owner?.trim() || !f.version?.trim() || !f.next || /\[(?:Business name|Responsible person|Business telephone|Business email)\]/.test(f.body))) errors.push("Record the reviewed policy, responsible person, version, planned review date and any remaining contact details.");
  if (record.kind==="rams" && (f.status!=="Reviewed / briefed" || !f.scope?.trim() || !f.site?.trim() || !f.owner?.trim() || !f.date || !f.briefed?.trim() || !f.briefedDate || !f.method?.trim() || record.risks.length===0 || record.risks.some(r=>!r.hazard.trim()||!r.controls.trim()||!r.who.trim()||!r.initial.trim()||!r.residual.trim()||!["Verified","Not applicable"].includes(r.verified)))) errors.push("Record site-specific scope, assessor, briefing and applicable hazard ratings and verified controls.");
  if (record.kind==="completion" && (f.status!=="Completed"||!f.date||!f.owner?.trim()||!f.certificate?.trim())) errors.push("Complete and verify the checklist and enter the actual certificate reference.");
  if (record.kind==="isolation" && (f.status!=="Completed"||f.lock!=="Yes"||f.prove!=="Completed"||!["Yes","N/A"].includes(f.alternative)||!f.when||!f.owner?.trim()||!f.isolationPoint?.trim())) errors.push("Record the actual safe isolation steps, location, operative and event time.");
  if (record.kind==="reviews" && (f.status!=="Completed"||!f.date||!f.owner?.trim())) errors.push("Complete the actual review before signing.");
  if (record.kind==="assessments" && (!f.date||!f.owner?.trim()||!f.scope?.trim())) errors.push("Record the reviewed assessment scope and responsible person.");
  if (record.kind==="complaints" && (!f.date||!f.customer?.trim()||!f.issue?.trim()||!f.owner?.trim()||(f.status==="Closed"&&(!f.closed||f.informed!=="Yes"||!f.findings?.trim())))) errors.push("Record the actual complaint and action; closure requires a recorded outcome and customer notification.");
  if (record.kind==="incidents" && (!f.when||!f.owner?.trim()||!f.happened?.trim()||f.riddor!=="Yes")) errors.push("Record the actual incident, reporter and reporting-duty review.");
  if (record.kind==="cpd" && (!f.date||!f.person?.trim()||!f.title?.trim()||!f.duration?.trim()||!f.outcome?.trim())) errors.push("Record the actual learning date, learner, duration and outcome.");
  if (record.kind==="competence" && (!f.person?.trim()||!f.title?.trim()||!f.scope?.trim()||f.status!=="Evidence checked")) errors.push("Verify actual evidence and scope of competence.");
  if (record.kind==="instrumentChecks" && (!f.date||!f.instrument?.trim()||!f.owner?.trim()||!f.result?.trim()||!["Pass","Fail","Further action"].includes(f.status))) errors.push("Record the actual instrument, check date, result and verifier.");
  if (record.kind==="insurance" && (!f.title?.trim()||!f.provider?.trim()||!f.ref?.trim()||!f.date||!f.next||f.status!=="Evidence checked")) errors.push("Verify the actual cover/registration document, reference and dates.");
  if (record.kind==="complaintReviews" && (!f.date||!f.owner?.trim()||!f.title?.trim()||!f.received||!f.resolved||!f.outstanding||f.status!=="Completed")) errors.push("Complete the review with actual counts, date and reviewer.");
  return errors;
}
export function signRecord(record, profile, jobLabel, evidenceRefs, confirmed, now = new Date()) {
  if (confirmed !== true) throw Error("Explicit confirmation is required.");
  const errors=signingErrors(record,profile); if(errors.length) throw Error(errors.join(" "));
  const fields={...record.fields};
  if(record.kind==="policies"){fields.status="Adopted"; fields.adopted=localDate(now); fields.reviewed=localDate(now);}
  return {...record,fields,signature:{name:profile.signerName,business:profile.businessName,image:profile.image,date:localDate(now),signedAt:now.toISOString(),jobLabel:jobLabel||"",evidenceRefs:[...evidenceRefs]},updatedAt:now.toISOString()};
}
export function reviseRecord(r,now=new Date()){
  if(!r.signature) throw Error("Only signed records can be revised.");
  const {history,...snapshot}=r;
  const fields={...r.fields};
  if(r.kind==="policies"){fields.status="Draft / not adopted";fields.version=String((Number(fields.version)||history.length+1)+1);fields.adopted="";fields.reviewed="";}
  if(r.kind==="rams") fields.status="Draft";
  if(r.kind==="completion"||r.kind==="isolation"||r.kind==="reviews"||r.kind==="complaintReviews") fields.status="Draft";
  return {...r,fields,signature:null,checks:r.checks.map(c=>({...c,result:""})),risks:r.risks.map(x=>({...x,verified:""})),history:[...history,copy(snapshot)],updatedAt:now.toISOString()};
}
export function dueRecords(records,today=localDate(),days=30){
 const end=new Date(today+"T12:00:00");end.setDate(end.getDate()+days);const limit=localDate(end);
 return records.flatMap(r=>{
  const dates=["next","due","appointment"].filter(k=>r.fields[k]&&r.fields[k]<=limit).map(k=>({key:k,date:r.fields[k]}));
  return dates.map(x=>({id:r.id,label:labelFor(r),kind:r.kind,...x,overdue:x.date<today}));
 }).sort((a,b)=>a.date.localeCompare(b.date));
}
export function legacyDrafts(backup,now=new Date()){
 if(backup?.application!=="JR Business Desk"||backup.schema!==1||!backup.workspace?.records) throw Error("Choose a JR Business Desk JSON backup.");
 const rows=backup.workspace.records, results=[];
 for(const [kind,list] of Object.entries(rows)){
  if(!Object.hasOwn(definitions,kind)||!Array.isArray(list)) continue;
  for(const old of list){
   if(!old||typeof old!=="object") continue;
   const r=createRecord(kind,"",now);
   for(const key of Object.keys(r.fields)){
    if(key==="job"||key==="status"||key==="adopted"||key==="reviewed")continue;
    if(typeof old[key]==="string"||typeof old[key]==="number")r.fields[key]=String(old[key]).slice(0,100000);
   }
   if(kind==="policies")r.fields.status="Draft / not adopted";
   if(kind==="rams")r.fields.status="Draft";
   if("notes" in r.fields)r.fields.notes=[r.fields.notes,"Imported working copy; original backup retained separately. Re-verify before signing."].filter(Boolean).join("\n");
   results.push(r);
  }
 }
 return results;
}
