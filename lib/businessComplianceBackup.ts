import { definitions, newId, validSignatureImage, type Workspace, type Evidence, type BusinessRecord, type Snapshot } from "./businessCompliance-core.mjs";

const MAX_FILE=25*1024*1024;
export const MAX_BACKUP=150*1024*1024;
export function readFileData(file:File):Promise<string>{
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>typeof reader.result==="string"?resolve(reader.result):reject(Error("File could not be read."));
    reader.onerror=()=>reject(reader.error ?? Error("File could not be read."));
    reader.readAsDataURL(file);
  });
}
export async function evidenceFromFile(file:File,recordId="",jobId="",category="Evidence"):Promise<Evidence>{
  if(!file.size||file.size>MAX_FILE)throw Error("Select a non-empty file of 25 MB or smaller.");
  return {id:newId(),name:file.name,mime:file.type||"application/octet-stream",data:await readFileData(file),size:file.size,uploadedAt:new Date().toISOString(),recordId,jobId,category};
}
export function downloadBlob(blob:Blob,name:string){
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function downloadEvidence(e:Evidence){
  const match=e.data.match(/^data:[^,]*;base64,([A-Za-z0-9+/=]+)$/);
  if(!match)throw Error("Invalid evidence format.");
  const bytes=Uint8Array.from(atob(match[1]), c=>c.charCodeAt(0));
  downloadBlob(new Blob([bytes],{type:"application/octet-stream"}),e.name.replace(/[\\/]/g,"_"));
}
export function exportWorkspace(w:Workspace) {
  downloadBlob(new Blob([JSON.stringify({application:"JR OS Business Compliance",schema:1,exportedAt:new Date().toISOString(),workspace:{...w,profile:{...w.profile,image:""}}})],{type:"application/json"}),"JR-OS-business-compliance-backup.json");
}
// Restore validated structured records only. The saved signature must be enrolled again.
const str=(v:unknown):v is string=>typeof v==="string"&&v.length<=100000;
const date=(v:unknown):v is string=>str(v)&&!Number.isNaN(Date.parse(v));
const object=(v:unknown):v is Record<string,unknown>=>Boolean(v&&typeof v==="object"&&!Array.isArray(v));
function snapshot(v:unknown):v is Snapshot{
  if(!object(v)||!str(v.id)||!str(v.kind)||!Object.hasOwn(definitions,v.kind)||!object(v.fields)||!Object.values(v.fields).every(str)||!date(v.createdAt)||!date(v.updatedAt))return false;
  if(!Array.isArray(v.checks)||!v.checks.every(c=>object(c)&&str(c.label)&&str(c.result)&&str(c.notes))||!Array.isArray(v.risks)||!v.risks.every(r=>object(r)&&["hazard","who","controls","initial","residual","verified"].every(k=>str(r[k]))))return false;
  const s=v.signature;
  return s===null || (object(s)&&str(s.name)&&str(s.business)&&date(s.date)&&date(s.signedAt)&&str(s.jobLabel)&&validSignatureImage(s.image)&&Array.isArray(s.evidenceRefs)&&s.evidenceRefs.every(str));
}
function record(v:unknown):v is BusinessRecord {
  if(!snapshot(v))return false;
  const h=(v as BusinessRecord).history;
  return Array.isArray(h)&&h.every(s=>snapshot(s)&&s.id===v.id&&s.kind===v.kind&&s.signature!==null);
}
function evidence(v:unknown):v is Evidence {
  return object(v)&&["id","name","mime","recordId","jobId","category"].every(k=>str(v[k]))&&date(v.uploadedAt)&&typeof v.size==="number"&&v.size>0&&v.size<=MAX_FILE&&typeof v.data==="string"&&v.data.length<=MAX_FILE*1.4+256&&/^data:[^,]*;base64,[A-Za-z0-9+/=]+$/.test(v.data);
}
export function parseWorkspaceBackup(data:unknown):Workspace{
  if(!object(data)||data.application!=="JR OS Business Compliance"||data.schema!==1||!object(data.workspace))throw Error("Choose a JR OS Business Compliance backup.");
  const w=data.workspace;
  if(w.schema!==1||!object(w.profile)||!str(w.profile.businessName)||!str(w.profile.signerName)||!Array.isArray(w.records)||!w.records.every(record)||!Array.isArray(w.evidence)||!w.evidence.every(evidence)||new Set(w.records.map(r=>r.id)).size!==w.records.length||new Set(w.evidence.map(e=>e.id)).size!==w.evidence.length)throw Error("Invalid or incompatible backup.");
  return {schema:1,revision:0,starterPrepared:w.starterPrepared===true,records:w.records,evidence:w.evidence,profile:{businessName:w.profile.businessName,signerName:w.profile.signerName,phone:str(w.profile.phone)?w.profile.phone:"",email:str(w.profile.email)?w.profile.email:"",image:""}};
}
