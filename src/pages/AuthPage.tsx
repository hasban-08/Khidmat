import {useState,type FormEvent} from 'react'
import {Link,useNavigate,Navigate} from 'react-router-dom'
import {ArrowRight,ArrowLeft,Eye,EyeOff,LockKeyhole,Mail,UserRound,Check,HandHeart,HeartHandshake,LoaderCircle} from 'lucide-react'
import Brand,{Logo} from '../components/Brand'
import {login,signup,googleLogin,resetPassword,authError,type Role} from '../lib/auth'
import {configured,configError} from '../lib/firebase'
import {useAuth} from '../context/AuthContext'
type Mode='login'|'signup'|'reset'
export default function AuthPage({mode}:{mode:Mode}){
 const {user,loading}=useAuth(),navigate=useNavigate()
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[confirm,setConfirm]=useState(''),[role,setRole]=useState<Role>('member')
 const [show,setShow]=useState(false),[remember,setRemember]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
 async function run(action:()=>Promise<unknown>,target?:string){if(busy)return;setError('');setMessage('');setBusy(true);try{await action();if(target)navigate(target,{replace:true})}catch(e){setError(authError(e))}finally{setBusy(false)}}
 function submit(e:FormEvent){e.preventDefault();if(mode==='signup'&&(!name.trim()||password!==confirm)){setError(!name.trim()?'Enter your full name.':'Passwords do not match.');return}
 if(mode==='reset')void run(async()=>{try{await resetPassword(email)}catch(e){if((e as {code?:string}).code!=='auth/user-not-found')throw e}setMessage('If this email has an account, a reset link has been sent. Check your inbox and spam folder.')})
 else if(mode==='signup')void run(()=>signup(name,email,password,role),'/verify-email')
 else void run(()=>login(email,password,remember),'/dashboard')
 }
 if(user&&!busy&&!loading&&mode!=='reset')return <Navigate to="/dashboard" replace/>
 return <main className="auth-layout"><Brand/><section className="form-side"><header className="auth-top"><Link to="/" aria-label="Khidmat home"><Logo/></Link><Link to="/" className="auth-back"><ArrowLeft size={16}/> Home</Link></header><div className="form-wrap"><div className="auth-mode-icon">{mode==='signup'?<UserRound size={24}/>:mode==='reset'?<Mail size={24}/>:<LockKeyhole size={24}/>}</div><h1>{mode==='login'?'Welcome back':mode==='signup'?'Create your account':'Forgot password?'}</h1><p className="intro">{mode==='login'?'Sign in to continue helping your community.':mode==='signup'?'Join a community that makes a difference.':'We’ll send a secure password reset link to your email.'}</p>
 {!configured&&<div className="notice" role="status">{configError} <Link to="/demo">Try the demo instead.</Link></div>}
 {error&&<div className="error" role="alert">{error}</div>}{message&&<div className="success" role="status">{message}</div>}
 {mode!=='reset'&&<><button className="google" type="button" disabled={busy||!configured||loading} onClick={()=>void run(()=>googleLogin(remember),'/dashboard')}><span className="google-g">G</span> Continue with Google</button><div className="separator"><span/>or use your email<span/></div></>}
 <form onSubmit={submit}>
 {mode==='signup'&&<label>Full name<div className="auth-input"><UserRound size={18}/><input required autoComplete="name" maxLength={100} placeholder="Your full name" value={name} onChange={e=>setName(e.target.value)}/></div></label>}
 <label>Email address<div className="auth-input"><Mail size={18}/><input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div></label>
 {mode!=='reset'&&<label>Password<div className="auth-input"><LockKeyhole size={18}/><input type={show?'text':'password'} required minLength={mode==='signup'?6:undefined} autoComplete={mode==='signup'?'new-password':'current-password'} placeholder={mode==='signup'?'At least 6 characters':'Enter your password'} value={password} onChange={e=>setPassword(e.target.value)}/><button className="eye" type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></label>}
 {mode==='signup'&&<><label>Confirm password<div className="auth-input"><LockKeyhole size={18}/><input required minLength={6} type={show?'text':'password'} autoComplete="new-password" value={confirm} placeholder="Re-enter password" onChange={e=>setConfirm(e.target.value)}/></div></label><fieldset className="auth-roles"><legend>Join as</legend><div>{([{r:'member',t:'Member',i:HandHeart},{r:'volunteer',t:'Volunteer',i:HeartHandshake}] as const).map(({r,t,i:I})=><button key={r} type="button" aria-pressed={role===r} className={role===r?'chosen':''} onClick={()=>setRole(r)}><I size={19}/>{t}{role===r&&<Check size={15}/>}</button>)}</div></fieldset></>}
 {mode==='login'&&<div className="options"><label className="checkbox"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>}
 <button className="primary" type="submit" disabled={busy||!configured||loading}>{busy?<><LoaderCircle className="spin" size={18}/> Please wait…</>:<>{mode==='login'?'Sign in':mode==='signup'?'Create account':'Send reset link'}<ArrowRight size={19}/></>}</button></form>
 <p className="switch">{mode==='login'?'New to Khidmat?':mode==='signup'?'Already a member?':'Remember your password?'} <Link to={mode==='login'?'/signup':'/login'}>{mode==='login'?'Create an account':'Sign in'}</Link></p><Link className="try-demo" to="/demo">Explore dashboard without signing in <ArrowRight size={15}/></Link>
 </div><footer>© {new Date().getFullYear()} Khidmat Connect · Secured by Firebase Authentication</footer></section></main>
}
