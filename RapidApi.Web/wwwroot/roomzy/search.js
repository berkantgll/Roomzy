
'use strict';
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Roomzy — yalnızca arayüz metinlerini yerelleştir. API kimlikleri ve otel adları değişmez.
const roomTR = (() => {
 const key = s => String(s??'').trim().toLowerCase().replace(/wi[-‑ ]fi/g,'wifi').replace(/\s+/g,' ').replace(/\.$/,'');
 const words = new Map([
 ['spa and wellness center','Spa ve sağlıklı yaşam merkezi'],['spa and wellness centre','Spa ve sağlıklı yaşam merkezi'],
 ['non-smoking rooms','Sigara içilmeyen odalar'],['beachfront','Denize sıfır'],['room service','Oda servisi'],
 ['facilities for disabled guests','Engelli misafirler için olanaklar'],['wifi in all areas','Tüm alanlarda Wi-Fi'],
 ['restaurant','Restoran'],['free wifi','Ücretsiz Wi-Fi'],['family rooms','Aile odaları'],
 ['pet friendly','Evcil hayvan kabul edilir'],['pets allowed','Evcil hayvan kabul edilir'],
 ['parking','Otopark'],['free parking','Ücretsiz otopark'],['private parking','Özel otopark'],
 ['airport shuttle','Havalimanı servisi'],['airport shuttle (free)','Ücretsiz havalimanı servisi'],
 ['fitness center','Fitness merkezi'],['fitness centre','Fitness merkezi'],['bar','Bar'],['terrace','Teras'],
 ['outdoor swimming pool','Açık yüzme havuzu'],['indoor swimming pool','Kapalı yüzme havuzu'],
 ['private beach area','Özel plaj alanı'],['swimming pool','Yüzme havuzu'],['24-hour front desk','24 saat açık resepsiyon'],
 ['breakfast','Kahvaltı'],['good breakfast','İyi kahvaltı'],['very good breakfast','Çok iyi kahvaltı'],
 ['excellent breakfast','Mükemmel kahvaltı'],['breakfast included','Kahvaltı dahil'],
 ['there is no meal option with this room','Bu oda için yemek seçeneği bulunmuyor.'],
 ['no meals included','Yemek dahil değil'],['room only','Sadece oda'],['all inclusive','Her şey dahil'],
 ['half board','Yarım pansiyon'],['full board','Tam pansiyon'],['breakfast & dinner included','Kahvaltı ve akşam yemeği dahil'],
 ['iron','Ütü'],['laptop safe','Dizüstü bilgisayar kasası'],['wardrobe or closet','Gardırop'],['linens','Nevresim takımı'],
 ['toilet','Tuvalet'],['socket near the bed','Yatak yanında priz'],['heating','Isıtma'],['shower','Duş'],
 ['towels','Havlular'],['fold-up bed','Katlanabilir yatak'],['extra long beds (> 80 inches)','Ekstra uzun yataklar (203 cm üzeri)'],
 ['safety deposit box','Kasa'],['streaming service (like netflix)','Netflix gibi yayın hizmetleri'],
 ['hypoallergenic','Hipoalerjenik'],['hardwood or parquet floors','Ahşap veya parke zemin'],['toilet paper','Tuvalet kâğıdı'],
 ['air conditioning','Klima'],['upper floors accessible by elevator','Üst katlara asansörle erişim'],
 ['slippers','Terlik'],['entire unit wheelchair accessible','Odanın tamamına tekerlekli sandalyeyle erişim'],
 ['minibar','Minibar'],['flat-screen tv','Düz ekran TV'],['tv','TV'],['wake-up service','Uyandırma hizmeti'],
 ['free toiletries','Ücretsiz banyo malzemeleri'],['telephone','Telefon'],['interconnected room(s) available','Bağlantılı odalar mevcut'],
 ['soundproofing','Ses yalıtımı'],['private bathroom','Özel banyo'],['satellite channels','Uydu kanalları'],
 ['hairdryer','Saç kurutma makinesi'],['balcony','Balkon'],['garden','Bahçe'],['bathtub','Küvet'],['electric kettle','Elektrikli su ısıtıcısı'],
 ['tea/coffee maker in all rooms','Tüm odalarda çay ve kahve makinesi'],['spa','Spa'],['elevator','Asansör'],
 ['offering free toiletries, this double room includes a private bathroom with a walk-in shower and slippers. the spacious double room offers air conditioning, soundproof walls, a mini-bar, a wardrobe and a flat-screen tv with streaming services. the unit offers 1 bed','Bu geniş çift kişilik odada klima, ses yalıtımlı duvarlar, minibar, gardırop ve çevrim içi yayın hizmetlerini destekleyen düz ekran TV bulunur. Özel banyoda eşiksiz duş, terlik ve ücretsiz banyo malzemeleri vardır. Odada bir yatak bulunur.']
 ]);
 const beds = new Map([['twin','tek kişilik yatak'],['single','tek kişilik yatak'],['double','çift kişilik yatak'],['full','çift kişilik yatak'],['king','kral boy yatak'],['king-size','kral boy yatak'],['queen','kraliçe boy yatak'],['queen-size','kraliçe boy yatak'],['sofa','çekyat'],['bunk','ranza'],['large double','büyük çift kişilik yatak'],['extra-large double','ekstra büyük çift kişilik yatak']]);
 const types=new Map([['twin room','İki Ayrı Yataklı Oda'],['double room','Çift Kişilik Oda'],['single room','Tek Kişilik Oda'],['triple room','Üç Kişilik Oda'],['quadruple room','Dört Kişilik Oda'],['family room','Aile Odası'],['king room','Kral Boy Yataklı Oda'],['queen room','Kraliçe Boy Yataklı Oda'],['double or twin room','Çift Kişilik veya İki Ayrı Yataklı Oda'],['suite','Süit'],['junior suite','Junior Süit'],['apartment','Daire'],['villa','Villa'],['studio','Stüdyo'],['bungalow','Bungalov']]);
 const extras=new Map([['garden view','Bahçe Manzaralı'],['sea view','Deniz Manzaralı'],['ocean view','Okyanus Manzaralı'],['city view','Şehir Manzaralı'],['pool view','Havuz Manzaralı'],['lake view','Göl Manzaralı'],['mountain view','Dağ Manzaralı'],['balcony','Balkonlu'],['terrace','Teraslı'],['private pool','Özel Havuzlu'],['partial sea view','Kısmi Deniz Manzaralı']]);
 function name(raw){
  let [type,extra]=key(raw).split(' with ');
  const prefix=type.match(/^(standard|superior|deluxe|economy|classic|luxury|budget) /);
  if(prefix)type=type.slice(prefix[0].length);
  if(!types.has(type)||(extra&&!extras.has(extra)))return raw;
  const tier=prefix?({standard:'Standart',superior:'Superior',deluxe:'Deluxe',economy:'Ekonomik',classic:'Klasik',luxury:'Lüks',budget:'Ekonomik'})[prefix[1]]:'';
  return [extras.get(extra),tier,types.get(type)].filter(Boolean).join(' ');
 }
 function text(raw){
  const k=key(raw);
  if(words.has(k))return words.get(k);
  const count=k.match(/^(\d+) (swimming pools?|restaurants?)$/);
  if(count)return count[1]+(count[2].startsWith('swimming')?' yüzme havuzu':' restoran');
  const bed=k.match(/^(\d+) (.+?) beds?$/);
  if(bed&&beds.has(bed[2]))return bed[1]+' '+beds.get(bed[2]);
  const fee=String(raw??'').match(/^(Continental |Buffet )?breakfast costs (.+?) per person per night\.?$/i);
  if(fee)return (fee[1]?key(fee[1])==='continental'?'Kontinental kahvaltı':'Açık büfe kahvaltı':'Kahvaltı')+' ücreti kişi başı gecelik '+fee[2]+'.';
  return raw??'';
 }
 return {name,text};
})();

const demoMode=!!$('demoNotice');
const demoPhotos=['/roomzy/summer.webp','/roomzy/winter.webp','/roomzy/bodrum.webp','/roomzy/kapadokya.webp'];
const safePhoto=u=>demoMode && demoPhotos.includes(u)?u:/^https:\/\/([a-z0-9-]+\.)*bstatic\.com\//i.test(u||'')?u:'';
// Ask the image server for a larger rendition only for the hero and viewer.
function largePhoto(url){
 return safePhoto(url).replace(/(\/images\/hotel\/)(?:max300|max500|square60|640x200)\//,'$1max1280x900/');
}
const photo=(url,name,large=false)=>{
 const original=safePhoto(url);
 if(!original)return '';
 const src=large?largePhoto(original):original;
 const backup=src!==original?' data-fallback="'+esc(original)+'"':'';
 return `<img loading="${large?'eager':'lazy'}" alt="${esc(name)}" src="${esc(src)}"${backup}>`;
};
const money=p=>p?.value!=null?Number(p.value).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+' '+esc(p.currency):"Fiyat belirtilmedi";
const read=(key,store="localStorage")=>{try{return JSON.parse(globalThis[store].getItem(key))||{}}catch{return {}}};
const save=(key,obj,store="localStorage")=>{try{globalThis[store].setItem(key,JSON.stringify(obj))}catch{}};
let favorites=read((demoMode?'demo.favs':'stay.favs'));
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
 save((demoMode?'demo.favs':'stay.favs'),favorites);b.setAttribute('aria-pressed',String(!!favorites[id]));b.textContent=favorites[id]?'♥':'♡';
 if($('only')?.checked) $('filters').dispatchEvent(new Event('input'));
});
async function load(path,params,signal){
 const response=await fetch(path+'?'+params,{signal,headers:{Accept:'application/json'}});
 const mode=response.headers?.get('X-Roomzy-Mode');
 if(mode==='restart'||(mode==='demo'&&!demoMode)){
  location.replace('/?modeChanged=1');
  throw Error('Çalışma modu değişti. Yeniden konum seç.');
 }
 if(!response.ok && mode==='demo'){
  const data=await response.json();throw Error(data.message||'Demo verisi alınamadı.');
 }
 if(!response.ok)throw Error(response.status===400?'Arama bilgilerini ve tarihleri kontrol et.':`Servis yanıt vermedi (${response.status}). Tekrar deneyebilirsin.`);
 return response.json();
}
function home(){
 if(q.has('modeChanged'))$('notice').textContent='Çalışma modu değişti. Lütfen konumunu yeniden seç.';
 const f=$('ara'),dest=$('destination'),box=$('choices'),loc=$('loc'),start=$('checkin'),end=$('checkout');
 const iso=dt=>[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-');
 const after=(dt,n)=>{let t=new Date(dt+'T12:00:00');t.setDate(t.getDate()+n);return iso(t)};
 const saved=read((demoMode?'demo.search':'stay.search'),"sessionStorage");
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
 if(demoMode){
  dest.placeholder='İstanbul';
  $('currency').value='TRY';
  $('currency').disabled=true;
  const hidden=document.createElement('input');hidden.type='hidden';hidden.name='CurrencyCode';hidden.value='TRY';f.append(hidden);
  f.elements.adults.value='2'; f.elements.rooms.value='1'; $('kids').value='0'; ages([]);
  f.querySelectorAll('.counter button').forEach(b=>b.disabled=true);
 }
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
    box.textContent=data.length?'':demoMode?'Demo için İstanbul veya Bodrum gibi bir konum seç.':'Konum bulunamadı. Başka bir ad dene.';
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
  const data=new FormData(f);save((demoMode?'demo.search':'stay.search'),{...Object.fromEntries(data),ages:data.getAll('ChildAges')},"sessionStorage");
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
   save((demoMode?'demo.rating.':'stay.rating.')+h.id,{score:h.reviewScore,count:h.reviewCount,cover:image.replace('/square60/','/max500/')},"sessionStorage");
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
 const r=h.rooms||{},offers=h.block||[],cost=h.composite_price_breakdown||{},rating=read((demoMode?'demo.rating.':'stay.rating.')+h.hotel_id,"sessionStorage");
 const images=[...new Set(Object.values(r).flatMap(o=>(o.photos||[]).map(i=>safePhoto(i.url_original)||safePhoto(i.url_max300))).filter(Boolean))];
 // Keep the same cover as the search result when the detail page follows a search.
 const cover=safePhoto(rating.cover);
 if(cover){
  const key=url=>url.split('?')[0].split('/').pop();
  const at=images.findIndex(u=>key(u)===key(cover));
  images.unshift(at<0?cover:images.splice(at,1)[0]);
 }
 const section=(title,body)=>body?`<section class="detail-block"><h2 class="block-title">${title}</h2>${body}</section>`:'';
 const gallery=images.map((u,i)=>`<button data-image="${i}" class="gallery-item ${i===0?'gallery-main':''}">${photo(u,h.hotel_name+' '+(i+1),i===0)}${i===4?'<span class="gallery-overlay">Tümü ('+images.length+')</span>':''}</button>`);
 const facilities=(h.facilities_block?.facilities||[]).map(f=>`<div class="col-6 col-md-4"><div class="facility-item"><span class="facility-icon">✓&ensp;</span><span class="facility-text">${esc(roomTR.text(f.name))}</span></div></div>`).join('');
 const rows=offers.map(b=>{
  const room=r[String(b.room_id)]||{},pic=room.photos?.[0];
  const bed=(room.bed_configurations||[]).flatMap(c=>c.bed_types||[]).map(t=>roomTR.text(t.name_with_count)).join(', ');
  return `<article class="room-card"><div class="room-media">${photo(pic?.url_original||pic?.url_max300,roomTR.name(b.room_name))}</div>
  <div class="room-info"><h3 class="room-name">${esc(roomTR.name(b.room_name))}</h3><p>${esc(bed)} ${b.room_surface_in_m2?' · '+esc(b.room_surface_in_m2)+' m²':''}${b.max_occupancy?' · En fazla '+esc(b.max_occupancy)+' kişi':''}</p>
  <p>${b.breakfast_included===1?'Kahvaltı dahil':esc(roomTR.text(b.mealplan))}</p>
  ${b.refundable===1?`<p class="policy-text">İade edilebilir ${esc(b.refundable_until)}</p>`:''}
  ${room.description?`<details><summary>Oda ayrıntıları</summary><p>${esc(roomTR.text(room.description))}</p><p>${(room.facilities||[]).map(f=>esc(roomTR.text(f.name))).join(' · ')}</p></details>`:''}</div>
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
 function zoom(i){at=(i+images.length)%images.length;const img=modal.querySelector('img');
 img.style.visibility='visible';
 img.alt=h.hotel_name+' · '+(at+1);
 delete img.dataset.fallback;
 const high=largePhoto(images[at]);
 if(high!==images[at])img.dataset.fallback=images[at];
 img.src=high;
 $('photoNo').textContent=(at+1)+' / '+images.length;if(!modal.open)modal.showModal()}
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
  }else if(img.closest?.('.gallery-main')&&img.parentElement.closest('.hotel-gallery')){
  const next=img.parentElement.nextElementSibling;
  if(next && !img.dataset.replaced){
   img.dataset.replaced='1';
   img.parentElement.dataset.image=next.dataset.image;
   img.src=next.querySelector('img').src;
  }else img.style.visibility='hidden';
 }else if(img.closest?.('#zoom')){
  img.alt='Bu fotoğraf yüklenemedi.';
 }else img.style.visibility="hidden";
},true);
if($("toggleFilters"))$("toggleFilters").onclick=()=>{$("toggleFilters").setAttribute("aria-expanded",String($("filters").classList.toggle("open")))};
if(demoMode){
 const style=document.createElement('style');
 style.textContent='.counter button:disabled{opacity:.4;cursor:default}.hotel-gallery.few{height:clamp(220px,34vw,460px)}.hotel-gallery.few .gallery-main{flex:1}';
 document.head.append(style);
}
const page=document.body.dataset.page;
if(page==='home')home();
if(page==='list')results().catch(fail);
if(page==='detail')detail().catch(fail);

