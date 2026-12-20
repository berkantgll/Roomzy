(()=>{
 const root=document.documentElement;
 const get=k=>{try{return localStorage.getItem('roomzy.'+k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem('roomzy.'+k,v)}catch{}};
 const auto=()=>[4,5,6,7,8,9].includes(new Date().getMonth())?'summer':'winter';
 let pref=get('season');
 if(!['winter','summer'].includes(pref))pref='auto';
 const theme=()=>root.dataset.season=pref==='auto'?auto():pref;
 theme();
 let paused=get('motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('paused',paused);
 document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id),s=el('season'),btn=el('motion'),canvas=el('weather');
 s.value=pref;
 s.onchange=()=>{pref=s.value;put('season',pref);theme();refresh()};
 if(!canvas){btn.hidden=true;return}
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
