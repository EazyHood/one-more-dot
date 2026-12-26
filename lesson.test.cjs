'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const lib = src.slice(src.indexOf('const start='), src.indexOf('const fresh='));
const { votes, choices, add, start, blends, split, scale } = Function(
  "'use strict';" + lib + ';return { votes, choices, add, start, blends, split, scale };'
)();

test('Three rules agree before the experiment', () => {
  assert.deepEqual(votes(start), ['A', 'A', 'A']);
  assert.deepEqual(scale(start), [30, 20, 18]);
});

test('There are four additions and a unique split', () => {
  const expected = { AR:'AAA', AB:'ATB', BR:'TTT', BB:'AAA' };
  assert.deepEqual([...choices].sort(), Object.keys(expected).sort());
  assert.deepEqual(choices.filter(split), ['AB']);
  for (const move of choices) {
    const tins = add(move);
    assert.equal(tins.flat().reduce((a,b)=>a+b,0), 12);
    assert.equal(votes(tins).join(''), expected[move]);
  }
  assert.deepEqual(scale(add('AB')), [35, 20, 21]);
  assert.deepEqual(start, [[4, 2], [3, 2]]);
});

test('Equal-strength and close-call transfer cases', () => {
  assert.deepEqual(votes(blends[0]), ['A', 'A', 'T']);
  assert.deepEqual(scale(blends[0]), [18, 12, 12]);
  assert.deepEqual(votes(blends[1]), ['B', 'T', 'A']);
  assert.deepEqual(scale(blends[1]), [63, 36, 35]);
});

test('Exact votes and equal-area grids match direct division for 6561 ordered pairs', () => {
  let count = 0;
  for (let r=1; r<=9; r++) for (let b=1; b<=9; b++)
    for (let s=1; s<=9; s++) for (let c=1; c<=9; c++) {
      const tins = [[r, b], [s, c]];
      const diff = r / (r+b) - s / (s+c);
      const [n, a, d] = scale(tins);
      assert.equal(votes(tins)[2], diff === 0 ? 'T' : diff > 0 ? 'A' : 'B');
      assert.equal(a/n, r/(r+b));
      assert.equal(d/n, s/(s+c));
      assert.ok([n,a,d].every(Number.isInteger));
      count++;
    }
  assert.equal(count, 6561);
});

test('All lesson resources are local', () => {
  assert.doesNotMatch(src, /<(?:script|img|iframe)[^>]+src\s*=\s*["']https?:/i);
  assert.doesNotMatch(src, /(?:fetch\(|localStorage|sessionStorage|XMLHttpRequest|navigator\.sendBeacon)/);
  assert.match(src, /default-src 'none'/);
});

// Feed events to the shipped lesson in memory. These are state checks. They
// cannot verify browser layout, print pagination, focus behavior or speech.
function lesson() {
  const nodes = new Map();
  function node(id) {
    if (!nodes.has(id)) nodes.set(id, {
      listeners:{}, dataset:{}, innerHTML:'', textContent:'', open:false,
      focus(){}, scrollIntoView(){}, setAttribute(){},
      addEventListener(type, handler) { this.listeners[type]=handler; },
      showModal() { this.open=true; },
      close() { this.open=false; this.listeners.close?.(); },
      replaceChildren() { this.innerHTML=''; }
    });
    return nodes.get(id);
  }
  const doc = Object.assign(node('document'), {
    getElementById:node, querySelector:node, documentElement:{lang:'en'}
  });
  const js=src.split('<script>')[1].split('</script>')[0];
  const get = Function('document','window',js+'\nreturn () => st;')(doc,{scrollTo(){}});
  const click=action=>doc.listeners.click({target:{closest:()=>({dataset:{action}})}});
  const enter=fields=>node('controls').listeners.input({target:{id:'', name:'',...fields}});
  const answer=(value,note,skip=false)=>{
    enter({name:'pick',value});
    enter({id:'why',value:note});
    if(skip)enter({id:'skip',checked:true});
    click('commit');
  };
  const predict=guess=>[...guess].forEach((value,i)=>enter({name:'forecast'+i,value}));
  return {click,enter,answer,predict,get,node};
}

test('A different move requires fresh predictions. A checked attempt survives a retry',()=>{
  const {click,answer,predict,get}=lesson();
  click('commit');
  assert.equal(get().view,'first');
  answer('A','Only counted reds');
  click('put-BR');
  predict('AAA');
  click('check');
  assert.equal(get().log[0].actual.join(''),'TTT');
  click('retry');
  click('put-AR');
  predict('AAA');
  click('put-AB');
  assert.deepEqual(get().forecasts,['','','']);
  click('check');
  assert.equal(get().log.length,1);
  predict('ATB');
  click('check');
  assert.deepEqual(get().log.map(a=>a.move),['BR','AB']);
});

for(const lang of ['en','es']) test(lang+' · example, key, record, print selection and restart',()=>{
  const {node,click,answer,predict,get}=lesson();
  if(lang==='es')click('lang');
  const blank=node('paperOnly').innerHTML;
  assert.match(blank,lang==='es'?/Reto para estudiantes/:/Student challenge/);
  click('sheet');
  click('open-given');
  assert.match(node('paperOnly').innerHTML,lang==='es'?/Ejemplo asignado/:/Given example/);
  assert.equal(get().exampleBeforeSplit,true);
  click('close');
  assert.equal(blank,node('paperOnly').innerHTML);
  click('guide');
  node('key').listeners.toggle({currentTarget:{open:true}});
  click('close');
  assert.equal(get().keySeen,true);
  answer('A','<sample> & reason');
  click('put-AB');
  predict('ATB');
  click('check');
  click('proof');
  click('mix');
  answer('T','discard this draft',true);
  assert.equal(get().trans[0].note,'');
  assert.equal(get().view,'secondMix');
  answer('B','One more scoop');
  assert.equal(get().view,'recap');
  click('report');
  const paper=node('paperOnly').innerHTML;
  assert.match(paper,/&lt;sample&gt; &amp; reason/);
  assert.doesNotMatch(paper,/discard this draft|<sample>/);
  assert.match(paper,lang==='es'?/Pesa igual esa medida/:/Does one extra scoop/);
  click('close');
  assert.equal(node('paperOnly').innerHTML,blank);
  click('reset');
  click('close');
  assert.equal(get().view,'recap');
  click('reset');
  click('clear');
  assert.equal(get().view,'first');
  assert.equal(get().log.length,0);
  assert.equal(get().keySeen,false);
  assert.equal(get().exampleBeforeSplit,false);
  assert.equal(get().first.note,'');
  assert.equal(node('guide').innerHTML,'');
  assert.equal(node('paperOnly').innerHTML,blank);
});
