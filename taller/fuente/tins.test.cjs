'use strict'
const {test}=require('node:test')
const a=require('node:assert/strict')
const {allowed,code,decode,inspect,leader,solve,toggle,assess,bank,deck}=require('./tins.cjs')
const cases=[
 ['42-32',[1]],['43-22',[2]],['53-32',[1,2]],['64-43',[1,2]],['62-32',[]],['21-11',[]],
 ['32-42',[3]],['22-43',[0]],['32-53',[0,3]],['43-64',[0,3]],['32-62',[]],['11-21',[]]
]
for(const [s,ans] of cases)test(s+' answer set',()=>{
 const v=decode(s)
 a.equal(code(v),s)
 a.deepEqual(solve(v).answers,ans)
 a.equal(assess(v,ans).correct,true)
 a.ok(inspect(v).leader)
})
test('one more dot is one part out of 35',()=>{
 const x=inspect(decode('42-32'),1)
 a.deepEqual(x.votes,[1,0,-1])
 a.deepEqual(x.scaled,[20,21]);a.equal(x.parts,35)
})
test('equal tins and negative leads',()=>{
 a.deepEqual(inspect([4,2,3,2],2).votes,[0,0,0])
 a.deepEqual(inspect([2,5,1,9]).lead,[-3,-8])
 a.deepEqual(inspect([2,5,1,9]).votes,[1,1,1])
 a.throws(()=>solve([1,1,1,1]),RangeError)
 a.throws(()=>solve([2,2,1,1]),RangeError)
 a.throws(()=>inspect([1,2,1,3],4),RangeError)
 a.throws(()=>inspect([1,2,1,3],-2),RangeError)
 a.throws(()=>inspect([1,2,1,3],false),RangeError)
})
test('malformed or too large counts',()=>{
 for(const q of [[1,2,3],[1,2,3,4,5],[1,0,2,3],[11,-3,4,6],[1,2.8,3,1],['3',2,1,3],[1,2,,3],new Array(4),{},{length:4},null,23,'']) {
  a.equal(allowed(q),false)
  a.throws(()=>code(q),RangeError)
  a.throws(()=>solve(q),RangeError)
 }
 for(const s of [null,4322,'','43-20','-43-22','99-11','42-91.','12-1','1-2-1-2','1.23','43-22-','43-22abc','53  32','42:32','90-31','٩٩٩٩'])a.equal(decode(s),null)
 for(const s of ['4322','43 22','  43-22 '])a.deepEqual(decode(s),[4,3,2,2])
})
test('explicit none is mutually exclusive and differs from blank',()=>{
 const q=decode('62-32')
 a.equal(assess(q,[]).correct,true)
 a.deepEqual(toggle(null,4),[])
 a.equal(toggle([],4),null)
 a.deepEqual(toggle([1,2],4),[])
 a.deepEqual(toggle([],0),[0])
 a.deepEqual(toggle([3],0),[0,3])
 a.equal(toggle([1],1),null)
 for(const s of [null,{},[4],[3,3],['2'],[-1],[undefined],[2.4],new Array(2)])a.throws(()=>assess(q,s),RangeError)
 a.throws(()=>toggle([],5),RangeError)
})
test('every eligible code and all 16 prediction sets',()=>{
 const pack=bank(),seen=new Set()
 a.deepEqual(pack.map(s=>s.length),[1396,44,4])
 for(const nums of pack.flat()){
   const s=code(nums)
   a.ok(!seen.has(s));seen.add(s)
   a.deepEqual(decode(s),nums)
   const {start,rows,answers}=solve(Object.freeze(nums))
   a.equal(rows.length,4)
   for(const r of [start,...rows]){
     a.ok(r.parts>0&&r.parts<=110)
     a.ok(r.scaled.every(n=>n>0&&n<r.parts))
     a.ok(r.units.every(Number.isInteger))
   }
   const [r,b,c,d]=nums
   const rotate=[c,d,r,b]
   a.equal(leader(rotate),-leader(nums))
   a.deepEqual(solve(rotate).answers,answers.map(i=>i^2).sort())
   for(let mask=0;mask<16;mask++){
     const response=[0,1,2,3].filter(i=>mask>>i & 1)
     const result=assess(nums,response)
     a.equal(result.correct,mask===answers.reduce((n,i)=>n|(1<<i),0))
     a.equal(response.length+result.missing.length-result.extra.length,answers.length)
   }
 }
 a.equal(seen.size,1444)
})
test('balanced packs, always a different code and no replacement before refill',()=>{
 for(const draw of [()=>0,()=>0.9999999,()=>.577]){
  const next=deck(draw)
  let q=[4,3,2,2]
  const seen=[new Set(),new Set(),new Set()]
  for(let g=0;g<1480;g++){
   const options=new Set()
   for(let i=0;i<3;i++){
    const p=next(q),n=solve(p).answers.length
    a.notDeepEqual(p,q);q=p
    if(g<[1396,44,4][n]){a.ok(!seen[n].has(code(p)));seen[n].add(code(p))}
    options.add(n)
   }
   a.equal(options.size,3)
  }
 }
})
