import {useEffect,useState} from 'react'
import {Navigate,Outlet,Link,useLocation} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import {readProfiles} from '../lib/profile'
import {authError,logout} from '../lib/auth'
export default function ProtectedRoute(){
 const {user,loading,verified}=useAuth(),location=useLocation()
 const [result,setResult]=useState<{uid:string;complete:boolean;error?:string}|null>(null),[retry,setRetry]=useState(0)
 useEffect(()=>{if(!user||!verified||location.pathname==='/complete-profile')return;let alive=true;setResult(null);readProfiles(user.uid).then(p=>{if(alive)setResult({uid:user.uid,complete:!!p.person&&!!p.privateProfile})}).catch(e=>{if(alive)setResult({uid:user.uid,complete:false,error:authError(e)})});return()=>{alive=false}},[user?.uid,verified,retry])
 if(loading)return <main className="loading" role="status">Checking your session…</main>
 if(!user)return <Navigate to="/login" replace/>
 if(!verified)return <Navigate to="/verify-email" replace/>
 if(location.pathname==='/complete-profile')return <Outlet/>
 if(!result||result.uid!==user.uid)return <main className="loading" role="status">Checking your profile…</main>
 if(result.error)return <main className="gate-page"><div className="gate-card"><h1>Unable to load profile</h1><p role="alert">{result.error}</p><button className="primary" onClick={()=>setRetry(r=>r+1)}>Try again</button><Link to="/complete-profile">Open profile setup</Link><button className="plain-button" onClick={()=>void logout()}>Sign out</button></div></main>
 return result.complete?<Outlet/>:<Navigate to="/complete-profile" replace/>
}
