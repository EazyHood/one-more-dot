/* One More Dot · Make a challenge. EazyHood + OpenAI Codex, 2026.
 * Every proposal is a fresh copy of the same two tins. No random draws.
 */
const TinLab = (() => {
  'use strict'
  const allowed = q => Array.isArray(q) && q.length === 4 &&
    [0,1,2,3].every(i => Object.hasOwn(q,i) && Number.isInteger(q[i]) && q[i] > 0) &&
    q[0]+q[1] <= 10 && q[2]+q[3] <= 10
  const validate = q => {
    if(!allowed(q)) throw new RangeError('Expected four positive counts with at most ten per tin')
  }
  const sign = n => n > 0 ? 1 : n < 0 ? -1 : 0
  function gcd(a,b) {
    while(b) [a,b] = [b,a%b]
    return a
  }
  function code(q) {
    validate(q)
    return q.slice(0,2).join('')+'-'+q.slice(2).join('')
  }
  function decode(input) {
    if (typeof input !== 'string') return null
    const found = input.trim().match(/^([1-9])([1-9])(?:-|\s)?([1-9])([1-9])$/u)
    if (!found) return null
    const q = found.slice(1).map(Number)
    return allowed(q) ? q : null
  }
  // Use the original denominators, including unsimplified fractions. A tick is
  // worth the same on either number line, even when the tins differ in size.
  function inspect(q, move = -1) {
    validate(q)
    if(!Number.isInteger(move) || move < -1 || move > 3) throw new RangeError('Unknown move')
    const counts = q.slice()
    if(move >= 0) counts[move]++
    const [a,b,c,d] = counts, left = a+b, right = c+d
    const parts = left * right / gcd(left,right)
    const units = [parts/left,parts/right]
    const red = [a,c], lead = [a-b,c-d], scaled = [a*units[0],c*units[1]]
    const votes = [red,lead,scaled].map(([x,y]) => sign(x-y))
    const leader = votes.every(v => v === votes[0]) ? votes[0] : 0
    return {move,counts,totals:[left,right],red,lead,units,parts,scaled,votes,leader,
      split:new Set(votes).size === 3}
  }
  const leader = q => inspect(q).leader
  function solve(q) {
    const start = inspect(q)
    if (!start.leader) throw new RangeError('There must be a shared favorite')
    const rows = [0,1,2,3].map(i=>inspect(q,i))
    return {start,rows,answers:rows.filter(row=>row.split).map(row=>row.move)}
  }
  // Explicitly choose either "none" or at least one move. A null answer is blank.
  function toggle(marked,which) {
    if(!Number.isInteger(which) || which < 0 || which > 4) throw new RangeError('Unknown response')
    if(which === 4) return marked && !marked.length ? null : []
    const choices = new Set(marked)
    if(!choices.delete(which)) choices.add(which)
    return choices.size ? Array.from(choices).sort() : null
  }
  function assess(q,marked) {
    if(!Array.isArray(marked) || marked.length>4 || new Set(marked).size!==marked.length ||
      Array.from(marked).some(i=>!Number.isInteger(i)||i<0||i>3)) throw new RangeError('Prediction missing or invalid')
    const {answers} = solve(q)
    const missing = answers.filter(i=>!marked.includes(i))
    const extra = marked.filter(i=>!answers.includes(i))
    return {missing,extra,correct:!missing.length&&!extra.length}
  }
  function bank() {
    const pairs = [], box = [[],[],[]]
    for(let red=1; red<10; red++) for(let blue=1; red+blue<=10; blue++) pairs.push([red,blue])
    for(const a of pairs) for(const b of pairs) {
      const q = a.concat(b)
      if(leader(q)) box[solve(q).answers.length].push(q)
    }
    return box
  }
  // One of each kind per pack of three. Never show the current counts twice in a row.
  function deck(random = Math.random) {
    const sets = bank()
    const draw = set => Math.floor(random()*set.length)
    let stack = []
    const queues = [[],[],[]]
    return function next(current) {
      if(!stack.length) stack = [0,1,2]
      const kind = stack.splice(draw(stack),1)[0]
      let queue = queues[kind]
      if(!queue.length) queue = queues[kind] = sets[kind].slice()
      let i = draw(queue)
      if(code(queue[i]) === code(current)) {
        if(queue.length === 1) queue = queues[kind] = sets[kind].slice()
        i = (queue.findIndex(item=>code(item)===code(current))+1)%queue.length
      }
      return queue.splice(i,1)[0].slice()
    }
  }
  return Object.freeze({allowed,code,decode,inspect,leader,solve,toggle,assess,bank,deck})
})()
if(typeof module !== 'undefined' && module.exports) module.exports = TinLab
