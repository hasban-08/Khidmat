import {useState,useEffect} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {Logo} from '../components/Brand'
import {useAuth} from '../context/AuthContext'
import {readProfiles,saveFullProfile,type PrivateProfile} from '../lib/profile'
import {ProfileForm} from '../community/Forms'
import type {Person} from '../community/types'
import {authError,logout} from '../lib/auth'
import '../community/community.css'
export default function CompleteProfile(){
 const {user}=useAuth(),navigate=useNavigate()
 const [state,setState]=useState<{person?:Person;privateProfile?:PrivateProfile}|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0)
 useEffect(()=>{let alive=true;if(!user)return;setError('');readProfiles(user.uid).then(p=>{if(alive)setState(p)}).catch(e=>{if(alive)setError(authError(e))});return()=>{alive=false}},[user?.uid,retry])
 let draft:{name?:string;role?:Person['role']}={};try{draft=JSON.parse(localStorage.getItem('khidmat-onboarding-'+user?.uid)||'{}')}catch{}
 return <main className="gate-page"><Link to="/"><Logo/></Link><section className="gate-card gate-wide kc-app"><p className="step-label">Step 2 of 2 · Email verified</p><h1>Complete your profile</h1><p>Add your community and private contact details to continue.</p>{error?<><p className="error" role="alert">{error}</p><button className="primary" onClick={()=>setRetry(r=>r+1)}>Retry</button></>:!state?<p role="status">Loading profile…</p>:<ProfileForm person={state.person} name={draft.name||user?.displayName||''} initialRole={draft.role} privateDetails={state.privateProfile||{phone:'',cnic:'',address:''}} complete save={async(p,details)=>{if(!user||!details)throw new Error('Sign in again.');await saveFullProfile(user.uid,p,details);try{localStorage.removeItem('khidmat-onboarding-'+user.uid)}catch{}navigate('/dashboard',{replace:true})}}/>}<button className="plain-button" onClick={()=>void logout()}>Sign out</button></section></main>
}
