import { useEffect,useState,useCallback } from 'react'
import { collection,doc,onSnapshot,query,where,or,orderBy,limit,addDoc,setDoc,updateDoc,deleteDoc,getDoc,type DocumentData,type QueryDocumentSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase'
import {authError} from '../lib/auth'
import { seed } from './demo'
import type {Data,Person,Post,PostInput,Connection,Reply} from './types'
const key='khidmat-community-demo-v1'
const empty:Data={people:[],posts:[],connections:[],replies:[]}
function readDemo():Data{try{const raw=localStorage.getItem(key);if(raw){const d=JSON.parse(raw);if(Array.isArray(d.people)&&Array.isArray(d.posts)&&Array.isArray(d.connections)&&Array.isArray(d.replies))return d}}catch{}return structuredClone(seed)}
const parse=<T,>(d:QueryDocumentSnapshot<DocumentData>)=>({...d.data(),id:d.id} as T)
const linkId=(a:string,b:string)=>[a,b].sort().join('__')
export function useCommunity(uid:string,demo:boolean){
 const [data,setData]=useState<Data>(()=>demo?readDemo():empty),[loading,setLoading]=useState(!demo),[error,setError]=useState(''),[admin,setAdmin]=useState(demo&&uid==='demo-me'),[ownProfile,setOwnProfile]=useState<Person|undefined>(undefined)
 useEffect(()=>{
  if(demo){setData(readDemo());setAdmin(uid==='demo-me');setLoading(false);return}
  if(!db){setError('Firebase configuration is missing.');setLoading(false);return}
  setData(empty);setOwnProfile(undefined);setAdmin(false);setLoading(true);setError('')
  const ready=new Set<string>()
  const finish=(key:string)=>{ready.add(key);if(ready.size===6)setLoading(false)}
  const fail=(key:string)=>(e:Error)=>{setError('Cannot load '+key+'. '+authError(e));finish(key)}
  const d=db
  let stopPosts:undefined|(()=>void)
  const subs=[
    onSnapshot(doc(d,'communityProfiles',uid),s=>{setOwnProfile(s.exists()?({...s.data(),id:s.id} as Person):undefined);finish('profile')},fail('profile')),
    onSnapshot(query(collection(d,'communityProfiles'),limit(250)),s=>{setData(old=>({...old,people:s.docs.map(parse<Person>)}));finish('people')},fail('people')),
    onSnapshot(query(collection(d,'communityConnections'),or(where('from','==',uid),where('to','==',uid)),limit(100)),s=>{setData(old=>({...old,connections:s.docs.map(parse<Connection>)}));finish('connections')},fail('connections')),
    onSnapshot(query(collection(d,'communityReplies'),orderBy('createdAt','desc'),limit(250)),s=>{setData(old=>({...old,replies:s.docs.map(parse<Reply>)}));finish('replies')},fail('replies')),
    onSnapshot(doc(d,'communityAdmins',uid),s=>{const privileged=s.exists()&&s.data()?.enabled===true;setAdmin(privileged);finish('admin');stopPosts?.();const posts=collection(d,'communityPosts');const feedQuery=privileged?query(posts,limit(100)):query(posts,or(where('status','in',['open','fulfilled']),where('authorId','==',uid)),limit(100));stopPosts=onSnapshot(feedQuery,snapshot=>{setData(old=>({...old,posts:snapshot.docs.map(parse<Post>)}));finish('posts')},fail('posts'))},e=>{fail('admin')(e);finish('posts')})
  ]
  return()=>{subs.forEach(unsub=>unsub());stopPosts?.()}
 },[uid,demo])
 const change=useCallback((fn:(d:Data)=>Data)=>setData(old=>{const next=fn(old);try{localStorage.setItem(key,JSON.stringify(next))}catch{}return next}),[])
 const real=()=>{if(!db)throw new Error('Firebase unavailable');return db}
 const me=demo?data.people.find(p=>p.id===uid):ownProfile
 async function saveProfile(input:Pick<Person,'name'|'role'|'area'|'bio'>){
  const next:Person={...input,id:uid,status:me?.status??'active'}
  if(demo)change(d=>({...d,people:[...d.people.filter(p=>p.id!==uid),next]}))
  else {const ref=doc(real(),'communityProfiles',uid);const existing=await getDoc(ref);if(existing.exists()){const {name,area,bio}=input;await updateDoc(ref,{name,area,bio})}else await setDoc(ref,next)}
 }
 async function createPost(input:PostInput){
  if(!me||me.status!=='active')throw new Error('Create an active community profile first.')
  const post={...input,authorId:uid,status:'open' as const,createdAt:Date.now()}
  if(demo)change(d=>({...d,posts:[{...post,id:crypto.randomUUID()},...d.posts]}))
  else await addDoc(collection(real(),'communityPosts'),post)
 }
 async function editPost(id:string,input:PostInput){
  if(demo)change(d=>({...d,posts:d.posts.map(p=>p.id===id?{...p,...input}:p)}))
  else await updateDoc(doc(real(),'communityPosts',id),input)
 }
 async function postStatus(id:string,status:Post['status']){
  if(demo)change(d=>({...d,posts:d.posts.map(p=>p.id===id?{...p,status}:p)}))
  else await updateDoc(doc(real(),'communityPosts',id),{status})
 }
 async function connect(to:string){
  if(!me||me.status!=='active')throw new Error('Create an active community profile first.');
  if(to===uid)throw new Error('You cannot connect with yourself.')
  if(data.connections.some(c=>(c.from===uid&&c.to===to)||(c.to===uid&&c.from===to)))throw new Error('A connection already exists.')
  const id=linkId(uid,to),c:Connection={id,from:uid,to,status:'pending',createdAt:Date.now()}
  if(demo)change(d=>({...d,connections:[...d.connections,c]}))
  else await setDoc(doc(real(),'communityConnections',id),c)
 }
 async function accept(id:string){
  if(demo)change(d=>({...d,connections:d.connections.map(c=>c.id===id?{...c,status:'accepted'}:c)}))
  else await updateDoc(doc(real(),'communityConnections',id),{status:'accepted'})
 }
 async function disconnect(id:string){
  if(demo)change(d=>({...d,connections:d.connections.filter(c=>c.id!==id)}))
  else await deleteDoc(doc(real(),'communityConnections',id))
 }
 async function reply(postId:string,body:string){
  if(!me||me.status!=='active')throw new Error('Create an active community profile first.')
  const item={postId,authorId:uid,body:body.trim(),createdAt:Date.now()}
  if(!item.body||item.body.length>500)throw new Error('Enter a reply of up to 500 characters.')
  if(demo)change(d=>({...d,replies:[...d.replies,{...item,id:crypto.randomUUID()}]}))
  else await addDoc(collection(real(),'communityReplies'),item)
 }
 async function managePerson(id:string,status:Person['status']){
  if(!admin||id===uid)throw new Error('This action is not allowed.')
  if(demo)change(d=>({...d,people:d.people.map(p=>p.id===id?{...p,status}:p)}))
  else await updateDoc(doc(real(),'communityProfiles',id),{status})
 }
 async function manageRole(id:string,role:Person['role']){
  if(!admin)throw new Error('Admin access required.')
  if(demo)change(d=>({...d,people:d.people.map(p=>p.id===id?{...p,role}:p)}))
  else await updateDoc(doc(real(),'communityProfiles',id),{role})
 }
 return {data,loading,error,admin,me,uid,demo,saveProfile,createPost,editPost,postStatus,connect,accept,disconnect,reply,managePerson,manageRole}
}
export type Community=ReturnType<typeof useCommunity>
