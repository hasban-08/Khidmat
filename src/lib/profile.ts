import { doc, getDoc, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import type {Person} from '../community/types'
export type PrivateProfile = {phone:string;cnic:string;address:string}
export type PublicInput = Pick<Person,'name'|'role'|'area'|'bio'>
export function normalizePrivate(p:PrivateProfile):PrivateProfile {
 const digits=p.cnic.replace(/[-\s]/g,'')
 const phone=p.phone.replace(/[\s-]/g,'').replace(/^\+92/,'0')
 const address=p.address.trim()
 if(!/^03\d{9}$/.test(phone))throw new Error('Enter a Pakistani mobile number, e.g. 03XXXXXXXXX.')
 if(!/^\d{13}$/.test(digits))throw new Error('Enter a 13-digit CNIC.')
 if(address.length<8||address.length>300)throw new Error('Enter a complete address (8–300 characters).')
 return {phone,cnic:digits.slice(0,5)+'-'+digits.slice(5,12)+'-'+digits.slice(12),address}
}
export async function readProfiles(uid:string) {
 if(!db)throw new Error('Firestore is not configured.')
 const [pub,priv]=await Promise.all([getDoc(doc(db,'communityProfiles',uid)),getDoc(doc(db,'communityPrivateProfiles',uid))])
 return {person:pub.exists()?pub.data() as Person:undefined,privateProfile:priv.exists()?priv.data() as PrivateProfile:undefined}
}
export async function saveFullProfile(uid:string,input:PublicInput,details:PrivateProfile) {
 if(!db)throw new Error('Firestore is not configured.')
 const privateProfile=normalizePrivate(details)
 const publicRef=doc(db,'communityProfiles',uid),privateRef=doc(db,'communityPrivateProfiles',uid)
 const existing=await getDoc(publicRef)
 const batch=writeBatch(db)
 if(existing.exists())batch.update(publicRef,{name:input.name,area:input.area,bio:input.bio})
 else batch.set(publicRef,{...input,id:uid,status:'active'})
 batch.set(privateRef,privateProfile)
 await batch.commit()
}
