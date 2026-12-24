import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import ts from 'typescript'
const source=readFileSync(new URL('../src/rescue/model.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText
const {initialResource,validated,canMatch,suggestions,expired}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const now=1700000000000
const input={direction:'need',kind:'ration',title:'Ration',description:'Anonymous need',area:'Korangi',quantity:2,urgent:false,consent:true,foodSafe:false,preparedAt:0,deadline:0}
const need={...initialResource(input,'n','member',now),status:'open'}
const offer=initialResource({...input,direction:'offer'},'o','donor',now)
test('needs start pending, offers open',()=>{assert.equal(initialResource(input,'n','member',now).status,'pending');assert.equal(offer.status,'open')})
test('matching requires review, category, equal quantity, different authors and availability',()=>{assert.equal(canMatch(need,offer,now),true);for(const bad of [{status:'reserved'},{quantity:3},{kind:'books'},{authorId:'member'}])assert.equal(canMatch(need,{...offer,...bad},now),false);assert.equal(canMatch({...need,status:'pending'},offer,now),false)})
test('score reflects same area and urgency without calling AI API',()=>{assert.equal(suggestions([{...need,urgent:true},offer],now)[0].score,100);assert.equal(suggestions([need,{...offer,area:'Other'}],now)[0].score,60)})
test('quantity and consent are validated',()=>{assert.throws(()=>validated({...input,quantity:0},now));assert.throws(()=>validated({...input,quantity:1.5},now));assert.throws(()=>validated({...input,consent:false},now))})
test('prepared food needs certification and a valid short pickup window',()=>{const fresh={...input,direction:'offer',kind:'food',foodSafe:true,preparedAt:now-300000,deadline:now+1200000};assert.equal(validated(fresh,now).foodSafe,true);for(const bad of [{foodSafe:false},{deadline:now},{deadline:now+3600000},{preparedAt:now+10}])assert.throws(()=>validated({...fresh,...bad},now));const food=initialResource(fresh,'f','donor',now);assert.equal(expired(food,now+1200001),true);assert.equal(canMatch({...need,kind:'food'},food,now+1200001),false)})
const {proposalFor,acceptProposal}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
test('invitation requires an actual match participant; only receiver may accept',()=>{
 const p=proposalFor(need,offer,'donor','assignment-1',now)
 assert.equal(p.to,'member');assert.equal(p.from,'donor')
 assert.throws(()=>proposalFor(need,offer,'stranger','assignment-1',now))
 assert.throws(()=>acceptProposal(p,need,offer,'donor',now))
 const [n,o]=acceptProposal(p,need,offer,'member',now)
 assert.equal(n.status,'connected');assert.equal(o.status,'connected')
 assert.equal(n.partnerId,o.id);assert.equal(o.partnerId,n.id)
 assert.equal(n.assignmentId,o.assignmentId)
 assert.throws(()=>acceptProposal(p,n,o,'member',now))
 assert.throws(()=>acceptProposal({...p,status:'declined'},need,offer,'member',now))
})
