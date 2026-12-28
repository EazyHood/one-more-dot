/* All interaction is local. No storage, tracking, remote assets or user HTML. */
;(() => {
'use strict'
const $ = id => document.getElementById(id)
const app = $('app'), panel = $('panel')
const {leader,code,decode,inspect,solve,assess,toggle,deck} = TinLab
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const sequence = (n,make) => Array.from({length:n},(_,i)=>make(i)).join('')
const symbols = {
 right:'M4 12h15m-6-6 6 6-6 6',next:'M4 12h12m-5-5 5 5-5 5m9-12v14',
 book:'M12 6Q8 3 2.5 5v14q5.5-2 9.5 1 4-3 9.5-1V5Q16 3 12 6v14',
 print:'M6 9V3h12v6M6 17H3v-6q0-2 2-2h14q2 0 2 2v6h-3m-12-3h12v7H6zM17 11.6h1',
 close:'m6 6 12 12M18 6 6 18',check:'m4 12 5 5 11-11',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 edit:'m4 15-1 6 6-1L21 8l-5-5ZM13 6l5 5M4 15l5 5',
 code:'M3 9h18M3 15h18M10 3 7 21M17 3l-3 18',
 shuffle:'M3 6h3c5 0 7 12 12 12h3M18 3l3 3-3 3m0 6 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3',
 back:'M20 12H5m6-6-6 6 6 6',repeat:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 down:'m6 9 6 6 6-6',ask:'M9 8a3 3 0 1 1 4 2.8q-1 .3-1 2V14m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 swap:'M3 8h18l-4-4M21 16H3l4 4',
 send:'M4 12h12m-5-5 5 5-5 5M15 3h6v18h-6',
 paper:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4'
}
const icon = (name,size=20) => `<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name]}"/></svg>`
const chip = (color='r')=>`<i class="chip ${color}" aria-hidden="true"></i>`
const pick = i=>chip(i%2?'b':'r')
const params = new URLSearchParams(location.search)
let lang = params.get('lang')==='en'?'en':'es'
const t=(es,en)=>lang==='es'?es:en
const example=[4,3,2,2]
const next=deck()
let q = example.slice(), mode='ask', draft=null, guess=null, why='', move=0, before=false
let panelType = '',returnFocus=null,pending='', openWhy=false
const who = x=>x>0?'A':x<0?'B':t('Empate','Tie')
const names = ()=>[t('Rojas','Reds'),t('Rojas menos azules','Reds minus blues'),t('Probabilidad de roja','Chance of red')]
const mini = ()=>[t('Rojas','Reds'),t('Resta','Subtract'),t('Fracción','Chance')]
const label = i=>i<2?'A':'B'
const color = i=>i%2?t('azul','blue'):t('roja','red')
const action = i=>i===4?t('Ninguna','None'):t((i%2?'Azul':'Roja')+' a '+label(i),(i%2?'Blue':'Red')+' to '+label(i))
const moveText = i=>t('Añadir una '+color(i)+' a '+label(i),'Add one '+color(i)+' to '+label(i))
const summary = a=>a.length?a.map(action).join(' · '):action(4)
const count = (n,blue)=>blue?t(n===1?'1 azul':n+' azules',n+' blue'):t(n===1?'1 roja':n+' rojas',n+' red')
const tinText = (nums,i)=>t('Lata ','Tin ')+label(i)+' · '+count(nums[i],0)+t(' y ',' and ')+count(nums[i+1],1)
const chosen = i=>!!guess && (i===4 ? !guess.length : guess.includes(i))
const focus = (id,scroll=true)=>{
 const el=$(id)
 if(!el) return
 el.focus({preventScroll:true})
 if(scroll){
    const r=el.getBoundingClientRect()
    if(r.top<5||r.bottom>innerHeight-8) el.scrollIntoView({block:'center'})
 }
}
const say = value=>{$('live').textContent=value}
const head = ()=>`<div class="brand"><span class="mark">${chip()}${chip('b')}</span>One More Dot</div>
<nav aria-label="${t('Utilidades','Tools')}">
<button class="plain toptext" id="teach" data-act="guide" aria-label="${t('Cómo jugar y guía docente','How to play and teacher guide')}">${icon('book',21)}<span>${t('Guía','Guide')}</span></button>
<button class="plain toptext" id="printing" data-act="print" aria-label="${t('Imprimir','Print')}" ${mode==='edit'?'disabled':''}>${icon('print',21)}<span>${t('Imprimir','Print')}</span></button>
<button class="plain lang" id="lang" data-act="lang" lang="${t('en','es')}" aria-label="${t('Switch to English','Cambiar a español')}">${t('EN','ES')}</button>
</nav>`
const foot = ()=>`<span>${t('Sin conexión · Pasa el reto para borrar tu intento.','Offline · Pass it on to clear your attempt.')}</span><button class="text" data-act="credits" id="credits">${t('Créditos','Credits')}</button>`
const votesBar = row=>`<div class="startVotes">${row.votes.map((x,i)=>`<div><span>${names()[i]}</span><em>${[row.red,row.lead,row.red][i].map((n,j)=>signed(n)+(i===2?"/"+row.totals[j]:"")).join(" "+compare(...[row.red,row.lead,row.scaled][i])+" ")}</em><strong>${who(x)}</strong></div>`).join('')}</div>`
const topRail = (nums,title)=>`<div class="rail"><span>${title}</span><button id="enter" data-act="enter" class="code" aria-label="${t('Usar un código. Cantidades de partida ','Use a code. Starting counts ')}${code(nums)}" ${mode==='edit'?'disabled':''}>${icon('code',16)}<b>${code(nums)}</b>${mode!=='edit'?icon('down',16):''}</button></div>`

// Both tins are independent drawings. A punch, stripes and text identify colors.
function tin(nums,j,added=-1,tag='s') {
 const id=tag+label(j), size=nums[j]+nums[j+1], px=size>9?14.65:18.2
 const rows=[[],[1],[2],[3],[2,2],[3,2],[3,3],[2,3,2],[3,2,3],[3,3,3],[3,4,3],[4,3,4]][size]
 let dots='',k=0
 rows.forEach((len,ri)=>{
   for(let col=0;col<len;col++){
     const i=k>=nums[j]?j+1:j
     const isNew=i===added && k===(i===j?nums[j]-1:size-1)
     const x=100+(col-(len-1)/2)*(2*px+4.4)
     const y=95+(ri-(rows.length-1)/2)*(2*px+4)
     dots+=`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><g class="coin${isNew?' added':''}" data-tone="${i%2?'b':'r'}">
       ${isNew?`<circle r="${px+2.3}" fill="none" stroke="#fff6aa" stroke-width="3.2"/>`:''}
       <circle r="${px}" cy="2.8" fill="${i%2?'#162576':'#972f22'}"/>
       <circle r="${px}" stroke="${i%2?'#abbaff':'#ffb987'}" stroke-width="1.3" fill="url(#${id}${i%2?'blue':'red'})"/>
       ${i%2?'':`<circle r="5.2" cy="-0.3" fill="#ffefbd"/><path d="M-13 0a13 13 0 0 1 13-13" stroke="#ffb477" stroke-width="1.15" fill="none"/>`}
       </g></g>`
     k++
   }
 })
 return `<svg class="tin" viewBox="0 0 200 206" aria-hidden="true">
 <defs>
  <linearGradient id="${id}rim" x1="0" x2=".1" y1="0" y2="1"><stop stop-color="#fff9cf"/><stop offset=".46" stop-color="#f1d990"/><stop offset="1" stop-color="#cfab69"/></linearGradient>
  <linearGradient id="${id}red" x2="0" y2="1"><stop stop-color="#ff8151"/><stop offset="1" stop-color="#d7472c"/></linearGradient>
  <linearGradient id="${id}well" x2=".2" y2="1"><stop stop-color="#0c1644"/><stop offset=".85" stop-color="#203678"/></linearGradient>
  <pattern id="${id}blue" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="7" height="7" fill="#3852c4"/><rect width="2.2" height="7" fill="#e2eaff"/></pattern>
 </defs>
 <ellipse cx="101" cy="190" rx="81" ry="11" fill="#112165" opacity=".48"/>
 <circle cx="100" cy="104" r="90" fill="#997149" stroke="#17235a" stroke-width="3"/>
 <path d="M11 107A89 87 0 0 0 189 107" stroke="#f4d18b" stroke-width="2" fill="none"/>
 <circle cx="100" cy="95" r="90" fill="url(#${id}rim)" stroke="#17235a" stroke-width="3"/>
 <circle cx="100" cy="95" r="85" stroke="#fff3c7" stroke-width="2" fill="none"/>
 <circle cx="100" cy="95" r="80" fill="url(#${id}well)" stroke="#97723d" stroke-width="2"/>
 <path d="M29 65A77 77 0 0 1 171 65" stroke="#0b1434" fill="none" stroke-width="5"/>
 <path d="M32 133A78 78 0 0 0 168 133" stroke="#7885be" fill="none" stroke-width="1.6"/>
 ${dots}</svg>`
}
function counter(nums,j){
 return `<div class="numbers"><span>${chip()}${count(nums[j],0)}</span><span>${chip('b')}${count(nums[j+1],1)}</span></div>`
}
function tins(nums,added=-1) {
 return `<div class="tins">${[0,2].map(j=>`<div class="dish"><h3>${t('Lata ','Tin ')}${label(j)}</h3>${tin(nums,j,added)}${counter(nums,j)}</div>`).join('')}</div>`
}
function startPanel(nums) {
 const row=inspect(nums)
 const st = row.leader ? t('Las tres reglas eligen ','All three rules pick ')+who(row.leader)+'.' : t('Falta que las tres elijan la misma lata.','All three need to pick the same tin.')
 return `<section class="stage" aria-label="${t('Punto de partida','Starting point')}">
 ${topRail(nums,mode==='edit'?t('Tu diseño','Your design'):t('Antes de añadir','Before you add'))}
 ${tins(nums)}
 <div class="initial"><p>${st}</p>${votesBar(row)}</div>
 </section>`
}

function explanation() {
 return t('Cuenta las rojas. Luego resta las azules de las rojas. Para saber la probabilidad de sacar una roja al azar, divide las rojas entre el total. Cada ficha tiene la misma oportunidad de salir.','Count the reds. Then subtract blues from reds. To find the chance of drawing a red at random, divide reds by all dots in that tin. Each dot is equally likely to come out.')
}
const task = () => t('Una jugada sirve si da tres votos distintos. Una regla debe elegir A, otra B y otra dar empate.','A move works if it gives three different votes. One rule must pick A, another B and the other a tie.')
const ruleText = ()=>t('Prueba cada jugada por separado desde el inicio. Añade solo una ficha.','Test each move separately from the start. Add just one dot.')
const whyLabel = ()=>t('¿Cómo sabes que no falta ninguna jugada?','How do you know you found every move?')
const clearNote = ()=>t('Las respuestas quedan solo en esta pantalla.','Responses stay on this screen only.')
function choices() {
 return sequence(5,i=>`<button data-act="mark" id="m${i}" data-i="${i}" class="choice ${i===4?'no':''}" aria-pressed="${chosen(i)}">
 ${i===4?icon('minus',24):pick(i)}<span>${i===4?t('Ninguna funciona','None of these work'):action(i)}</span><span class="box">${icon('check',17)}</span></button>`)
}
function problem(){
 return `<div class="split">${startPanel(q)}<section class="question">
 <h1 id="title" tabindex="-1">${t('¿Qué jugadas separan los votos?','Which moves split the votes?')}</h1>
 <p class="lead">${t('Añade una ficha para que una regla elija <b>A</b>, otra <b>B</b> y otra dé <b>empate</b>.','Add one dot so one rule picks <b>A</b>, another <b>B</b> and the other a <b>tie</b>.')}</p>
 <button class="text how" id="how" data-act="guide">${icon('ask',18)}${t('Cómo votan las tres reglas','How the three rules vote')}</button>
 <div class="prompts"><h2 id="selectLabel">${t('Marca todas las que sirven.','Select every move that works.')}</h2>
 <p>${t('Parte siempre de las latas originales.','Use the original tins for each move.')}</p></div>
 <div class="choices" role="group" aria-labelledby="selectLabel">${choices()}</div>
 <details class="why" id="whyDetails" ${openWhy?'open':''}><summary>${icon('edit',17)}${t('Anotar mi razón','Write my reason')} <small>${t('Opcional','Optional')}</small>${icon('down',16)}</summary>
 <label for="why">${whyLabel()}</label><textarea rows="3" id="why" maxlength="220" autocomplete="off" spellcheck="false" placeholder="${t('Sin nombres ni datos personales','Leave out names and personal information')}">${esc(why)}</textarea>
 <small>${clearNote()} <span id="chars">${why.length}/220</span></small></details>
 <button class="primary" data-act="verify" id="verify" ${guess===null?'disabled':''}>${t('Comprobar mis jugadas','Check my moves') }${icon('right')}</button>
 </section></div>
 <div class="toolbar">
 <button class="rim" id="create" data-act="edit">${icon('edit')}${t('Cambiar cantidades','Change the counts')}</button>
 <button class="plain" id="load" data-act="enter">${icon('code')}${t('Usar un código','Use a code')}</button>
 <button class="plain" id="swap" data-act="random">${icon('shuffle')}${t('Otro reto','New challenge')}</button></div>`
}
function stepper(i){
 const n=draft[i], amountName=label(i)+' · '+(i%2?t('azules','blue dots'):t('rojas','red dots'))
 const limit=(draft[i]+draft[i^1])===10
 return `<div class="stepper"><div>${pick(i)} ${i%2?t('Azules','Blues'):t('Rojas','Reds')}</div>
 <div class="step"><button data-act="minus" data-i="${i}" id="dec${i}" aria-label="${t('Quitar una ','Remove one ')+color(i)+' · '+label(i)}" aria-disabled="${n<=1}">${icon('minus',19)}</button>
 <output aria-label="${amountName}">${n}</output>
 <button data-act="plus" data-i="${i}" id="inc${i}" aria-label="${t('Añadir una ','Add one ')+color(i)+' · '+label(i)}" aria-disabled="${limit}">${icon('plus',19)}</button></div></div>`
}
function design() {
 const good=leader(draft)
 return `<div class="split">${startPanel(draft)}<section class="question">
 <h1 id="title" tabindex="-1">${t('Diseña otro reto','Make a challenge')}</h1>
 <p class="lead">${t('Elige una meta en secreto. ¿Puedes hacer que funcionen dos jugadas, una sola o ninguna?','Pick a secret goal. Can you make two moves work, just one or none at all?')}</p>
 <p class="desc">${t('Empieza con ambos colores y hasta diez fichas por lata. Al probar una jugada puedes llegar a once.','Start with both colors and up to ten dots per tin. A move may take a tin to eleven.')}</p>
 <button id="clue" class="text how" data-act="clue">${icon("ask",18)}${t("Pista para diseñar dos soluciones","Hint for making two solutions")}</button>
 ${[0,2].map(i=>`<div class="editTin"><h2>${t('Lata ','Tin ')}${label(i)} <span>${draft[i]+draft[i+1]} / 10</span></h2><div class="editSteps">${stepper(i)}${stepper(i+1)}</div></div>`).join('')}
 <p class="ready${good?'':' err'}" id="valid">${icon(good?'check':'ask',19)}<span>${good?t('Las tres reglas empiezan de acuerdo.','All three agree at the start.'):t('Cambia las cantidades hasta que las tres elijan la misma lata sin empatar.','Adjust the counts until all three favor the same tin without a tie.')}</span></p>
 <button class="primary" id="make" data-act="make" ${good?'':'disabled'}>${t('Probar este reto','Try this challenge') }${icon('right')}</button>
 <div class="duo"><button class="plain" id="switch" data-act="switch">${icon('swap') }${t('Intercambiar latas','Swap tins')}</button><button class="plain" id="discard" data-act="discard">${t('Cancelar','Cancel')}</button></div>
 </section></div>`
}
// Numerators are integer ticks, never rounded percentages.
function lines(row,tag='proof') {
 const {totals,red,parts,scaled,units}=row
 const diff=scaled[0]-scaled[1], big=Math.max(...scaled), little=Math.min(...scaled)
 const ahead=diff>0?'A':'B'
 return `<div class="lines">
 ${[0,1].map(i=>{
    const ratio=scaled[i]/parts, thin=100/parts, pin=ratio*100
    return `<div class="lineRow">
    <div class="fraction"><b>${i?'B':'A'}</b><span>${red[i]}/${totals[i]} = <strong>${scaled[i]}/${parts}</strong></span></div>
    <svg class="scale" viewBox="0 0 512 29" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><pattern id="${tag}stripe${i}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="#364aa2"/><rect width="2" height="7" fill="#bfcdff"/></pattern></defs>
    <rect x="6" y="7" width="500" height="14" fill="url(#${tag}stripe${i})"/>
    <rect x="6" y="7" width="${5*pin}" height="14" fill="#f57951"/>
    ${diff?`<rect x="${6+500*little/parts}" y="7" width="${500*(big-little)/parts}" height="14" opacity=".20" fill="#fff2a2"/>`:''}
    ${sequence(parts+1,k=>{let major=k%units[i]===0,x=6+5*thin*k;return `<path d="M${x} ${major?4:8}V${major?25:20}" stroke="${major?'#fff9df':'#15204a'}" stroke-width="${major?1.85:.85}"/>`})}
    <rect x="${6+pin*5-2}" y="2.5" width="4" height="24" rx="1.5" fill="#fff6b2" stroke="#172349" stroke-width="1.6"/>
    </svg>
    <div class="axis"><span>0</span><span>${t('Una ficha equivale a ','One dot represents ')}${units[i]} ${units[i]===1?t('parte','part'):t('partes','parts')}</span><span>1</span></div></div>`
 }).join('')}
 <p class="margin">${diff?t(ahead+' lleva una ventaja de '+Math.abs(diff)+'/'+parts+'.',ahead+' leads by '+Math.abs(diff)+' out of '+parts+' parts.'):t('Las dos llegan al mismo punto.','Both reach the same point.')}</p></div>`
}
function shortProof(row) {
 const [a,b,c,d]=row.counts
 const v = row.votes.map(who)
 return `<ul class="math">
 <li><b>${names()[0]}</b><span>${a} ${compare(a,c)} ${c}</span><strong>${v[0]}</strong></li>
 <li><b>${names()[1]}</b><span class="paired"><span><i>A</i> ${a} − ${b} = ${signed(a-b)}</span><span><i>B</i> ${c} − ${d} = ${signed(c-d)}</span></span><strong>${v[1]}</strong></li>
 <li><b>${names()[2]}</b><span>${row.scaled[0]}/${row.parts} ${compare(...row.scaled)} ${row.scaled[1]}/${row.parts}</span><strong>${v[2]}</strong></li>
 </ul>`
}
const compare = (a,b)=>a===b?'=':a>b?'&gt;':'&lt;'
const signed = n=>String(n).replace('-','−')
function statement(row) {
 const n=allDifferent(row)
 if(n===3) return t('Los tres votos son distintos. Esta jugada funciona.','All three votes differ. This move works.')
 if(n===1) return t('Las tres reglas siguen juntas.','All three rules agree.')
 const same=row.votes.findIndex((v,i)=>row.votes.indexOf(v)!==i)
 const v=row.votes[same]
 return (v===0?t('Dos reglas dan empate.','Two rules call a tie.'):t('Dos reglas eligen ','Two rules pick ')+who(v)+'.')
}
const allDifferent = row=>new Set(row.votes).size
function proofCard(row) {
 const now=before?inspect(q):row
 return `<section class="stage proof" aria-label="${t('Cálculo de la jugada','Move calculation')}">
 ${topRail(q,before?t('Inicio','Start'):moveText(move))}
 <div class="switcher" role="group" aria-label="${t('Momento que quieres comparar','Choose when to compare')}"><button id="pre" data-act="pre" aria-pressed="${before}">${t('Antes','Before')}</button><button id="post" data-act="post" aria-pressed="${!before}">${t('Después','After')}</button></div>
 ${tins(now.counts,now.move)}
 ${shortProof(now)}
 ${lines(now)}
 <button class="text smallScreen" id="votes" data-act="votes">${icon("back",17)}${t("Volver a los votos","Back to votes")}</button>
 <button class="text detailLink" data-act="explain" id="explain">${icon('ask',17)}${t('¿De dónde salen las partes?','Why this many parts?')}</button>
 </section>`
}
function rowTitle(i,r) {
 return moveText(i)+'. '+names().map((s,k)=>s+' '+who(r.votes[k])).join('. ')+'. '+(r.split?t('Funciona.','Works.'):t('No funciona.','Does not work.'))
}
function proofTable(rows) {
 return `<div class="votesTable" role="group" aria-label="${t('Comprobar las cuatro jugadas','Check all four moves')}">
 <div class="voteLine headings" aria-hidden="true"><span>${t('Añadir','Add')}</span>${mini().map(n=>`<span>${n}</span>`).join('')}<span>${t('Sirve','Works')}</span></div>
 ${rows.map((r,i)=>`<button class="voteLine" data-act="view" data-i="${i}" id="v${i}" aria-pressed="${i===move}" aria-label="${rowTitle(i,r)}">
 <span>${pick(i)}${action(i)}</span>${r.votes.map(v=>`<span>${who(v)}</span>`).join('')}<span class="result${r.split?' yes':''}">${r.split?t('Sí','Yes'):t('No','No')}</span></button>`).join('')}
 </div>`
}
const answerTitle = n=>[t('Ninguna funciona','No move works'),t('Una jugada funciona','One move works'),t('Dos jugadas funcionan','Two moves work')][n]
function feedback(){
 const {answers,rows} = solve(q), r=rows[move]
 const {correct}=assess(q,guess)
 const title = answerTitle(answers.length)
 return `<div class="split checked">${proofCard(r)}<section class="question">
 <div class="tag">${correct?icon('check'):icon('ask')}${correct?t('Acertaste la lista completa','You found the complete set'):t('Compara con tu lista','Compare with your list')}</div>
 <h1 id="title" tabindex="-1">${title}</h1>
 <div class="recap"><div><span>${t('Tu lista','Your list')}</span><b>${summary(guess)}</b></div>${correct?'':`<div><span>${t('Solución','Solution')}</span><b>${summary(answers)}</b></div>`}</div>
 ${why.trim()?`<details class="reason"><summary>${t('Mi razón inicial','My first reason')}${icon('down',17)}</summary><p>${esc(why)}</p></details>`:''}
 <h2>${t('Explora las cuatro jugadas','Explore all four moves')}</h2>
 <p class="desc">${t('Toca una fila para ver las cuentas. Solo la fracción mide la probabilidad de roja.','Pick a row for the math. Only the fraction measures the chance of red.')}</p>
 ${proofTable(rows)}
 <div class="shortResult"><strong>${action(move)}</strong> · ${statement(r)} ${before?t('Estás viendo las latas del inicio.','The tins show the starting counts.'):''}</div>
 <button class="rim smallScreen" id="calcs" data-act="calcs">${t("Ver las cuentas","See the math")}${icon("down",17)}</button>
 <div class="postActions">
 <button class="primary" id="create" data-act="edit">${icon('edit')}${t('Diseñar otro reto','Make a challenge')}</button>
 <button class="rim" id="pass" data-act="pass">${icon('send')}${t('Pasar este reto','Pass it on')}</button>
 </div>
 <div class="duo"><button class="text" data-act="bonus" id="bonus">${icon('book',17)}${t('¿Pueden servir tres?','Could three work?')}</button><button class="text" id="swap" data-act="random">${icon('shuffle',18)}${t('Otro reto','New challenge')}</button></div>
 </section></div>`
}

const modalTitle = function(title,body){
 return `<div class="modalTop"><h2 id="panelTitle">${title}</h2><button class="plain" data-act="close" id="exitPanel" aria-label="${t('Cerrar','Close')}">${icon('close',23)}</button></div><div class="modalBody">${body}</div>`
}
const exampleKey=()=> t('En 43-22, A tiene 4 rojas y 3 azules. B tiene 2 rojas y 2 azules.','In 43-22, A has 4 red and 3 blue dots. B has 2 red and 2 blue.')
function guide(){
 return modalTitle(t('Tres reglas, un reto','Three rules, one challenge'),`
 <p>${t('Sin mirar, saca una ficha de una sola lata. Todas las fichas de esa lata tienen la misma probabilidad de salir. ¿En cuál es más probable sacar una roja?','Draw one dot without looking from a single tin. Every dot in that tin is equally likely. Which tin gives you a better chance of red?')}</p>
 <ol class="rules">
 <li><b>${names()[0]}.</b> ${t('Vota por la lata con más rojas.','Pick the tin with more reds.')}</li>
 <li><b>${names()[1]}.</b> ${t('Resta las azules de las rojas en cada lata. Elige la diferencia mayor, aunque sea negativa.','Subtract blues from reds in each tin. Pick the larger difference, even if it is negative.')}</li>
 <li><b>${names()[2]}.</b> ${t('Divide las rojas entre el total de fichas. Elige la fracción mayor. Solo esta regla mide la probabilidad.','Divide reds by the total dots in each tin. Pick the greater fraction. Only this rule measures chance.')}</li>
 </ol>
 <p>${t('Si una regla da valores iguales, vota empate.','If a rule gives equal values, it calls a tie.')}</p>
 <h3>${t('Añade una sola ficha','Add just one dot')}</h3>
 <p>${task()} ${ruleText()} ${t('Marca todas las que funcionen, o indica que ninguna sirve. Cuando compruebes, elige una fila para ver por qué.','Mark every move that works or say that none do. After checking, select any row to find out why.')}</p>
 <details><summary>${t('Para quien enseña','For teachers')}${icon('down',18)}</summary>
 <p>${t('Usa este taller después de One More Dot. Si evalúas la clase, espera hasta después de la prueba del día siguiente.','Use this workshop after One More Dot. If you are evaluating the lesson, wait until after the next-day check.')}</p>
 <p>${t('En parejas, una persona cambia las cantidades e intenta construir un reto con un número de soluciones que mantiene en secreto. La otra deduce todas las jugadas posibles. Intercambien los papeles y pidan una prueba de que no falta otra.','In pairs, one person changes the counts and tries to make a challenge with a secret number of solutions. The other finds all the moves. Swap roles and ask for proof that the list is complete.')}</p>
 <p>${t('El código solo representa las cantidades iniciales. Para dar el reto sin respuestas, usa «Pasar este reto» después de comprobar o imprime la hoja en blanco.','The code only represents the initial counts. To hand over a clean challenge, use “Pass it on” after checking or print the blank sheet.')}</p>
 <p>${t('Los nuevos retos se eligen en grupos equilibrados. No representan la frecuencia de soluciones entre todas las latas posibles. La aplicación compara opciones. La explicación se revisa en persona.','New challenges come in balanced sets. They do not model how often solutions occur among all possible tins. The app checks choices. Discuss the reasoning in person.')}</p>
 </details>
 <button class="primary" data-act="close">${t('Volver al reto','Back to the challenge')}${icon('right')}</button>`)
}
function bonus(){
 const a=who(leader(q)), b=who(-leader(q))
 return modalTitle(t('¿Pueden funcionar tres jugadas?','Could three moves work?'),`
 <p>${t('Piensa en todas las latas que puedas diseñar. Al inicio, las tres reglas deben preferir la misma lata. En este reto es la ','Imagine any challenge you could make here. All three rules must start with the same favorite. Here that is ')}<b>${a}</b>.</p>
 <h3>${t('Busca dos que siempre fallen.','Find two moves that always fail.')}</h3>
 <p>${t('¿Qué pasa si haces aún mejor la lata favorita? ¿Y si haces peor la otra? Intenta explicarlo antes de abrir la respuesta.','What if you make the favorite even better? What if you make the other tin worse? Explain before opening the answer.')}</p>
 <details><summary>${t('Ver una demostración','See one proof')}${icon('down',18)}</summary>
 <p>${t('Con una roja más en ','Adding red to ')}${a}${t(', suben su número de rojas, su diferencia y su fracción de rojas. Las tres reglas siguen eligiéndola.',' increases its red count, difference and red fraction. All three rules still pick it.')}</p>
 <p>${t('Con una azul más en ','Adding blue to ')}${b}${t(', su número de rojas no cambia y bajan su diferencia y su fracción de rojas. La favorita sigue ganando en las tres.',' leaves its red count unchanged and decreases its difference and red fraction. The favorite still wins all three.')}</p>
 <p>${t('Ya descartamos dos de las cuatro opciones. Como mucho pueden funcionar dos. ¿Puedes construir un caso en el que sirvan las dos?','That rules out two of the four moves. At most two can work. Can you build a challenge where both work?')}</p>
 </details><button class="primary" data-act="close">${t('Volver','Go back')}</button>`)
}
const partsText = r=>t('Divide cada recta de 0 a 1 en '+r.parts+' partes iguales. Es el número más pequeño que se puede repartir por igual entre las '+r.totals[0]+' fichas de A y también entre las '+r.totals[1]+' fichas de B.','Cut each number line from 0 to 1 into '+r.parts+' equal parts. It is the smallest number that divides evenly among the '+r.totals[0]+' dots in A and also among the '+r.totals[1]+' dots in B.')
function unitsPanel(){
 const r=inspect(q,before?-1:move)
 return modalTitle(t('La misma unidad','The same unit'),`
 <p><b>${before?t('Antes de añadir','Before adding'):moveText(move)}</b></p>
 <p>${partsText(r)}</p>
 ${lines(r,'explain')}
 <p>${t('Cada marca blanca separa fichas. Cuenta las partes de una ficha y multiplica por el número de rojas. La barra amarilla señala hasta dónde llega la fracción de rojas.','White marks separate dots. Count the parts in one dot and multiply by the red count. The yellow marker shows where the red fraction ends.')}</p>
 ${[0,1].map(i=>`<p class="calc">${i?'B':'A'} · ${r.red[i]} × ${r.units[i]} = ${r.scaled[i]} ${t('de','out of')} ${r.parts}</p>`).join('')}
 <button class="primary" data-act="close">${t('Volver a las latas','Back to the tins')}</button>`)
}
function open(type,initiator,payload='') {
 panelType=type
 if(!panel.open) returnFocus=initiator?.id || 'title'
 let content=''
 switch(type) {
  case 'guide':content=guide(); break
  case 'clue':
   content=modalTitle(t('Una pista para diseñar','A design hint'),`
   <h3>${t('Mira las restas iniciales.','Look at the starting differences.')}</h3>
   <p>${t('Intenta que una resta supere a la otra por uno. ¿Qué dos jugadas harían que esas restas empataran? Luego compara las rojas y las fracciones.','Try to make one difference exactly one more than the other. Which two moves would tie those differences? Then compare red counts and fractions.')}</p>
   <details><summary>${t('Dame un punto de partida','Give me a starting point')}${icon('down',18)}</summary>
   <p>${t('Parte de 43-22. Durante el diseño, suma una roja a cada lata. Ahora deja esas cantidades fijas y prueba cada jugada por separado. ¿Qué cambios hacen que cada regla vote algo distinto?','Begin with 43-22. While designing, add one red dot to each tin. Now freeze those counts and try each move separately. Which moves give three different votes?')}</p></details>
   <button class="primary" data-act="close">${t('Seguir diseñando','Keep designing')}</button>`); break
  case 'bonus':content=bonus(); break
  case 'explain':content=unitsPanel(); break
  case 'credits':
   content=modalTitle(t('Créditos','Credits'),`<p>${t('Extensión creada para EazyHood con OpenAI Codex. Codex diseñó el taller, preparó la actividad, dibujó las latas y desarrolló y comprobó la aplicación.','Extension created for EazyHood with OpenAI Codex. Codex designed the workshop, prepared the activity, drew the tins and developed and tested the app.')}</p><p>${t('Las respuestas no se envían ni se guardan en la aplicación. Los archivos que imprimas o guardes pueden incluir tus notas.','The app does not send or store responses. Printed or saved copies may include your notes.')}</p><details><summary>${t('Avisos y licencias de tipografías','Notices and font licenses')}${icon('down',18)}</summary><pre lang="en">${esc($('notices').content.textContent)}</pre></details>`);break
  case 'enter':
   content=modalTitle(t('Abrir un reto','Open a challenge'),`<p>${t('Escribe las rojas y las azules de A, luego las de B. Cada lata admite de dos a diez fichas, con ambos colores.','Enter reds then blues for A, then B. Each tin starts with two to ten dots including both colors.')}</p><p>${exampleKey()}</p><form id="loader" autocomplete="off"><label for="digits">${t('Código de cuatro cifras','Four-digit code')}</label>
   <input type="text" id="digits" inputmode="numeric" placeholder="43-22" maxlength="12" spellcheck="false" autocapitalize="off" aria-describedby="msg" autofocus required>
   <p id="msg" role="alert"></p><button class="primary" type="submit">${t('Abrir este reto','Open this challenge')}${icon('right')}</button></form>`);break
  case 'print':
   content=modalTitle(t('Imprimir o guardar en PDF','Print or save as PDF'),`
   <p>${t('Papel A4 o carta. Ajusta a una página y desactiva los encabezados del navegador.','Use A4 or Letter. Fit to one page and turn off browser headers and footers.')}</p>
   <button class="primary" data-act="sheet">${icon('paper')}${t('Hoja sin respuestas','Blank challenge sheet')}</button>
   <button class="rim" data-act="slips">${icon('edit')}${t('Dos fichas para inventar y resolver','Design and solve slips')}</button>
   ${mode==='review'?`<p>${t('La comprobación incluye tu lista, tu nota y las cuatro respuestas. Guárdala aparte.','The review includes your choices, note and all four results. Keep it separate.')}</p><button class="rim" data-act="key">${icon('check')}${t('Mi comprobación','My review')}</button>`:`<p>${t('Al comprobar podrás imprimir también tu lista y la solución.','After checking, you can also print your list and the solution.')}</p>`}`);break
  case 'pass':
   content=modalTitle(t('Pasa el reto','Pass it on'),`<p>${t('Dile a otra persona este código o deja esta pantalla lista para que lo intente.','Tell a partner this code or leave a clean screen for their attempt.')}</p><b class="bigCode">${code(q)}</b><p>${tinText(q,0)}<br>${tinText(q,2)}</p>
   <p>${t('Al pasar el reto se borran tu lista y tu nota. Si quieres conservarlas, imprime primero tu comprobación.','Passing it on clears your list and note. Print your review first if you wish to keep it.')}</p><button class="primary" data-act="handoff">${t('Borrar mi intento y pasar','Clear my attempt and pass')}${icon('send')}</button>`);break
  case 'replace':
   pending=payload
   content=modalTitle(t('¿Empezar de nuevo?','Start fresh?'),`<p>${pending?t('Abrir el reto ','Opening challenge ')+code(pending):t('Elegir otro reto','Choosing a new challenge')}${t(' borrará la selección y la nota de este intento.',' clears the selection and note for this attempt.')}</p><button class="primary" data-act="replace">${t('Borrar y continuar','Clear and continue')}${icon('right')}</button><button class="plain" data-act="close">${t('Conservar mi intento','Keep my attempt')}</button>`);break
 }
 panel.innerHTML=content
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 focus(type==='enter'?'digits':'exitPanel',false)
}
function close(restore=true) {
 panel.close()
 panel.innerHTML=''
 panelType=''
 pending=''
 if(restore)focus(returnFocus || 'title',false)
}
panel.addEventListener('cancel',e=>{e.preventDefault();close()})
panel.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id!=='loader')return
 const nums=decode($('digits').value)
 if(!nums || !leader(nums)){
   $('msg').textContent=nums?t('Las tres reglas deben elegir la misma lata sin empatar al inicio.','All three rules must start with the same favorite, without a tie.'):t('Usa cuatro cifras del 1 al 9. Cada par suma como máximo 10.','Use four digits from 1 to 9. Each pair must add to 10 or less.')
   $('digits').setAttribute('aria-invalid','true')
   $('digits').select()
   return
 }
 request(nums,$('load'))
})

function printView(nums,answers=false,personal=false) {
 const {start,rows,answers:list}=solve(nums)
 const headLabel=answers?t(personal?'Mi comprobación':'Clave docente',personal?'My review':'Teacher key'):t('Reto en pareja','Partner challenge')
 const title = answers ? answerTitle(list.length):t('¿Qué jugadas separan los votos?','Which moves split the votes?')
 const calc = (row,col) =>{
  if(!answers)return ''
  const pair=[row.red,row.lead,row.scaled][col]
  return `<b>${pair.map(n=>signed(n)+(col===2?'/'+row.parts:'')).join(' '+compare(...pair)+' ')}</b><br>${who(row.votes[col])}`
 }
 const prose=answers?t('Solo la probabilidad de roja responde a la pregunta sobre el azar. Las otras dos reglas sirven para comparar maneras de pensar.','Only the chance of red answers the draw question. The other rules help compare ways of thinking.'):t('Al sacar una ficha sin mirar, todas las de esa lata tienen la misma probabilidad de salir.','Draw one dot without looking. Every dot in that tin is equally likely.')
 return `<article class="sheet">
 <div class="sheetTop"><b>One More Dot</b><span>${headLabel}</span><strong>${code(nums)}</strong></div>
 <h1>${title}</h1><p>${prose}</p>
 <div class="paperTins">${[0,2].map(j=>`<div><h2>${tinText(nums,j)}</h2><div class="paperDots">${sequence(nums[j],()=>chip())}${sequence(nums[j+1],()=>chip('b'))}</div></div>`).join('')}</div>
 <p><b>${t('Al inicio gana ','At the start ')}${who(start.leader)}${t(' en las tres reglas.',' wins all three votes.')}</b> ${task()} ${ruleText()}</p>
 <ol class="sheetRules">
 <li><b>${names()[0]}.</b> ${t('La lata con más rojas.','The tin with more reds.')}</li>
 <li><b>${names()[1]}.</b> ${t('La lata con la diferencia mayor.','The tin with the larger difference.')}</li>
 <li><b>${names()[2]}.</b> ${t('La fracción mayor al dividir las rojas entre todas las fichas de cada lata.','The greater fraction when you divide reds by all dots in each tin.')}</li>
 </ol>
 <p>${answers?t('En cada celda, A está a la izquierda y B a la derecha.','In every cell, A is on the left and B on the right.'):t('Escribe los dos valores y el voto de cada regla. Si los valores son iguales, anota «empate».','Write both values and each vote. If the values are equal, write “tie”.')}</p>
 <table><thead><tr><th>${t('Añadir','Add')}</th>${names().map(n=>`<th>${n}</th>`).join('')}<th>${t('¿Sirve?','Works?')}</th></tr></thead><tbody>
 ${rows.map((r,i)=>`<tr><th scope="row">${action(i)}</th>${sequence(3,j=>`<td>${calc(r,j)}</td>`)}<td>${answers?(r.split?t('Sí','Yes'):t('No','No')):''}</td></tr>`).join('')}</tbody></table>
 ${answers?`<p><b>${t('Lista completa','Full set')}</b> · ${summary(list)}</p>
 ${personal?`<p><b>${t('Mi lista inicial','My initial list')}</b> · ${summary(guess)}</p>
 <p class="personal"><b>${t('Mi razón','My reason')}</b> · ${why.trim()?esc(why.replace(/\s+/gu,' ').trim()):'—'}</p>`:
 `<h2>${t('Prueba que la lista está completa','Prove that the list is complete')}</h2>
 <p>${t('Hay dos colores y dos latas. Las cuatro filas cubren todas las posibilidades. Una jugada sirve solo si entre sus votos aparecen A, B y empate.','There are two colors and two tins. The four rows cover every possibility. A move works only if A, B and a tie all appear among its votes.')}</p>
 <p>${t('Pide una segunda prueba. ¿Por qué añadir roja a ','Ask for a second proof. Why can adding red to ')}${who(start.leader)}${t(' o azul a ',' or blue to ')}${who(-start.leader)}${t(' nunca puede separar los votos?',' never split the votes?')}</p>`}`:
 `<p><b>${t('Mi lista de jugadas que sirven','My list of moves that work')}</b> · ${t('Si no hay, escribe «ninguna».','If none work, write “none”.')}</p>
 <div class="write"></div><p><b>${whyLabel()}</b></p>
 <div class="write"></div><div class="write"></div>`}
 <p class="sheetBottom">${t('Diseña otro reto. Empieza con los dos colores y hasta diez fichas por lata. Las tres reglas deben elegir la misma lata sin empatar. Al añadir una ficha puedes llegar a once.','Make a new challenge. Begin with both colors and up to ten dots in each tin. All three rules must favor the same tin without a tie. After adding, eleven dots are allowed.')}</p>
 </article>`
}
function slips(){
 const a=t('Código','Code')
 const pair=t('Rojas y azules','Reds and blues')
 return `<article class="sheet twins">${sequence(2,i=>`
 <section class="slip">
 <div class="sheetTop"><b>One More Dot</b><span>${i?t('Resuelve','Solve'):t('Inventa','Design')}</span><strong>${a} <em>_ _ – _ _</em></strong></div>
 <div class="freeDots"><span>A · ${pair} <i>_____</i> + <i>_____</i></span><span>B · ${pair} <i>_____</i> + <i>_____</i></span></div>
 <p>${i?t('Recibe solo el código. Primero van las rojas de A, luego sus azules. Repite con B. Completa tu tabla y explica la lista antes de comparar.','Receive just the code. Read reds then blues for A, then repeat for B. Complete your table and justify the list before comparing.'):t('Elige una meta secreta de cero, una o dos soluciones. Escribe las rojas y azules de A y luego las de B. Comprueba en secreto. Comparte solo el código.','Aim for zero, one or two solutions. Write reds then blues for A and then B. Check in secret and share just the code.')}</p>
 <p>${t('Empieza con ambos colores y hasta diez fichas por lata. Las tres reglas deben preferir la misma lata. Añade una ficha desde el inicio en cada fila. Puedes llegar a once.','Start with both colors and at most ten dots per tin. All three rules must favor the same tin. Add one dot from the original counts in each row. Eleven is allowed after adding.')}</p>
 <p><b>${t('¿Cómo se vota?','How to vote')}</b> ${t('Compara los valores de las latas. Gana la mayor cifra de cada columna. Si son iguales, anota empate. Sirve solo si aparecen A, B y empate.','Compare the two tins in each column. The greater value wins. Equal values give a tie. A move works only with A, B and a tie.')}</p>
 <table><thead><tr><th>${t('Añadir','Add')}</th><th>${t('Rojas','Reds')}</th><th>${t('Rojas − azules','Reds − blues')}</th><th>${t('Rojas / total','Reds / total')}</th><th>${t('¿Sirve?','Works?')}</th></tr></thead>
 <tbody>${sequence(4,j=>`<tr><th>${action(j)}</th><td></td><td></td><td></td><td></td></tr>`)}</tbody></table>
 <p>${t('Mi lista de jugadas que sirven','My list of moves that work')} <b>_______________________________________</b></p>
 </section>`)}</article>`
}
let paperMode = "sheet"
function setPaper() {
 $('paper').innerHTML=paperMode==="slips"?slips():mode==='edit' && !leader(draft) ? `<p>${t('Completa el diseño antes de imprimir.','Finish your design before printing.')}</p>`:
   printView(mode==='edit'?draft:q,paperMode==="key"&&mode==='review',paperMode==="key"&&mode==='review')
}
function printIt(kind) {
 close()
 paperMode=kind
 setPaper()
 try {window.print()} finally { paperMode="sheet";setPaper() }
}
window.addEventListener('beforeprint',setPaper)
window.addEventListener('afterprint',()=>{paperMode="sheet";setPaper()})
function draw(active,top=false) {
 const prior=window.scrollY
 document.documentElement.lang=lang
 document.title='One More Dot · '+t('Crea un reto','Make a challenge')
 $('top').innerHTML=head()
 app.dataset.mode=mode
 app.innerHTML=mode==='ask'?problem():mode==='edit'?design():feedback()
 $('foot').innerHTML=foot()
 setPaper()
 if($('whyDetails')) $('whyDetails').addEventListener('toggle',e=>{if(e.target.isConnected) openWhy=e.target.open})
 if($('why'))$('why').value=why
 if(top)window.scrollTo(0,0)
 else window.scrollTo(0,prior)
 focus(active,true)
}
function fresh(nums){
 if(panel.open)close(false)
 q=nums.slice()
 mode='ask';guess=null;why='';openWhy=false;draft=null;move=0;before=false
 draw('title',true)
 say(t('Nuevo reto ','New challenge ')+code(q)+'. '+tinText(q,0)+'. '+tinText(q,2)+'.')
}
function request(nums,button) {
 if(!leader(nums))return
 if(guess!==null||why.length)open('replace',button,nums)
 else fresh(nums)
}
function announceEdit(){
 const row=inspect(draft)
 say(tinText(draft,0)+'. '+tinText(draft,2)+'. '+row.votes.map((v,i)=>names()[i]+' '+who(v)).join('. ')+'. '+$('valid').innerText)
}
function updateChoice(i){
 guess=toggle(guess,i)
 for(let j=0;j<5;j++)$('m'+j).setAttribute('aria-pressed',String(chosen(j)))
 $('verify').disabled=guess===null
 say(guess===null?t('Lista vacía','Nothing selected'):t('Tu lista. ','Your list. ')+summary(guess))
}
function showMove(active) {
 draw(active)
 const r=inspect(q,before?-1:move)
 const meta=before?t('Inicio. ','Start. '):action(move)+'. '
 say(meta+statement(r)+' '+r.votes.map((v,i)=>names()[i]+' '+who(v)).join('. ')+'. '+r.scaled[0]+'/'+r.parts+' '+t('frente a ','against ')+r.scaled[1]+'/'+r.parts)
}
function run(act,button,i) {
 switch(act){
  case 'lang':lang=t('en','es');draw(button.id);say(t('Español','English'));break
  case 'mark':updateChoice(i);break
  case 'verify':{
    if(guess===null)break
    const x=assess(q,guess)
    move=x.extra[0]??x.missing[0]??guess[0]??(leader(q)===1?1:3)
    before=false
    mode='review'
    draw('title',true)
    const verdict=x.correct?t('Lista correcta. ','Correct set. '):t('Tu lista no coincide. ','Your list differs. ')
    say(verdict+$('title').innerText+t('. Solución. ','. Solution. ')+summary(solve(q).answers))
    break
  }
  case 'view':move=i;before=false;showMove(button.id);break
  case 'pre':case 'post':before=act==='pre';showMove(button.id);break
  case 'calcs':focus('pre');$('pre').closest('section').scrollIntoView({block:'start'});break
  case 'votes':focus('v'+move);break
  case 'edit':draft=q.slice();mode='edit';draw('title',true);break
  case 'switch':draft=[draft[2],draft[3],draft[0],draft[1]];draw(button.id);announceEdit();break
  case 'discard':draft=null;mode=modeBeforeEdit();draw('create',false);break
  case 'minus':case 'plus':{
    if(button.getAttribute('aria-disabled')==='true'){
      say(act==='minus'?t('Cada color necesita al menos una ficha.','Keep at least one dot of each color.'):t('La lata ya tiene diez fichas. Quita una primero.','This tin already has ten dots. Remove one first.'))
      break
    }
    const temp=draft.slice()
    temp[i]+=act==='minus'?-1:1
    if(TinLab.allowed(temp)){draft=temp;draw(button.id);announceEdit()}
    break
  }
  case 'make':request(draft,button);break
  case 'random':{
    if(guess!==null||why.length)open("replace",button,null)
    else fresh(next(q))
    break
  }
  case 'clue':case 'enter':case 'guide':case 'credits':case 'bonus':case 'print':case 'pass':case 'explain':open(act,button);break
  case 'close':close();break
  case 'slips':case 'sheet':case 'key':printIt(act);break
  case 'replace':fresh(pending??next(q));break
  case 'handoff':fresh(q);break
 }
}
let previous='ask'
const modeBeforeEdit=()=>previous
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b || b.disabled || (panel.open && !panel.contains(b)))return
 const act=b.dataset.act
 if(act==='edit')previous=mode
 run(act,b,Number(b.dataset.i))
})
document.addEventListener('input',e=>{
 if(e.target.id==='why'){why=e.target.value.slice(0,220);$('chars').textContent=why.length+'/220'}
 if(e.target.id==='digits'){$('msg').textContent='';e.target.removeAttribute('aria-invalid')}
})
draw(null,true)
})()
