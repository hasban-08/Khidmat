import {useEffect,useMemo,useState} from 'react'
import {Link} from 'react-router-dom'
import {Bell,CheckCircle2,HandHeart,MessageCircle,UserPlus,Clock} from 'lucide-react'
import {collection,onSnapshot,query,where,limit} from 'firebase/firestore'
import {db} from '../lib/firebase'
import {Empty} from '../community/ui'
import type {Community} from '../community/store'
import type {RescueStore} from './store'
import {suggestions,proposalId,statusLabels,type Resource} from './model'
export type Notice={id:string;title:string;detail:string;path:string;time:number;kind:'match'|'chat'|'activity'|'connection'}
type MessageNotice={id:string;createdAt:number;authorId:string;participantIds:string[]}
export function useNotifications(community:Community,rescue:RescueStore,base:string){
 const {uid,demo}=community,key='khidmat-notice-read-'+uid
 const [read,setRead]=useState<string[]>([]),[now,setNow]=useState(Date.now()),[inbound,setInbound]=useState<Record<string,MessageNotice[]>>({})
 useEffect(()=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');setRead(Array.isArray(x)?x:[])}catch{setRead([])}},[key])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer)},[])
 const pairs=rescue.entries.filter(n=>n.direction==='need'&&['connected','reserved','delivered'].includes(n.status)&&n.assignmentId).flatMap(n=>{const o=rescue.entries.find(x=>x.id===n.partnerId);return o&&[n.authorId,o.authorId,n.volunteerId].includes(uid)?[{need:n,offer:o}]:[]}).sort((a,b)=>b.need.createdAt-a.need.createdAt).slice(0,12)
 const signature=pairs.map(x=>x.need.id+':'+x.need.assignmentId).join('|')
 useEffect(()=>{setInbound({});if(!uid)return
  if(demo){const update=()=>{const next:Record<string,MessageNotice[]>={};for(const {need} of pairs){try{const x=JSON.parse(localStorage.getItem('khidmat-handoff-'+need.assignmentId)||'[]');next[need.id]=Array.isArray(x)?x.filter(m=>m.participantIds.includes(uid)):[]}catch{}}setInbound(next)};update();window.addEventListener('khidmat-handoff-change',update);window.addEventListener('storage',update);return()=>{window.removeEventListener('khidmat-handoff-change',update);window.removeEventListener('storage',update)}}
  if(!db)return
  const d=db;const unsub=pairs.map(({need})=>onSnapshot(query(collection(d,'rescueEntries',need.id,'handoffs',need.assignmentId,'messages'),where('participantIds','array-contains',uid),limit(100)),s=>setInbound(old=>({...old,[need.id]:s.docs.map(x=>({...x.data(),id:x.id} as MessageNotice))})),()=>setInbound(old=>({...old,[need.id]:[]}))))
  return()=>unsub.forEach(fn=>fn())
 },[signature,uid,demo])
 const notices=useMemo(()=>{
  const out:Notice[]=[]
  for(const {need,offer} of suggestions(rescue.entries,now).filter(m=>[m.need.authorId,m.offer.authorId].includes(uid))){const p=rescue.proposals.find(x=>x.id===proposalId(need.id,offer.id));if(p?.status==='pending'||p?.status==='declined'&&p.to!==uid)continue;out.push({id:'suggest-'+need.id+'-'+offer.id+'-'+(p?.updatedAt||0),title:'Compatible donation found',detail:uid===need.authorId?offer.title:need.title,path:base+'/rescue-matches?listing='+encodeURIComponent(uid===need.authorId?need.id:offer.id),time:Math.max(need.createdAt,offer.createdAt),kind:'match'})}
  for(const p of rescue.proposals){if(p.status==='pending'&&p.to===uid)out.push({id:'invite-'+p.id+'-'+p.assignmentId,title:'New match invitation',detail:'Someone wants to connect about your assistance listing.',path:base+'/rescue-matches',time:p.createdAt,kind:'match'})
   if(p.status!=='pending'&&p.from===uid)out.push({id:'response-'+p.id+'-'+p.assignmentId+'-'+p.status,title:'Match invitation '+p.status,detail:p.status==='accepted'?'Open your private chat to coordinate the handover.':'View your match activity.',path:base+(p.status==='accepted'?'/my-assistance?chat='+encodeURIComponent(p.needId):'/rescue-matches'),time:p.updatedAt,kind:'activity'})}
  for(const r of rescue.entries){if(r.authorId===uid&&r.direction==='need'&&r.reviewerId&&['open','declined'].includes(r.status))out.push({id:'review-'+r.id+'-'+r.status,title:r.status==='open'?'Your request was approved':'Your request was not approved',detail:r.title,path:base+'/my-assistance',time:r.createdAt,kind:'activity'})
   if(r.direction!=='need'||!['connected','reserved','delivered','confirmed'].includes(r.status))continue;const o=rescue.entries.find(x=>x.id===r.partnerId);if(!o||![r.authorId,o.authorId,r.volunteerId].includes(uid))continue;out.push({id:'stage-'+r.assignmentId+'-'+r.status,title:statusLabels[r.status],detail:r.title,path:base+'/my-assistance?chat='+encodeURIComponent(r.id),time:r.createdAt,kind:'activity'})
   const latest=(inbound[r.id]||[]).filter(m=>m.authorId!==uid).sort((a,b)=>b.createdAt-a.createdAt)[0];if(latest)out.push({id:'message-'+r.assignmentId+'-'+latest.id,title:'New private message',detail:r.title,path:base+'/my-assistance?chat='+encodeURIComponent(r.id),time:latest.createdAt,kind:'chat'})
  }
  for(const c of community.data.connections.filter(c=>c.to===uid&&c.status==='pending'))out.push({id:'friend-'+c.id,title:'Connection request',detail:community.data.people.find(p=>p.id===c.from)?.name||'Community member',path:base+'/connections',time:c.createdAt,kind:'connection'})
  return out.sort((a,b)=>b.time-a.time).slice(0,100)
 },[rescue.entries,rescue.proposals,community.data.connections,community.data.people,uid,base,now,inbound])
 const unread=notices.filter(n=>!read.includes(n.id)).length
 function mark(ids:string[]){setRead(old=>{const next=[...new Set([...old,...ids])].slice(-500);try{localStorage.setItem(key,JSON.stringify(next))}catch{}return next})}
 return {notices,unread,read,mark,markAll:()=>mark(notices.map(n=>n.id))}
}
export function NotificationPage({state}:{state:ReturnType<typeof useNotifications>}){
 return <div className="rescue-page"><div className="rescue-section-heading"><p className="kc-muted">Live in-app updates for your matches, messages and assistance.</p><button className="kc-outline" disabled={!state.unread} onClick={state.markAll}><CheckCircle2 size={15}/> Mark all as read</button></div>{state.notices.length?state.notices.map(n=>{const Icon=n.kind==='chat'?MessageCircle:n.kind==='connection'?UserPlus:n.kind==='match'?HandHeart:Clock;return <Link className={'notification-row '+(!state.read.includes(n.id)?'unread':'')} to={n.path} key={n.id} onClick={()=>state.mark([n.id])}><span className="rescue-icon"><Icon size={19}/></span><div><strong>{n.title}</strong><p>{n.detail}</p></div>{!state.read.includes(n.id)&&<i aria-label="Unread"/>}</Link>}):<Empty title="You're all caught up" description="Match invitations, new messages and status updates will appear here."/>}</div>
}
