(()=>{
 const root=document.documentElement;
 const get=k=>{try{return localStorage.getItem('roomzy.'+k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem('roomzy.'+k,v)}catch{}};
    const auto = () => {
        const date = document.getElementById('checkin')?.value ||
            new URLSearchParams(location.search).get('CheckinDate') || '';

        const match = /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.exec(date);

        const month = match
            ? Number(match[1])
            : new Date().getMonth() + 1;

        return month >= 5 && month <= 10
            ? 'summer'
            : 'winter';
    };
 let pref=get('season');
 if(!['winter','summer'].includes(pref))pref='auto';
 const theme=()=>root.dataset.season=pref==='auto'?auto():pref;
 theme();
 let paused=get('motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('paused',paused);
 document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id),s=el('season'),btn=el('motion'),canvas=el('weather');
     if (!s) return;

     s.value = pref;

     function applyTheme() {
         const previous = root.dataset.season;

         theme();

         if (canvas && previous !== root.dataset.season) {
             refresh();
         }
     }

     s.onchange = () => {
         pref = s.value;
         put('season', pref);
         applyTheme();
     };

     theme();

     if (!canvas) {
         if (btn) btn.hidden = true;
         return;
     }

     const checkin = el('checkin');

     function syncSeason() {
         if (pref === 'auto') {
             applyTheme();
         }
     }

     checkin?.addEventListener('input', syncSeason);
     checkin?.addEventListener('change', syncSeason);

     window.addEventListener('pageshow', syncSeason);
 const form=el('ara'),guests=el('guests');
 function sync(){
 const {rooms,adults}=form.elements,n=+el('kids').value;
 el('total').textContent=adults.value+' yetişkin, '+(n?n+' çocuk, ':'')+rooms.value+' oda';
 el('unit').textContent=el('currency').value;
 }
 sync(); form.addEventListener('click',sync);form.addEventListener('change',sync);
 form.addEventListener('invalid',e=>{if(guests.contains(e.target))guests.open=true},true);
 el('done').onclick=()=>{if([...el('ages').querySelectorAll('select')].every(x=>x.reportValidity()))guests.open=false};
 document.addEventListener('click',e=>{if(!guests.contains(e.target))guests.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')guests.open=false});
 const ctx=canvas.getContext('2d'),rand=Math.random;
 const particles=Array.from({length:125},()=>[rand(),rand(),rand()]);
 let frame,last=0,t=0,visible=true;
 function resize(){
 const scale=Math.min(devicePixelRatio||1,2);
 canvas.width=canvas.clientWidth*scale;canvas.height=canvas.clientHeight*scale;
 ctx.setTransform(scale,0,0,scale,0,0);
 refresh();
 }
 function draw(now){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 t+=last?Math.min(.05,(now-last)/1000):0;last=now;
 ctx.clearRect(0,0,w,h);
 if(root.dataset.season==='winter'){
 ctx.fillStyle='white';
 for(const [x,y,z] of particles){
 const v=(y+t*(.05+.10*z))%1;
 ctx.globalAlpha=(.23+.56*z)*Math.min(1,v*10,(1-v)*5);
 ctx.beginPath();ctx.arc((x*w+Math.cos(t+x*66)*18+w+30-t*16%(w+30))%(w+30)-15,v*h,.6+z*2,0,7);ctx.fill()
 }
 }else{
 // Match the centered cover crop of the 2:1 photograph.
 const width=Math.max(w,h*2),height=width/2,X=w*.5-width*.08,Y=h*.5-height*.055;
 const g=ctx.createRadialGradient(X,Y,0,X,Y,145);
 g.addColorStop(0,'#fff8c9');g.addColorStop(.25,'#ffbb4345');g.addColorStop(1,'#ffbb4300');
 ctx.globalAlpha=.72+.22*Math.sin(t*1.7);ctx.fillStyle=g;ctx.fillRect(X-150,Y-150,300,300);
 ctx.fillStyle='#fff9cf';
 for(const [u,v,f] of particles){
 const k=Math.max(0,Math.cos(f*6.28+t*(1+v)))**4;
 ctx.globalAlpha=k*.8;ctx.beginPath();ctx.ellipse(X+(u-.5)*(82+110*v)+8*Math.sin(t*1.3+f*6),Y+height*(.116+v*.19)+2*Math.sin(t*2+f*6),1+6*k,.6+v,0,0,7);ctx.fill()
 }
 }
 frame=requestAnimationFrame(draw);
 }
 function refresh(){
 cancelAnimationFrame(frame);last=0;
 ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
 if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
 btn.textContent=paused?'▷':'Ⅱ';btn.setAttribute('aria-label',paused?'Animasyonu başlat':'Animasyonu durdur');
 }
 btn.onclick=()=>{paused=!paused;put('motion',paused?'off':'on');root.classList.toggle('paused',paused);refresh()};
 document.addEventListener('visibilitychange',refresh);
 if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
 window.addEventListener('resize',resize);resize();
 });
})();

// Keep the native select as the source of truth and as a no-enhancement fallback.
document.addEventListener('DOMContentLoaded',()=>{
 const select=document.getElementById('season');
 if(!select || !select.parentElement)return;
 const modes=[
  ['auto','Otomatik','Tarihe göre değişir','M12 2a10 10 0 1 0 .01 0M12 6v6l4 2'],
  ['winter','Kış','Alpler','M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4M17 18l-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1'],
  ['summer','Yaz','Maldivler','M12 7a5 5 0 1 0 .01 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2']
 ];
 const icon=d=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
 const wrap=document.createElement('div');
 wrap.className='seasons';
 wrap.innerHTML=`<button type="button" class="season-pill" aria-controls="season-panel" aria-expanded="false"></button>
 <div hidden id="season-panel" role="group" aria-label="Mevsim seçimi">
 <b>MEVSİM SEÇİMİ</b>${modes.map(([id,title,sub,d])=>`<button type="button" data-mode="${id}">
 <span class="land">${icon(d)}</span><span>${title}<small>${sub}</small></span>${icon('M5 12l4 4 10-10')}</button>`).join('')}</div>`;
 const pill=wrap.firstElementChild,panel=wrap.lastElementChild,items=[...panel.querySelectorAll('button')];
 function update(){
  const [,name,,d]=modes.find(([id])=>id===select.value);
  pill.innerHTML=icon(d)+'<span>'+name+'</span>'+icon('M6 9l6 6 6-6');
  pill.setAttribute('aria-label','Mevsim seçimi, '+name);
  items.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===select.value)));
 }
 function open(on){panel.hidden=!on;pill.setAttribute('aria-expanded',String(on))}
 pill.onclick=()=>open(panel.hidden);
 items.forEach(b=>b.onclick=()=>{
  select.value=b.dataset.mode;select.dispatchEvent(new Event('change',{bubbles:true}));
  open(false);pill.focus();
 });
 wrap.onkeydown=e=>{
  if(e.key==='Escape'){open(false);pill.focus();return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();open(true);
  const n=items.indexOf(document.activeElement);
  const next=e.key==='Home'?0:e.key==='End'?2:n<0?modes.findIndex(([id])=>id===select.value):(n+(e.key==='ArrowUp'?2:1))%3;
  items[next].focus();
 };
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))open(false)});
 wrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget))open(false)});
 select.addEventListener('change',update);
 update();select.after(wrap);select.hidden=true;
});
