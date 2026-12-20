
'use strict';
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safePhoto=u=>/^https:\/\/([a-z0-9-]+\.)*bstatic\.com\//i.test(u||'')?u:'';
const photo=(url,name)=>safePhoto(url)?`<img loading="lazy" alt="${esc(name)}" src="${esc(url)}">`:'';
const money=p=>p?.value!=null?Number(p.value).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+' '+esc(p.currency):"Fiyat belirtilmedi";
const read=(key,store="localStorage")=>{try{return JSON.parse(globalThis[store].getItem(key))||{}}catch{return {}}};
const save=(key,obj,store="localStorage")=>{try{globalThis[store].setItem(key,JSON.stringify(obj))}catch{}};
let favorites=read('stay.favs');
function heart(id,name,link){
 return `<button class="fav-btn" type="button" data-id="${esc(id)}" data-name="${esc(name)}" data-link="${esc(link)}" aria-label="Favori durumunu değiştir" aria-pressed="${!!favorites[id]}">${favorites[id]?'♥':'♡'}</button>`;
}
function showSaved(){
 const entries=Object.values(favorites).filter(v=>v.link?.startsWith('/Stay/Detail?'));
 $('savedList').innerHTML=entries.map(v=>`<a class="d-block py-3 border-bottom" href="${esc(v.link)}">${esc(v.name)}</a>`).join('')||'Henüz otel kaydetmedin.';
 $('favorites').showModal();
}
$('saved').onclick=showSaved;
document.querySelectorAll('dialog .btn-close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('click',e=>{
 const b=e.target.closest('.fav-btn[data-id]');if(!b)return;
 const {id,name,link}=b.dataset;
 if(favorites[id])delete favorites[id];else favorites[id]={name,link};
 save('stay.favs',favorites);b.setAttribute('aria-pressed',String(!!favorites[id]));b.textContent=favorites[id]?'♥':'♡';
 if($('only')?.checked) $('filters').dispatchEvent(new Event('input'));
});
async function load(path,params,signal){
 const response=await fetch(path+'?'+params,{signal,headers:{Accept:'application/json'}});
 if(!response.ok)throw Error(response.status===400?'Arama bilgilerini ve tarihleri kontrol et.':`Servis yanıt vermedi (${response.status}). Tekrar deneyebilirsin.`);
 return response.json();
}
function home(){
 const f=$('ara'),dest=$('destination'),box=$('choices'),loc=$('loc'),start=$('checkin'),end=$('checkout');
 const iso=dt=>[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-');
 const after=(dt,n)=>{let t=new Date(dt+'T12:00:00');t.setDate(t.getDate()+n);return iso(t)};
 const saved=read('stay.search',"sessionStorage");
 start.min=iso(new Date());start.value=saved.CheckinDate>=start.min?saved.CheckinDate:after(start.min,1);
 end.value=saved.CheckoutDate||after(start.value,2);
 start.onchange=()=>{if(start.value){end.min=after(start.value,1);if(end.value<end.min)end.value=end.min;}}; start.onchange();
 dest.value=saved.destination||'';loc.value=saved.LocationId||'';$('currency').value=saved.CurrencyCode||'TRY';
 for(const key of ['adults','rooms']) if(saved[key])f.elements[key].value=saved[key];
 $('kids').value=saved.ages?.length||0;
 function ages(values){
  const a=$('ages');values??=Array.from(a.querySelectorAll('select'),s=>s.value);
  a.innerHTML=Array.from({length:Number($('kids').value)},(_,i)=>`<label>${i+1}. çocuk<select required name="ChildAges" class="form-select"><option value="">Yaş seç</option>${Array.from({length:18},(_,age)=>`<option value="${age}" ${String(age)===values[i]?'selected':''}>${age} yaş</option>`).join('')}</select></label>`).join('');
 }
 ages(saved.ages);
 f.querySelectorAll('.counter').forEach(c=>c.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const i=c.querySelector('input');i.value=Math.max(+c.dataset.min,Math.min(+c.dataset.max,+i.value+(b.dataset.action==='plus'?1:-1)));if(i.id==='kids') ages();
 });
 let action,timer,version=0;
 const cache=new Map();
 function suggest(now=false){
  clearTimeout(timer);action?.abort();loc.value='';const term=dest.value.trim(),v=++version;
  box.hidden=true;$('notice').textContent='';
  if(term.length<3)return;
  timer=setTimeout(async()=>{
   action=new AbortController();box.hidden=false;box.textContent='Konumlar aranıyor…';
   try{
    const data=cache.get(term)||await load('/Home/SearchLocations',new URLSearchParams({query:term}),action.signal);
    if(v!==version)return;cache.set(term,data);
    box.textContent=data.length?'':'Konum bulunamadı. Başka bir ad dene.';
    for(const item of data){
     const b=document.createElement('button');b.type='button';b.textContent=item.label||item.name;
     b.onclick=()=>{loc.value=item.id;dest.value=b.textContent;box.hidden=true;$('notice').textContent='';};
     box.append(b);
    }
   }catch(e){if(v===version&&e.name!=='AbortError')box.textContent='Konumlara ulaşılamadı. Tekrar dene.'}
  },now?0:550);
 }
 dest.oninput=()=>suggest(); dest.onkeydown=e=>{if(e.key==='Escape')box.hidden=true};
 document.addEventListener('click',e=>{if(!box.contains(e.target)&&e.target!==dest)box.hidden=true});
 document.querySelectorAll('.destination-card').forEach(c=>c.onclick=()=>{const text=c.querySelector('h3').textContent;dest.value=({Maldivler:'Maldives',Kapadokya:'Cappadocia'})[text]||text;dest.focus();suggest(true)});
 f.onsubmit=e=>{
  if(!loc.value){e.preventDefault();dest.focus();suggest(true);$('notice').textContent='Önerilerden bir konum seç.';return}
  const data=new FormData(f);save('stay.search',{...Object.fromEntries(data),ages:data.getAll('ChildAges')},"sessionStorage");
 };
}
const date=s=>new Date(s+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
const dates=()=>date(q.get('CheckinDate'))+' – '+date(q.get('CheckoutDate'));
const guests=()=>`${Number(q.get('adults')||2)} yetişkin · ${q.getAll('ChildAges').length} çocuk · ${Number(q.get('rooms')||1)} oda`;
const maps=(lat,lng)=>`https://www.google.com/maps/search/?api=1&query=${Number(lat)},${Number(lng)}`;
const busy=()=>$('status').innerHTML='<div class="pending"><span class="spinner-border spinner-border-sm"></span> Konaklama bilgileri alınıyor…</div><div class="loading-card" aria-hidden="true"></div>';
function fail(e){
 $('status').textContent=e.message;
 const b=document.createElement('button');b.className='btn btn-light m-2';b.textContent='Tekrar dene';b.onclick=()=>location.reload();$('status').append(b);
 if($('count'))$('count').textContent='Arama tamamlanamadı';
}
async function results(){
 $('city').textContent=(q.get('destination')||'Seçili konum')+' otelleri';
 $('people').textContent=guests();$('dates').textContent=dates();
 const sort=$('sortBy');sort.value=q.get('SortBy')||'popularity';
 sort.onchange=()=>{q.set('SortBy',sort.value);q.set('Page',1);location.search=q.toString()};
 $('grid').onclick=()=>$('hotels').classList.toggle('squares');
 busy();
 const result=await load('/Hotel/HotelList',q);
 if(!Array.isArray(result.data))throw Error(result.message||"Beklenen otel listesi alınamadı.");
 const rows=result.data||[],meta=result.meta||{};
 $('status').textContent='';
 function render(){
  const filtered=rows.filter(h=>(h.name||'').toLocaleLowerCase('tr').includes($('needle').value.toLocaleLowerCase('tr'))&&
  (!$('cap').value||h.priceBreakdown?.grossPrice?.value<=+$('cap').value)&&
  (h.propertyClass||0)>=+$('stars').value&&(h.reviewScore||0)>=+$('minScore').value&&(!$('only').checked||favorites[h.id]));
  $('count').textContent=`${meta.totalRecords??rows.length} tesis · Bu sayfada ${filtered.length} sonuç`;
  $('hotels').innerHTML=filtered.map(h=>{
   const p=new URLSearchParams(q);p.set('HotelId',h.id);
   const link='/Stay/Detail?'+p;
   const price=h.priceBreakdown||{},gross=price.grossPrice,old=price.strikethroughPrice,extra=price.excludedPrice;
   const image=safePhoto(h.photoUrls?.[0]);
   save('stay.rating.'+h.id,{score:h.reviewScore,count:h.reviewCount},"sessionStorage");
   return `<article class="hotel-card"><div class="hotel-media">
    ${image?'<img loading="lazy" src="'+esc(image.replace('/square60/','/max500/'))+'" data-fallback="'+esc(image)+'" alt="'+esc(h.name)+'">':''}${heart(h.id,h.name,link)}
    ${h.isPreferred?'<span class="media-badge">Öne çıkan</span>':''}</div>
    <div class="hotel-info"><h3 class="hotel-name"><a href="${esc(link)}">${esc(h.name)}</a></h3>
    <div class="hotel-stars"><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,h.propertyClass||0)))}</span></div>
    <p class="hotel-location"><i class="bi bi-geo-alt"></i>${esc(h.wishlistName)} <a class="map-link" target="_blank" rel="noopener" href="${maps(h.latitude,h.longitude)}">Haritada göster</a></p>
    <p class="hotel-desc">${esc(guests())}</p></div>
    <div class="hotel-side"><div class="rating"><div class="rating-text"><strong>${esc(({Good:'İyi',Excellent:'Mükemmel',Wonderful:'Harika',Exceptional:'Olağanüstü','Very Good':'Çok iyi',Superb:'Harika',Fabulous:'Çok iyi'})[h.reviewScoreWord]||h.reviewScoreWord)}</strong><span>${esc(h.reviewCount??0)} değerlendirme</span></div><span class="rating-score">${esc(h.reviewScore??'–')}</span></div>
    <div class="price-box">${old?.value>gross?.value&&old.currency===gross.currency?`<del>${money(old)}</del>`:''}
    <span class="price">${money(gross)}</span><span class="price-note">${extra?.value>0?'Ek ücret '+money(extra):'Konaklama fiyatı'}</span>
    <a class="btn btn-detail" href="${esc(link)}">Detayları gör →</a></div></div></article>`;
  }).join('')||'<p>Bu sayfada eşleşen tesis yok. Filtreleri temizleyebilir veya aramanı değiştirebilirsin.</p>';
 }
 $('filters').oninput=render;$('filters').onreset=()=>setTimeout(render,0);$('filters').onsubmit=e=>e.preventDefault();render();
 const n=Number(meta.currentPage||q.get('Page')||1),total=Number(meta.totalPage||1);
 const page=(k,label)=>{let p=new URLSearchParams(q);p.set('Page',k);return `<a class="btn btn-light" href="?${esc(p)}">${label}</a>`};
 $('pages').innerHTML=(n>1?page(n-1,'← Önceki'):'')+n+' / '+total+(n<total?page(n+1,'Sonraki →'):'');
}

async function detail(){
 const p=new URLSearchParams(q);p.delete('HotelId');
 if(p.has('LocationId'))$('back').href='/Stay/Results?'+p;
 busy();
 const h=await load('/Hotel/HotelDetail',q);
 if(!h.hotel_name)throw Error(h.message||"Otel bilgileri alınamadı.");
 const r=h.rooms||{},offers=h.block||[],cost=h.composite_price_breakdown||{},rating=read('stay.rating.'+h.hotel_id,"sessionStorage");
 const images=[...new Set(Object.values(r).flatMap(o=>(o.photos||[]).map(i=>safePhoto(i.url_original)||safePhoto(i.url_max300))).filter(Boolean))];
 const section=(title,body)=>body?`<section class="detail-block"><h2 class="block-title">${title}</h2>${body}</section>`:'';
 const gallery=images.map((u,i)=>`<button data-image="${i}" class="gallery-item ${i===0?'gallery-main':''}">${photo(u,h.hotel_name+' '+(i+1))}${i===4?'<span class="gallery-overlay">Tümü ('+images.length+')</span>':''}</button>`);
 const facilities=(h.facilities_block?.facilities||[]).map(f=>`<div class="col-6 col-md-4"><div class="facility-item"><span class="facility-icon">✓</span><span class="facility-text">${esc(f.name)}</span></div></div>`).join('');
 const rows=offers.map(b=>{
  const room=r[String(b.room_id)]||{},pic=room.photos?.[0];
  const bed=(room.bed_configurations||[]).flatMap(c=>c.bed_types||[]).map(t=>t.name_with_count).join(', ');
  return `<article class="room-card"><div class="room-media">${photo(pic?.url_original||pic?.url_max300,b.room_name)}</div>
  <div class="room-info"><h3 class="room-name">${esc(b.room_name)}</h3><p>${esc(bed)} ${b.room_surface_in_m2?' · '+esc(b.room_surface_in_m2)+' m²':''}${b.max_occupancy?' · En fazla '+esc(b.max_occupancy)+' kişi':''}</p>
  <p>${b.breakfast_included===1?'Kahvaltı dahil':esc(b.mealplan)}</p>
  ${b.refundable===1?`<p class="policy-text">İade edilebilir ${esc(b.refundable_until)}</p>`:''}
  ${room.description?`<details><summary>Oda ayrıntıları</summary><p>${esc(room.description)}</p><p>${(room.facilities||[]).map(f=>esc(f.name)).join(' · ')}</p></details>`:''}</div>
  <div class="room-price"><span class="price-meta">Konaklama tutarı</span><span class="price">${money(b.product_price_breakdown?.gross_amount)}</span></div></article>`;
 }).join('');
 const line=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
 $('status').textContent='';
 $('hotel').innerHTML=`<section class="hotel-heading mt-4"><div class="heading-main"><h1 class="hotel-title">${esc(h.hotel_name)}</h1>
 <p class="hotel-address">${esc(h.hotel_address_line||h.address)} <a class="map-link" href="${maps(h.latitude,h.longitude)}" target="_blank" rel="noopener">Haritada göster</a></p></div>
 <div class="heading-side">${rating.score?`<span class="rating-score">${esc(rating.score)}</span>`:''}<span>${esc(h.review_nr)} değerlendirme</span>
 ${heart(h.hotel_id,h.hotel_name,location.pathname+location.search)}</div></section>
 ${gallery.length?`<div class="hotel-gallery ${gallery.length<5?'few':''}">${gallery.slice(0,5).join('')}</div>`:''}
 <div class="row g-4 detail-layout"><div class="col-lg-8">
 ${section('Popüler özellikler',facilities&&`<div class="row g-3 facility-grid">${facilities}</div>`)}
 ${section('Otel konumu',`<p>${esc(h.hotel_address_line||h.address)}</p><a target="_blank" rel="noopener" href="${maps(h.latitude,h.longitude)}">Haritada aç ↗</a>`)}
 <div id="rooms">${section('Uygun odalar',rows||'Bu tarihler için oda bilgisi bulunamadı.')}</div></div>
 <aside class="col-lg-4"><div class="booking-card"><h2 class="booking-title">Konaklama özeti</h2><dl class="booking-list">${line('Giriş',date(h.arrival_date))}${line('Çıkış',date(h.departure_date))}${line('Misafirler',esc(guests()))}</dl>
 <div class="booking-price"><span class="price-meta">Gecelik</span><span class="price price-lg">${money(cost.gross_amount_per_night)}</span></div>
 <dl class="booking-total">${cost.included_taxes_and_charges_amount?line('Dahil olan vergiler ve ücretler',money(cost.included_taxes_and_charges_amount)):''}${cost.excluded_amount?.value?line('Hariç tutulan ücretler',money(cost.excluded_amount)):''}${line('Brüt fiyat',money(cost.gross_amount))}${cost.all_inclusive_amount?line('Toplam',money(cost.all_inclusive_amount)):''}</dl>
 <a class="btn btn-book w-100" href="#rooms">Odaları incele</a><a class="d-block text-center mt-3" href="/#ara">Tarihleri değiştir</a></div></aside></div>
 ${section('Oda fotoğrafları',gallery.length?`<div class="strip">${gallery.join('')}</div>`:'')}`;
 const modal=$('zoom');let at=0;
 function zoom(i){at=(i+images.length)%images.length;modal.querySelector('img').src=images[at];$('photoNo').textContent=(at+1)+' / '+images.length;if(!modal.open)modal.showModal()}
 $('hotel').onclick=e=>{let b=e.target.closest('[data-image]');if(b)zoom(+b.dataset.image)};
 $('prev').onclick=()=>zoom(at-1);$('next').onclick=()=>zoom(at+1);
 modal.onkeydown=e=>{if(e.key==='ArrowLeft')zoom(at-1);if(e.key==='ArrowRight')zoom(at+1)};
}
document.addEventListener("error", e=>{
 const img=e.target;
 if(img.tagName!=="IMG")return;
 if(img.dataset.fallback && img.src!==img.dataset.fallback){
  img.src=img.dataset.fallback;
  delete img.dataset.fallback;
 }else img.style.visibility="hidden";
},true);
if($("toggleFilters"))$("toggleFilters").onclick=()=>{$("toggleFilters").setAttribute("aria-expanded",String($("filters").classList.toggle("open")))};
const page=document.body.dataset.page;
if(page==='home')home();
if(page==='list')results().catch(fail);
if(page==='detail')detail().catch(fail);

