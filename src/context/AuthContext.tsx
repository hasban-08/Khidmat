import { createContext,useContext,useEffect,useState,useCallback,type ReactNode } from 'react'
import { onIdTokenChanged,type User } from 'firebase/auth'
import { auth } from '../lib/firebase'
type AuthState={user:User|null;loading:boolean;verified:boolean;refresh:()=>Promise<boolean>}
const AuthContext=createContext<AuthState>({user:null,loading:true,verified:false,refresh:async()=>false})
export function AuthProvider({children}:{children:ReactNode}){
 const [state,setState]=useState({user:null as User|null,loading:Boolean(auth),verified:false})
 useEffect(()=>{if(!auth)return;return onIdTokenChanged(auth,user=>setState({user,loading:false,verified:!!user?.emailVerified}),()=>setState({user:null,loading:false,verified:false}))},[])
 const refresh=useCallback(async()=>{const user=auth?.currentUser;if(!user)return false;await user.reload();await user.getIdToken(true);if(auth?.currentUser?.uid!==user.uid)return false;setState({user,loading:false,verified:user.emailVerified});return user.emailVerified},[])
 return <AuthContext.Provider value={{...state,refresh}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
