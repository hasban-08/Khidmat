import {useEffect,useState} from 'react'
import {readProfiles,saveFullProfile,type PrivateProfile} from '../lib/profile'
import {authError} from '../lib/auth'
import type {Person} from './types'
import {ProfileForm} from './Forms'
export default function PrivateProfileEditor({uid,person,name}:{uid:string;person?:Person;name:string}){
 const [details,setDetails]=useState<PrivateProfile|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0)
 useEffect(()=>{let alive=true;setError('');readProfiles(uid).then(p=>{if(alive)setDetails(p.privateProfile||{phone:'',cnic:'',address:''})}).catch(e=>{if(alive)setError(authError(e))});return()=>{alive=false}},[uid,retry])
 if(error)return <div className="kc-error" role="alert">{error}<button onClick={()=>setRetry(r=>r+1)}>Retry</button></div>
 if(!details)return <p role="status">Loading private profile…</p>
 return <ProfileForm person={person} name={name} privateDetails={details} save={async(p,d)=>{if(!d)throw new Error('Private details required.');await saveFullProfile(uid,p,d)}}/>
}
