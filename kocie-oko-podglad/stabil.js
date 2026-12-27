/* Stabilizacja: mierzymy przesunięcie obrazu między klatkami i wygładzamy je, więc drżenie ręki znika, a celowy ruch zostaje. Wszystko w telefonie. */
const STABIL=(()=>{
  const N=112; /* bok małego, szarego obrazu do pomiaru */
  const maly=document.createElement('canvas');maly.width=maly.height=N;const mg=maly.getContext('2d',{willReadFrequently:true});
  let pop=null,klucz='',P=[0,0],S=[0,0],czas=0,ile=0;
  const zeruj=()=>{pop=null;P=[0,0];S=[0,0]};
  function szary(){const d=mg.getImageData(0,0,N,N).data,o=new Float32Array(N*N);for(let i=0,j=0;i<o.length;i++,j+=4)o[i]=.3*d[j]+.59*d[j+1]+.11*d[j+2];return o}
  const mniejszy=(a,n)=>{const M=n>>1,o=new Float32Array(M*M);for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=2*y*n+2*x;o[y*M+x]=(a[i]+a[i+1]+a[i+n]+a[i+n+1])/4}return o};
  /* lekkie rozmycie: ostra i poruszona klatka stają się porównywalne */
  const zmiekcz=a=>{for(const k of[1,N,1,N]){const o=a.slice();for(let i=N;i<N*N-N;i++)o[i]=(a[i-k]+2*a[i]+a[i+k])/4;a=o}return a};
  const piramida=a=>{a=zmiekcz(a);const b=mniejszy(a,N);return[a,b,mniejszy(b,N>>1)]};
  const roznica=(A,B,M,m,dx,dy)=>{let s=0;for(let y=m;y<M-m;y++)for(let x=m;x<M-m;x++)s+=Math.abs(A[y*M+x]-B[(y+dy)*M+x+dx]);return s};
  /* o ile przesunęła się treść: b(x+u) ≈ a(x); najpierw zgrubnie na pomniejszeniu, potem dokładnie do ułamka piksela */
  function ruch(pa,pb){
    const[a,A2,A4]=pa,[b,B2,B4]=pb,M=N>>2,R=6;let naj=1e18,u=0,v=0;
    for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const s=roznica(A4,B4,M,R,dx,dy)*(1+.003*(dx*dx+dy*dy));if(s<naj){naj=s;u=dx;v=dy}}
    naj=1e18;const u0=2*u,v0=2*v;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const s=roznica(A2,B2,N>>1,15,u0+dx,v0+dy);if(s<naj){naj=s;u=u0+dx;v=v0+dy}}
    u*=2;v*=2;const u1=u,v1=v;
    let gxx=0,gyy=0,gxy=0;const m=30;
    for(let k=0;k<5;k++){let bx=0,by=0;gxx=gyy=gxy=0;const fu=Math.floor(u),fv=Math.floor(v),p=u-fu,q=v-fv;
      for(let y=m;y<N-m;y+=1)for(let x=m;x<N-m;x+=1){const i=y*N+x,j=(y+fv)*N+x+fu,gx=(a[i+1]-a[i-1])/2,gy=(a[i+N]-a[i-N])/2,w=(b[j]*(1-p)+b[j+1]*p)*(1-q)+(b[j+N]*(1-p)+b[j+N+1]*p)*q-a[i];if(w>60||w<-60)continue;gxx+=gx*gx;gyy+=gy*gy;gxy+=gx*gy;bx+=gx*w;by+=gy*w}
      const D=gxx*gyy-gxy*gxy;if(D<1e6||gxx<900||gyy<900)return null;const du=-(gyy*bx-gxy*by)/D,dv=-(gxx*by-gxy*bx)/D;u+=du;v+=dv;if(Math.abs(u-u1)>4||Math.abs(v-v1)>4)return[u1,v1];if(du*du+dv*dv<1e-4)break}
    return[u,v];
  }
  /* rysuj(g,w,h): ten sam widok co na ekranie, bez poprawki. zakres: ile px wolno przesunąć [x0,x1,y0,y1]. Zwraca poprawkę w px ekranu */
  function klatka(rysuj,W,H,zakres,k){
    const t=performance.now(),bok=Math.min(W,H),s=N/bok;if(k!==klucz){klucz=k;zeruj()}
    mg.setTransform(s,0,0,s,(N-W*s)/2,(N-H*s)/2);rysuj(mg);const a=piramida(szary());
    if(pop){const m=ruch(pop,a);if(m){P[0]+=m[0]/s;P[1]+=m[1]/s}else{P=[P[0]-S[0],P[1]-S[1]].map(x=>x*.8);S=[0,0]}
      const L=Math.max(12,bok*.12);for(const i of[0,1]){const d=P[i]-S[i],r=Math.min(1,Math.abs(d)/L);S[i]+=d*(.05+.55*r*r*r)}}
    pop=a;const c=[S[0]-P[0],S[1]-P[1]].map((x,i)=>Math.min(zakres[2*i+1],Math.max(zakres[2*i],x)));S=[P[0]+c[0],P[1]+c[1]];
    czas=czas*.93+(performance.now()-t)*.07;ile++;return c;
  }
  /* ostrość środka kadru w pełnej rozdzielczości: rozmazane klatki mają mało drobnych różnic */
  const oc=document.createElement('canvas');oc.width=oc.height=360;const og=oc.getContext('2d',{willReadFrequently:true});
  function ostrosc(z,cx,cy){og.drawImage(z,cx-180,cy-180,360,360,0,0,360,360);const d=og.getImageData(0,0,360,360).data;let s=0;const l=i=>d[i]+2*d[i+1]+d[i+2];for(let y=2;y<358;y+=2)for(let x=2;x<358;x++){const i=(y*360+x)*4,w=4*l(i)-l(i-4)-l(i+4)-l(i-1440)-l(i+1440);s+=w*w}return s}
  return{klatka,zeruj,ostrosc,ruch,piramida,wolno:()=>ile>45&&czas>26};
})();
