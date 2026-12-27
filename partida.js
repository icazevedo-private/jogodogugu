'use strict';
(() => {
  // Posição 0 fica ao lado da trilha. A primeira Mímica conta como casa 1.
  const casas=[{...Trilha.casas[0],x:384,y:881},...Trilha.casas];
  const fim=Trilha.casas.length, padrao=90;
  const duracao=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  const chave='jogodogugu:tabuleiro:1';
  const raiz=$('#partida'), painel=$('#turno'), mapa=$('#mapa');
  const times=['Coral','Azul'];
  const equipe=i=>'Equipe '+times[i];
  const dado=()=>1+Math.floor(Math.random()*6);
  function rolarDado(){
    tocarDados();
    queueMicrotask(()=>raiz.querySelectorAll('.dado').forEach(el=>el.classList.add('rolando')));
    return dado();
  }
  const provaDaVez=()=>Trilha.prova(jogo.pos[jogo.vez]);
  // Os índices desenhados no SVG começam em zero. Na partida o zero é a largada.
  function marcarDestino(numero){
    const alvo=mapa.querySelector('.alvo');
    if(alvo && Number(alvo.dataset.numero)===numero)return;
    alvo?.remove();
    mapa.querySelector('.destino')?.classList.remove('destino');
    if(!numero)return;
    const {d,x,y,r}=casas[numero];
    mapa.querySelector(`[data-casa="${numero-1}"]`).classList.add('destino');
    mapa.querySelector('svg').insertAdjacentHTML('beforeend',`
      <g class="alvo" data-numero="${numero}" aria-hidden="true" fill="none" stroke="#161a41" stroke-linejoin="round">
        <path d="${d}" stroke-width="17"/>
        <path d="${d}" stroke="#ffdf43" stroke-width="9"/>
        <g transform="translate(${x} ${y}) rotate(${r})">
          <path class="seta" d="M72 0L107 -32V-15H135V15H107V32Z" fill="#ffdf43" stroke-width="7"/>
        </g>
      </g>`);
  }
  function resultado(valor,numero){
    const final=jogo.pos[jogo.vez]===fim;
    const texto=final?'Último desenho':`Casa ${numero}`;
    return `<div class="resultado">${face(valor)}<div><small>${final?'Para vencer':'Destino se acertar'}</small><b>${texto}</b></div></div>`;
  }
  const novo=()=>({versao:4,fase:'inicio',vez:0,pos:[0,0],filas:novoJogo().filas,tempo:padrao});
  let jogo,intervalo,animando=false;
  try {
    const antigo=JSON.parse(localStorage.getItem(chave));
    // Preservar a casa física das equipes que já andaram na versão anterior.
    if(antigo && !antigo.versao){
      for(const estado of [antigo,antigo.anterior]){
        if(estado)estado.pos=estado.pos.map(n=>n===0?0:n+1);
      }
      if(antigo.fase==='inicio')antigo.tempo=padrao;
      antigo.versao=2;
    }
    if(antigo?.pos?.length===2 && antigo.pos.every(n=>casas[n]) && antigo.filas)jogo=antigo;
  } catch {}
  jogo ||= novo();
  const salvar=()=>{try{localStorage.setItem(chave,JSON.stringify(jogo))}catch{aviso('Partida disponível apenas nesta aba.')}};
  const aberta=()=>jogo.fase==='previa'||jogo.fase==='jogando';
  const contando=()=>jogo.fase==='jogando'&&jogo.tempo>0;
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
    p.classList.toggle('largada',n===0);
    const d=juntas?(i?33:-33):0;
    p.style.left=(x+d*Math.cos(r*Math.PI/180))/14+'%';
    p.style.top=(y+(juntas?10:0)+d*Math.sin(r*Math.PI/180))/9.8+'%';
    p.classList.toggle('vez',jogo.vez===i&&jogo.fase!=='inicio');
  }
  function placar(){
    $('#placar').innerHTML=jogo.pos.map((n,i)=>`<div class="time ${jogo.vez===i&&jogo.fase!=='inicio'?'ativo':''}">${peao(i)}<div><b>${times[i]}</b><small>${n===0?'Largada':n===fim?'Final · 40':'Casa '+n}</small></div>${jogo.abertura?face(jogo.abertura[i]):''}</div>`).join('');
    jogo.pos.forEach((n,i)=>situar(i,n,jogo.pos[0]===jogo.pos[1]));
  }
  // A folha ocupa a tela inteira para mostrar o desenho sem revelar a resposta.
  const folha=$('#rascunho'), tela=$('#papel'), ctx=tela.getContext('2d');
  let riscos=[], apagados=null, caneta=null;
  function zerarQuadro(){
    riscos=[];apagados=null;caneta=null;
  }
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
    $('#limpar').disabled=!riscos.length;
    $('#apagar').disabled=!riscos.length&&!apagados;
    $('#apagar').textContent=apagados&&!riscos.length?'Desfazer limpeza':'Desfazer traço';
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
  $('#apagar').onclick=()=>{
    if(riscos.length)riscos.pop();
    else if(apagados){riscos=apagados;apagados=null}
    redesenhar();
  };
  $('#limpar').onclick=()=>{
    if(!riscos.length)return;
    apagados=riscos;riscos=[];caneta=null;redesenhar();
  };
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
    if(ativo){
      carregarDados();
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
      zerarQuadro();jogo=novo();atualizar();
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
    else clearInterval(intervalo);
  }
  function pintar(){
    clearInterval(intervalo);
    $('#reiniciar').hidden=jogo.fase==='inicio'||jogo.fase==='fim';
    placar();
    let titulo='',miolo='',chamada='Vez da '+equipe(jogo.vez);
    const r=turno(), valor=jogo.sorteio??r?.dado;
    const prova=provaDaVez(), posicao=jogo.pos[jogo.vez];
    const final=posicao===fim;
    const alvo=valor&&r?.deck!=='dicas'&&!final?Trilha.destino(posicao,valor):null;
    marcarDestino(alvo);
    const jogador=equipe(jogo.vez), rival=equipe(1-jogo.vez);
    const escolha=prova.k==='X'?rival:jogador;
    if(jogo.fase==='inicio'){
      chamada='Duas equipes';
      titulo='Quem começa?';
      miolo=`<p>Separem lápis e papel para as disputas de desenho. Cada equipe joga um dado. Começa quem tirar o maior número.</p>
        <label>Tempo por jogada <select id="tempo">${[30,60,90,120,0].map(t=>`<option value="${t}" ${t===jogo.tempo?'selected':''}>${t?duracao(t):'Sem limite'}</option>`).join('')}</select></label>`;
      if(jogo.abertura)miolo+='<p>Empate! Joguem de novo.</p>';
      miolo+=botao('sortear','Rolar os dois dados');
    }else if(jogo.fase==='vez'){
      titulo=final?'Último desenho':prova.nome;
      if(jogo.abertura)chamada=equipe(jogo.vez)+' começa';
      if(jogo.anterior)miolo+=`<p class="resumo">${jogo.anterior.texto}</p>`;
      if(prova.k==='I'){
        miolo+=`<p>Sem dado. Passe o aparelho à <b>${rival}</b> para ler as dicas. Só a pessoa da vez na ${jogador} pode adivinhar.</p>`+botao('dicas','Puxar carta de Dicas');
      }else{
        const instrucao=prova.k==='L'?'A sua equipe escolhe entre Mímica e Desenho.':
          prova.k==='X'?'A '+rival+' escolhe a prova para a '+jogador+'.':
          final?'O dado escolhe o item. Acertem este desenho para vencer.':
          posicao===0?'A partida começa com Mímica. O dado indica o item e quantas casas vale o acerto.':
          'O dado indica o item da carta e quantas casas vale o acerto.';
        miolo+='<p>'+instrucao+'</p>'+botao('rolar','Jogar o dado');
      }
      if(jogo.anterior)miolo+=botao('desfazer','Desfazer última jogada','simples');
    }else if(jogo.fase==='escolher'){
      chamada=prova.nome+' · Dado '+jogo.sorteio;
      titulo=escolha+' escolhe';
      miolo=resultado(valor,alvo)+(prova.k==='X'
        ? `<p>Passe o aparelho à <b>${rival}</b>. Qual prova a ${jogador} vai fazer?</p>`
        : `<p>A ${jogador} escolhe e joga. Qual prova vocês querem fazer?</p>`);
      miolo+=botao('mimica','Mímica')+botao('desenho','Desenho','secundario');
    }else if(jogo.fase==='fim'){
      chamada='Fim de jogo';
      titulo=equipe(jogo.vez)+' venceu!';
      miolo='<p>O último desenho foi adivinhado. Bom jogo!</p>'+botao('novo','Jogar de novo')+botao('desfazer','Desfazer última jogada','simples');
    }else{
      const card=cartaAtual(), dicas=r.deck==='dicas';
      const duelo=card.asteriscos?.includes(r.dado);
      if(dicas)chamada=rival+' lê';
      if(!aberta()){
        titulo=duelo?'':final?'Último desenho':nomes[r.deck];
        if(prova.k==='X')miolo+=`<p>A ${rival} escolheu ${nomes[r.deck]}. <b>Devolva o aparelho à ${jogador}.</b></p>`;
        miolo+=(dicas?'':resultado(valor,alvo))+`<p>${dicas?'Passe o aparelho à '+rival+'. Só quem lê vê a resposta. A pessoa da vez na '+jogador+' responde sozinha. Quanto menos dicas usar, mais casas avança.':duelo?'Escolham um desenhista de cada equipe. Os dois devem ver a mesma palavra antes de começar.':r.deck==='mimica'?'Avise a equipe que a mímica é de '+card.tipo.toLowerCase()+'. Só quem vai fazer a mímica deve ver o título.':'Só quem vai desenhar deve ver a palavra.'}</p>`+botao('revelar','Revelar carta');
      }else{
        const previa=jogo.fase==='previa';
        chamada=dicas?rival+' lê · '+times[jogo.vez]+' responde':nomes[r.deck]+' · Item '+r.dado;
        miolo=dicas? `<article class="segredo pistas">
          <header>${card.tipo.toUpperCase()}</header><small>Resposta · não leia em voz alta</small>
          <strong>${card.resposta}</strong>
          ${previa?'':`<p><b>Dica ${r.usadas} de 6</b>${card.itens[r.usadas-1]}</p>`}
          </article>`:frente(card,r.dado);
        if(previa){
          if(dicas)miolo+=`<p>Anuncie apenas “${card.tipo}”. A pessoa da vez tem um palpite por dica, sem ajuda da equipe.</p>`;
          miolo+=botao('iniciar',jogo.tempo?'Iniciar tempo · '+duracao(jogo.tempo):'Mostrar primeira dica');
          if(r.deck==='desenho'&&!duelo)miolo+=botao('iniciar-papel','Iniciar e desenhar na tela','secundario');
        }else{
          if(jogo.tempo)miolo+='<div class="ampulheta"><span id="segundos" role="timer"></span><progress aria-label="Tempo restante" id="progresso" max="'+jogo.tempo+'"></progress></div>';
          if(r.deck==='desenho'&&!duelo)miolo+=botao('papel','Desenhar na tela','secundario');
          if(dicas&&r.usadas<6)miolo+=botao('dica','Ler dica '+(r.usadas+1)+' de 6','secundario');
          if(duelo)miolo+='<p>Quem acertou primeiro?</p><div class="duelo">'+botao('0','Coral')+botao('1','Azul')+'</div>';
          else miolo+=botao(String(jogo.vez),(dicas?times[jogo.vez]+' acertou':'Acertou')+(final?'':' · +'+Math.min(passos(r),fim-jogo.pos[jogo.vez])));
          miolo+=botao('errou',duelo?'Ninguém acertou':dicas?'Encerrar sem acerto':'Não acertou','secundario');
        }
      }
      if(duelo)miolo=`<div class="disputa" role="status">${estrela}<div><b>Disputa de desenho</b><span>As duas equipes desenham ao mesmo tempo, no papel.</span></div></div>`+miolo;
    }
    painel.innerHTML=`<div class="chamada">${chamada}</div>${titulo?'<h3>'+titulo+'</h3>':''}${miolo}`;
    if(contando()){intervalo=setInterval(tick,150);tick()}
  }
  const estrela='<svg class="sinal" role="img" aria-label="Asterisco"><use href="#asterisco"/></svg>';
  function frente(card,numero){
    const itens=card.itens.map((texto,i)=>{
      const visivel=numero===i+1;
      const marca=card.asteriscos?.includes(i+1)?estrela:'';
      return `<div class="linha ${visivel?'sorteada':'oculta'}" ${visivel?'':'inert aria-hidden="true"'}>
        <b>${i+1} •</b><span>${texto.toLocaleUpperCase('pt-BR')}</span>${marca}</div>`;
    }).join('');
    return `<article class="segredo frente-sorteada"><header>${card.tipo.toLocaleUpperCase('pt-BR')}</header>${itens}<footer>${card.numero}</footer></article>`;
  }
  // Só virar ao revelar. Retomar uma partida ou pedir outra dica mantém a frente.
  function virarCarta(deck){
    const frente=painel.querySelector('.segredo');
    if(reduce.matches||!frente?.animate)return;
    const giro=document.createElement('div');
    giro.className='virando '+deck;
    giro.innerHTML=verso(deck,'tabuleiro');
    frente.replaceWith(giro);
    giro.append(frente);
    const animacao=giro.animate([
      {transform:'perspective(1050px) translateY(14px) scale(.83) rotate(-5deg) rotateY(-180deg)'},
      {transform:'perspective(1050px) translateY(-5px) scale(.97) rotate(-3deg) rotateY(-158deg)',offset:.24},
      {transform:'perspective(1050px) translateY(-10px) scale(1.03) rotate(1deg) rotateY(-90deg)',offset:.5},
      {transform:'perspective(1050px) translateY(-2px) scale(1.01) rotate(1deg) rotateY(5deg)',offset:.86},
      {transform:'perspective(1050px) translateY(0) scale(1) rotate(0deg) rotateY(0deg)'}
    ],{duration:610,easing:'ease-in-out'});
    animacao.finished.then(()=>giro.replaceWith(frente),()=>giro.replaceWith(frente));
  }
  // O primeiro gesto de cada partida libera o áudio para o dado e a ampulheta.
  let som;
  function prepararSom(){
    try{
      const Contexto=window.AudioContext||window.webkitAudioContext;
      if(!Contexto)return;
      som ||= new Contexto();
      if(som.state!=='running')som.resume().catch(()=>{});
    }catch{} // O cronômetro e o aviso visual funcionam sem áudio.
  }
  // Carregue o arquivo inteiro para evitar requisições parciais de mídia no PWA.
  const audioDados=new Audio();
  audioDados.preload='auto';
  let arquivoDados,fonteLocal,execucao=0;
  function carregarDados(){
    arquivoDados??=fetch('dados.mp3').then(resposta=>{
      if(!resposta.ok)throw Error();
      return resposta.arrayBuffer();
    }).then(bytes=>{
      fonteLocal=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
      if(!audioDados.src)audioDados.src=fonteLocal;
      return bytes;
    }).catch(()=>{arquivoDados=null;return null});
    return arquivoDados;
  }
  async function tocarDados(){
    const id=++execucao;
    try{
      if(navigator.audioSession)navigator.audioSession.type='playback';
    }catch{}
    prepararSom();
    try{
      // O play precisa ser chamado no toque, antes do primeiro await.
      if(audioDados.error||!audioDados.src)audioDados.src=fonteLocal||'dados.mp3';
      if(audioDados.readyState)audioDados.currentTime=0;
      await audioDados.play();
    }catch{
      if(id!==execucao)return;
      try{
        const bytes=await carregarDados();
        if(!bytes||!som||som.state!=='running')throw Error();
        const buffer=await som.decodeAudioData(bytes.slice(0));
        if(id!==execucao||raiz.hidden)return;
        const fonte=som.createBufferSource();
        fonte.buffer=buffer;
        fonte.connect(som.destination);
        fonte.start();
      }catch{
        if(id===execucao)aviso('Não foi possível tocar os dados. Toque em “Testar som” para tentar de novo.');
      }
    }
  }
  $('#teste-som').onclick=()=>{
    aviso('Se não ouvir os dados, confira o volume de mídia e a saída de áudio.');
    tocarDados();
  };
  document.addEventListener('pointerup',()=>{
    if(contando()&&!turno().avisada&&som?.state!=='running')prepararSom();
  });
  function apitar(){
    if(!som||som.state!=='running')return;
    const agora=som.currentTime;
    for(let i=0;i<3;i++){
      const inicio=agora+i*.26, bip=som.createOscillator(),volume=som.createGain();
      bip.frequency.value=880;
      volume.gain.setValueAtTime(0,inicio);
      volume.gain.linearRampToValueAtTime(.22,inicio+.012);
      volume.gain.setValueAtTime(.22,inicio+.13);
      volume.gain.linearRampToValueAtTime(0,inicio+.18);
      bip.connect(volume).connect(som.destination);
      bip.start(inicio);
      bip.stop(inicio+.19);
    }
  }
  function tick(){
    if(!contando())return;
    const r=turno(),restante=r.limite-Date.now();
    const falta=Math.max(0,Math.ceil(restante/1000));
    const texto=falta?duracao(falta):'Tempo esgotado';
    const contador=$('#segundos');
    if(contador.textContent!==texto)contador.textContent=texto;
    $('#progresso').value=falta;
    if(folha.open)$('#tempo-folha').textContent=texto;
    if(!falta){
      clearInterval(intervalo);
      contador.parentElement.classList.add('esgotado');
      const b=$('[data-acao="dica"]');if(b)b.disabled=true;
      if(!r.avisada){
        r.avisada=true;salvar();
        if(restante>-3000)apitar();
      }
    }
  }
  function definirProva(valor,escolhida){
    const deck=provaDaVez().deck??escolhida;
    jogo.abertura=null;
    jogo.anterior=null;
    jogo.rodada=null;
    if(!deck){
      jogo.sorteio=valor;
      jogo.fase='escolher';
      return;
    }
    zerarQuadro();
    let fila=jogo.filas[deck];
    if(!fila.length)fila=jogo.filas[deck]=embaralhar(baralhos[deck]);
    jogo.rodada={deck,i:fila.pop(),dado:deck==='dicas'?null:valor,usadas:1};
    delete jogo.sorteio;
    jogo.fase='preparar';
  }
  function migrarRodada(){
    if(jogo.versao>=4)return;
    // A v3 selecionava pela casa de destino. Só recalcular antes de revelar.
    if(jogo.versao===3){
      const r=turno();
      if(jogo.fase==='preparar'&&r?.dado){
        jogo.filas[r.deck].push(r.i);
        definirProva(r.dado);
      }else if(jogo.fase==='escolher'){
        definirProva(jogo.sorteio);
      }
    }
    jogo.versao=4;
    salvar();
  }
  const passos=r=>r.deck==='dicas'?7-r.usadas:r.dado;
  function resolver(ganhou){
    const r=turno(), passo=passos(r);
    const n=ganhou<0?0:jogo.pos[ganhou],destino=ganhou<0?0:Trilha.destino(n,passo);
    const vence=ganhou>=0&&n===fim&&r.deck==='desenho';
    const texto=ganhou<0?'Nenhum peão avançou.':vence?equipe(ganhou)+' venceu!':equipe(ganhou)+' avançou '+(destino-n)+(destino-n===1?' casa.':' casas.');
    const detalhe=ganhou<0?'Os peões permanecem no lugar.':vence?'O último desenho encerra a partida.':equipe(ganhou)+' vai para '+(destino===fim?'o último desenho.':'a casa '+destino+' · '+casas[destino].nome+'.');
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
      const [x,y]=jogo.abertura=[rolarDado(),dado()];
      if(x!==y){jogo.fase='vez';jogo.vez=Number(y>x)}
      atualizar();
    }else if(a==='novo')reiniciar();
    else if(a==='desfazer'){
      confirmar('Desfazer a jogada?','Os peões voltarão às casas anteriores. A mesma carta voltará à mesa com o tempo reiniciado.','Desfazer',()=>{
        const {pos,vez,rodada}=jogo.anterior;
        Object.assign(jogo,{pos,vez,rodada,anterior:null,fase:'preparar'});
        zerarQuadro();rodada.usadas=1;delete rodada.limite;delete rodada.avisada;atualizar();
      });
    }else if(jogo.fase==='vez'&&(a==='rolar'||a==='dicas')){
      definirProva(provaDaVez().k==='I'?null:rolarDado());
      atualizar();
    }else if(jogo.fase==='escolher'&&(a==='mimica'||a==='desenho')){
      definirProva(jogo.sorteio,a);
      atualizar();
    }
    else if(a==='revelar'){
      jogo.fase=(jogo.tempo||turno().deck==='dicas')?'previa':'jogando';
      atualizar();
      virarCarta(turno().deck);
    }else if((a==='iniciar'||a==='iniciar-papel')&&jogo.fase==='previa'){
      if(jogo.tempo){
        prepararSom();
        turno().limite=Date.now()+jogo.tempo*1000;
      }
      jogo.fase='jogando';
      atualizar();
      if(a==='iniciar-papel')desenhar();
    }else if(a==='papel')desenhar();
    else if(a==='dica'){
      if(turno().usadas<6&&(!jogo.tempo||Date.now()<turno().limite)){turno().usadas++;atualizar()}
    }else if(jogo.fase==='jogando'&&['0','1','errou'].includes(a))resolver(a==='errou'?-1:Number(a));
  };
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&contando()&&$('#segundos'))tick();
  });
  migrarRodada();
  navegar();
})();
