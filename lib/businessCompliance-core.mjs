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
  if (["rams","completion","reviews","complaintReviews","assessments"].includes(kind)) fields.date = localDate(now);
  if ("owner" in fields) fields.owner = user;
  if (kind === "policies") { fields.status = "Draft / not adopted"; fields.version = "1"; }
  if (kind === "rams") Object.assign(fields,{ status:"Draft",method:templates.method,ppe:templates.ppe,emergency:templates.emergency,siteConsiderations:templates.siteConsiderations });
  const checks = def.checklist ? templates[def.checklist].map(label=>({label,result:"",notes:""})) : [];
  const risks = def.risks ? templates.hazards.map(h=>({hazard:h.hazard,who:h.who,controls:h.controls,initial:"",residual:"",verified:""})) : [];
  return {id:newId(),kind,fields,checks,risks,signature:null,history:[],createdAt:now.toISOString(),updatedAt:now.toISOString()};
}
export function freshWorkspace(now = new Date()) {
  const records = templates.policyTemplates.map(p=>{
    const r=createRecord("policies","",now);
    Object.assign(r.fields,{ title:p.title,code:p.code,body:p.body });
    return r;
  });
  return {schema:1,revision:0,profile:{businessName:"",signerName:"",image:""},records,evidence:[]};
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
  if (record.kind==="policies" && (!f.body?.trim() || !f.owner?.trim() || !f.version?.trim() || !f.next)) errors.push("Record the reviewed policy, responsible person, version and planned review date.");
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
