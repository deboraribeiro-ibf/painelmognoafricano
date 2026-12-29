/* Fatia de tora em 3D (WebGL puro). Sem WebGL, fica a imagem estática. */
(function(){
  const fig=document.querySelector('.tronco'); if(!fig||!('IntersectionObserver' in window))return;
  /* as texturas (1,4 MB) só são baixadas quando a seção se aproxima */
  const perto=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;perto.disconnect();
    if(typeof TEX!=='undefined')return montar();
    const s=document.createElement('script');s.src='js/tronco-tex.js';s.onload=montar;document.body.append(s)},{rootMargin:'800px'});
  perto.observe(fig.querySelector('.palco'));
  function montar(){
  const box=fig.querySelector('.palco'), cv=box.querySelector('canvas'), bt=fig.querySelector('.pausa');
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl)return;
  const R=t=>1+.035*Math.sin(2*t+.6)+.028*Math.sin(3*t+2.1)+.016*Math.sin(5*t+4)+.008*Math.sin(9*t+1);
  const S=720,Z=48,D=.2;
  let H=null; /* relevo da casca */
  const casca=(t,v)=>{const x=Math.round(t/(2*Math.PI)*3*1024),y=Math.round(Math.min(Math.max(v,0),1)*255);
    const h=H[(y*1024+((x%1024)+1024)%1024)*4]/255,q=Math.max(0,(Math.abs(v-.5)-.4)/.1);return (h-.6)*.036-.022*q*q;};
  function malha(P,N,U,I,tex,plano){
    const m={qt:I.length,tex,plano};
    [['p',P],['n',N],['u',U]].forEach(([k,d])=>{m[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW)});
    m.i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);return m;
  }
  function tampa(z,nz,tex){
    const P=[0,0,z],N=[0,0,nz],U=[.5,.5],I=[];
    for(let i=0;i<=S;i++){const t=i/S*2*Math.PI,r=R(t)+casca(t,nz>0?1:0),x=r*Math.cos(t),y=r*Math.sin(t);
      P.push(x,y,z);N.push(0,0,nz);U.push(x/2.2+.5,.5-y/2.2);}
    for(let i=1;i<=S;i++)I.push(0,nz>0?i:i+1,nz>0?i+1:i);
    return malha(P,N,U,I,tex,1);
  }
  function lado(tex){
    const P=[],N=[],U=[],I=[];
    const pt=(i,j)=>{const t=i/S*2*Math.PI,v=j/Z,r=R(t)+casca(t,v);return[r*Math.cos(t),r*Math.sin(t),-D+2*D*v]};
    for(let j=0;j<=Z;j++)for(let i=0;i<=S;i++){
      const a=pt(i+1,j),b=pt(i-1,j),c=pt(i,Math.min(j+1,Z)),d=pt(i,Math.max(j-1,0));
      const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],w=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];
      const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;
      P.push(...pt(i,j));N.push(n[0]/l,n[1]/l,n[2]/l);U.push(i/S*3,j/Z);}
    for(let j=0;j<Z;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;I.push(a,a+1,b,a+1,b+1,b);}
    return malha(P,N,U,I,tex,0);
  }
  const vs=`attribute vec3 p,n;attribute vec2 u;uniform mediump mat3 m;varying vec3 vn,vp;varying vec2 vu;
  void main(){vec3 q=m*p;vp=q;vn=m*n;vu=u;float w=4.6-q.z;gl_Position=vec4(q.xy*3.6,-q.z*.9,w);}`;
  const fs=`precision mediump float;uniform sampler2D t;uniform mediump mat3 m;uniform float plano;varying vec3 vn,vp;varying vec2 vu;
  float l(vec2 c){return dot(texture2D(t,c,-.4).rgb,vec3(.33));}
  void main(){vec3 c=pow(texture2D(t,vu,-.4).rgb,vec3(2.2));vec3 n=normalize(vn);
   vec2 e=plano>.5?vec2(1./2048.):vec2(1./2048.,1./512.);
   float dx=l(vu+vec2(e.x,0.))-l(vu-vec2(e.x,0.)),dy=l(vu+vec2(0.,e.y))-l(vu-vec2(0.,e.y));
   if(plano>.5)n=normalize(n+m*vec3(-dx,dy,0.)*1.3);
   else{vec3 T=normalize(cross(m*vec3(0.,0.,1.),n)),B=cross(n,T);n=normalize(n-T*dx*1.4-B*dy*1.4);}
   vec3 L=normalize(vec3(-.6,.62,.55)),V=normalize(vec3(0.,0.,4.6)-vp);
   float d=max(dot(n,L),0.),f=max(dot(n,normalize(vec3(.85,-.2,.45))),0.),ceu=.5+.5*n.y;
   float s=pow(max(dot(n,normalize(L+V)),0.),plano>.5?38.:12.)*(plano>.5?.09:.025);
   float rim=pow(1.-max(dot(n,V),0.),3.)*.07;
   vec3 cor=c*(mix(vec3(.2,.16,.14),vec3(.42,.42,.45),ceu)+1.75*d*vec3(1.08,1.,.9)+.3*f*vec3(.85,.9,1.))+s*vec3(1.,.93,.84)+rim*c;
   cor=cor/(1.+cor*.18)*1.12;
   gl_FragColor=vec4(pow(cor,vec3(.4545)),1.);}`;
  const pr=gl.createProgram();
  [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([k,c])=>{const s=gl.createShader(k);gl.shaderSource(s,c);gl.compileShader(s);gl.attachShader(pr,s)});
  gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return; gl.useProgram(pr);
  const A=['p','n','u'].map(k=>[k,gl.getAttribLocation(pr,k)]),um=gl.getUniformLocation(pr,'m'),up=gl.getUniformLocation(pr,'plano');
  function textura(src,rep){return new Promise(ok=>{const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);ok(t)};im.src=src})}
  function relevo(){return new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.drawImage(im,0,0);H=x.getImageData(0,0,1024,256).data;ok()};im.src=TEX.altura})}
  Promise.all([textura(TEX.face,false),textura(TEX.casca,true),relevo()]).then(([face,bk])=>{
    const pecas=[tampa(D,1,face),lado(bk),tampa(-D,-1,face)];
    const calmo=matchMedia('(prefers-reduced-motion: reduce)');
    let rx=-.38,ry=.42,fase=Math.asin(.42/.6),parado=calmo.matches,visivel=false,arr=null,ult=0,quadro=0,atento=false;
    function desenha(){
      const lado_=Math.min(1800,Math.round(box.clientWidth*Math.min(Math.max(devicePixelRatio||1,2.5),3)));
      if(cv.width!==lado_){cv.width=cv.height=lado_}
      gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
      const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry);
      const mat=[c,b*d,-a*d, 0,a,b, d,-b*c,a*c];gl.uniformMatrix3fv(um,false,mat);box.dispatchEvent(new CustomEvent('giro',{detail:mat}));
      pecas.forEach(m=>{gl.bindTexture(gl.TEXTURE_2D,m.tex);gl.uniform1f(up,m.plano);
        A.forEach(([k,loc])=>{gl.bindBuffer(gl.ARRAY_BUFFER,m[k]);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,k==='u'?2:3,gl.FLOAT,false,0,0)});
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.drawElements(gl.TRIANGLES,m.qt,gl.UNSIGNED_SHORT,0)});
    }
    function passo(t){
      quadro=0; const dt=Math.min(t-(ult||t),50);ult=t;
      if(!parado&&!arr&&!atento){fase+=dt*.00045;ry+=(Math.sin(fase)*.6-ry)*Math.min(dt*.003,1);rx+=(-.38+Math.sin(fase*.7)*.08-rx)*Math.min(dt*.003,1);}
      desenha(); if(visivel&&!parado)pede();
    }
    function pede(){if(!quadro)quadro=requestAnimationFrame(passo)}
    function rotulo(){bt.textContent=parado?'Girar':'Pausar'}
    /* com o mouse sobre a peça, o giro espera: fica fácil mirar nos pontos */
    box.addEventListener('pointerenter',e=>{atento=e.pointerType==='mouse'});box.addEventListener('pointerleave',()=>{atento=false});
    box.addEventListener('pointerdown',e=>{arr=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)});
    box.addEventListener('pointermove',e=>{if(!arr)return;ry+=(e.clientX-arr[0])*.01;rx=Math.max(-1.2,Math.min(1.2,rx+(e.clientY-arr[1])*.01));arr=[e.clientX,e.clientY];desenha()});
    const solta=()=>{if(!arr)return;arr=null;ry=Math.atan2(Math.sin(ry),Math.cos(ry));ult=0;pede()};
    box.addEventListener('pointerup',solta);box.addEventListener('pointercancel',solta);
    box.addEventListener('keydown',e=>{const k={ArrowLeft:[0,-.2],ArrowRight:[0,.2],ArrowUp:[-.2,0],ArrowDown:[.2,0]}[e.key];if(!k)return;e.preventDefault();parado=true;rotulo();rx+=k[0];ry+=k[1];desenha()});
    bt.addEventListener('click',()=>{parado=!parado;rotulo();ult=0;pede()});
    new IntersectionObserver(es=>{visivel=es[0].isIntersecting;ult=0;if(visivel)pede()}).observe(box);
    addEventListener('resize',pede);
    fig.classList.add('vivo');bt.hidden=false;rotulo();desenha();
  });
  }
})();
