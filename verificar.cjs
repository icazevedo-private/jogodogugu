const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const decks = vm.runInNewContext(fs.readFileSync(__dirname + '/cartas.js','utf8')+';baralhos');
const entries = new Set(), totals = new Map(), stars = new Set();
const porQuantidade = [0,0,0], porLinha = [0,0,0,0,0,0];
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
      assert([1,2].includes(c.asteriscos.length));
      assert.equal(new Set(c.asteriscos).size,c.asteriscos.length);
      assert(c.asteriscos.every(x=>Number.isInteger(x)&&x>=1&&x<=6));
      porQuantidade[c.asteriscos.length]++;
      c.asteriscos.forEach(x=>porLinha[x-1]++);
      stars.add(c.asteriscos.join('-'));
    }
    for(const t of id==='dicas'?[c.resposta]:c.itens){
      const k=normalize(t);
      assert(k && !entries.has(k),t);
      entries.add(k);
    }
  });
}
assert.deepEqual(porQuantidade,[0,100,100]);
assert.deepEqual(porLinha,[50,50,50,50,50,50]);
assert.equal(stars.size,21);
assert.equal(entries.size,2600);
assert.deepEqual(Object.fromEntries(totals),{Filmes:100,'Músicas':100,Desenho:200,Pessoa:70,Lugar:65,Coisa:65});
console.log('600 cartas, 2.600 respostas únicas. Desenho com 100 cartas de um asterisco e 100 de dois, 50 marcações em cada linha.');

// Um único baralho publicado. Só as cópias offline baixadas pelo usuário embutem dados.
for (const arquivo of ['index.html','cartas-b62c743b1c2e.html']) {
  const html = fs.readFileSync(__dirname + '/' + arquivo, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["'](?:\.\/)?cartas\.js["'][^>]*>/gi)];
  assert.equal(scripts.length, 1, arquivo + ' deve ler cartas.js uma única vez');
  assert(!/^\s*(?:const|let|var)\s+baralhos\s*=/m.test(html), arquivo + ' contém uma cópia do baralho');
}
assert(fs.existsSync(__dirname + '/pdf-vendor.js'), 'Falta o gerador de PDF');
console.log('O jogo e a impressão usam o mesmo cartas.js.');

const trilha = vm.runInNewContext(fs.readFileSync(__dirname + '/trilha.js','utf8')+';Trilha');
assert.equal(trilha.casas.map(c=>c.k).join(''), ['MD','MDM','DMDILX','MDM','DMDMDIIMDMDM','DMD','ILXMDM','DMD','MD'].join(''));
assert.equal(trilha.svg().match(/data-casa=/g).length,40);
for(const f of ['index.html','tabuleiro-b62c743b1c2e.html']){
  assert(fs.readFileSync(__dirname+'/'+f,'utf8').includes('src="trilha.js"'));
}
const app=fs.readFileSync(__dirname+'/index.html','utf8');
assert.equal(app.match(/class="abrir-regras"/g).length,1);
assert(!app.includes('b62c743b1c2e.html'));
console.log('40 casas na ordem da foto, tabuleiro compartilhado e um único acesso ao manual.');

for(let pos=1;pos<=40;pos++){
  const prova=trilha.prova(pos);
  const casa=trilha.casas[pos-1];
  assert.equal(prova.k,casa.k);
  assert.equal(prova.deck,({M:'mimica',D:'desenho',I:'dicas'})[casa.k]);
  for(let dado=1;dado<=6;dado++)assert.equal(trilha.destino(pos,dado),Math.min(40,pos+dado));
}
assert.equal(trilha.prova(1).deck,'mimica');
assert.equal(trilha.prova(trilha.destino(1,1)).deck,'desenho');
assert.equal(trilha.destino(1,2),3);
assert.equal(trilha.prova(9).deck,'dicas');
assert.equal(trilha.prova(10).k,'L');
assert.equal(trilha.prova(11).k,'X');
assert.equal(trilha.prova(40).deck,'desenho');
console.log('Prova pela casa atual e avanço pelo dado, da largada ao desenho final.');
