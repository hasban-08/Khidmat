import {initialResource,type Resource,type ResourceInput} from './model'
const now=Date.now()
function row(id:string,authorId:string,input:Partial<ResourceInput>&Pick<ResourceInput,'kind'|'direction'|'title'|'quantity'>,extra:Partial<Resource>={}):Resource{
 return {...initialResource({area:'Gulshan-e-Iqbal',urgent:false,consent:true,foodSafe:false,preparedAt:0,deadline:0,...input,description:input.description||'Sample assistance record for the Khidmat demo.'},id,authorId,now),...extra}
}
export const rescueSeed:Resource[]=[
 row('need-ration','p2',{kind:'ration',direction:'need',title:'Monthly ration for a family',quantity:2,area:'Korangi',description:'A community member is coordinating essential groceries for a family without internet access.'},{status:'open',reviewerId:'p4'}),
 row('offer-ration','p1',{kind:'ration',direction:'offer',title:'Two sealed ration packs available',quantity:2,area:'Korangi',description:'Rice, flour, lentils and cooking oil. Pickup can be arranged with a volunteer.'}),
 row('need-sadqa','p3',{kind:'sadqa',direction:'need',title:'Household essentials support',quantity:5000,area:'Saddar',description:'Assistance for basic household needs. No private family details are published.'},{status:'open',reviewerId:'p4'}),
 row('need-zakat','p5',{kind:'zakat',direction:'need',title:'Family assistance application',quantity:8000,area:'Malir',description:'Eligibility review required before this request is listed.'}),
 row('need-food','p2',{kind:'food',direction:'need',title:'Meals for 15 people',quantity:15,urgent:true},{status:'open',reviewerId:'p4'}),
 row('offer-food','p1',{kind:'food',direction:'offer',title:'15 untouched meal boxes',quantity:15,foodSafe:true,preparedAt:now-5*60000,deadline:now+40*60000,description:'Freshly prepared, packed meals. Volunteer must verify safe handling at pickup.'}),
 row('need-books','p3',{kind:'books',direction:'need',title:'School books for local students',quantity:6,area:'Saddar'},{status:'open',reviewerId:'p4'}),
 row('offer-books','p4',{kind:'books',direction:'offer',title:'Six reusable school books',quantity:6,area:'Saddar',description:'Books are clean and in usable condition.'}),
 row('done-need','p2',{kind:'clothing',direction:'need',title:'Winter clothes for a family',quantity:4,area:'Korangi'},{status:'delivered',reviewerId:'p4',partnerId:'done-offer',assignmentId:'demo-closed-assignment',volunteerId:'p1'}),
 row('done-offer','p3',{kind:'clothing',direction:'offer',title:'Four clean winter garments',quantity:4,area:'Korangi'},{status:'delivered',partnerId:'done-need',assignmentId:'demo-closed-assignment',volunteerId:'p1'})
]
