export const resourceKinds=['sadqa','zakat','ration','food','clothing','books','equipment','household'] as const
export type ResourceKind=typeof resourceKinds[number]
export const labels:Record<ResourceKind,string>={sadqa:'Sadqa',zakat:'Zakat',ration:'Ration packs',food:'Prepared meals',clothing:'Clothing',books:'Books',equipment:'Equipment',household:'Household items'}
export const units:Record<ResourceKind,string>={sadqa:'PKR',zakat:'PKR',ration:'packs',food:'meals',clothing:'items',books:'books',equipment:'items',household:'items'}
export type ResourceStatus='pending'|'open'|'connected'|'reserved'|'delivered'|'confirmed'|'declined'|'withdrawn'
export type ResourceInput={direction:'need'|'offer';kind:ResourceKind;title:string;description:string;area:string;quantity:number;urgent:boolean;consent:boolean;foodSafe:boolean;preparedAt:number;deadline:number}
export type Resource=ResourceInput&{id:string;authorId:string;status:ResourceStatus;createdAt:number;partnerId:string;assignmentId:string;volunteerId:string;reviewerId:string;confirmedBy:string}
export const statusLabels:Record<ResourceStatus,string>={pending:'Awaiting review',open:'Available',connected:'Match accepted',reserved:'Volunteer assigned',delivered:'Awaiting confirmation',confirmed:'Assistance confirmed',declined:'Not approved',withdrawn:'Withdrawn'}
export const money=(k:ResourceKind)=>k==='sadqa'||k==='zakat'
export const amount=(r:Resource)=>money(r.kind)?'Rs. '+r.quantity.toLocaleString('en-PK'):r.quantity+' '+units[r.kind]
export const expired=(r:Resource,now=Date.now())=>r.kind==='food'&&r.direction==='offer'&&r.deadline<=now
export function validated(input:ResourceInput,now=Date.now()):ResourceInput{
 const p={...input,title:input.title.trim(),description:input.description.trim()}
 if(!p.title||p.title.length>100||!p.description||p.description.length>700)throw Error('Enter a title and a short description.')
 if(!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>(money(p.kind)?1000000:10000))throw Error('Enter a valid whole-number quantity.')
 if(p.direction==='need'&&!p.consent)throw Error('Confirm consent to submit this request.')
 if(p.kind==='food'&&p.direction==='offer'){
  if(!p.foodSafe||!Number.isFinite(p.preparedAt)||!Number.isFinite(p.deadline)||p.preparedAt>now||p.deadline<=now||p.deadline>p.preparedAt+3600000)throw Error('Confirm safe handling and choose a future pickup deadline within one hour of preparation.')
 }else{p.foodSafe=false;p.preparedAt=0;p.deadline=0}
 return p
}
export function canMatch(need:Resource,offer:Resource,now=Date.now()){
 return need.direction==='need'&&offer.direction==='offer'&&need.status==='open'&&offer.status==='open'&&need.kind===offer.kind&&need.quantity===offer.quantity&&need.authorId!==offer.authorId&&!expired(offer,now)
}
export function suggestions(entries:Resource[],now=Date.now()){
 const needs=entries.filter(r=>r.direction==='need'&&r.status==='open')
 return needs.flatMap(need=>entries.filter(offer=>canMatch(need,offer,now)).map(offer=>({need,offer,score:60+(need.area===offer.area?30:0)+(need.urgent?10:0)}))).sort((a,b)=>b.score-a.score||a.offer.deadline-b.offer.deadline||a.need.createdAt-b.need.createdAt)
}
export const groups={giving:['sadqa','zakat','ration'],food:['food'],reuse:['clothing','books','equipment','household']} as const
export type Group=keyof typeof groups
export const groupOf=(k:ResourceKind):Group=>k==='food'?'food':k==='sadqa'||k==='zakat'||k==='ration'?'giving':'reuse'
export function initialResource(input:ResourceInput,id:string,authorId:string,now=Date.now()):Resource{
 return {...validated(input,now),id,authorId,status:input.direction==='need'?'pending':'open',createdAt:now,partnerId:'',assignmentId:'',volunteerId:'',reviewerId:'',confirmedBy:''}
}

export type ProposalStatus='pending'|'accepted'|'declined'|'cancelled'
export type Proposal={id:string;needId:string;offerId:string;from:string;to:string;assignmentId:string;status:ProposalStatus;createdAt:number;updatedAt:number}
export const proposalId=(needId:string,offerId:string)=>needId+'__'+offerId
export function proposalFor(need:Resource,offer:Resource,uid:string,assignmentId:string,now=Date.now()):Proposal{
 if(!canMatch(need,offer,now)||![need.authorId,offer.authorId].includes(uid))throw Error('Only the donor or requester can connect a compatible match.')
 return {id:proposalId(need.id,offer.id),needId:need.id,offerId:offer.id,from:uid,to:uid===need.authorId?offer.authorId:need.authorId,assignmentId,status:'pending',createdAt:now,updatedAt:now}
}
export function acceptProposal(p:Proposal,need:Resource,offer:Resource,uid:string,now=Date.now()):Resource[]{
 if(p.status!=='pending'||p.to!==uid||p.needId!==need.id||p.offerId!==offer.id||!canMatch(need,offer,now)||![need.authorId,offer.authorId].includes(p.from)||![need.authorId,offer.authorId].includes(p.to)||p.from===p.to)throw Error('This invitation is no longer available.')
 return [{...need,status:'connected',partnerId:offer.id,assignmentId:p.assignmentId,volunteerId:''},{...offer,status:'connected',partnerId:need.id,assignmentId:p.assignmentId,volunteerId:''}]
}
