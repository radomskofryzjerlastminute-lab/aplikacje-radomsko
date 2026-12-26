/* Czytnik napisów ze zdjęcia: działa w telefonie, nic nie jest wysyłane. */
const CZYTNIK=(()=>{
  let W=null,post=null,SZ=6;
  const skrypt=u=>new Promise((ok,zle)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=zle;document.head.append(s)});
  function pracownik(){
    return W||(W=(window.Tesseract?Promise.resolve():skrypt('ocr/tesseract.min.js')).then(()=>{const b=new URL('ocr/',location.href).href;
      return Tesseract.createWorker('pol',1,{workerPath:b+'worker.min.js',corePath:b+'tesseract-core-simd-lstm.js',langPath:b.replace(/\/$/,''),workerBlobURL:false,logger:m=>post?.(m.status==='recognizing text'?m.progress:0)})}).catch(e=>{W=null;throw e}));
  }
  /* wyrównanie światła: dzielimy obraz przez jego mocno rozmytą kopię, więc cień nie zasłania liter */
  function wyrownaj(z,max,st){
    const s=Math.min(2,max/Math.max(z.width,z.height)),w=Math.round(z.width*s),h=Math.round(z.height*s),A0=st*Math.PI/180,q=Math.abs(Math.cos(A0)),r=Math.abs(Math.sin(A0)),c=document.createElement('canvas');c.width=Math.round(w*q+h*r);c.height=Math.round(w*r+h*q);
    const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';if(st%90){const t=document.createElement('canvas');t.width=t.height=1;t.getContext('2d').drawImage(z,0,0,1,1);const p=t.getContext('2d').getImageData(0,0,1,1).data;g.fillStyle=`rgb(${p[0]},${p[1]},${p[2]})`;g.fillRect(0,0,c.width,c.height)}g.translate(c.width/2,c.height/2);g.rotate(st*Math.PI/180);g.drawImage(z,-w/2,-h/2,w,h);g.setTransform(1,0,0,1,0,0);
    const m=document.createElement('canvas');m.width=Math.max(2,c.width>>SZ);m.height=Math.max(2,c.height>>SZ);m.getContext('2d').drawImage(c,0,0,m.width,m.height);
    const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const tg=t.getContext('2d',{willReadFrequently:true});tg.imageSmoothingQuality='high';tg.drawImage(m,0,0,t.width,t.height);
    const A=g.getImageData(0,0,c.width,c.height),a=A.data,b=tg.getImageData(0,0,c.width,c.height).data;let ciemne=0;
    for(let i=0;i<b.length;i+=4096)ciemne+=b[i]+b[i+1]+b[i+2]<330?1:-1;
    for(let i=0;i<a.length;i+=4){let x=.3*a[i]+.59*a[i+1]+.11*a[i+2],y=.3*b[i]+.59*b[i+1]+.11*b[i+2];if(ciemne>0){x=255-x;y=255-y}const v=Math.min(255,x/Math.max(30,y)*225);a[i]=a[i+1]=a[i+2]=v}
    g.putImageData(A,0,0);return c;
  }
  /* wiersze niepewne odpadają w całości (pojedynczych słów nie wycinamy, żeby nie zmienić sensu); nowy akapit po większym odstępie */
  function wiersze(d,sk){
    const L=[];for(const b of d.blocks||[])for(const p of b.paragraphs||[])for(const l of p.lines||[]){
      const x=(l.words||[]).map(w=>w.text).filter(t=>/[\p{L}\d]/u.test(t)||/^[–—+=&/]$/.test(t)).join(' ').trim(),n=(x.match(/[\p{L}\d]/gu)||[]).length;
      if(n<2||l.confidence<50||n<x.replace(/\s/g,'').length*.55)continue;L.push({x,y0:l.bbox.y0*sk,y1:l.bbox.y1*sk,x0:l.bbox.x0*sk,x1:l.bbox.x1*sk,c:l.confidence,kat:l.baseline&&l.bbox.x1-l.bbox.x0>8*(l.bbox.y1-l.bbox.y0)?Math.atan2(l.baseline.y1-l.baseline.y0,l.baseline.x1-l.baseline.x0)*180/Math.PI:null})}
    return L;
  }
  function sklej(L){
    const h=L.map(l=>l.y1-l.y0).sort((a,b)=>a-b)[L.length>>1]||1,ak=[];let o=null;
    for(const l of L){const nowy=!o||l.y0-o.y1>h*.75||l.y0<o.y0-h||Math.max(l.y1-l.y0,o.y1-o.y0)>1.9*Math.min(l.y1-l.y0,o.y1-o.y0);if(nowy)ak.push(l.x);else{const p=ak[ak.length-1];ak[ak.length-1]=/\p{L}-$/u.test(p)?p.slice(0,-1)+l.x:p+' '+l.x}o=l}
    return ak;
  }
  const slowa=a=>(a.map(l=>l.x).join(' ').match(/\p{L}{3,}/gu)||[]).length;
  /* w szumie bez liter czytnik potrafi pracować minutami: po 15 sekundach przerywamy */
  async function rozpoznaj(z,max,st){
    const w=await pracownik(),c=wyrownaj(z,max,st);let t;const kon=new Promise(ok=>t=setTimeout(()=>ok(null),15000)),r=await Promise.race([w.recognize(c,{},{text:true,blocks:true}),kon]);clearTimeout(t);
    if(!r){W=null;w.terminate();return{L:[],c:0,k:1}}return{L:wiersze(r.data,2400/Math.max(c.width,c.height)),c:r.data.confidence,k:0};
  }
  async function czytaj(z,naPostep,wazne){
    let cz=0;post=p=>naPostep?.(cz+p*.6);await pracownik();cz=.1;let naj={n:0,L:[],st:0};
    for(const st of[0,90,270,180]){
      const r=await rozpoznaj(z,st?1400:2400,st);if(!wazne())return null;if(r.k)return sklej(naj.L);const n=slowa(r.L)*r.c;if(n>naj.n)naj={n,L:r.L,st};
      if(st===0&&(r.c>62&&slowa(r.L)>0||slowa(r.L)>25))break;if(st&&r.c>70&&slowa(r.L)>3)break;
    }
    /* krzywo zrobione zdjęcie prostujemy według nachylenia wierszy i czytamy jeszcze raz */
    const K=naj.L.map(l=>l.kat).filter(x=>x!=null).sort((a,b)=>a-b),kat=K.length?K[K.length>>1]:0,st=naj.st-(Math.abs(kat)>2.2&&Math.abs(kat)<25?kat:0);
    if(st!==0){cz=.4;const r=await rozpoznaj(z,2400,st);if(!wazne())return null;if(slowa(r.L)*r.c>naj.n*.85)naj={L:r.L,st,n:slowa(r.L)*r.c}}
    /* duże napisy (nazwa produktu) lepiej widać w pomniejszeniu: dokładamy wiersze, których brakowało */
    cz=.7;const d=await rozpoznaj(z,520,naj.st);if(!wazne())return null;
    for(const l of d.L)if(l.c>78&&(l.x.match(/\p{L}{3,}/u))&&!naj.L.some(o=>o.x.includes(l.x)||Math.min(o.y1,l.y1)-Math.max(o.y0,l.y0)>.3*Math.min(o.y1-o.y0,l.y1-l.y0)&&Math.min(o.x1,l.x1)>Math.max(o.x0,l.x0)))naj.L.push({...l,nowy:1});
    if(naj.L.some(l=>l.nowy)){for(const l of naj.L.filter(l=>l.nowy)){naj.L.splice(naj.L.indexOf(l),1);const i=naj.L.findIndex(o=>o.y0>l.y0&&Math.min(o.x1,l.x1)>Math.max(o.x0,l.x0));naj.L.splice(i<0?naj.L.length:i,0,l)}}
    return sklej(naj.L);
  }
  return{czytaj,wyrownaj,sklej,pracownik};
})();
