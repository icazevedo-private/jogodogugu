'use strict';
const $ = s => document.querySelector(s);
const nomes = {mimica:'Mímica', desenho:'Desenho', dicas:'Dicas'};
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const mesa = $('#mesa'), leitura = $('#leitura'), carta = $('#carta');
const trilho = $('#trilho'), puxador = $('#puxador'), dialog = $('dialog');
const umaPorVez = $('#uma-por-vez'), controleItens = $('#controle-itens'), maisDicas = $('#mais-dicas');
let estado, ocupado = false, origem, acao, timer, toque, bloqueiaClick = false;
function aviso(txt) {
  clearTimeout(timer);
  $('#aviso').textContent = txt;
  timer = setTimeout(() => $('#aviso').textContent = '', 2700);
}
function guardar() {
  try { localStorage.setItem(chaveMesa,JSON.stringify(estado)); }
  catch { aviso('O progresso só ficará salvo nesta aba.'); }
}
function embaralhar(deck) {
  const fila = deck.map((_,i)=>i);
  for (let i=fila.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [fila[i],fila[j]] = [fila[j],fila[i]];
  }
  return fila;
}
function novoJogo() {
  return {filas:Object.fromEntries(Object.keys(nomes).map(k=>[k,embaralhar(baralhos[k])])),ultima:null,aberta:false};
}
function recuperar() {
  try {
    const s = JSON.parse(localStorage.getItem(chaveMesa));
    if (s && Object.keys(nomes).every(k=>Array.isArray(s.filas[k]) &&
      s.filas[k].every(i=>baralhos[k][i]) && new Set(s.filas[k]).size===s.filas[k].length) &&
      (!s.ultima || baralhos[s.ultima.k][s.ultima.i]) && (!s.aberta || s.ultima)) return s;
  } catch {}
  return novoJogo();
}
// Selo serrilhado, com dentes acompanhando os quatro cantos.
function selo() {
  const p = document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d','M65 218H285a26 26 0 0 1 26 26v104a26 26 0 0 1 -26 26H65a26 26 0 0 1 -26 -26V244a26 26 0 0 1 26 -26Z');
  const len=p.getTotalLength();
  let path='';
  for(let i=0;i<148;i++) {
    const t=i*len/148, {x,y}=p.getPointAtLength(t), b=p.getPointAtLength(t+.25);
    const h=i%2?9:1;
    path+=(i?'L':'M')+(x+(b.y-y)*4*h).toFixed(1)+' '+(y-(b.x-x)*4*h).toFixed(1);
  }
  return path+'Z';
}
const serrilha=selo();
function verso(k,id) {
  const texto = nomes[k].toUpperCase();
  return `<span aria-hidden="true" class="back"><svg viewBox="0 0 350 500">
  <defs><linearGradient id="tinta${id}" x2="0" y2="1"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".13"/></linearGradient></defs>
  <text x="175" y="66" text-anchor="middle" font-family="Bevan,serif" font-size="31" letter-spacing=".6">JOGO DO</text>
  <g transform="translate(52 80) scale(.665)">
    <use href="#gugu" stroke="currentColor" stroke-width="28"/>
    <use href="#gugu" stroke="var(--paper)" stroke-width="21"/>
    <use href="#gugu" stroke="url(#tinta${id})" stroke-width="15"/>
  </g>
  <path d="${serrilha}"/>
  <rect x="40" y="219" width="270" height="154" rx="25" fill="#fae6b6"/>
  <text x="175" y="315" text-anchor="middle" font-family="Bevan,serif" font-size="53" textLength="${{desenho:249,dicas:157,mimica:211}[k]}" lengthAdjust="spacingAndGlyphs">${texto}</text>
  <g transform="translate(175 452)" opacity=".9"><use href="#brilho" transform="scale(.73)"/><path d="M-39 0l30 -1v2ZM39 0L9 -1v2Z"/></g>
  </svg></span>`;
}
for(const k in nomes) {
  const b=$('#pilhas .'+k);
  b.dataset.k=k;
  b.querySelector('.stack').innerHTML=verso(k,k);
  b.querySelector('.quant').innerHTML='<svg aria-hidden="true"><use href="#pilha"/></svg><span></span>';
  b.onclick=()=>abrir(k,b);
}
function contagem(){
  document.querySelectorAll('.deck').forEach(b=>{
    const k=b.dataset.k, n=estado.filas[k].length;
    const texto=n===0?'Esgotado':n+(n===1?' carta':' cartas');
    b.querySelector('.quant span').textContent=texto;
    b.setAttribute('aria-label',nomes[k]+', '+texto);
    b.disabled=!n;
  });
  $('#ultima').disabled=!estado.ultima;
}
function ajustar() {
  if(leitura.hidden)return;
  const area=carta.querySelector('.miolo'), lista=carta.querySelector('ol'), limite=carta.clientHeight*.89;
  lista.style.fontSize='';lista.style.lineHeight='';
  let tamanho=parseFloat(getComputedStyle(lista).fontSize);
  for(let i=0;area.offsetHeight>limite && i<24;i++){
    tamanho-=.3;
    lista.style.fontSize=tamanho+'px';
  }
}
function selecionarItem(numero){
  const ultima=estado.ultima, dicas=ultima.k==='dicas';
  if(ultima.opcao!==numero){
    ultima.opcao=numero;
    guardar();
  }
  carta.querySelectorAll('li').forEach((linha,j)=>{
    const atual=j+1===numero, visivel=atual||(dicas&&j<numero);
    linha.classList.toggle('selecionada',atual);
    linha.classList.toggle('borrada',!visivel);
    for(const el of linha.querySelectorAll('span,svg'))el.toggleAttribute('inert',!visivel);
    const botao=linha.querySelector('button');
    if(botao)botao.setAttribute('aria-pressed',String(atual));
  });
  if(dicas){
    maisDicas.disabled=numero===6;
    maisDicas.textContent=numero===6?'Todas as dicas reveladas':'Revelar dica '+(numero+1)+' de 6';
  }
}
maisDicas.onclick=()=>selecionarItem(estado.ultima.opcao+1);
function mostrar(revendo=false) {
  const {k,i}=estado.ultima, c=baralhos[k][i];
  mesa.hidden=true;
  leitura.hidden=false;
  controleItens.hidden=!estado.umaPorVez;
  controleItens.querySelector('span').hidden=k==='dicas';
  maisDicas.hidden=k!=='dicas';
  $('#rotulo').textContent=(revendo?'Última carta · ':'')+nomes[k];
  carta.className=k;
  carta.innerHTML=verso(k,'ativa')+'<div class="front"><div class="miolo"></div><div class="numero">'+c.numero+'</div></div>';
  const miolo=carta.querySelector('.miolo');
  if (k!=='desenho') {
    miolo.innerHTML='<h3>'+c.tipo.toUpperCase()+'</h3>';
    if (c.resposta) { miolo.insertAdjacentHTML('beforeend','<h4></h4>'); miolo.querySelector("h4").textContent=c.resposta; }
  }
  const ol=document.createElement('ol');
  if(estado.umaPorVez)ol.setAttribute('aria-live','polite');
  for(const [j,txt] of c.itens.entries()) {
    const item=document.createElement('li');
    item.innerHTML='<b aria-hidden="true">'+(j+1)+'</b><span></span>';
    item.querySelector('span').textContent=k==='dicas'?txt:txt.toLocaleUpperCase('pt-BR');
    if (c.asteriscos?.includes(j+1)) item.insertAdjacentHTML('beforeend','<svg aria-label="asterisco" role="img"><use href="#asterisco"/></svg>');
    if(estado.umaPorVez&&k!=='dicas'){
      const botao=document.createElement('button');
      botao.setAttribute('aria-label','Opção '+(j+1));
      botao.onclick=()=>selecionarItem(j+1);
      item.append(botao);
    }
    ol.append(item);
  }
  miolo.append(ol);
  if(estado.umaPorVez){
    const anterior=estado.ultima.opcao;
    selecionarItem(anterior||(k==='dicas'?1:1+Math.floor(Math.random()*6)));
  }
  ajustar();
  carta.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function celebrar(rect) {
  if(reduce.matches)return;
  for(let j=0;j<10;j++) {
    const lado=j%2?1:-1, x=(lado>0?rect.right:rect.left)-12, y=rect.top+rect.height*(j*.08+.1);
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','-11 -15 22 30');
    s.innerHTML='<use href="#brilho"/>';
    s.classList.add('faisca');
    s.style.fill=['#ffce6c','#fff5c5','#ff9d80'][j%3];
    document.body.append(s);
    const at=(d,t,z)=>'translate('+(x+d*lado)+'px,'+(y+t)+'px) scale('+z+')';
    s.animate([{transform:at(-7,0,0)},{transform:at(12,-14,1),offset:.38},{transform:at(24+j*3,-34+j*3,0)}],{duration:490,delay:15*j,easing:'ease-out'}).finished.then(()=>s.remove());
  }
}
async function abrir(k,b) {
  if(ocupado||estado.aberta)return;
  origem=b;
  const a=b.querySelector('.back')?.getBoundingClientRect()||b.getBoundingClientRect();
  if(k) {
    if(!estado.filas[k].length)return;
    estado.ultima={k,i:estado.filas[k].pop()};
  }
  if(!estado.ultima)return;
  ocupado=true;
  estado.aberta=k?'nova':'rever';guardar();
  mostrar(!k);
  const r=carta.getBoundingClientRect();
  if(!reduce.matches) {
    const x=a.left+a.width/2-r.left-r.width/2,y=a.top+a.height/2-r.top-r.height/2;
    const ang=getComputedStyle(carta).getPropertyValue('--rot');
    await carta.animate([
      {transform:`translate(${x}px,${y}px) scale(${Math.min(1,a.width/r.width)}) rotate(${ang}) rotateY(-180deg)`},
      {transform:'translateY(-7px) scale(1.03) rotate(-2deg) rotateY(-85deg)',offset:.48},
      {transform:'scale(1.015) rotate(1deg) rotateY(6deg)',offset:.82},
      {transform:'none'}
    ],{duration:490,easing:'cubic-bezier(.2,.7,.3,1)'}).finished;
    celebrar(r);
  }
  ocupado=false;
}
async function fechar() {
  if(ocupado||!estado.aberta)return;
  ocupado=true;
  if(!reduce.matches)await carta.animate([{transform:'none'},{transform:'translateY(-12px) rotate(3deg)'},{transform:'translate(30%,45%) scale(.5) rotate(15deg) rotateY(150deg)',opacity:0}],{duration:310,easing:'ease-in'}).finished;
  estado.aberta=false;guardar();
  leitura.hidden=true;mesa.hidden=false;
  carta.replaceChildren();contagem();posicao(0);
  (origem?.disabled||!origem?$('#ultima'):origem).focus({preventScroll:true});
  ocupado=false;
}
function confirmar(titulo,detalhe,ok,fn) {
  if(ocupado||dialog.open)return;
  $('#pergunta').textContent=titulo;
  $('#detalhe').textContent=detalhe;
  $('#sim').textContent=ok;
  acao=fn;dialog.returnValue='';dialog.showModal();
}
dialog.onclose=()=>{if(dialog.returnValue==='ok')acao()};
$('#misturar').onclick=()=>confirmar('Reembaralhar tudo?','As 600 cartas voltam aos baralhos. Isso apaga o progresso e a última carta deste aparelho.','Reembaralhar',()=>{
  estado={...novoJogo(),umaPorVez:estado.umaPorVez};guardar();contagem();aviso('Baralhos embaralhados!');
  if(!reduce.matches)document.querySelectorAll('.deck').forEach((d,i)=>d.animate([{transform:'none'},{transform:'translateY(-14px) rotate(-5deg)'},{transform:'none'}],{duration:380,delay:i*80}));
});
$('#ultima').onclick=e=>abrir(null,e.currentTarget);
const pedirFechamento=()=>confirmar('Guardar a carta?','Você ainda poderá consultá-la em “Última carta” até puxar a próxima.','Guardar',fechar);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')&&estado.aberta&&$('#partida').hidden){e.preventDefault();pedirFechamento()}
});
const alcance=()=>trilho.clientWidth-puxador.offsetWidth-10;
function posicao(p,animar=false){
  puxador.style.transition=animar&&!reduce.matches?'transform .23s ease-out':'none';
  puxador.style.transform='translateX('+alcance()*p+'px)';
  trilho.querySelector('span').style.opacity=Math.max(0,1-p*3);
}
puxador.onpointerdown=e=>{
  if(ocupado||!e.isPrimary||e.button!==0)return;
  bloqueiaClick=false;
  toque={id:e.pointerId,x:e.clientX,p:0};
  puxador.setPointerCapture(e.pointerId);
};
puxador.onpointermove=e=>{
  if(toque?.id!==e.pointerId)return;
  toque.p=Math.max(0,Math.min(1,(e.clientX-toque.x)/alcance()));
  if(Math.abs(e.clientX-toque.x)>7)bloqueiaClick=true;
  posicao(toque.p);
};
function cancelar() {if(toque){toque=null;bloqueiaClick=true;posicao(0,true)}}
puxador.onpointercancel=puxador.onlostpointercapture=cancelar;
puxador.onpointerup=e=>{
  if(toque?.id!==e.pointerId)return;
  const p=toque.p;
  toque=null;
  if(p>=.91){bloqueiaClick=true;posicao(1);fechar()}
  else posicao(0,true);
};
puxador.onclick=e=>{if(!bloqueiaClick||e.detail===0)pedirFechamento()};
window.addEventListener('resize',()=>{cancelar();ajustar()});
document.fonts.ready.then(ajustar);
estado=recuperar();
umaPorVez.checked=!!estado.umaPorVez;
umaPorVez.onchange=()=>{
  estado.umaPorVez=umaPorVez.checked;
  guardar();
};
contagem();
if(estado.aberta)mostrar(estado.aberta==='rever');
document.body.classList.remove('retomando');
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>aviso('Sem cache offline nesta sessão.'));

// No iOS, o Safari não compartilha o armazenamento do app da Tela de Início.
function prepararInstalacao(){
  const botao=$('#instalar'), guia=$('#guia');
  const ipad=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const ios=ipad||/iPhone|iPod/.test(navigator.userAgent);
  const modoApp=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: fullscreen), (display-mode: window-controls-overlay)');
  const chave='jogodogugu:instalado-ios';
  let pedido=null, instalado=false, confirmado=false, verificacao=0;
  if(ios){
    if(ipad)$('#guia-titulo').textContent='Instalar no iPad';
    botao.setAttribute('aria-haspopup','dialog');
    botao.setAttribute('aria-controls','guia');
    try{confirmado=localStorage.getItem(chave)==='1'}catch{}
  }
  async function atualizar(){
    const vez=++verificacao;
    if(instalado||confirmado||modoApp.matches||navigator.standalone||(!ios&&!pedido)){
      botao.hidden=true;
      if(guia.open)guia.close('fechar');
      return;
    }
    let encontrado=false;
    if(navigator.getInstalledRelatedApps){
      try{encontrado=(await navigator.getInstalledRelatedApps()).some(a=>a.platform==='webapp')}catch{}
    }
    if(vez===verificacao)botao.hidden=encontrado;
  }
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    pedido=e;
    atualizar();
  });
  window.addEventListener('appinstalled',()=>{
    instalado=true;pedido=null;atualizar();
  });
  modoApp.addEventListener('change',atualizar);
  window.addEventListener('pageshow',atualizar);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)atualizar()});
  window.addEventListener('storage',e=>{
    if(ios&&e.key===chave){confirmado=e.newValue==='1';atualizar()}
  });
  guia.onclose=()=>{
    if(guia.returnValue!=='ocultar')return;
    confirmado=true;
    try{localStorage.setItem(chave,'1')}catch{}
    atualizar();
  };
  botao.onclick=async()=>{
    if(ios){guia.returnValue='';guia.showModal();return}
    if(!pedido)return;
    const atual=pedido;
    pedido=null;
    botao.hidden=true;
    try{
      await atual.prompt();
      if((await atual.userChoice).outcome==='accepted')instalado=true;
    }catch{aviso('Não foi possível iniciar a instalação. Tente pelo menu do navegador.')}
    atualizar();
  };
  atualizar();
}
prepararInstalacao();

$('#mesa .abrir-regras').onclick = () => {
  if (ocupado || $('dialog[open]')) return;
  const manual = $('#manual');
  for (const secao of manual.querySelectorAll('details')) secao.open = false;
  $('#regras').showModal();
  manual.scrollTop = 0;
};
