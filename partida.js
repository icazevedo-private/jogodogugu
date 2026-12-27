'use strict';
(() => {
  const {casas} = Trilha, fim=casas.length-1;
  const chave='jogodogugu:tabuleiro:1';
  const raiz=$('#partida'), painel=$('#turno'), mapa=$('#mapa');
  const times=['Coral','Azul'];
  const equipe=i=>'Equipe '+times[i];
  const dado=()=>1+Math.floor(Math.random()*6);
  const novo=()=>({fase:'inicio',vez:0,pos:[0,0],filas:novoJogo().filas,tempo:60});
  let jogo,intervalo,animando=false;
  try {
    const antigo=JSON.parse(localStorage.getItem(chave));
    if(antigo?.pos?.length===2 && antigo.pos.every(n=>casas[n]) && antigo.filas)jogo=antigo;
  } catch {}
  jogo ||= novo();
  const salvar=()=>{try{localStorage.setItem(chave,JSON.stringify(jogo))}catch{aviso('Partida disponível apenas nesta aba.')}};
  const atual=()=>casas[jogo.pos[jogo.vez]];
  const aberta=()=>jogo.fase==='jogando';
  const turno=()=>jogo.rodada;
  const cartaAtual=()=>baralhos[turno().deck][turno().i];
  const botao=(id,t,cls='principal')=>`<button data-acao="${id}" class="${cls}">${t}</button>`;
  const face=n=>`<span class="dado" aria-label="Dado ${n}" role="img">${[1,2,3,4,5,6,7,8,9].map(i=>'<i class="'+([[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n].includes(i)?'pinta':'')+'"></i>').join('')}</span>`;
  const peao=i=>`<svg viewBox="0 0 60 82" aria-hidden="true" class="peca p${i}"><ellipse cx="30" cy="70" rx="27" ry="10" fill="#101635" opacity=".4"/>
    <path d="M9 57Q16 52 20 31a16 16 0 1 1 20 0q4 21 11 26C69 80-9 80 9 57Z" fill="currentColor" stroke="#fff6d6" stroke-width="4"/>
    <path d="M36 8q16 17-3 24 2 23 10 26-6 8-34 3 14 16 41 5L37 31Q53 16 36 8" fill="#07143a" opacity=".34"/><circle cx="24" cy="14" r="5" fill="white" opacity=".78"/></svg>`;
  function situar(i,n,juntas){
    const {x,y,r}=casas[n],p=$('#peao'+i);
    p.classList.toggle('juntas',juntas);
    const d=juntas?(i?33:-33):0;
    p.style.left=(x+d*Math.cos(r*Math.PI/180))/14+'%';
    p.style.top=(y+(juntas?10:0)+d*Math.sin(r*Math.PI/180))/9.8+'%';
    p.classList.toggle('vez',jogo.vez===i&&jogo.fase!=='inicio');
  }
  function placar(){
    $('#placar').innerHTML=jogo.pos.map((n,i)=>`<div class="time ${jogo.vez===i&&jogo.fase!=='inicio'?'ativo':''}">${peao(i)}<div><b>${times[i]}</b><small>${n===0?'Início':n===fim?'Final':'Casa '+(n+1)}</small></div>${jogo.abertura?face(jogo.abertura[i]):''}</div>`).join('');
    jogo.pos.forEach((n,i)=>situar(i,n,jogo.pos[0]===jogo.pos[1]));
  }
  // A folha ocupa a tela inteira para mostrar o desenho sem revelar a resposta.
  const folha=$('#rascunho'), tela=$('#papel'), ctx=tela.getContext('2d');
  let riscos=[], caneta=null;
  function redesenhar(){
    const w=tela.clientWidth,h=tela.clientHeight;
    if(!w||!h)return;
    const densidade=Math.min(3,window.devicePixelRatio||1);
    tela.width=w*densidade;tela.height=h*densidade;
    const escala=Math.min(w,h)/300;
    ctx.translate(tela.width/2,tela.height/2);
    ctx.scale(densidade*escala,densidade*escala);
    ctx.strokeStyle='#182653';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3;
    for(const risco of riscos){
      ctx.beginPath();
      ctx.moveTo(risco[0][0]-.01,risco[0][1]);
      for(const p of risco)ctx.lineTo(...p);
      ctx.stroke();
    }
    $('#apagar').disabled=!riscos.length;
  }
  function ponto(e){
    const a=tela.getBoundingClientRect(),escala=300/Math.min(a.width,a.height);
    return [(e.clientX-a.left-a.width/2)*escala,(e.clientY-a.top-a.height/2)*escala];
  }
  tela.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    tela.setPointerCapture(e.pointerId);caneta=e.pointerId;
    riscos.push([ponto(e)]);redesenhar();
  };
  tela.onpointermove=e=>{
    if(e.pointerId!==caneta)return;
    const risco=riscos.at(-1);
    ctx.beginPath();ctx.moveTo(...risco.at(-1));
    risco.push(ponto(e));ctx.lineTo(...risco.at(-1));ctx.stroke();
  };
  tela.onlostpointercapture=()=>{caneta=null};
  $('#apagar').onclick=()=>{riscos.pop();redesenhar()};
  function desenhar(){
    folha.showModal();
    $('#tempo-folha').textContent=$('#segundos')?.textContent||'';
    redesenhar();
  }
  window.addEventListener('resize',()=>{if(folha.open)redesenhar()});
  function navegar(){
    if(folha.open)folha.close();
    if(lupa.open)lupa.close();
    const ativo=location.hash==='#tabuleiro';
    document.body.classList.toggle('com-tabuleiro',ativo);
    raiz.hidden=!ativo;
    clearInterval(intervalo);
    if(ativo){
      if(!mapa.firstChild){
        mapa.innerHTML=Trilha.svg()+[0,1].map(i=>`<span class="peao" id="peao${i}">${peao(i)}</span>`).join('');
      }
      pintar();
    }else ajustar();
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',navegar);
  const lupa=$('#lupa');
  mapa.onclick=()=>{
    if(animando)return;
    $('#ampliado').append(mapa);
    lupa.showModal();
    mapa.setAttribute('aria-label','Fechar tabuleiro ampliado');
    mapa.onclick=()=>lupa.close();
  };
  const ampliar=mapa.onclick;
  lupa.onclose=()=>{
    $('#jogo').append(mapa);
    mapa.onclick=ampliar;
    mapa.setAttribute('aria-label','Ampliar tabuleiro');
    mapa.focus({preventScroll:true});
  };
  function reiniciar(){
    confirmar('Nova partida?','As duas equipes voltam ao início. O histórico do modo só de cartas fica preservado.','Recomeçar',()=>{
      const tempo=jogo.tempo;
      riscos=[];jogo=novo();jogo.tempo=tempo;atualizar();
    });
  }
  $('#reiniciar').onclick=reiniciar;
  $('#voltar').onclick=e=>{
    if(aberta()){
      e.preventDefault();
      confirmar('Voltar às cartas?', 'A partida fica salva. Se a ampulheta estiver rodando, o tempo continua contando.', 'Voltar',()=>location.hash='mesa');
    }
  };
  function atualizar(){
    salvar();
    if(!raiz.hidden){pintar();if(!aberta())window.scrollTo(0,0)}
  }
  function pintar(){
    clearInterval(intervalo);
    $('#reiniciar').hidden=jogo.fase==='inicio'||jogo.fase==='fim';
    placar();
    let titulo='',miolo='',chamada='Vez da '+equipe(jogo.vez);
    const r=turno(), c=atual(), final=jogo.pos[jogo.vez]===fim;
    if(jogo.fase==='inicio'){
      chamada='Duas equipes';
      titulo='Quem começa?';
      miolo=`<p>Separem lápis e papel para as disputas de desenho. Cada equipe joga um dado. Começa quem tirar o maior número.</p>
        <label>Tempo por jogada <select id="tempo">${[30,60,90,120,0].map(t=>`<option value="${t}" ${t===jogo.tempo?'selected':''}>${t?t+' s':'Sem limite'}</option>`).join('')}</select></label>`;
      if(jogo.abertura)miolo+='<p>Empate! Joguem de novo.</p>';
      miolo+=botao('sortear','Rolar os dois dados');
    }else if(jogo.fase==='vez'){
      titulo=final?'Último desenho':c.nome;
      if(jogo.abertura)chamada=equipe(jogo.vez)+' começa';
      if(jogo.anterior)miolo+=`<p class="resumo">${jogo.anterior.texto}</p>`;
      if(c.k==='L'||c.k==='X'){
        miolo+=`<p>${equipe(c.k==='X'?1-jogo.vez:jogo.vez)}, escolham a prova da vez.</p>`+botao('mimica','Mímica')+botao('desenho','Desenho','secundario');
      }else if(c.k==='I'){
        miolo+='<p>Sem dado. Entregue o aparelho a quem vai ler as pistas na '+equipe(1-jogo.vez)+'.</p>'+botao('dicas','Puxar carta de Dicas');
      }else{
        miolo+=`<p>${final?'Acertem este desenho para vencer. O dado escolhe o item.':'O dado escolhe o item da carta e quantas casas valem o acerto.'}</p>`+botao(c.k==='M'?'mimica':'desenho','Jogar o dado');
      }
      if(jogo.anterior)miolo+=botao('desfazer','Desfazer última jogada','simples');
    }else if(jogo.fase==='fim'){
      chamada='Fim de jogo';
      titulo=equipe(jogo.vez)+' venceu!';
      miolo='<p>O último desenho foi adivinhado. Bom jogo!</p>'+botao('novo','Jogar de novo')+botao('desfazer','Desfazer última jogada','simples');
    }else{
      const card=cartaAtual(), dicas=r.deck==='dicas';
      const duelo=card.asteriscos?.includes(r.dado);
      if(!aberta()){
        titulo=dicas?'Dicas':nomes[r.deck];
        miolo=(dicas?'':face(r.dado))+`<p>${dicas?'Só quem vai ler as dicas deve ver a carta. Anuncie a categoria ao revelar.':duelo?'✳ Disputa! Mostre a palavra a um desenhista de cada equipe. Os dois desenham no papel ao mesmo tempo.':r.deck==='mimica'?'Avise a equipe que a mímica é de '+card.tipo.toLowerCase()+'. Só quem vai fazer a mímica deve ver o título.':'Só quem vai desenhar deve ver a palavra.'}</p>`+botao('revelar',jogo.tempo?'Revelar e iniciar tempo':'Revelar carta');
      }else{
        chamada=duelo?'Disputa de desenho':nomes[r.deck]+' · '+(dicas?'Dica '+r.usadas+' de 6':'Item '+r.dado);
        titulo=dicas?card.tipo:card.tipo==='Desenho'?'Desenho':card.tipo;
        miolo=`<div class="segredo"><strong>${dicas?card.resposta:card.itens[r.dado-1]}</strong>${dicas?'<p>'+card.itens[r.usadas-1]+'</p>':''}</div>`;
        if(jogo.tempo)miolo+='<div class="ampulheta"><span id="segundos"></span><progress aria-label="Tempo restante" id="progresso" max="'+jogo.tempo+'"></progress></div>';
        if(r.deck==='desenho'&&!duelo)miolo+=botao('papel','Desenhar na tela','secundario');
        if(dicas&&r.usadas<6)miolo+=botao('dica','Ler próxima dica','secundario');
        if(duelo)miolo+='<p>Quem acertou primeiro?</p><div class="duelo">'+botao('0','Coral')+botao('1','Azul')+'</div>';
        else miolo+=botao(String(jogo.vez),'Acertou'+(final?'':' · +'+(dicas?7-r.usadas:r.dado)));
        miolo+=botao('errou',duelo?'Ninguém acertou':'Não acertou','secundario');
      }
    }
    painel.innerHTML=`<div class="chamada">${chamada}</div><h3>${titulo}</h3>${miolo}`;
    if(aberta()&&jogo.tempo){intervalo=setInterval(tick,250);tick()}
  }
  function tick(){
    const falta=Math.max(0,Math.ceil((turno().limite-Date.now())/1000));
    $('#segundos').textContent=falta?Math.floor(falta/60)+':'+String(falta%60).padStart(2,'0'):'Tempo esgotado';
    $('#progresso').value=falta;
    if(folha.open)$('#tempo-folha').textContent=$('#segundos').textContent;
    if(!falta){
      clearInterval(intervalo);
      const b=$('[data-acao="dica"]');if(b)b.disabled=true;
    }
  }
  function puxar(deck){
    riscos=[];
    let fila=jogo.filas[deck];
    if(!fila.length)fila=jogo.filas[deck]=embaralhar(baralhos[deck]);
    jogo.rodada={deck,i:fila.pop(),dado:deck==='dicas'?null:dado(),usadas:1};
    jogo.abertura=null;
    jogo.anterior=null;
    jogo.fase='preparar';atualizar();
  }
  function resolver(ganhou){
    const r=turno(), passo=r.dado||7-r.usadas;
    const n=jogo.pos[ganhou],destino=Math.min(fim,n+passo);
    const vence=ganhou>=0&&n===fim&&r.deck==='desenho';
    const texto=ganhou<0?'Nenhum peão avançou.':vence?equipe(ganhou)+' venceu!':equipe(ganhou)+' avançou '+(destino-n)+(destino-n===1?' casa.':' casas.');
    const detalhe=ganhou<0?'Os peões permanecem no lugar.':vence?'O último desenho encerra a partida.':equipe(ganhou)+' vai para '+(destino===fim?'o último desenho.':'a casa '+(destino+1)+' · '+casas[destino].nome+'.');
    confirmar(ganhou<0?'Sem acerto?':equipe(ganhou)+' acertou?',detalhe,'Confirmar',async()=>{
      jogo.anterior={pos:[...jogo.pos],vez:jogo.vez,rodada:r,texto};
      jogo.fase=vence?'fim':'vez';
      jogo.vez=vence?ganhou:1-jogo.vez;
      if(ganhou>=0)jogo.pos[ganhou]=destino;
      jogo.rodada=null;
      atualizar();
      if(!raiz.hidden&&!reduce.matches&&ganhou>=0){
        animando=true;
        raiz.inert=true;
        for(let j=n;j<=destino;j++){
          situar(ganhou,j,j===jogo.pos[1-ganhou]);
          await new Promise(ok=>setTimeout(ok,170));
        }
        raiz.inert=false;animando=false;
        if(vence)celebrar(painel.getBoundingClientRect());
      }
    });
  }
  painel.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||animando||dialog.open||b.disabled)return;
    const a=b.dataset.acao;
    if(a==='sortear'){
      jogo.tempo=Number($('#tempo').value);
      const [x,y]=jogo.abertura=[dado(),dado()];
      if(x!==y){jogo.fase='vez';jogo.vez=Number(y>x)}
      atualizar();
    }else if(a==='novo')reiniciar();
    else if(a==='desfazer'){
      confirmar('Desfazer a jogada?','Os peões voltarão às casas anteriores. A mesma carta voltará à mesa com o tempo reiniciado.','Desfazer',()=>{
        const {pos,vez,rodada}=jogo.anterior;
        Object.assign(jogo,{pos,vez,rodada,anterior:null,fase:'preparar'});
        riscos=[];rodada.usadas=1;atualizar();
      });
    }else if(jogo.fase==='vez')puxar(a);
    else if(a==='revelar'){
      jogo.fase='jogando';turno().limite=Date.now()+jogo.tempo*1000;atualizar();
    }else if(a==='papel')desenhar();
    else if(a==='dica'){
      if(turno().usadas<6&&(!jogo.tempo||Date.now()<turno().limite)){turno().usadas++;atualizar()}
    }else if(aberta())resolver(a==='errou'?-1:Number(a));
  };
  navegar();
})();
