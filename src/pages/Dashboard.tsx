import {useEffect,useState} from 'react'
import {useAuth} from '../context/AuthContext'
import {authError,getProfile,saveProfile,logout,verifyEmail,type Profile,type Role} from '../lib/auth'
import {Logo} from '../components/Brand'
import {LogOut,HeartHandshake} from 'lucide-react'
import {useNavigate} from 'react-router-dom'
export default function Dashboard(){
  const {user}=useAuth(), navigate=useNavigate()
  const [profile,setProfile]=useState<Profile|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('')
  const [name,setName]=useState(user?.displayName??''),[role,setRole]=useState<Role>('member'),[verified,setVerified]=useState(user?.emailVerified??false),[busy,setBusy]=useState(false)
  useEffect(()=>{let active=true;if(user){getProfile(user).then(p=>{if(active)setProfile(p)}).catch(e=>{if(active)setError(authError(e))}).finally(()=>{if(active)setLoading(false)})}return()=>{active=false}},[user])
  async function action(fn:()=>Promise<void>){setBusy(true);setError('');setNotice('');try{await fn()}catch(e){setError(authError(e))}finally{setBusy(false)}}
  if(!user)return null
  return <main className="dashboard"><header><Logo/><button className="google" disabled={busy} onClick={()=>void action(async()=>{await logout();navigate('/login',{replace:true})})}><LogOut size={18}/> Sign out</button></header><section className="dashboard-card"><div className="logo-mark"><HeartHandshake/></div><h1>Welcome, {profile?.name||user.displayName||'community member'}.</h1><p>You are signed in to Khidmat Connect.</p>{error&&<div className="error" role="alert">{error}</div>}{notice&&<div className="success" role="status">{notice}</div>}
  {loading?<p>Loading your profile…</p>:profile?<dl><dt>Email</dt><dd>{profile.email}</dd><dt>Community role</dt><dd>{profile.role}</dd></dl>:<form onSubmit={e=>{e.preventDefault();void action(async()=>{setProfile(await saveProfile(user,name,role))})}}><p>Complete your community profile.</p><label>Full name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label>Role<select value={role} onChange={e=>setRole(e.target.value as Role)}><option value="member">Member</option><option value="volunteer">Volunteer</option></select></label><button className="primary" disabled={busy}>Save profile</button></form>}
  {!verified&&<div className="verify"><p>Verify your email address to confirm your account.</p><button className="google" disabled={busy} onClick={()=>void action(async()=>{await verifyEmail(user);setNotice('Verification link sent. Check your email.')})}>Send verification email</button><button className="text-button" disabled={busy} onClick={()=>void action(async()=>{await user.reload();setVerified(user.emailVerified);setNotice(user.emailVerified?'Email verified.':'Email is not verified yet.')})}>Refresh verification status</button></div>}
  </section></main>
}
