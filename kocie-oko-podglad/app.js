/* Kocie oko: lupa, czytanie na głos, opis zdjęcia, strony i kolory dla osób, które słabo widzą. */
{
const $=i=>document.getElementById(i),stage=$('stage'),video=$('video'),still=$('still'),KOR=document.documentElement;
const SERWER='https://mqocnmjzvysidskgoxrn.supabase.co/functions/v1/kocie-oko',KLUCZ='sb_publishable_evKfPLuliY64gf7bnxFNXw_PtV1FUQr';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sup=t=>t?.getCapabilities?.()||{},INAPP=/FBAN|FBAV|Instagram|Messenger/i.test(navigator.userAgent);
/* ustawienia: tylko w tej przeglądarce */
let U={r:'1',k:'',lit:1,tempo:1,glos:'',mow:false,ai:0,stab:true,kolory:0,obiektyw:''};try{Object.assign(U,JSON.parse(localStorage.getItem('kocieoko')))}catch{}
const zapisz=()=>{try{localStorage.setItem('kocieoko',JSON.stringify(U))}catch{}};
function wyglad(){KOR.dataset.r=U.r;if(U.k)KOR.dataset.k=U.k;else delete KOR.dataset.k;$('tekst').style.setProperty('--lit',U.lit);MOWA.tempo=U.tempo;MOWA.glos=U.glos;
  for(const[i,k]of[['uR','r'],['uK','k']])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset[k]===U[k]);$('uM').checked=U.mow;$('tempo').textContent=NAZWY[U.tempo]||U.tempo}
const TEMPA=[.6,.8,1,1.25,1.5,1.8],NAZWY={.6:'Bardzo wolne',.8:'Wolne',1:'Zwykłe',1.25:'Szybkie',1.5:'Szybsze',1.8:'Najszybsze'};

/* ---------- przechodzenie między ekranami; „wstecz” w telefonie też działa ---------- */
let widok='start',tryb='';
function pokaz(w,t,cofa){
  if(widok==='kam'&&w!=='kam')wylacz();if(widok==='czyt'&&w!=='czyt')stopCzyt();
  widok=w;tryb=t||tryb;document.body.dataset.w=w;document.body.dataset.t=tryb;
  if(!cofa)history.pushState({w,t:tryb},'');if(w!=='kam')window.scrollTo(0,0);
}
function wejdz(t){
  MOWA.stop();MOWA.odblokuj();$('eB').hidden=true;
  if(t==='ekran')return pokaz('ekran',t);
  pokaz('kam',t);z=1;px=py=0;$('toast').hidden=true;$('more').hidden=true;$('cfg').setAttribute('aria-expanded',false);
  const G={lupa:['#i-czyt','Przeczytaj'],czytaj:['#i-czyt','Przeczytaj'],opis:['#i-opis','Opisz'],kolor:['#i-kolor','Powiedz kolor']}[t];
  $('glowny').innerHTML=`<svg><use href="${G[0]}"/></svg><span>${G[1]}</span>`;
  $('cel').hidden=t!=='kolor';podp({czytaj:'Obejmij cały napis',opis:'Skieruj aparat na to, co opisać',kolor:'Skieruj kółko na przedmiot'}[t]||'');wlacz();
}
addEventListener('popstate',e=>{czekajKoniec();for(const d of document.querySelectorAll('dialog[open]'))d.close();const s=e.state||{w:'start'};
  if(s.w==='czyt'&&!CZ.z.length||s.w==='kam'&&!s.t)return pokaz('start','',true);pokaz(s.w,s.t,true);if(s.w==='kam')wejdzPonownie(s.t)});
function wejdzPonownie(t){tryb=t;document.body.dataset.t=t;$('cel').hidden=t!=='kolor';wlacz()}
const wstecz=()=>history.state?.w&&history.state.w!=='start'?history.back():pokaz('start','',true);

/* ---------- komunikaty ---------- */
let tT=0;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('toast').hidden=true,4000);if(U.mow)MOWA.mow(t)};
function podp(t,duzy){$('podp').textContent=t;$('podp').hidden=!t;$('podp').classList.toggle('duzy',!!duzy)}
let praca=0;function czekaj(t){praca++;$('czT').textContent=t;pas(.06);$('czekaj').hidden=false;$('przerw').focus({preventScroll:true});MOWA.mow(t);return praca}
const pas=p=>$('czekaj').querySelector('i').style.width=clamp(p*100,6,100)+'%',wazna=n=>n===praca&&!$('czekaj').hidden;
function czekajKoniec(){praca++;$('czekaj').hidden=true}
$('przerw').onclick=()=>{czekajKoniec();MOWA.stop()};

/* ---------- aparat ---------- */
let stream=null,track=null,caps={},z=1,base=1,hwMax=1,hw=1,stillHw=1,px=0,py=0,rot=0,torch=false,orig=null,isPhoto=false,wake=null,starting=false,url='',blob=null,nazwa='';
const ZMAX=20,zywy=()=>!orig&&video.videoWidth>0,digital=()=>Math.max(1,z/(orig?stillHw:hw));
const FILTRY=['','grayscale(1) contrast(1.8)','grayscale(1) contrast(1.8) invert(1)','grayscale(1) contrast(1.8) invert(1)'],NKOL=['Zwykłe kolory','Czarne na białym','Białe na czarnym','Żółte na czarnym'];
function draw(){
  const W=stage.clientWidth,H=stage.clientHeight,d=digital(),side=rot%180!==0,lupa=tryb==='lupa';
  px=clamp(px,-W*(d-1)/2,W*(d-1)/2);py=clamp(py,-H*(d-1)/2,H*(d-1)/2);
  for(const e of[video,still]){e.style.width=(side?H:W)+'px';e.style.height=(side?W:H)+'px';e.style.transform=`translate(-50%,-50%) translate(${px}px,${py}px) scale(${d}) rotate(${rot}deg)`}
  still.style.objectFit=isPhoto?'contain':'cover';$('view').style.filter=lupa?`brightness(${$('bri').value}%) contrast(${$('con').value}%) ${FILTRY[U.kolory]}`:'none';$('zol').hidden=!(lupa&&U.kolory===3);
  $('zoom').value=1000*Math.log(z)/Math.log(ZMAX);$('zv').textContent=z.toFixed(1).replace('.',',')+'×';$('zoom').setAttribute('aria-valuetext',z.toFixed(1).replace('.',',')+' razy');
}
function ui(){still.hidden=!orig;video.hidden=!!orig;$('torch').setAttribute('aria-pressed',torch);$('freeze').setAttribute('aria-pressed',!!orig);$('freeze').innerHTML=`<svg><use href="#${orig?'i-graj':'i-stop'}"/></svg><span>${orig?'Na żywo':'Stop klatka'}</span>`;draw()}
let zBusy=false;
/* przy stabilizacji aparat zbliża trochę mniej, a resztę powiększamy sami: ten zapas po bokach pozwala przesuwać obraz */
const celHw=()=>clamp(U.stab?z/Math.min(1.3,z):z,1,hwMax);
async function pushZoom(){if(zBusy||!track||orig||hwMax<=1)return;zBusy=true;try{for(let w;track&&!orig&&Math.abs((w=celHw())-hw)>.01;){await track.applyConstraints({advanced:[{zoom:w*base}]});hw=w;draw()}}catch{hwMax=Math.max(1,hw)}zBusy=false}
function setZoom(v,cx=0,cy=0){const a=digital();z=clamp(v,1,ZMAX);if(orig)z=Math.max(z,stillHw);const k=digital()/a;px=cx-(cx-px)*k;py=cy-(cy-py)*k;draw();pushZoom()}
const BLAD={NotAllowedError:'Brak zgody na aparat. Jak ją włączyć, przeczytasz na pierwszym ekranie w „Pomocy”.',NotFoundError:'Nie znaleziono aparatu w tym urządzeniu.',NotReadableError:'Aparat jest zajęty przez inną aplikację. Zamknij ją i spróbuj ponownie.',NoApi:'Ta przeglądarka nie udostępnia aparatu. Otwórz stronę w Chrome lub Safari.'};
async function wlacz(){
  if(starting)return;starting=true;$('brak').hidden=true;orig=null;isPhoto=false;ui();const dla=tryb;
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw{name:'NoApi'};stopTracks();
    const size=tryb==='czytaj'?{width:{ideal:3840},height:{ideal:2160}}:{width:{ideal:1920},height:{ideal:1080}},ask=s=>navigator.mediaDevices.getUserMedia({audio:false,video:{...size,...s}}),tyl={facingMode:{ideal:'environment'}};
    try{stream=await ask(U.obiektyw?{deviceId:{exact:U.obiektyw}}:tyl)}catch(e){if(!U.obiektyw||e.name==='NotAllowedError')throw e;U.obiektyw='';stream=await ask(tyl)}
    if(widok!=='kam'||document.hidden){stopTracks()}
    else{
      track=stream.getVideoTracks()[0];video.srcObject=stream;await video.play().catch(()=>{});caps=sup(track);
      base=caps.zoom?Math.max(1,caps.zoom.min):1;hwMax=caps.zoom?Math.max(1,caps.zoom.max/base):1;hw=1;torch=false;
      track.onended=()=>brak('Aparat został wyłączony.');
      if(caps.focusMode?.includes('continuous'))track.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
      if(caps.zoom)await track?.applyConstraints({advanced:[{zoom:base}]}).catch(()=>{});
      ui();pushZoom();stabOn();obiektywy();czuwaj();
    }
  }catch(e){if(widok==='kam')brak(INAPP?'Tu aparat może nie działać. Dotknij ⋯ lub ⋮ w rogu ekranu i wybierz „Otwórz w przeglądarce”.':BLAD[e.name]||'Nie udało się włączyć aparatu.')}
  starting=false;if(widok==='kam'&&tryb!==dla&&!stream)wlacz();
}
function brak(t){stopTracks();$('msg').textContent=t;$('brak').hidden=false;MOWA.mow(t)}
function stopTracks(){if(track)track.onended=null;stream?.getTracks().forEach(t=>t.stop());stream=track=null;video.srcObject=null;torch=false}
function wylacz(){stabOff();stopTracks();orig=null;$('brak').hidden=true;wake?.release?.().catch(()=>{});wake=null}
async function czuwaj(){try{wake=await navigator.wakeLock.request('screen')}catch{}}
async function obiektywy(){try{const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&d.deviceId),cur=track?.getSettings().deviceId;$('lensrow').hidden=l.length<2;
  $('lens').replaceChildren(...l.map((d,i)=>{const o=new Option(`${i+1}. ${/front|przedni/i.test(d.label)?'przedni':/back|rear|tyln/i.test(d.label)?'tylny':d.label||'aparat'}`,d.deviceId);o.selected=d.deviceId===cur;return o}))}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(stream&&!orig)stopTracks()}else if(widok==='kam'&&!orig&&$('brak').hidden)wlacz();else if(widok==='czyt'||widok==='kam')czuwaj()});
/* to, co widać na ekranie, w pełnej ostrości i bez filtrów */
function kadr(max=2600,zr){
  const src=zr||orig||video,sw=src.videoWidth||src.width,sh=src.videoHeight||src.height;if(!sw)return null;
  const W=stage.clientWidth,H=stage.clientHeight,side=rot%180!==0,bw=side?H:W,bh=side?W:H,f=(isPhoto?Math.min:Math.max)(bw/sw,bh/sh),d=digital(),c=document.createElement('canvas');
  let x0=0,y0=0,cw=W,ch=H;if(isPhoto&&d===1){cw=side?sh*f:sw*f;ch=side?sw*f:sh*f;x0=(W-cw)/2;y0=(H-ch)/2}
  const k=Math.min(max/Math.max(cw,ch),1/(f*d)*1.001,8);c.width=Math.max(1,Math.round(cw*k));c.height=Math.max(1,Math.round(ch*k));
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.scale(k,k);g.translate(W/2-x0+px+(orig?0:kor[0]),H/2-y0+py+(orig?0:kor[1]));g.scale(d,d);g.rotate(rot*Math.PI/180);g.drawImage(src,-sw*f/2,-sh*f/2,sw*f,sh*f);return c;
}
/* stabilizacja na żywo: każdą klatkę rysujemy sami, przesuniętą o wyliczoną poprawkę */
const stab=$('stab');let kor=[0,0],petla=0;
function rysujWidok(g,x,y){const sw=video.videoWidth,sh=video.videoHeight,W=stage.clientWidth,H=stage.clientHeight,side=rot%180!==0,f=Math.max((side?H:W)/sw,(side?W:H)/sh),d=digital();g.translate(W/2+px+x,H/2+py+y);g.scale(d,d);g.rotate(rot*Math.PI/180);g.drawImage(video,-sw*f/2,-sh*f/2,sw*f,sh*f)}
function stabKlatka(){
  const W=stage.clientWidth,H=stage.clientHeight,sw=video.videoWidth,sh=video.videoHeight,side=rot%180!==0,d=digital(),f=Math.max((side?H:W)/sw,(side?W:H)/sh),mx=Math.max(0,((side?sh:sw)*f*d-W)/2),my=Math.max(0,((side?sw:sh)*f*d-H)/2);
  kor=STABIL.klatka(g=>rysujWidok(g,0,0),W,H,[-mx-px,mx-px,-my-py,my-py],[W,H,sw,sh,rot,d.toFixed(3),hw.toFixed(2),px|0,py|0].join());
  const q=Math.min(2,devicePixelRatio||1),w=Math.round(W*q),h=Math.round(H*q);if(stab.width!==w||stab.height!==h){stab.width=w;stab.height=h}
  const g=stab.getContext('2d');g.setTransform(q,0,0,q,0,0);rysujWidok(g,...kor);stab.hidden=false;
  if(STABIL.wolno()){U.stab=false;stabOff();toast('Ten telefon jest za wolny na stabilizację. Wyłączyłem ją.')}
}
function stabOff(){petla++;kor=[0,0];stab.hidden=true;STABIL.zeruj();$('stabU').setAttribute('aria-pressed',U.stab)}
function stabOn(){stabOff();if(!U.stab||tryb!=='lupa')return;const ja=petla;let ost=-1;
  const dalej=()=>{if(ja===petla)video.requestVideoFrameCallback?video.requestVideoFrameCallback(krok):requestAnimationFrame(krok)};
  const krok=()=>{if(ja!==petla)return;if(orig||!stream||widok!=='kam')return stabOff();if(video.videoWidth&&(video.requestVideoFrameCallback||video.currentTime!==ost)){ost=video.currentTime;stabKlatka()}dalej()};dalej()}
/* najostrzejsza z kilku kolejnych klatek (ok. 0,4 s): pomija te rozmazane drgnięciem ręki */
let zbiera=null;
const najostrzejsza=()=>orig?Promise.resolve(orig):zbiera||(zbiera=seria().finally(()=>zbiera=null));
async function seria(){
  if(!video.videoWidth)return null;const w=video.videoWidth,h=video.videoHeight,t=performance.now(),nowa=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};let a=nowa(),b=nowa(),naj=-1,k=[0,0];
  for(let i=0;i<8&&(i<3||performance.now()-t<420)&&stream;i++){
    if(i)await new Promise(ok=>{const s=setTimeout(ok,90);video.requestVideoFrameCallback?.(()=>{clearTimeout(s);ok()})});
    if(!stream||video.videoWidth!==w)break;b.getContext('2d').drawImage(video,0,0);const o=STABIL.ostrosc(b,w/2,h/2);if(o>naj){naj=o;k=[...kor];[a,b]=[b,a]}}
    kor=k;return naj<0?null:a
}
async function zatrzymaj(){if(!zywy())return;const c=await najostrzejsza();if(!c||orig||widok!=='kam')return;px+=kor[0];py+=kor[1];orig=c;stillHw=hw;isPhoto=false;stabOff();pokazStill()}
function pokazStill(){still.width=orig.width;still.height=orig.height;still.getContext('2d').drawImage(orig,0,0);ui()}
async function zPliku(f){const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,4096/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c}catch{return null}finally{URL.revokeObjectURL(u)}}

/* ---------- główny przycisk ---------- */
$('glowny').onclick=async()=>{
  if(tryb==='kolor')return kolor();
  if(zbiera)return;const t=tryb;if(t!=='opis')MOWA.odblokuj();const zr=await najostrzejsza();if(widok!=='kam'||tryb!==t)return;const k=zr&&kadr(tryb==='opis'?1280:3200,zr);if(!k)return toast('Poczekaj, aż pojawi się obraz.');navigator.vibrate?.(40);
  if(tryb==='opis')opisz(k);else przeczytaj(k);
};
async function przeczytaj(k){
  MOWA.odblokuj();const n=czekaj('Czytam');let a=null;
  try{a=await CZYTNIK.czytaj(k,pas,()=>wazna(n))}catch{if(wazna(n)){czekajKoniec();powiedz('Czytnik się nie wczytał. Sprawdź internet i spróbuj ponownie.')}return}
  if(!wazna(n)||!a)return;czekajKoniec();if(!a.length)return powiedz('Nie widzę wyraźnego napisu. Podejdź bliżej, trzymaj telefon prosto i zaświeć światło.');
  tekst('',a,'Tekst odczytany ze zdjęcia może mieć błędy.');
}
const powiedz=t=>{if(widok==='ekran'){$('eB').textContent=t;$('eB').hidden=false}else toast(t);if(!(U.mow&&widok!=='ekran'))MOWA.mow(t)};

/* opis zdjęcia: dopiero po zgodzie */
let doOpisu=null;
function opisz(k){doOpisu=k;if(!U.ai){$('dZ').showModal();return}wyslijOpis()}
$('zT').onclick=()=>{U.ai=1;zapisz();$('dZ').close();MOWA.odblokuj();wyslijOpis()};$('zN').onclick=()=>{doOpisu=null;$('dZ').close()};
async function serwer(b,ms){const r=await fetch(SERWER,{method:'POST',signal:AbortSignal.timeout?.(ms),headers:{apikey:KLUCZ,authorization:'Bearer '+KLUCZ,'content-type':'application/json'},body:JSON.stringify(b)});return r.json()}
const idT=()=>{try{let i=localStorage.getItem('kocieoko_id');if(!i)localStorage.setItem('kocieoko_id',i=crypto.randomUUID());return i}catch{return'brak'}};
async function wyslijOpis(){
  const k=doOpisu;doOpisu=null;if(!k)return;const n=czekaj('Patrzę');pas(.3);let r;
  try{r=await serwer({co:'opis',kto:idT(),obraz:k.toDataURL('image/jpeg',.82).split(',')[1]},30000)}catch{r={st:'siec'}}
  if(!wazna(n))return;czekajKoniec();if(r.st!=='ok')return powiedz(KOM[r.st]||KOM.blad);
  tekst('Opis',r.tekst.split(/\n+/),'Opis przygotowała sztuczna inteligencja. Może się pomylić.');
}
const KOM={limit:'Na dziś wykorzystano limit. Spróbuj jutro.',siec:'Brak połączenia z internetem.',wylaczone:'Opis zdjęć jest teraz wyłączony.',adres:'Nie rozumiem tego adresu. Sprawdź go i spróbuj ponownie.',strona:'Nie udało się otworzyć tej strony. Skopiuj jej tekst albo zrób zrzut ekranu.',pusta:'Na tej stronie nie znalazłem tekstu. Zrób zrzut ekranu i wybierz go tutaj.',blad:'Nie udało się. Spróbuj ponownie za chwilę.'};

/* ---------- strona, skopiowany tekst, zrzut ekranu ---------- */
const ADRES=/^(https?:\/\/)?([\p{L}\d-]+\.)+\p{L}{2,}(:\d+)?([/?#]\S*)?$/iu;
async function wczytaj(t){
  t=(t||'').trim();$('eB').hidden=true;if(!t)return powiedz('Nic nie jest skopiowane. Skopiuj tekst albo adres i wróć tutaj.');
  const l=/https?:\/\/\S+/.exec(t),sam=ADRES.test(t)?t:l&&t.replace(l[0],'').trim().length<160?l[0]:'';
  if(!sam)return tekst('',t.split(/\n+/));
  const n=czekaj('Otwieram stronę');pas(.4);let r;try{r=await serwer({co:'strona',kto:idT(),adres:/^https?:/i.test(sam)?sam:'https://'+sam},20000)}catch{r={st:'siec'}}
  if(!wazna(n))return;czekajKoniec();if(r.st!=='ok')return powiedz(KOM[r.st]||KOM.blad);tekst(r.tytul,r.tekst.split(/\n+/),r.uciete?'Strona jest bardzo długa. To jej początek.':'');
}
$('wklej').onclick=async()=>{MOWA.odblokuj();let t;try{t=await navigator.clipboard.readText()}catch{$('adr').focus();return powiedz('Telefon nie pozwolił wkleić. Przytrzymaj palec w polu poniżej i wybierz „Wklej”.')}wczytaj(t)};
$('fA').onsubmit=e=>{e.preventDefault();MOWA.odblokuj();wczytaj($('adr').value)};
let plikDo='';const wybierz=d=>{plikDo=d;$('file').click()};
$('zrzut').onclick=()=>{MOWA.odblokuj();wybierz('czytaj')};$('gal').onclick=$('gal2').onclick=()=>wybierz('kam');
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)zdjecie(f)};
async function zdjecie(f){const c=await zPliku(f);if(!c)return powiedz('Nie udało się otworzyć tego pliku jako zdjęcia.');
  if(plikDo==='czytaj')return przeczytaj(c);stopTracks();$('brak').hidden=true;orig=c;isPhoto=true;stillHw=z=1;px=py=0;pokazStill();podp('');if(tryb==='opis')opisz(c.width>1280||c.height>1280?kadr(1280):c);else if(tryb==='czytaj')przeczytaj(c)}
/* „Udostępnij” z innej aplikacji (Android) */
async function udostepnione(){
  history.replaceState({w:'start'},'',location.pathname);try{const c=await caches.open('kocieoko-udost'),d=await(await c.match('dane'))?.json(),o=await c.match('obraz');await caches.delete('kocieoko-udost');
    if(o){pokaz('ekran','ekran');plikDo='czytaj';return zdjecie(await o.blob())}if(d){pokaz('ekran','ekran');wczytaj(d.url||d.text||d.title)}}catch{}
}

/* ---------- czytanie ---------- */
let CZ={z:[],i:0,gra:false};
function tekst(tyt,ak,uw){
  const a=$('tekst');a.replaceChildren();CZ={z:[],i:0,gra:false};
  const zd=(el,t)=>{for(const s of MOWA.zdania(t)){const x=document.createElement('span'),i=CZ.z.length;x.textContent=s;x.onclick=()=>{CZ.i=i;graj()};CZ.z.push(x);el.append(x,' ')}};
  if(tyt){const h=document.createElement('h2');zd(h,tyt);a.append(h)}
  for(const t of ak)if(t.trim()){const p=document.createElement('p');zd(p,t);a.append(p)}
  if(uw){const s=document.createElement('small');s.textContent=uw;a.append(s)}
  if(widok==='czyt')stopCzyt();else pokaz('czyt');a.scrollTop=0;$('sinfo').hidden=true;czuwaj();graj();
}
function zazn(){CZ.z.forEach((x,i)=>x.classList.toggle('t',i===CZ.i));const x=CZ.z[CZ.i];if(x){const a=$('tekst'),r=x.getBoundingClientRect(),q=a.getBoundingClientRect();if(r.top<q.top+20||r.bottom>q.bottom-20)a.scrollTop+=r.top-q.top-q.height*.25}}
function przyc(){$('graj').innerHTML=`<svg><use href="#${CZ.gra?'i-stop':'i-graj'}"/></svg><span>${CZ.gra?'Stop':'Czytaj'}</span>`}
function graj(){
  if(!CZ.z.length)return;if(CZ.i>=CZ.z.length)CZ.i=0;CZ.gra=true;przyc();zazn();const g=CZ;
  MOWA.mow(CZ.z[CZ.i].textContent,b=>{if(CZ!==g||!CZ.gra)return;if(b){CZ.gra=false;przyc();$('sinfo').textContent=b==='brak'?'Telefon nie ma głosu do czytania albo jest wyciszony. Sprawdź głośność.':'Czytanie się przerwało. Dotknij „Czytaj”.';$('sinfo').hidden=false;return}
    if(CZ.i<CZ.z.length-1){CZ.i++;graj()}else{CZ.gra=false;przyc();CZ.i=0}});
}
function stopCzyt(){CZ.gra=false;MOWA.stop();przyc()}
$('graj').onclick=()=>{$('sinfo').hidden=true;CZ.gra?stopCzyt():graj()};
const skok=d=>{const gral=CZ.gra;stopCzyt();CZ.i=clamp(CZ.i+d,0,CZ.z.length-1);zazn();if(gral)graj()};$('pop').onclick=()=>skok(-1);$('nas').onclick=()=>skok(1);
const zmTempo=d=>{U.tempo=TEMPA[clamp(TEMPA.indexOf(U.tempo)+d,0,TEMPA.length-1)]||1;zapisz();wyglad();if(CZ.gra)graj()};$('wol').onclick=()=>zmTempo(-1);$('szyb').onclick=()=>zmTempo(1);
const zmLit=d=>{U.lit=clamp(Math.round((U.lit+d)*100)/100,.8,3);zapisz();wyglad();zazn()};$('mniej').onclick=()=>zmLit(-.2);$('wiek').onclick=()=>zmLit(.2);

/* ---------- kolor ---------- */
function nazwaKoloru(r,g,b){
  const M=Math.max(r,g,b)/255,m=Math.min(r,g,b)/255,L=(M+m)/2,d=M-m,S=d===0?0:d/(1-Math.abs(2*L-1));let h=0;if(d){const[R,G,B]=[r/255,g/255,b/255];h=M===R?((G-B)/d+6)%6:M===G?(B-R)/d+2:(R-G)/d+4;h*=60}
  if(M<.16)return'czarny';if(d<.07||S<.1)return L>.86?'biały':L>.66?'jasnoszary':L>.36?'szary':L>.17?'ciemnoszary':'czarny';
  if(h>=20&&h<65&&L>.72&&S<.75)return'beżowy';if(h>=12&&h<48&&L<.42)return L<.2?'ciemnobrązowy':'brązowy';if(h>=48&&h<75&&L<.36)return'oliwkowy';
  if((h<12||h>=335)&&L>.7)return'różowy';if(h>=290&&h<335)return L<.3?'ciemnofioletowy':'różowy';if((h<12||h>=335)&&L<.25)return'bordowy';if(h>=205&&h<255&&L<.24)return'granatowy';
  const n=h<12||h>=345?'czerwony':h<20?'czerwony':h<42?'pomarańczowy':h<68?'żółty':h<165?'zielony':h<190?'turkusowy':h<255?'niebieski':h<290?'fioletowy':'różowy';
  return L>.74?'jasno'+n:L<.24?'ciemno'+n:n;
}
function probka(){const s=orig||video,w=s.videoWidth||s.width,h=s.videoHeight||s.height;if(!w)return null;const r=Math.min(w,h)*.045,c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(s,w/2-r,h/2-r,2*r,2*r,0,0,24,24);const d=g.getImageData(0,0,24,24).data,k=[0,1,2].map(i=>{const t=[];for(let j=i;j<d.length;j+=4)t.push(d[j]);return t.sort((a,b)=>a-b)[t.length>>1]});return nazwaKoloru(...k)}
function kolor(){const n=probka();if(!n)return toast('Poczekaj, aż pojawi się obraz.');podp(n[0].toUpperCase()+n.slice(1),true);MOWA.mow(n)}

/* ---------- przyciski lupy ---------- */
$('zoom').oninput=e=>setZoom(ZMAX**(e.target.value/1000));$('in').onclick=()=>setZoom(z*1.35);$('out').onclick=()=>setZoom(z/1.35);
$('freeze').onclick=()=>{if(orig){orig=null;isPhoto=false;if(stream){ui();pushZoom();stabOn()}else wlacz()}else zatrzymaj()};
$('kol').onclick=()=>{U.kolory=(U.kolory+1)%4;zapisz();draw();toast(NKOL[U.kolory])};
$('torch').onclick=async()=>{if(!track||orig)return toast('Latarka działa przy włączonym aparacie.');if(!caps.torch)return toast('Ta przeglądarka nie pozwala włączyć latarki.');try{await track.applyConstraints({advanced:[{torch:!torch}]});torch=!torch;ui()}catch{toast('Nie udało się włączyć latarki.')}};
$('cfg').onclick=()=>{const o=$('more').hidden;$('more').hidden=!o;$('cfg').setAttribute('aria-expanded',o)};
$('bri').oninput=$('con').oninput=draw;$('rot').onclick=()=>{rot=(rot+90)%360;px=py=0;draw()};
$('lens').onchange=e=>{U.obiektyw=e.target.value;zapisz();wlacz()};$('jeszcze').onclick=()=>wlacz();
$('focus').onclick=async()=>{const m=caps.focusMode||[];if(!track||!m.includes('single-shot')&&!m.includes('continuous'))return toast('Telefon sam ustawia ostrość. Odsuń go lekko.');try{await track.applyConstraints({advanced:[{focusMode:m.includes('single-shot')?'single-shot':'continuous'}]});toast('Ustawiam ostrość')}catch{toast('Nie udało się ustawić ostrości.')}};
$('stabU').onclick=()=>{U.stab=!U.stab;zapisz();stabOn();pushZoom();toast(U.stab?'Stabilizacja włączona':'Stabilizacja wyłączona')};
$('shot').onclick=async()=>{const zr=await najostrzejsza(),c=zr&&kadr(2400,zr);if(!c)return;const g=c.getContext('2d'),I=g.getImageData(0,0,c.width,c.height),d=I.data,b=$('bri').value/100,k=$('con').value/100,q=U.kolory;
  for(let i=0;i<d.length;i+=4){for(let j=i;j<i+3;j++)d[j]=(Math.min(255,d[j]*b)-127.5)*k+127.5;if(q){let v=clamp((.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]-127.5)*1.8+127.5,0,255);if(q>1)v=255-v;d[i]=v;d[i+1]=q===3?v*.9:v;d[i+2]=q===3?0:v}}
  g.putImageData(I,0,0);c.toBlob(x=>{if(!x)return toast('Nie udało się zrobić zdjęcia.');const t=new Date(),p=n=>String(n).padStart(2,'0');nazwa=`kocie-oko-${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}${p(t.getSeconds())}.jpg`;blob=x;URL.revokeObjectURL(url);url=URL.createObjectURL(x);$('prev').src=url;let m=false;try{m=navigator.canShare?.({files:[plik()]})}catch{}$('send').hidden=!m;$('dP').showModal()},'image/jpeg',.93)};
const plik=()=>new File([blob],nazwa,{type:'image/jpeg'});
$('save').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=nazwa;document.body.append(a);a.click();a.remove();$('dP').close();toast('Zdjęcie przekazane do zapisu')};
$('send').onclick=async()=>{try{await navigator.share({files:[plik()]});$('dP').close()}catch{}};
const pts=new Map(),at=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
stage.addEventListener('pointerdown',e=>{if(tryb!=='lupa'||e.target.closest('button,#pasek'))return;pts.set(e.pointerId,at(e));try{stage.setPointerCapture(e.pointerId)}catch{}});
stage.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=at(e);if(pts.size===1){px+=n[0]-o[0];py+=n[1]-o[1];pts.set(e.pointerId,n);draw()}
  else{const q=[...pts].find(([i])=>i!==e.pointerId)[1],l=p=>Math.hypot(p[0]-q[0],p[1]-q[1]);pts.set(e.pointerId,n);px+=(n[0]-o[0])/2;py+=(n[1]-o[1])/2;setZoom(z*l(n)/Math.max(1,l(o)),(n[0]+q[0])/2,(n[1]+q[1])/2)}});
for(const t of['pointerup','pointercancel'])stage.addEventListener(t,e=>pts.delete(e.pointerId));
stage.addEventListener('wheel',e=>{if(tryb==='lupa'){e.preventDefault();setZoom(z*Math.exp(-e.deltaY/500),...at(e))}},{passive:false});
new ResizeObserver(draw).observe(stage);

/* ---------- ustawienia ---------- */
function glosy(){const l=MOWA.glosy();$('glosR').hidden=l.length<2;$('glos').replaceChildren(...l.map((v,i)=>{const o=new Option(`Głos ${i+1}`+(v.localService?'':' (internet)'),v.voiceURI);o.selected=v.voiceURI===U.glos;return o}))}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=glosy;
$('ust').onclick=()=>{glosy();$('dU').showModal()};$('glos').onchange=e=>{U.glos=e.target.value;zapisz();wyglad();MOWA.mow('Tak będę czytać.')};$('uM').onchange=e=>{U.mow=e.target.checked;zapisz()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary');if(!b){if(e.target.tagName==='DIALOG'&&e.target.id!=='dZ')e.target.close();return}
  if(U.mow&&!b.dataset.tryb&&!['graj','pop','nas','glowny','przerw','kol','wklej','jeszcze','wol','szyb'].includes(b.id))MOWA.mow(b.getAttribute('aria-label')||b.textContent.trim());
  const d=b.dataset;if(d.tryb)wejdz(d.tryb);else if(d.wstecz!==undefined)wstecz();else if(d.zam!==undefined)b.closest('dialog').close();else if(d.r){U.r=d.r;zapisz();wyglad()}else if(d.k!==undefined){U.k=d.k;zapisz();wyglad()}
});
wyglad();ui();history.replaceState({w:'start'},'');
if(location.hash==='#udostepnione')udostepnione();else{const t=/^#(lupa|czytaj|opis|ekran|kolor)$/.exec(location.hash);if(t)wejdz(t[1])}

window.KOCIEOKO={nazwaKoloru,kadr};
}
