import test from "node:test";
import assert from "node:assert/strict";
import {createRecord,freshWorkspace,definitions,editRecord,signRecord,signingErrors,reviseRecord,dueRecords,legacyDrafts,validSignatureImage,prepareStandardWorkspace,fillRecordDetails,prepareJobPack,mergeStarterWorkspace} from "../lib/businessCompliance-core.mjs";
const now=new Date(2026,11,28,12,30,0);
const profile={businessName:"Example business",signerName:"Example signer",image:"data:image/png;base64,AA=="};
test("generic workspace never seeds personal evidence, dates, approvals or signature",()=>{
 const w=freshWorkspace(now);
 assert.ok(w.records.length>=6);
 assert.equal(w.evidence.length,0);
 assert.equal(w.profile.image,"");
 assert.equal(w.profile.signerName,"");
 assert.ok(w.records.every(r=>r.signature===null&&!r.fields.adopted));
 assert.equal(w.records.filter(r=>r.kind==="policies").length,6);
 assert.ok(w.records.filter(r=>r.kind==="policies").every(r=>r.fields.status==="Draft / not adopted"&&r.fields.next==="2027-12-28"));
});
test("real event dates remain unfilled; drafting dates are suggested",()=>{
 assert.equal(createRecord("cpd","",now).fields.date,"");
 assert.equal(createRecord("incidents","",now).fields.when,"");
 assert.equal(createRecord("insurance","",now).fields.next,"");
 assert.equal(createRecord("assessments","",now).fields.date,"");
 assert.equal(createRecord("completion","",now).fields.date,"");
 assert.equal(createRecord("rams","",now).fields.date,"2026-12-28");
});
test("unconfirmed or incomplete signatures are blocked; record lock is enforced",()=>{
 let r=freshWorkspace(now).records[0];
 assert.throws(()=>signRecord(r,profile,"",[],true,now),/Record the reviewed policy/);
 r=fillRecordDetails(r,profile,now);
 assert.deepEqual(signingErrors(r,profile),[]);
 assert.throws(()=>signRecord(r,profile,"",[],false,now),/confirmation/);
 const signed=signRecord(r,profile,"Job A",["Evidence A"],true,now);
 assert.equal(signed.fields.status,"Adopted");
 assert.equal(signed.fields.adopted,"2026-12-28");
 assert.equal(signed.signature.signedAt,now.toISOString());
 assert.equal(signed.signature.jobLabel,"Job A");
 assert.throws(()=>editRecord(signed,{fields:{title:"Edited"}},now),/locked/);
 const revised=reviseRecord(signed,now);
 assert.equal(revised.history.length,1);
 assert.equal(revised.history[0].signature.name,profile.signerName);
 assert.equal(revised.signature,null);
 assert.equal(revised.fields.adopted,"");
 assert.equal(revised.fields.status,"Draft / not adopted");
 assert.deepEqual(revised.history[0].signature.evidenceRefs,["Evidence A"]);
 assert.equal(signed.signature.image,profile.image);
});
test("checks and actual verification are required before a completion or isolation record is signed",()=>{
 const c=createRecord("completion","Example",now);
 c.fields.title="Test job";c.fields.status="Completed";c.fields.certificate="Example ref";c.fields.date="2026-12-28";
 assert.ok(signingErrors(c,profile).some(e=>e.includes("checklist")));
 c.checks=c.checks.map(x=>({...x,result:"Not applicable"}));
 assert.ok(signingErrors(c,profile).some(e=>e.includes("checklist")));
 c.checks=c.checks.map(x=>({...x,result:"Not applicable",notes:"Not in scope"}));
 assert.deepEqual(signingErrors(c,profile),[]);
 const i=createRecord("isolation","Example",now);i.fields.title="Circuit";
 assert.ok(signingErrors(i,profile).some(e=>e.includes("actual safe isolation")));
});
test("deadline list shows recorded only, in ascending order and overdue separately",()=>{
 const a=createRecord("insurance"), b=createRecord("reviews"), c=createRecord("insurance");
 a.fields.title="Insurance";a.fields.next="2026-12-20";b.fields.title="Review";b.fields.next="2027-01-20";c.fields.next="2027-12-31";
 assert.deepEqual(dueRecords([b,c,a],"2026-12-28").map(x=>[x.label,x.overdue]),[["Insurance",true],["Review",false]]);
});
test("legacy source is imported as drafts only without signature or dangling job links",()=>{
 const imported=legacyDrafts({application:"JR Business Desk",schema:1,workspace:{records:{policies:[{title:"Original",status:"Adopted",adopted:"2026-01-01",signature:{image:profile.image}}],rams:[{title:"Project",job:"old-job",status:"Reviewed / briefed"}],jobs:[{title:"Old job"}]}}},now);
 assert.equal(imported.length,2);
 assert.equal(imported[0].signature,null);
 assert.equal(imported[0].fields.adopted,"");
 assert.equal(imported[1].fields.job,"");
 assert.equal(imported[1].fields.status,"Draft");
 assert.throws(()=>legacyDrafts({}));
});
test("unsafe or oversize signature types aren't accepted",()=>{
 assert.equal(validSignatureImage("data:image/svg+xml;base64,AA=="),false);
 assert.equal(validSignatureImage("https://example.com/signature.png"),false);
 assert.equal(validSignatureImage("data:image/png;base64,AA=="),true);
 assert.equal(validSignatureImage("data:image/png;base64,"+"A".repeat(3000000)),false);
});
test("all business categories are provided",()=>{
 for(const k of ["policies","rams","isolation","completion","complaints","complaintReviews","incidents","cpd","competence","instrumentChecks","reviews","insurance","assessments"]) assert.ok(definitions[k]);
});

test("prepared paperwork fills only known profile details and reviewed policy draft wording",()=>{
 const w=prepareStandardWorkspace(freshWorkspace(now),{businessName:"Example Ltd",signerName:"Example owner",phone:"0200000000",email:"owner@example.test"},now);
 const health=w.records.find(r=>r.fields.code==="HSP-001");
 const complaint=w.records.find(r=>r.fields.code==="COMP-001");
 assert.ok(health.fields.body.startsWith("1. Statement"));
 assert.ok(health.fields.body.includes("Example owner"));
 assert.equal(health.fields.next,"2027-12-28");
 assert.ok(complaint.fields.body.includes("0200000000"));
 assert.ok(complaint.fields.body.includes("owner@example.test"));
 assert.ok(!complaint.fields.body.includes("[Business telephone]"));
 assert.equal(health.signature,null);
 assert.equal(health.fields.adopted,"");
 assert.equal(w.records.length,prepareStandardWorkspace(w,{},now).records.length);
 const changed=editRecord(health,{fields:{...health.fields,owner:"Another responsible person"}},now);
 assert.equal(fillRecordDetails(changed,w.profile,now).fields.owner,"Another responsible person");
});
test("one-click job pack uses existing job metadata but leaves actual tests and checks blank",()=>{
 const start=prepareStandardWorkspace(freshWorkspace(now),{signerName:"Owner"},now),job={id:"job-1",title:"Example job",siteAddress:"Example site",customerName:"Example customer",startDate:"2026-12-29"};
 const w=prepareJobPack(start,job,now);
 const rows=w.records.filter(r=>r.fields.job===job.id);
 assert.equal(rows.length,3);
 const r=rows.find(x=>x.kind==="rams"),c=rows.find(x=>x.kind==="completion"),i=rows.find(x=>x.kind==="isolation");
 assert.equal(r.fields.site,job.siteAddress);
 assert.equal(r.fields.customer,job.customerName);
 assert.equal(r.fields.owner,"Owner");
 assert.equal(r.fields.scope,job.title);
 assert.equal(c.fields.date,"");
 assert.equal(i.fields.when,"");
 assert.ok(rows.every(x=>x.signature===null&&x.checks.every(check=>!check.result)));
 assert.equal(prepareJobPack(w,job,now).records.length,w.records.length);
});
test("starter import keeps edited records and reusable signature, avoids duplicates",()=>{
 const start=freshWorkspace(now), first=start.records[0];
 const edited=editRecord(first,{fields:{...first.fields,body:"Reviewed custom draft"}},now);
 const current={...start,profile:{...start.profile,image:profile.image},records:[edited,...start.records.slice(1)]};
 const incoming=prepareStandardWorkspace(freshWorkspace(now),{businessName:"Example Ltd",signerName:"Owner",phone:"020000000",email:"example@test.invalid"},now);
 const merged=mergeStarterWorkspace(current,incoming,now);
 assert.equal(merged.records.length,current.records.length);
 assert.equal(merged.records[0].fields.body,"Reviewed custom draft");
 assert.equal(merged.profile.image,profile.image);
 assert.equal(merged.profile.businessName,"Example Ltd");
 assert.equal(mergeStarterWorkspace(merged,incoming,now).records.length,merged.records.length);
});
