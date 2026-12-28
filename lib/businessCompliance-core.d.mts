export interface Field { key:string; label:string; type:string; options?:string[]|null; wide?:boolean; help?:string }
export interface Definition { title:string; sing:string; code:string; desc:string; fields:Field[]; checklist?:string; checkTitle?:string; risks?:boolean }
export interface Check { label:string; result:string; notes:string }
export interface Risk { hazard:string; who:string; controls:string; initial:string; residual:string; verified:string }
export interface Profile { businessName:string; signerName:string; image:string }
export interface SignedBy { name:string; business:string; image:string; date:string; signedAt:string; jobLabel:string; evidenceRefs:string[] }
export interface Snapshot { id:string; kind:string; fields:Record<string,string>; checks:Check[]; risks:Risk[]; signature:SignedBy|null; createdAt:string; updatedAt:string }
export interface BusinessRecord extends Snapshot { history:Snapshot[] }
export interface Evidence { id:string; name:string; mime:string; data:string; size:number; uploadedAt:string; recordId:string; jobId:string; category:string }
export interface Workspace { schema:1; revision:number; profile:Profile; records:BusinessRecord[]; evidence:Evidence[] }
export const definitions:Record<string, Definition>;
export const templateData:unknown;
export function localDate(d?:Date):string;
export function newId():string;
export function validSignatureImage(value:unknown):value is string;
export function createRecord(kind:string,user?:string,now?:Date):BusinessRecord;
export function freshWorkspace(now?:Date):Workspace;
export function labelFor(r:Snapshot):string;
export function editRecord(record:BusinessRecord,patch:Partial<Pick<BusinessRecord,"fields"|"checks"|"risks">>,now?:Date):BusinessRecord;
export function signingErrors(record:BusinessRecord,profile:Profile):string[];
export function signRecord(record:BusinessRecord,profile:Profile,jobLabel:string,evidenceRefs:string[],confirmed:boolean,now?:Date):BusinessRecord;
export function reviseRecord(record:BusinessRecord,now?:Date):BusinessRecord;
export function dueRecords(records:BusinessRecord[],today?:string,days?:number):Array<{id:string;label:string;kind:string;key:string;date:string;overdue:boolean}>;
export function legacyDrafts(backup:unknown,now?:Date):BusinessRecord[];
