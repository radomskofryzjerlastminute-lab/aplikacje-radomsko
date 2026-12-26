/* Mowa: czytanie zdanie po zdaniu głosem telefonu. */
const MOWA=(()=>{
  const S=window.speechSynthesis;let tempo=1,glos='',nr=0,trzym=null;
  const glosy=()=>S?S.getVoices().filter(v=>/^pl/i.test(v.lang)):[];
  /* zdania do ok. 220 znaków: dłuższe wypowiedzi część przeglądarek ucina */
  function zdania(t){
    const w=[],SKR=/(^|[\s(])(np|tzn|tj|ul|al|os|nr|ok|m\.in|godz|tel|str|prof|dr|mgr|inż|im|św|itp|pkt|art|ust|poz|r|w|s|\d{1,2}|\p{Lu})\.$/iu;let b='';
    const dodaj=s=>{while(s.length>220){let i=s.slice(0,220).search(/[,;:–][^,;:–]*$/);if(i<80)i=s.lastIndexOf(' ',220);if(i<40)i=219;w.push(s.slice(0,i+1).trim());s=s.slice(i+1).trim()}if(s)w.push(s)};
    for(const c of t.replace(/\s+/g,' ').trim().split(' ')){b+=(b?' ':'')+c;if(/[.!?…]["”)]*$/.test(c)&&!SKR.test(b)){dodaj(b);b=''}}
    if(b)dodaj(b);return w;
  }
  function stop(){nr++;clearTimeout(trzym);S?.cancel()}
  function mow(t,koniec){
    if(!S)return koniec?.('brak');stop();const ja=nr,u=new SpeechSynthesisUtterance(t),g=glosy(),v=g.find(x=>x.voiceURI===glos)||g.find(x=>x.localService)||g[0];
    u.lang='pl-PL';if(v)u.voice=v;u.rate=tempo;let raz=false,ruszyl=false;const k=p=>{if(raz||ja!==nr)return;raz=true;clearTimeout(trzym);koniec?.(p)};
    u.onstart=()=>ruszyl=true;u.onend=()=>k('');u.onerror=e=>{if(!/interrupted|canceled/.test(e.error))k('blad')};
    MOWA.u=u;setTimeout(()=>{if(ja===nr)S.speak(u)},60); /* odwołanie trzyma wypowiedź przy życiu, odstęp: po cancel() Chrome gubi natychmiastowe speak() */
    trzym=setTimeout(()=>{if(!ruszyl)k('brak')},6000);
  }
  return{mow,stop,zdania,glosy,jest:()=>!!S,odblokuj(){if(S&&!S.speaking){const u=new SpeechSynthesisUtterance(' ');u.volume=0;S.speak(u)}},set tempo(x){tempo=x},set glos(x){glos=x}};
})();
