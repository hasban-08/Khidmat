import {useState,useEffect} from 'react'
import {Navigate,Link} from 'react-router-dom'
import {MailCheck,ArrowRight} from 'lucide-react'
import {useAuth} from '../context/AuthContext'
import {verifyEmail,authError,logout} from '../lib/auth'
import {Logo} from '../components/Brand'
export default function VerifyEmail(){
 const {user,verified,loading,refresh}=useAuth()
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[seconds,setSeconds]=useState(0)
 useEffect(()=>{if(!seconds)return;const t=setTimeout(()=>setSeconds(s=>s-1),1000);return()=>clearTimeout(t)},[seconds])
 useEffect(()=>{if(!user||verified)return;const check=()=>{if(document.visibilityState==='visible')void refresh().catch(()=>{})};window.addEventListener('focus',check);return()=>window.removeEventListener('focus',check)},[user?.uid,verified,refresh])
 async function run(fn:()=>Promise<void>){setBusy(true);setError('');setMessage('');try{await fn()}catch(e){setError(authError(e))}finally{setBusy(false)}}
 if(loading)return <main className="loading">Checking your session…</main>
 if(!user)return <Navigate to="/login" replace/>
 if(verified)return <Navigate to="/dashboard" replace/>
 return <main className="gate-page"><Link to="/"><Logo/></Link><section className="gate-card"><div className="gate-icon"><MailCheck size={25}/></div><p className="step-label">Step 1 of 2</p><h1>Verify your email address</h1><p>Open the verification link for <strong>{user.email}</strong>. Check your spam folder if needed.</p>{error&&<p className="error" role="alert">{error}</p>}{message&&<p className="success" role="status">{message}</p>}<button className="primary" disabled={busy} onClick={()=>void run(async()=>{if(!await refresh())setMessage('Your email is not verified yet. Open the link and try again.')})}>I have verified my email <ArrowRight size={16}/></button><button className="gate-secondary" disabled={busy||seconds>0} onClick={()=>void run(async()=>{await verifyEmail(user);setSeconds(60);setMessage('Verification email sent. Check your inbox.')})}>{seconds?'Resend in '+seconds+'s':'Resend verification email'}</button><button className="plain-button" disabled={busy} onClick={()=>void run(logout)}>Sign out / Change account</button></section></main>
}
