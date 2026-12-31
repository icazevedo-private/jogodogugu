'use strict';
(() => {
  // A numeração da partida vai de 1 (Início) até 40 (Final).
  const casas=[null,...Trilha.casas];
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
  function resultado(valor){
    return `<div class="resultado">${face(valor)}<b>Item ${valor}</b></div>`;
  }
  const novo=()=>({versao:5,fase:'inicio',vez:0,pos:[1,1],filas:novoJogo().filas,tempo:padrao});
  let jogo,intervalo,animando=false;
  try {
    const antigo=JSON.parse(localStorage.getItem(chave));
    // Preservar a casa física das equipes que já andaram na versão anterior.
    if(antigo && (!antigo.versao||antigo.versao<5)){
      for(const estado of [antigo,antigo.anterior]){
        if(estado)estado.pos=estado.pos.map(n=>!antigo.versao?n+1:n===0?1:n);
      }
      if(!antigo.versao){
        if(antigo.fase==='inicio')antigo.tempo=padrao;
        antigo.versao=2;
      }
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
  function situar(i,n,juntas,vez){
    const {x,y,r}=casas[n],p=$('#peao'+i);
    p.classList.toggle('juntas',juntas);
    const d=juntas?(i?33:-33):0;
    // A trilha usa coordenadas de 1400 × 980. Cada 14 unidades valem 1% da largura.
    const px=x+d*Math.cos(r*Math.PI/180), py=y+(juntas?10:0)+d*Math.sin(r*Math.PI/180);
    if(CSS.supports('translate','1cqw 1cqw'))p.style.translate=px/14+'cqw '+py/14+'cqw';
    else{
      p.style.left=px/14+'%';
      p.style.top=py/9.8+'%';
    }
    p.classList.toggle('vez',vez===i&&jogo.fase!=='inicio');
  }
  function placar(pos=jogo.pos,vez=jogo.vez){
    $('#placar').innerHTML=pos.map((n,i)=>`<div class="time ${vez===i&&jogo.fase!=='inicio'?'ativo':''}">${peao(i)}<div><b>${times[i]}</b><small>${n===1?'Início · 1':n===fim?'Final · 40':'Casa '+n}</small></div>${jogo.abertura?face(jogo.abertura[i]):''}</div>`).join('');
    pos.forEach((n,i)=>situar(i,n,pos[0]===pos[1],vez));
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
      pararAlarme();zerarQuadro();jogo=novo();atualizar();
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
    $('#teste-som').hidden=jogo.fase!=='inicio';
    $('#reiniciar').hidden=jogo.fase==='inicio'||jogo.fase==='fim';
    placar();
    let titulo='',miolo='',chamada='Vez da '+equipe(jogo.vez);
    const r=turno(), valor=jogo.sorteio??r?.dado;
    const prova=provaDaVez(), final=jogo.pos[jogo.vez]===fim;
    const jogador=equipe(jogo.vez), rival=equipe(1-jogo.vez);
    const escolha=prova.k==='X'?rival:jogador;
    if(jogo.fase==='inicio'){
      chamada='Duas equipes';
      titulo='Quem começa?';
      miolo=`<p>Cada equipe rola um dado.<br>Começa quem tirar o maior número.</p>
        <label>Tempo por jogada <select id="tempo">${[30,60,90,120,0].map(t=>`<option value="${t}" ${t===jogo.tempo?'selected':''}>${t?duracao(t):'Sem limite'}</option>`).join('')}</select></label>`;
      if(jogo.abertura)miolo+='<p>Empate! Joguem de novo.</p>';
      miolo+=botao('sortear','Rolar os dois dados');
    }else if(jogo.fase==='vez'){
      titulo=final?'Último desenho':prova.nome;
      if(jogo.abertura)chamada=equipe(jogo.vez)+' começa';
      if(jogo.anterior)miolo+=`<p class="resumo">${jogo.anterior.texto}</p>`;
      if(prova.k==='I'){
        miolo+=`<p>Passe o aparelho à <b>${rival}</b>.<br>Só a pessoa da vez responde.</p>`+botao('dicas','Puxar carta de Dicas');
      }else{
        const instrucao=prova.k==='L'?'Escolham Mímica ou Desenho.':
          prova.k==='X'?'A <b>'+rival+'</b> escolhe a prova.':
          final?'Acertem o desenho para vencer.':
          'O dado indica o item e quantas casas avançar.';
        miolo+='<p>'+instrucao+'</p>'+botao('rolar','Jogar o dado');
      }
      if(jogo.anterior)miolo+=botao('desfazer','Desfazer última jogada','simples');
    }else if(jogo.fase==='escolher'){
      chamada=prova.nome;
      titulo=escolha+' escolhe';
      miolo=resultado(valor);
      if(prova.k==='X')miolo+=`<p>Qual prova a <b>${jogador}</b> vai fazer?</p>`;
      miolo+=botao('mimica','Mímica')+botao('desenho','Desenho','secundario');
    }else if(jogo.fase==='fim'){
      chamada='Fim de jogo';
      titulo=equipe(jogo.vez)+' venceu!';
      miolo='<p>Acertaram o último desenho!</p>'+botao('novo','Jogar de novo')+botao('desfazer','Desfazer última jogada','simples');
    }else{
      const card=cartaAtual(), dicas=r.deck==='dicas';
      const duelo=card.asteriscos?.includes(r.dado);
      if(dicas)chamada=times[1-jogo.vez]+' lê · '+times[jogo.vez]+' responde';
      if(!aberta()){
        titulo=duelo?'':final?'Último desenho':nomes[r.deck];
        if(prova.k==='X')miolo+=`<p>Devolva o aparelho à <b>${jogador}</b>.</p>`;
        if(!dicas)miolo+=resultado(valor);
        if(dicas)miolo+='<p>Só quem lê pode ver a resposta.<br>Menos dicas valem mais casas.</p>';
        else if(duelo)miolo+='<p>Mostre a palavra aos dois desenhistas.</p>';
        else if(r.deck==='mimica')miolo+=`<p>Avise que a categoria é <b>${card.tipo}</b>.<br>Só você pode ver o título.</p>`;
        else miolo+='<p>Só quem desenha pode ver a palavra.</p>';
        miolo+=botao('revelar','Revelar carta');
      }else{
        const previa=jogo.fase==='previa';
        if(!dicas)chamada=nomes[r.deck]+' · Item '+r.dado;
        const oculta=r.oculta;
        miolo=`<div id="carta-turno" class="virando ${r.deck}${oculta?' de-costas':''}">
          ${verso(r.deck,'tabuleiro')}
          ${frente(card,dicas?(previa?0:r.usadas):r.dado)}
        </div>`;
        miolo+='<div class="controle-turno">';
        if(jogo.tempo)miolo+=`<div class="ampulheta"><span id="segundos" role="timer">${duracao(jogo.tempo)}</span><progress aria-label="Tempo restante" id="progresso" max="${jogo.tempo}" value="${jogo.tempo}"></progress></div>`;
        miolo+=`<button data-acao="virar" aria-controls="carta-turno" class="secundario">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="risco" d="M3 3L21 21"/></svg>
          <span></span></button></div>`;
        if(previa){
          if(dicas)miolo+=`<p>Diga só “${card.tipo}”.<br>Um palpite por dica, sem ajuda.</p>`;
          miolo+=botao('iniciar',jogo.tempo?'Iniciar tempo':'Iniciar rodada');
          if(r.deck==='desenho')miolo+=botao('iniciar-papel','Iniciar e desenhar na tela','secundario');
        }else{
          if(r.deck==='desenho')miolo+=botao('papel','Desenhar na tela','secundario');
          if(dicas)miolo+=r.usadas<6?botao('dica','Revelar dica '+(r.usadas+1)+' de 6','secundario'):'<button disabled class="secundario">Todas as dicas reveladas</button>';
          miolo+='<div id="acertos">'+opcoesDeAcerto(r,duelo?'duelo':'normal')+'</div>';
        }
      }
      if(duelo)miolo=`<div class="disputa" role="status">${estrela}<div><b>Disputa de desenho</b><span>Um por equipe. Desenhem ao mesmo tempo, na tela ou no papel.</span></div></div>`+miolo;
    }
    painel.innerHTML=`<div class="chamada">${chamada}</div>${titulo?'<h3>'+titulo+'</h3>':''}${miolo}`;
    if(aberta())exibirFace();
    if(contando()){intervalo=setInterval(tick,150);tick()}
  }
  function opcoesDeAcerto(r,modo){
    const dicas=r.deck==='dicas';
    const premio=i=>{
      const casas=Math.min(passos(r),fim-jogo.pos[i]);
      return casas?' · +'+casas:r.deck==='desenho'?' · Vitória':'';
    };
    if(modo!=='normal'){
      const aviso=modo==='duelo'?'Quem acertou primeiro?':`A <b>${equipe(1-jogo.vez)}</b> também pode tentar!`;
      const botoes=times.map((nome,i)=>botao(String(i),nome+premio(i))).join('');
      return `<p role="status">${aviso}</p><div class="duelo">${botoes}</div>`+
        botao('errou','Ninguém acertou','secundario');
    }
    return botao(String(jogo.vez),(dicas?times[jogo.vez]+' acertou':'Acertou')+premio(jogo.vez))+
      botao('errou',dicas?'Encerrar sem acerto':'Não acertou','secundario');
  }
  function exibirFace(){
    const r=turno(), oculta=!!r.oculta;
    const carta=$('#carta-turno'), botao=painel.querySelector('[data-acao="virar"]');
    carta.classList.toggle('de-costas',oculta);
    carta.querySelector('.segredo').inert=oculta;
    botao.setAttribute('aria-expanded',String(!oculta));
    botao.querySelector('span').textContent=oculta?'Mostrar carta':'Ocultar carta';
    const dica=painel.querySelector('[data-acao="dica"]');
    if(dica)dica.disabled=oculta;
  }
  const estrela='<svg class="sinal" role="img" aria-label="Asterisco"><use href="#asterisco"/></svg>';
  function frente(card,numero){
    const dicas=!!card.resposta;
    const itens=card.itens.map((texto,i)=>{
      const atual=numero===i+1;
      const visivel=atual||(dicas&&i<numero);
      const marca=card.asteriscos?.includes(i+1)?estrela:'';
      return `<div class="linha ${atual?'sorteada':visivel?'lida':'oculta'}" ${visivel?'':'inert aria-hidden="true"'}>
        <b>${i+1} •</b><span>${dicas?texto:texto.toLocaleUpperCase('pt-BR')}</span>${marca}</div>`;
    }).join('');
    const resposta=dicas?`<small>Resposta secreta</small><strong>${card.resposta}</strong>`:'';
    return `<article class="segredo frente-sorteada${dicas?' pistas':''}">
      <header>${card.tipo.toLocaleUpperCase('pt-BR')}</header>${resposta}${itens}<footer>${card.numero}</footer></article>`;
  }
  // O giro de entrada só ocorre ao revelar a carta pela primeira vez.
  function virarCarta(){
    const giro=$('#carta-turno');
    if(reduce.matches||!giro?.animate)return;
    giro.animate([
      {transform:'perspective(1050px) translateY(14px) scale(.83) rotate(-5deg) rotateY(-180deg)'},
      {transform:'perspective(1050px) translateY(-5px) scale(.97) rotate(-3deg) rotateY(-158deg)',offset:.24},
      {transform:'perspective(1050px) translateY(-10px) scale(1.03) rotate(1deg) rotateY(-90deg)',offset:.5},
      {transform:'perspective(1050px) translateY(-2px) scale(1.01) rotate(1deg) rotateY(5deg)',offset:.86},
      {transform:'perspective(1050px) translateY(0) scale(1) rotate(0deg) rotateY(0deg)'}
    ],{id:'entrada-carta',duration:610,easing:'ease-in-out'});
  }
  // Liberar o áudio no próprio gesto, inclusive ao retomar uma partida.
  let som;
  function prepararSom(){
    try{
      if(navigator.audioSession)navigator.audioSession.type='playback';
    }catch{}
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
        if(id===execucao)aviso('Não foi possível tocar o som dos dados.');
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
  function tocarPulo(){
    if(som?.state!=='running'||document.hidden)return;
    const t=som.currentTime, pulo=som.createOscillator(), volume=som.createGain();
    pulo.type='triangle';
    pulo.frequency.setValueAtTime(330,t);
    pulo.frequency.exponentialRampToValueAtTime(760,t+.055);
    pulo.frequency.exponentialRampToValueAtTime(600,t+.115);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(.24,t+.006);
    volume.gain.exponentialRampToValueAtTime(.0001,t+.125);
    pulo.connect(volume).connect(som.destination);
    pulo.start(t);
    pulo.stop(t+.13);
  }
  let alarme;
  function pararAlarme(){
    if(!alarme)return;
    const t=som.currentTime;
    alarme.volume.gain.cancelScheduledValues(t);
    alarme.volume.gain.setTargetAtTime(0,t,.005);
    alarme.sirene.stop(t+.03);
    alarme=null;
  }
  function apitar(){
    if(!som||som.state!=='running')return;
    pararAlarme();
    const sirene=som.createOscillator(),volume=som.createGain(),agora=som.currentTime;
    alarme={sirene,volume};
    // Um só oscilador em escala cheia, com rampas curtas para evitar estalos.
    sirene.type='sine';
    sirene.connect(volume).connect(som.destination);
    let fim;
    for(let i=0;i<7;i++){
      const inicio=agora+i*.32, grave=i%2===0;
      fim=inicio+(i===6 ? .6 : .24);
      sirene.frequency.setValueAtTime(grave?1450:2350,inicio);
      sirene.frequency.linearRampToValueAtTime(grave?2350:1450,fim);
      volume.gain.setValueAtTime(0,inicio);
      volume.gain.linearRampToValueAtTime(1,inicio+.012);
      volume.gain.setValueAtTime(1,fim-.02);
      volume.gain.linearRampToValueAtTime(0,fim);
    }
    sirene.onended=()=>{
      sirene.disconnect();
      volume.disconnect();
      if(alarme?.sirene===sirene)alarme=null;
    };
    sirene.start(agora);
    sirene.stop(fim);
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
      // A chance extra usa o mesmo dado. No desenho com asterisco ambos já jogam.
      if(r.deck!=='dicas'&&r.dado){
        const acertos=$('#acertos');
        if(!acertos.querySelector('.duelo'))acertos.innerHTML=opcoesDeAcerto(r,'extra');
      }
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
    if(jogo.versao>=5)return;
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
    jogo.versao=5;
    salvar();
  }
  const passos=r=>r.deck==='dicas'?7-r.usadas:r.dado;
  // A partida já está salva. Só o placar e os peões percorrem as casas intermediárias.
  async function caminhar(i){
    const pos=[...jogo.anterior.pos], peao=$('#peao'+i);
    const total=jogo.pos[i]-pos[i];
    animando=true;
    raiz.inert=true;
    try{
      painel.innerHTML=`<div class="chamada">${equipe(i)} acertou!</div><h3>+${total} ${total===1?'casa':'casas'}</h3>`;
      placar(pos,i);
      window.scrollTo(0,0);
      // Dar tempo de ver a origem depois que a carta sai da tela.
      await new Promise(ok=>setTimeout(ok,240));
      while(pos[i]<jogo.pos[i]&&!raiz.hidden&&!reduce.matches){
        const antes=peao.getBoundingClientRect();
        pos[i]++;
        placar(pos,i);
        // Posicione uma vez na casa de destino. Anime só a transformação,
        // inclusive quando os peões dividem a casa e mudam de tamanho.
        const depois=peao.getBoundingClientRect();
        if(!depois.width)break;
        const dx=antes.left-depois.left+(antes.width-depois.width)/2;
        const dy=antes.top-depois.top+(antes.height-depois.height)/2;
        const base=getComputedStyle(peao).transform;
        const deslocar=f=>`translate(${dx*f}px,${dy*f}px) ${base}`;
        tocarPulo();
        await peao.animate([
          {transform:deslocar(1)+` scale(${antes.width/depois.width})`},
          {transform:deslocar(.53)+' translateY(-45%) scale(1.12) rotate(6deg)',offset:.38},
          {transform:base+' translateY(7%) scale(1.05,.91)',offset:.8},
          {transform:base}
        ],{duration:310,easing:'ease-in-out'}).finished;
      }
    }finally{
      raiz.inert=false;
      animando=false;
      if(!raiz.hidden)pintar();
    }
  }
  function resolver(ganhou){
    const r=turno(), passo=passos(r);
    const n=ganhou<0?0:jogo.pos[ganhou],destino=ganhou<0?0:Trilha.destino(n,passo);
    const vence=ganhou>=0&&n===fim&&r.deck==='desenho';
    if(destino>n&&!reduce.matches)prepararSom();
    const avancou=destino-n;
    const casas=avancou+(avancou===1?' casa.':' casas.');
    let texto='Nenhum peão avançou.', detalhe='Ninguém avança.';
    if(vence){
      texto=equipe(ganhou)+' venceu!';
      detalhe='Este acerto vale a vitória.';
    }else if(ganhou>=0&&n===fim){
      texto=equipe(ganhou)+' já está na última casa.';
      detalhe='O peão já está na última casa. Falta acertar o desenho final.';
    }else if(ganhou>=0){
      texto=equipe(ganhou)+' avançou '+casas;
      detalhe='O peão avança '+casas;
    }
    confirmar(ganhou<0?'Sem acerto?':equipe(ganhou)+' acertou?',detalhe,'Confirmar',async()=>{
      pararAlarme();
      jogo.anterior={pos:[...jogo.pos],vez:jogo.vez,rodada:r,texto};
      jogo.fase=vence?'fim':'vez';
      jogo.vez=vence?ganhou:1-jogo.vez;
      if(ganhou>=0)jogo.pos[ganhou]=destino;
      jogo.rodada=null;
      salvar();
      clearInterval(intervalo);
      if(!raiz.hidden&&!reduce.matches&&destino>n){
        await caminhar(ganhou);
      }else if(!raiz.hidden){
        pintar();
        window.scrollTo(0,0);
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
        zerarQuadro();rodada.usadas=1;delete rodada.limite;delete rodada.avisada;delete rodada.oculta;atualizar();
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
      virarCarta();
    }else if((a==='iniciar'||a==='iniciar-papel')&&jogo.fase==='previa'){
      if(jogo.tempo){
        prepararSom();
        turno().limite=Date.now()+jogo.tempo*1000;
      }
      jogo.fase='jogando';
      atualizar();
      if(a==='iniciar-papel')desenhar();
    }else if(a==='virar'&&aberta()){
      $('#carta-turno').getAnimations?.().find(a=>a.id==='entrada-carta')?.cancel();
      turno().oculta=!turno().oculta;
      salvar();
      exibirFace();
    }else if(a==='papel')desenhar();
    else if(a==='dica'){
      if(!turno().oculta&&turno().usadas<6){
        turno().usadas++;
        atualizar();
        painel.querySelector('[data-acao="dica"]')?.focus({preventScroll:true});
      }
    }else if(jogo.fase==='jogando'&&['0','1','errou'].includes(a))resolver(a==='errou'?-1:Number(a));
  };
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&contando()&&$('#segundos'))tick();
  });
  migrarRodada();
  navegar();
})();
