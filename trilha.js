// Medidas em unidades do desenho. A partida e a impressão usam o mesmo percurso.
const Trilha = (() => {
  const nomes = {M:'Mímica',D:'Desenho',I:'Dicas',L:'Livre',X:'Desafio'};
  const paleta = {M:'#f5a09f',D:'#c5d8cf',I:'#dfc5a5',L:'#d5d18b',X:'#ffcf38'};
  const casas = [];
  const W = 1400, H = 980, dx = (W-372)/12, dy = (H-448)/6;
  function casa(k,x,y,r,d,rotulo) { casas.push({k,x,y,r,d,nome:nomes[k],rotulo}); }
  function reta(k,x,y,r) {
    const a = (r%180 ? dx : dy)/2;
    const [w,h] = r%180 ? [a,65] : [65,a];
    casa(k,x,y,r,`M${x-w} ${y-h}h${w*2}v${h*2}h-${w*2}Z`);
  }
  // Os centros dos rótulos foram medidos na foto, sem deslocar os peões.
  function curva(direita,baixo,tipos) {
    const x=v=>direita?W-v:v, y=v=>baixo?H-v:v;
    const p=(a,b)=>x(a)+' '+y(b);
    const a=direita?180:0, s=direita===baixo?1:-1;
    // Da lateral para a borda horizontal, em coordenadas locais de cada canto.
    const rotulos=direita
      ? [[98,194,19],[101,124,46],[155,99,72.5]]
      : [[94,191,19],[98,121,46],[155,97,72.5]];
    const setores=[
      [95,195,19,`M${p(34,224)}L${p(34,120)} ${p(164,201)} ${p(164,224)}Z`],
      [101,112,46,`M${p(34,120)}L${p(34,84)}Q${p(34,44)} ${p(82,34)}L${p(169,174)}Q${p(163,182)} ${p(164,201)}Z`],
      [155,99,73,`M${p(82,34)}L${p(186,34)} ${p(186,164)}Q${p(176,165)} ${p(169,174)}Z`]
    ];
    tipos.split('').forEach((k,i)=>{
      const j=direita!==baixo?2-i:i;
      const [u,v,b,d]=setores[j], [cx,cy,angulo]=rotulos[j];
      casa(k,x(u),y(v),a+s*b,d,{x:x(cx),y:y(cy),r:a+s*angulo});
    });
  }
  reta('M',186+dx*1.5,881,-90);
  reta('D',186+dx*.5,881,-90);
  curva(false,true,'MDM');
  [...'DMDILX'].forEach((k,i)=>reta(k,99,H-224-(i+.5)*dy,0));
  curva(false,false,'MDM');
  [...'DMDMDIIMDMDM'].forEach((k,i)=>reta(k,186+(i+.5)*dx,99,90));
  curva(true,false,'DMD');
  [...'ILXMDM'].forEach((k,i)=>reta(k,W-99,224+(i+.5)*dy,180));
  curva(true,true,'DMD');
  reta('M',W-186-dx*.5,881,-90);
  reta('D',W-186-dx*1.5,881,-90);

  function texto(t,x,y,tam,l) {
    return `<text x="${x}" y="${y}" font-size="${tam}" textLength="${l}" lengthAdjust="spacingAndGlyphs" text-anchor="middle">${t}</text>`;
  }
  function legenda(){
    let linhas='',numeros='';
    for(let i=0;i<6;i++){
      linhas+='M'+(206+17*i)+' 45v46';
      numeros+=texto(i+1,214.5+17*i,61,11,7)+texto(6-i,214.5+17*i,85,11,7);
    }
    return `<g transform="translate(194 695)" font-family="Bevan" fill="#161524">
      <rect width="308" height="91" rx="7" stroke="#161524" stroke-width="3" fill="#fbe8ca" fill-opacity=".68"/>
      <path d="M68 0v91M0 23h68M0 45h308M68 68h240${linhas}" fill="none" stroke="#161524" stroke-width="2"/>
      ${texto('DESENHO',34,16,12,57)+texto('MÍMICA',34,39,12,49)+texto('DICAS',34,73,12,37)}
      ${texto('O NÚMERO DO DADO INDICA O ITEM DA CARTA QUE',188,18,10,224)}
      ${texto('ESTÁ VALENDO E O NÚMERO DE CASAS A AVANÇAR.',188,35,10,229)}
      ${texto('NÚMERO DE DICAS USADAS',137,61,10,122)}
      ${texto('NÚMERO DE CASAS A AVANÇAR',137,85,10,131)}${numeros}
    </g>`;
  }
  function marca(){
    const letras='M69 14A35 35 0 1 0 78 40H47 M108 7V43C108 86 173 86 173 43V7';
    const borda=(cor,grossura,y)=>`<g transform="translate(0 ${y})" stroke="${cor}" stroke-width="${grossura}"><path d="${letras}"/><path transform="translate(189 0)" d="${letras}"/></g>`;
    return `<g transform="translate(424 821) scale(1.5 1.45)" stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${borda('#0e101c',35,2)+borda('#552617',28,0)+borda('#ffe624',25,0)+borda('#ef9310',21,0)+borda('url(#calor)',18,0)}
    </g>`;
  }
  // O gerador de PDF não reproduz o padrão pontilhado de SVG.
  function textura(){
    const c=document.createElement('canvas');
    c.width=W*2;c.height=H*2;
    const ctx=c.getContext('2d');
    ctx.scale(2,2);
    ctx.beginPath();ctx.roundRect(17,17,1366,946,63);ctx.clip();
    for(let j=0;j<208;j++)for(let i=0;i<280;i++){
      const x=i*5+1.5+(j%2)*2.5,y=j*4.7+2;
      if(x>180&&x<1220&&y>180&&y<800)continue;
      ctx.fillStyle=(i+j)%4?'#133963':'#426e90';
      ctx.beginPath();ctx.arc(x,y,1.3+.66*Math.sin(i*83+j*56),0,2*Math.PI);ctx.fill();
    }
    return `<image x="0" y="0" width="1400" height="980" xlink:href="${c.toDataURL()}"/>`;
  }
  function svg(arte='estudio.jpg',pdf=false){
    let pontos='';
    for(let i=0;i<10;i++)for(let j=0;j<9;j++){
      pontos+=`<circle cx="${i*5+1.5+(j%2)*2.5}" cy="${j*4.7+2}" r="${(1.3+0.67*Math.sin(i*83+j*56)).toFixed(2)}" fill="${(i+j)%4?'#11274c':'#5d92a4'}"/>`;
    }
    const percurso=casas.map(({k,x,y,r,d,nome,rotulo},i)=>`<g data-casa="${i}">
      <path d="${d}" fill="${paleta[k]}" stroke="#c14e3c" stroke-width="2.2" stroke-linejoin="round"/>
      <g transform="translate(${rotulo?.x??x} ${rotulo?.y??y}) rotate(${rotulo?.r??r})">
      ${rotulo?texto(nome.toUpperCase(),0,8.5,21,k==='D'?92:81)
        :texto(nome.toUpperCase(),0,7,22,{D:95,M:81,I:60,X:87,L:64}[k])}
      ${i===0||i===39?texto(i?'FINAL':'INÍCIO',0,i?-26:36,11,38):''}
      </g></g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1400 980" role="img" aria-label="Tabuleiro do Jogo do Gugu. O percurso de 40 casas começa em Mímica, embaixo à esquerda, e termina em Desenho, embaixo à direita.">
      <defs>
        <linearGradient id="calor" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#c93919"/><stop offset=".54" stop-color="#e5650e"/><stop offset="1" stop-color="#ffcb03"/></linearGradient>
        <linearGradient id="violeta" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#695390"/><stop offset=".48" stop-color="#282452"/><stop offset="1" stop-color="#322563"/></linearGradient>
        <pattern id="reticula" width="50" height="42.3" patternUnits="userSpaceOnUse">${pontos}</pattern>
        <clipPath id="palco"><rect x="178" y="178" width="1044" height="624" rx="17"/></clipPath>
      </defs>
      <rect width="1400" height="980" fill="url(#violeta)"/>
      <rect x="16" y="16" width="1368" height="948" rx="64" fill="#18517e" stroke="#ffe9bc" stroke-width="2"/>
      ${pdf?textura():'<rect x="17" y="17" width="1366" height="946" rx="63" fill="url(#reticula)" opacity=".58"/>'}
      <g font-family="Bevan" fill="#1b1520">${percurso}</g>
      <image clip-path="url(#palco)" x="178" y="178" width="1044" height="624" preserveAspectRatio="xMidYMid slice" xlink:href="${arte}"/>
      <rect x="178" y="178" width="1044" height="624" rx="17" fill="none" stroke="#ffe7c2" stroke-width="2"/>
      ${legenda()}${marca()}
    </svg>`;
  }
  // Na largada, a primeira prova é a do Início. O dado só altera o destino.
  function prova(posicao){
    const {k,nome}=casas[posicao-1];
    return {k,nome,deck:({M:'mimica',D:'desenho',I:'dicas'})[k]};
  }
  const destino=(posicao,passos)=>Math.min(casas.length,posicao+passos);
  return {casas,svg,prova,destino};
})();
