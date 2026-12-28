"use client";
import { freshWorkspace, type Workspace } from "./businessCompliance-core.mjs";

const database = "jr-os-business-compliance-private-v1";
const table = "workspaces";
export function accountScope(mode:string, identity:{organisationId:string;userId:string;role:string}|null) {
  if (identity && ["owner","admin"].includes(identity.role)) return JSON.stringify(["account",identity.organisationId,identity.userId]);
  if (mode==="local" && !identity) return JSON.stringify(["local-device"]);
  return null;
}
function openDatabase():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==="undefined"){reject(Error("Browser storage is unavailable."));return;}
    const req=indexedDB.open(database,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(table))req.result.createObjectStore(table);};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error ?? Error("Cannot open private storage."));
    req.onblocked=()=>reject(Error("Close other JR OS tabs and try again."));
  });
}
export async function readBusinessWorkspace(scope:string):Promise<Workspace>{
  const db=await openDatabase();
  try{
    const stored=await new Promise<Workspace|undefined>((resolve,reject)=>{
      const req=db.transaction(table,"readonly").objectStore(table).get(scope);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    if(stored && stored.schema!==1)throw Error("Unknown workspace format. Do not overwrite it.");
    return stored ?? freshWorkspace();
  }finally{db.close();}
}
/** Atomic compare-and-set prevents silently replacing records from another tab. */
export async function writeBusinessWorkspace(scope:string,expected:number,value:Workspace){
  const db=await openDatabase();
  try{
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction(table,"readwrite"),store=tx.objectStore(table);
      let failure:Error|undefined;
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(failure ?? tx.error ?? Error("Saving failed."));
      tx.onabort=()=>reject(failure ?? tx.error ?? Error("Saving aborted."));
      const get=store.get(scope);
      get.onsuccess=()=>{
        if((get.result?.revision ?? 0)!==expected){failure=Error("Another tab changed this workspace. Export your working copy before reloading.");tx.abort();return;}
        if(value.revision!==expected+1){failure=Error("Unexpected workspace revision.");tx.abort();return;}
        store.put(value,scope);
      };
    });
  }finally{db.close();}
}
