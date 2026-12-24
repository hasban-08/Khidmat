import {useEffect,useState,useRef} from 'react'
import {collection,doc,limit,onSnapshot,query,where,or,runTransaction,setDoc,updateDoc} from 'firebase/firestore'
import {db} from '../lib/firebase'
import {authError} from '../lib/auth'
import type {Community} from '../community/store'
import {initialResource,canMatch,expired,proposalFor,acceptProposal,proposalId,type Resource,type ResourceInput,type Proposal} from './model'
import {rescueSeed} from './demo'
const key='khidmat-rescue-demo-v2'
const proposalKey='khidmat-proposals-demo-v1'
function readProposals():Proposal[]{try{const rows=JSON.parse(localStorage.getItem(proposalKey)||'[]');if(Array.isArray(rows))return rows}catch{}return []}
function readDemo(){try{const x=JSON.parse(localStorage.getItem(key)||'null');if(Array.isArray(x))return x as Resource[]}catch{}return structuredClone(rescueSeed)}
const real=()=>{if(!db)throw Error('Firebase is not configured.');return db}
export function useRescue(community:Community){
 const {uid,demo,admin,me}=community
 const [entries,setEntries]=useState<Resource[]>(()=>demo?readDemo():[]),[loading,setLoading]=useState(!demo),[error,setError]=useState('')
 const demoRef=useRef(entries)
 const [proposals,setProposals]=useState<Proposal[]>(()=>demo?readProposals():[]),[proposalError,setProposalError]=useState('')
 const proposalRef=useRef(proposals)
 useEffect(()=>{setProposalError('');if(demo){const rows=readProposals();proposalRef.current=rows;setProposals(rows);return}setProposals([]);if(!db)return;return onSnapshot(query(collection(db,'rescueProposals'),or(where('from','==',uid),where('to','==',uid)),limit(200)),snap=>setProposals(snap.docs.map(d=>({...d.data(),id:d.id} as Proposal))),e=>setProposalError(authError(e)))},[uid,demo])
 useEffect(()=>{if(demo){const data=readDemo();demoRef.current=data;setEntries(data);setLoading(false);return}
  setLoading(true);setError('');setEntries([])
  if(!db){setError('Firebase is not configured.');setLoading(false);return}
  const entries=collection(db,'rescueEntries');const listings=admin?query(entries,limit(200)):query(entries,or(where('status','in',['open','connected','reserved','delivered','confirmed']),where('authorId','==',uid)),limit(200));
  return onSnapshot(listings,snap=>{setEntries(snap.docs.map(d=>({...d.data(),id:d.id} as Resource)));setLoading(false)},e=>{setError(authError(e));setLoading(false)})
 },[uid,demo,admin])
 function active(){if(me?.status!=='active')throw Error('An active community profile is required.')}
 function change(fn:(rows:Resource[])=>Resource[]){const next=fn(demoRef.current);demoRef.current=next;setEntries(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{}}
 async function create(input:ResourceInput){active();const id=crypto.randomUUID(),row=initialResource(input,id,uid);if(demo)change(rows=>[row,...rows]);else await setDoc(doc(real(),'rescueEntries',id),row);return id}
 async function review(id:string,approve:boolean){active();if(!admin)throw Error('Admin review required.')
  const patch={status:approve?'open':'declined',reviewerId:uid} as const
  if(demo)change(rows=>rows.map(r=>{if(r.id!==id)return r;if(r.status!=='pending'||r.authorId===uid)throw Error('Only an independent admin can review a pending request.');return {...r,...patch}}))
  else await updateDoc(doc(real(),'rescueEntries',id),patch)
 }
 async function withdraw(id:string){active();if(demo)change(rows=>rows.map(r=>{if(r.id!==id)return r;if(!['pending','open'].includes(r.status)||(r.authorId!==uid&&!admin))throw Error('This listing cannot be withdrawn.');return {...r,status:'withdrawn'}}));else await updateDoc(doc(real(),'rescueEntries',id),{status:'withdrawn'})}
 function changeProposals(fn:(rows:Proposal[])=>Proposal[]){const next=fn(proposalRef.current);proposalRef.current=next;setProposals(next);try{localStorage.setItem(proposalKey,JSON.stringify(next))}catch{}}
 async function propose(needId:string,offerId:string){
  active();const assignmentId=crypto.randomUUID(),id=proposalId(needId,offerId)
  const create=(n:Resource,o:Resource,old?:Proposal)=>{const row=proposalFor(n,o,uid,assignmentId);if(old&&(old.status==='pending'||old.status==='declined'&&old.to!==uid))throw Error('An invitation already exists.');return row}
  if(demo){const n=demoRef.current.find(r=>r.id===needId),o=demoRef.current.find(r=>r.id===offerId);if(!n||!o)throw Error('Listing not found.');const row=create(n,o,proposalRef.current.find(p=>p.id===id));changeProposals(rows=>[row,...rows.filter(p=>p.id!==id)]);}
  else{const d=real();await runTransaction(d,async t=>{const a=doc(d,'rescueEntries',needId),b=doc(d,'rescueEntries',offerId),ref=doc(d,'rescueProposals',id);const [n,o,p]=await Promise.all([t.get(a),t.get(b),t.get(ref)]);if(!n.exists()||!o.exists())throw Error('Listing not found.');t.set(ref,create(n.data() as Resource,o.data() as Resource,p.exists()?p.data() as Proposal:undefined))})}
 }
 async function respond(id:string,action:'accept'|'decline'|'cancel'){
  active()
  function patch(p:Proposal){if(p.status!=='pending'||(action==='cancel'?p.from!==uid:p.to!==uid))throw Error('This invitation cannot be updated.');return {...p,status:action==='accept'?'accepted':action==='decline'?'declined':'cancelled',updatedAt:Date.now()} as Proposal}
  if(demo){const p=proposalRef.current.find(x=>x.id===id);if(!p)throw Error('Invitation not found.');const updated=patch(p);if(action==='accept'){const n=demoRef.current.find(r=>r.id===p.needId),o=demoRef.current.find(r=>r.id===p.offerId);if(!n||!o)throw Error('Listing not found.');const next=acceptProposal(p,n,o,uid);change(rows=>rows.map(r=>next.find(x=>x.id===r.id)||r))}changeProposals(rows=>rows.map(x=>x.id===id?updated:x))}
  else{const d=real();await runTransaction(d,async t=>{const ref=doc(d,'rescueProposals',id),snap=await t.get(ref);if(!snap.exists())throw Error('Invitation not found.');const p=snap.data() as Proposal,updated=patch(p);if(action==='accept'){const a=doc(d,'rescueEntries',p.needId),b=doc(d,'rescueEntries',p.offerId);const [n,o]=await Promise.all([t.get(a),t.get(b)]);if(!n.exists()||!o.exists())throw Error('Listing not found.');const [need,offer]=acceptProposal(p,n.data() as Resource,o.data() as Resource,uid);for(const [ref,r] of [[a,need],[b,offer]] as const)t.update(ref,{status:r.status,partnerId:r.partnerId,assignmentId:r.assignmentId,volunteerId:''})}t.update(ref,{status:updated.status,updatedAt:updated.updatedAt})})}
 }
 async function pair(needId:string,offerId:string,volunteerId:string){
  active();if(!admin&&!(me?.role==='volunteer'&&volunteerId===uid))throw Error('Volunteer assignment is restricted.')
  const volunteer=community.data.people.find(p=>p.id===volunteerId)||(me?.id===volunteerId?me:undefined)
  if(!volunteer||volunteer.status!=='active'||volunteer.role!=='volunteer')throw Error('Select an active volunteer.')
  function patches(n:Resource,o:Resource){if(n.direction!=='need'||o.direction!=='offer'||n.status!=='connected'||o.status!=='connected'||n.partnerId!==o.id||o.partnerId!==n.id||n.assignmentId!==o.assignmentId||expired(o)||o.authorId===volunteerId)throw Error('Both parties must accept before volunteer assignment.');return [{...n,status:'reserved',volunteerId},{...o,status:'reserved',volunteerId}] as Resource[]}
  if(demo)change(rows=>{const n=rows.find(r=>r.id===needId),o=rows.find(r=>r.id===offerId);if(!n||!o)throw Error('Listing not found.');const next=patches(n,o);return rows.map(r=>next.find(x=>x.id===r.id)||r)})
  else{const d=real();await runTransaction(d,async t=>{const a=doc(d,'rescueEntries',needId),b=doc(d,'rescueEntries',offerId);const [n,o]=await Promise.all([t.get(a),t.get(b)]);if(!n.exists()||!o.exists())throw Error('Listing not found.');patches(n.data() as Resource,o.data() as Resource);t.update(a,{status:'reserved',volunteerId});t.update(b,{status:'reserved',volunteerId})})}
 }
 async function transition(id:string,action:'deliver'|'confirm'|'release'){
  active()
  function next(a:Resource,b:Resource):Resource[]{
   if(a.partnerId!==b.id||b.partnerId!==a.id||a.status!==b.status||a.volunteerId!==b.volunteerId||a.assignmentId!==b.assignmentId)throw Error('Assignment is no longer valid.')
   const need=a.direction==='need'?a:b,offer=a.direction==='offer'?a:b
   if(action==='deliver'){if(!((a.status==='reserved'&&a.volunteerId===uid)||(a.status==='connected'&&offer.authorId===uid))||expired(offer))throw Error('Only the donor or assigned volunteer can report an unexpired delivery.');return [a,b].map(r=>({...r,status:'delivered'}))}
   if(action==='confirm'){if(a.status!=='delivered'||uid===a.volunteerId||uid===offer.authorId||(!admin&&uid!==need.authorId))throw Error('Independent confirmation required.');return [a,b].map(r=>({...r,status:'confirmed',confirmedBy:uid}))}
   if(!['connected','reserved'].includes(a.status)||(!admin&&uid!==a.volunteerId&&uid!==a.authorId&&uid!==b.authorId))throw Error('This assignment cannot be released.')
   return [a,b].map(r=>({...r,status:'open',partnerId:'',assignmentId:'',volunteerId:''}))
  }
  if(demo)change(rows=>{const a=rows.find(r=>r.id===id),b=rows.find(r=>r.id===a?.partnerId);if(!a||!b)throw Error('Assignment not found.');const updated=next(a,b);return rows.map(r=>updated.find(n=>n.id===r.id)||r)})
  else{const d=real();await runTransaction(d,async t=>{const aRef=doc(d,'rescueEntries',id),aSnap=await t.get(aRef);if(!aSnap.exists())throw Error('Listing not found.');const a=aSnap.data() as Resource;if(!a.partnerId)throw Error('Assignment not found.');const bRef=doc(d,'rescueEntries',a.partnerId),bSnap=await t.get(bRef);if(!bSnap.exists())throw Error('Assignment not found.');const [n,m]=next(a,bSnap.data() as Resource);for(const [ref,row] of [[aRef,n],[bRef,m]] as const)t.update(ref,{status:row.status,partnerId:row.partnerId,assignmentId:row.assignmentId,volunteerId:row.volunteerId,confirmedBy:row.confirmedBy})})}
 }
 return {entries,loading,error,proposals:demo?proposals.filter(p=>p.from===uid||p.to===uid):proposals,proposalError,create,review,withdraw,propose,respond,pair,transition}
}
export type RescueStore=ReturnType<typeof useRescue>
