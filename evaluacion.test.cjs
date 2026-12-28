'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const src=fs.readFileSync(path.join(__dirname,'one-more-dot-evaluacion.html'),'utf8');
const api=src.slice(src.indexOf('const Omd='),src.indexOf("const logo="));
assert.ok(api.length>7000);
const C=Function(api+';return Omd')();
const run={sha256:createHash('sha256').update(src).digest('hex'),allocations:0,people:0,scenarios:0,assignments:0,combinations:0,invalid:0,fileRoundTrips:0,maxBytes:0};
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const copy=x=>structuredClone(x);
let s=48375;
const rnd=n=>{s=(s*48271)%2147483647;return Math.floor((s/2147483647)*n)};
const pick=vals=>vals[rnd(vals.length)];
const marks=['A','B','=','?','-'], ratings=['0','1','2','?','-'], hint=['N','Y','?'];
const choices=['=','A','A'];
function nope(fn){assert.throws(fn);run.invalid++}
async function fail(fn){await assert.rejects(fn);run.invalid++}
const file=x=>new Blob([x]);
async function roundTrip(d){
  const packed=await C.pack(d), blob=file(packed);
  assert.equal(JSON.parse(packed).sha256,createHash('sha256').update(JSON.stringify(d)).digest('hex'));
  assert.deepEqual(await C.read(blob),d);
  assert.deepEqual(await C.read(file(packed.replaceAll('\n','\r\n'))),d);
  run.fileRoundTrips+=2;
  run.maxBytes=Math.max(run.maxBytes,blob.size);
  return packed;
}
function expected(b,k,report){
  assert.equal(report.groups.length,2);
  const map=new Map(k.pairs.map(([n,v,h])=>[n,{v,h}]));
  let n=0;
  for(const g of report.groups){
    const raw=b.pairs.filter(p=>map.get(p[0]).v===g.page);
    const all=raw.flatMap(p=>[p[1],p[2]]);
    n+=all.length;
    assert.equal(g.n,all.length);
    assert.equal(g.pairs,raw.length);
    const signs=(xs,keys)=>Array.from(keys,c=>xs.reduce((a,item)=>a+Number(item===c),0));
    assert.deepEqual(g.pairHelp,signs(raw.map(p=>map.get(p[0]).h),'NY?'));
    assert.deepEqual(g.ticketHelp,signs(all.map(x=>x[6]),'NY?'));
    for(let i=0;i<3;i++){
      let ok=0,full=0,possible=0,missing=0,unsure=0,none=0,odd=0,extra=0;
      const xs=[],ys=[];
      for(const a of all){
        const [x,y]=a.slice(2*i,2*i+2);
        xs.push(x);ys.push(y);
        if(x===choices[i]){
          ok++;
          if(y==='2'){full++;if(a[6]==='N')extra++}
        }else if(y==='2')odd++;
        if('AB='.includes(x)&&'012'.includes(y))possible++;
        if(x==='-'||y==='-')missing++;if(x==='?'||y==='?')unsure++;
        if(x==='-'&&y==='-')none++;
        run.assignments++;
      }
      assert.deepEqual(g.tasks[i],{
        choices:signs(xs,'AB=?-'),reasons:signs(ys,'012?-'),right:ok,both:full,mismatch:odd,missing,unclear:unsure,
        bothMissing:none,complete:possible,unprompted:i!==2?null:extra
      });
    }
  }
  assert.equal(n,b.pairs.length*2);
  const a=b.pairs.slice(0,Math.ceil(k.pairs.length/4)).flatMap(p=>[p[1],p[2]]).flatMap(r=>[r[1],r[3],r[5]]);
  let total=0,same=0,readable=0;
  for(const [i,x]of a.entries()){
    const y=b.second[i];if(!y)continue;
    total++;
    if(!isNaN(+x)&&!isNaN(+y)){readable++;if(x===y)same++}
  }
  assert.deepEqual(report.review,{same,readable,total,eligible:a.length});
  run.scenarios++;
}
(async()=>{
  assert.deepEqual(C.illustration().groups.map(g=>[g.tasks[2].both,g.tasks[2].right,g.n]),[[1,3,4],[2,3,4]]);
  for(const t of [null,1,37,0,2.3,1e6,'2',NaN,Infinity,{},[2]])nope(()=>C.draw(t));
  const extras=new Set();
  for(let n=2;n<=36;n++){
    for(let rep=0;rep<100;rep++){
      const k=C.draw(n,rnd);
      const b=C.makeBook(k);
      const ids=k.pairs.map(p=>p[0]);
      assert.equal(new Set(ids).size,n);
      assert.ok(ids.every((x,i)=>Number.isInteger(x)&&x>=100&&x<=999&&(i===0||x>ids[i-1])));
      assert.equal(C.pendingKey(k),n);
      assert.equal(C.pendingBook(b),14*n);
      assert.equal(C.left(b,0),8*n);assert.equal(C.left(b,1),6*n);
      assert.equal(b.second.length,6*Math.ceil(n/4));
      assert.equal(C.sampleOf(b).length,Math.ceil(n/4));
      const delta=k.pairs.reduce((sum,p)=>sum+(p[1]===2?1:-1),0);
      assert.equal(Math.abs(delta),n%2);if(n%2)extras.add(delta);
      assert.deepEqual(b.pairs.map(p=>p[0]),ids);
      for(const p of b.pairs)assert.deepEqual(p.slice(1),[Array(7).fill(''),Array(7).fill('')]);
      run.allocations++;run.people+=2*n;
      if(rep>=14)continue;
      if(rep===0){
        await roundTrip(k);await roundTrip(b);
        nope(()=>C.match(b,k));
        nope(()=>C.analyze(b,k));
      }
      for(const p of k.pairs)p[2]=pick(hint);
      nope(()=>C.analyze(b,k));
      for(const p of b.pairs)for(const row of p.slice(1)){
        for(let i=0;i<6;i++)row[i]=rep===1?'-':rep===2?'?':pick(i%2?ratings:marks);
        row[6]=pick(hint);
      }
      b.second=b.second.map(()=>rep===1?'-':pick([...ratings,'']));
      const orig=JSON.stringify({b,k});
      expected(b,k,C.analyze(b,k));
      assert.equal(JSON.stringify({b,k}),orig);
      if(rep===0){await roundTrip(k);await roundTrip(b)}
    }
  }
  assert.equal(extras.size,2);
  const k=C.draw(2),b=C.makeBook(k);
  for(const p of k.pairs)p[2]='N';
  for(const p of b.pairs)for(const r of p.slice(1))r.splice(0,7,...'------?');
  for(let item=0;item<3;item++){
    for(const mark of marks)for(const rating of ratings)for(const h of hint){
      const w=copy(b),a=w.pairs[0][1];
      a[2*item]=mark;a[2*item+1]=rating;a[6]=h;
      expected(w,k,C.analyze(w,k));run.combinations++;
    }
  }
  for(let j=0;j<7;j++){
    const q=copy(b);q.pairs[1][2][j]='';nope(()=>C.analyze(q,k));
    q.pairs[1][2][j]=null;nope(()=>C.validate(q));
  }
  for(const change of [x=>x.second[0]='A',x=>x.pairs.reverse(),x=>x.pairs[1][0]=x.pairs[0][0],x=>x.pairs[0][1][4]='2',
    x=>x.pairs[0][1][5]='=',x=>x.pairs[0][2][6]='-',x=>x.pairs[0][2][6]={},x=>x.pairs[0].push('name'),x=>x.pairs[0][1].push('name'),
    x=>x.pairs[1][0]=1000,x=>x.pairs[0][0]=99,x=>x.session='ABCDEFGHIJKL',x=>x.session+='\n',x=>x.revision=1.5,x=>x.revision=-3,
    x=>x.revision=null,x=>x.format='old',x=>x.firstName='sample',x=>x.second.pop(),x=>x.second[0]=[],x=>x.pairs.pop(),x=>x.pairs[1]='test'
  ]){const q=copy(b);change(q);nope(()=>C.validate(q))}
  for(const change of [x=>x.pairs[0][1]=8,x=>x.pairs[0][1]=x.pairs[1][1],x=>x.pairs[1][2]=null,x=>x.pairs[0][2]='A',x=>x.pairs[0][0]='900',x=>x.names=true,x=>x.second=[]]){
    const q=copy(k);change(q);nope(()=>C.validate(q));
  }
  const fork=copy(b);fork.pairs[0][1][0]='A';
  const ref1=await C.reference(b),ref2=await C.reference(fork);
  assert.notEqual(ref1,ref2);assert.equal(ref1,await C.reference(copy(b)));
  const key2=copy(k);key2.pairs[1][2]='Y';assert.notEqual(await C.reference(k),await C.reference(key2));
  const packed=await roundTrip(b);
  for(const value of ['',packed.slice(0,234),'null','{','[]',packed.replace('-"','Z"'),packed.replace('"-"','"A"'),
     packed.replace('"revision":','"revision":1,"revision":'),packed.replace('"data":','"extra":true,"data":'),
     'x'.repeat(65537),'{"__proto__":{"hold":42}}',JSON.stringify({sha256:'0'.repeat(64),data:b})])await fail(C.read(file(value)));
  assert.equal({}.hold,undefined);
  const other=copy(k);other.session=other.session.startsWith('0')?'111111111111':'000000000000';
  nope(()=>C.match(b,other));
  const moved=copy(k);moved.pairs[0][0]=99;nope(()=>C.match(b,moved));
  const wrong=copy(k);wrong.pairs[1][0]=wrong.pairs[1][0]===999?998:999;nope(()=>C.match(b,wrong));
  const hidden=copy(k);hidden.pairs[0][2]='';nope(()=>C.match(b,hidden));
  console.log(JSON.stringify(run));
})().catch(e=>{console.error(e);process.exitCode=1});
