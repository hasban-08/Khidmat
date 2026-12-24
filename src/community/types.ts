export type Role = 'member' | 'volunteer'
export type Kind = 'request' | 'donation' | 'update'
export type Status = 'open' | 'fulfilled' | 'hidden'
export type Person = { id:string; name:string; role:Role; area:string; bio:string; status:'active'|'suspended' }
export type Post = { id:string; authorId:string; title:string; body:string; kind:Kind; category:string; area:string; urgency:'normal'|'urgent'; image:string; status:Status; createdAt:number }
export type Connection = {id:string; from:string; to:string; status:'pending'|'accepted'; createdAt:number}
export type Reply = {id:string; postId:string; authorId:string; body:string; createdAt:number}
export type Data = { people:Person[]; posts:Post[]; connections:Connection[]; replies:Reply[] }
export type PostInput = Omit<Post,'id'|'authorId'|'status'|'createdAt'>
export const categories=['Food & essentials','Medical equipment','Education','Clothing','Transport','Community']
export const areas=['Gulshan-e-Iqbal','Korangi','Saddar','Clifton','North Nazimabad','Malir','Lyari','Other']
export const kindLabel:Record<Kind,string>={request:'Help request',donation:'Donation offer',update:'Community update'}
export const dateLabel=(ms:number)=>new Intl.DateTimeFormat('en-PK',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(ms)
export const initials=(s:string)=>s.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'K'
