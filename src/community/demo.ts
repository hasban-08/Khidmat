import type { Data } from './types'
const now=Date.now()
export const seed:Data={
 people:[
 {id:'demo-me',name:'Areeb Khan',role:'member',area:'Gulshan-e-Iqbal',bio:'Here to make a difference in my neighbourhood.',status:'active'},
 {id:'p1',name:'Sana Ahmed',role:'volunteer',area:'Gulshan-e-Iqbal',bio:'Food rescue and neighbourhood deliveries.',status:'active'},
 {id:'p2',name:'Bilal Hussain',role:'member',area:'Korangi',bio:'Sharing essentials with families in need.',status:'active'},
 {id:'p3',name:'Mariam Raza',role:'volunteer',area:'Saddar',bio:'Helping with education and resource pickups.',status:'active'},
 {id:'p4',name:'Hamza Ali',role:'member',area:'Clifton',bio:'Community organiser and book donor.',status:'active'},
 {id:'p5',name:'Fatima Noor',role:'volunteer',area:'Malir',bio:'Available for weekend deliveries.',status:'active'},
 {id:'p6',name:'Ahmed Siddiqui',role:'volunteer',area:'Clifton',bio:'Helping with school supplies and collections.',status:'active'},
 {id:'p7',name:'Hira Malik',role:'volunteer',area:'Lyari',bio:'Neighbourhood support and food distribution.',status:'active'}
 ],
 posts:[
 {id:'post1',authorId:'p1',title:'Extra meals for 25 people',body:'We have freshly prepared meals available for a verified community pickup this evening. Looking for a volunteer to help coordinate collection and safe distribution.',kind:'donation',category:'Food & essentials',area:'Gulshan-e-Iqbal',urgency:'urgent',image:'/images/community.jpg',status:'open',createdAt:now-3600000},
 {id:'post2',authorId:'p2',title:'Wheelchair needed for a neighbour',body:'A neighbour is looking for a gently used wheelchair. If you have one available to lend or donate, please reach out through the community.',kind:'request',category:'Medical equipment',area:'Korangi',urgency:'normal',image:'',status:'open',createdAt:now-7800000},
 {id:'post3',authorId:'p3',title:'Weekend book collection',body:'We are collecting school books for students who need them. Volunteers are welcome to help sort and coordinate pickups.',kind:'update',category:'Education',area:'Saddar',urgency:'normal',image:'',status:'open',createdAt:now-12000000},
 {id:'post4',authorId:'demo-me',title:'Winter clothing donation',body:'A collection of clean warm clothes has been delivered to a local community group. Thank you to everyone who helped.',kind:'donation',category:'Clothing',area:'Gulshan-e-Iqbal',urgency:'normal',image:'',status:'fulfilled',createdAt:now-86400000}
 ],
 connections:[{id:'demo-me__p3',from:'p3',to:'demo-me',status:'pending',createdAt:now-500000},{id:'demo-me__p1',from:'demo-me',to:'p1',status:'accepted',createdAt:now-9000000}],
 replies:[{id:'r1',postId:'post1',authorId:'p3',body:'I can help coordinate pickup. What time works best?',createdAt:now-1800000}]
}
