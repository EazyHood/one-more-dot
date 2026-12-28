"""Independent exhaustive check of the voting rule, solution criterion and examples."""
from fractions import Fraction as F
from itertools import product
from collections import Counter
import json,subprocess
from pathlib import Path
here = Path(__file__).resolve().parent

def check(q):
    r,b,s,c=q
    def vote(a,b): return int(a>b)-int(a<b)
    return [vote(r,s),vote(r-b,s-c),vote(F(r,r+b),F(s,s+c))]

def predict(q,leader):
    a,b,c,d=q if leader==1 else q[2:]+q[:2]
    if a-b!=c-d+1:return []
    return sorted(i^(0 if leader==1 else 2)for i,ok in ((1,c>d),(2,a>c+1 and c>=d))if ok)

def run():
    assert __debug__, 'Run Python without -O'
    census=Counter()
    jscode="""const lab=require('./tins.cjs')
    for(let a=1;a<10;a++)for(let b=1;a+b<=10;b++)
    for(let c=1;c<10;c++)for(let d=1;c+d<=10;d++){
      const q=[a,b,c,d]
      console.log(JSON.stringify({q,v:[-1,0,1,2,3].map(i=>lab.inspect(q,i)),sol:lab.leader(q)?lab.solve(q).answers:null}))}"""
    data=subprocess.run(['node','-e',jscode],cwd=here,check=True,capture_output=True,text=True,timeout=32)
    seen=set()
    for line in data.stdout.splitlines():
        t=json.loads(line)
        q=tuple(t['q'])
        assert q not in seen
        seen.add(q)
        votes=check(q)
        winner=votes[0]if len(set(votes))==1 else 0
        assert t['v'][0]['leader']==winner
        answers=[]
        for m in range(-1,4):
            p=tuple(value+(m==j) for j,value in enumerate(q))
            cur=check(p)
            row=t['v'][m+1]
            assert row['move']==m and row['counts']==list(p)
            assert row['votes']==cur
            assert row['split']==(len(set(cur))==3)
            if row['split'] and m!=-1:answers.append(m)
            r,b,s,c=p
            n,k=r+b,s+c
            tick=next(x for x in range(1,n*k+1)if x%n==x%k==0)
            assert row['parts']==tick
            assert list(map(lambda x:F(x,tick),row['scaled']))==[F(r,n),F(s,k)]
            assert row['units']==[tick//n,tick//k]
        if winner:
            assert t['sol']==answers==predict(q,winner),(q,answers,predict(q,winner))
            census[winner,len(answers)]+=1
        else:
            assert t['sol']is None
            census[0,-1]+=1
    pairs=[(a,b)for a,b in product(range(1,10),repeat=2)if a+b<=10]
    assert seen=={p+q for p,q in product(pairs,repeat=2)}
    assert census==Counter({(0,-1):581,**{(s,n):k for s in (-1,1)for n,k in enumerate((698,22,2))}})
    print(len(seen),'starts,',len(seen)*4,'single changes,',len(seen)*15,'votes. All match Fraction.')
    print(sorted(census.items()))
if __name__=='__main__':run()
