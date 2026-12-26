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


// A impressão funciona sozinha, inclusive quando o HTML é salvo localmente.
const arquivo = __dirname + '/cartas-b62c743b1c2e.html';
const fonte = fs.readFileSync(__dirname + '/cartas.js', 'utf8').trim();
const html = fs.readFileSync(arquivo, 'utf8');
const blocos = [...html.matchAll(/<script>\s*(const baralhos\s*=[\s\S]*?)\s*<\/script>/g)];
assert.equal(blocos.length, 1, 'Confira o bloco de cartas da impressão.');
assert(!/<\/script/i.test(fonte), 'Remova a tag de fechamento dos dados.');
if (blocos[0][1] !== fonte) {
  assert(process.argv.includes('--sincronizar'), 'Impressão desatualizada. Rode node verificar.cjs --sincronizar');
  const atualizado = html.replace(blocos[0][0], () => '<script>\n'+fonte+'\n\n</script>');
  fs.writeFileSync(arquivo, atualizado);
  console.log('Dados das cartas atualizados na impressão.');
}
