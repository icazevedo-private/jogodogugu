const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const decks = vm.runInNewContext(fs.readFileSync(__dirname + '/cartas.js','utf8')+';baralhos');
const entries = new Set(), totals = new Map(), stars = new Set();
function normalize(s){
  return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
}
for (const [id, deck] of Object.entries(decks)) {
  assert.equal(deck.length,200);
  deck.forEach((c,i)=>{
    assert.equal(c.numero,i+1);
    assert.equal(c.itens.length,6);
    assert.equal(new Set(c.itens.map(normalize)).size,6);
    assert(c.itens.every(s=>s.trim().length>0));
    totals.set(c.tipo,1+(totals.get(c.tipo)||0));
    if(id==='desenho'){
      assert.equal(c.asteriscos.length,2);
      assert.equal(new Set(c.asteriscos).size,2);
      assert(c.asteriscos.every(x=>Number.isInteger(x)&&x>=1&&x<=6));
      stars.add(c.asteriscos.join('-'));
    }
    for(const t of id==='dicas'?[c.resposta]:c.itens){
      const k=normalize(t);
      assert(k && !entries.has(k),t);
      entries.add(k);
    }
  });
}
assert.equal(stars.size,15);
assert.equal(entries.size,2600);
assert.deepEqual(Object.fromEntries(totals),{Filmes:100,'Músicas':100,Desenho:200,Pessoa:70,Lugar:65,Coisa:65});
console.log('600 cartas, 2.600 respostas únicas e 15 combinações de asteriscos verificadas.');

