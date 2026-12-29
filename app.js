const $=s=>document.querySelector(s)
const paths={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 heart:'M12 21 3.8 13C-2 6 7 0 12 6c5-6 14 0 8.2 7Z',
 stats:'M5 20v-6m7 6V4m7 16V9',play:'M6 4v16l13-8Z',plus:'M4 12h16M12 4v16',
 move:'M2 12h20M12 2v20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 close:'M5 5l14 14M19 5 5 19',next:'M8 5l7 7-7 7',prev:'M16 5l-7 7 7 7'
}
function icons(){
 document.querySelectorAll('[data-i]').forEach(el=>{
  el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[el.dataset.i]+'"/></svg>')
  el.removeAttribute('data-i')
 })
}
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}
 catch{alert('Brak miejsca w pamięci przeglądarki. Zmiany pozostaną tylko do zamknięcia strony.')}
}
let favorites=read('favorites',[]),historyLog=read('sessions',[]),custom=read('custom',[])
let angles=[-62,0,0],tab=0,filter=0,list=[]
const ranges=['Obrót · Y','Uniesienie · P','Przechylenie · R']
$('#ranges').innerHTML=ranges.map((name,i)=>`<label for="r${i}">${name}<output></output></label><input id="r${i}" type="range" min="-${i?45:90}" max="${i?45:90}">`).join('')
const sliders=[...document.querySelectorAll('#ranges input')]
sliders.forEach((s,i)=>s.oninput=()=>{angles[i]=i===0?-s.value:+s.value;update()})
let frameRequest
function update(){
 cancelAnimationFrame(frameRequest)
 frameRequest=requestAnimationFrame(refresh)
}
function refresh(){
 sliders.forEach((s,i)=>{
  s.value=i===0?-angles[i]:angles[i]
  s.previousElementSibling.lastChild.textContent=s.value+'°'
  let end=50+50*s.value/s.max
  s.style.background='linear-gradient(to right,#43444b '+Math.min(50,end)+'%,#ff8a61 0 '+Math.max(50,end)+'%,#43444b 0)'
 })
 drawStudy()
 render()
}
function drag(el,fn){
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId)
  if(mode===1&&pickJoint(el,e))return
  let x=e.clientX,y=e.clientY
  el.onpointermove=p=>{fn(p.clientX-x,p.clientY-y);x=p.clientX;y=p.clientY}
  el.onlostpointercapture=()=>el.onpointermove=null
 }
}
drag($('#head'),(x,y)=>{
 angles[0]=Math.max(+sliders[0].min,Math.min(+sliders[0].max,angles[0]+Math.round(x)))
 angles[1]=Math.max(-45,Math.min(45,angles[1]-Math.round(y)))
 update()
})
$('#reset').onclick=()=>{resetMode(mode);angles=[0,0,0];update()}
$('#random').onclick=()=>{
 const next=eligible()
 if(!next.length)return
 const item=next[Math.floor(Math.random()*next.length)]
 angles=[...item.pose]
 if(item.preset!=null){choosePreset(item.preset);joints=structuredClone(item.joints||{});if(item.fingers)fingers=[...item.fingers];spread=item.spread??spread}
 if(mode===4)side=item.side||1
 else if(Math.random()<.5){angles[0]*=-1;angles[2]*=-1}
 panel();update()
}
function match(p){
 const distance=sign=>p.pose.reduce((sum,v,i)=>sum+(angles[i]-v*(i===1?1:sign))**2,0)
 const mirror=!!(p.source||p.blob)&&distance(-1)<distance(1)
 return {...p,mirror,d:distance(mirror?-1:1)}
}
const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const displayPose=([y,p,r])=>[-y,p,r].map(v=>v+'°').join(' / ')
$('#accuracy').onchange=render
$('#scope').onchange=()=>{
 if($('#scope').value)$('#accuracy').value='500'
 if(filter===3&&$('#scope').value==='fresh')selectTab(tab)
 else render()
}
$('#query').oninput=render
$('#search').onsubmit=e=>{
 e.preventDefault()
 if(tab===2)selectTab(0)
 render()
 $('#title').scrollIntoView({behavior:'smooth',block:'nearest'})
}
function mark(button,p){
 const on=favorites.includes(p.id)
 button.classList.toggle('active',on)
 button.title=on?'Usuń z ulubionych':'Dodaj do ulubionych'
 button.setAttribute('aria-label',button.title)
 button.onclick=()=>{
  favorites=on?favorites.filter(id=>id!==p.id):favorites.concat(p.id)
  write('favorites',favorites);render();mark(button,p)
 }
}
function render(){
 $('#title').textContent=[modes[mode],'Ulubione · '+modes[mode],'Postępy'][tab]
 $('#options').hidden=$('#add').hidden=$('#search').hidden=tab===2
 const gallery=$('#gallery')
 if(tab===2){
  const seconds=historyLog.reduce((n,e)=>n+e.seconds,0)
  const counts=roundCounts(historyLog)
  const progress=modes.map((name,i)=>{
   const available=[...library,...custom].filter(p=>(p.mode||0)===i)
   const done=available.filter(p=>counts.has(p.id)).length
   return `<label class="coverage">${name}<progress max="${available.length}" value="${done}"></progress>${done} / ${available.length}</label>`
  }).join('')
  gallery.innerHTML=`<div class="wide"><h2>${historyLog.length} ukończonych rund · ${Math.floor(seconds/60)} min ${seconds%60} s</h2><h3>Ujęcia z ukończoną rundą</h3>${progress}<p>Ostatnie ćwiczenia</p>${historyLog.slice(-10).reverse().map(e=>'<p>'+new Date(e.date).toLocaleDateString('pl')+' · '+e.seconds+' s · '+e.task+'</p>').join('')||'<p>Uruchom sesję na czas, aby zapisać pierwszą rundę.</p>'}</div>`
  return
 }
 const pool=eligible().map(rankStudy).sort((a,b)=>a.score-b.score)
 const ranked=pool.filter(p=>p.d<=Number($('#accuracy').value)**2)
 $('#results').textContent=ranked.length+' z '+pool.length+'  ·  '+displayPose(angles)
 if(ranked.length && ranked.length===list.length && gallery.querySelector(".card") && ranked.every((p,i)=>p.id===list[i].id&&p.mirror===list[i].mirror&&p.turn===list[i].turn&&p.size===list[i].size)){
  gallery.querySelectorAll(".save").forEach((el,i)=>mark(el,list[i]))
  return
 }
 list=ranked
 gallery.replaceChildren()
 if(!list.length){
  gallery.innerHTML='<div class="wide"><h2>Brak dopasowań</h2><p></p><button>Wyczyść filtry</button></div>'
  gallery.querySelector('p').textContent=pool.length?'Najbliższe ujęcie różni się o około '+Math.round(Math.sqrt(Math.min(...pool.map(p=>p.d))))+'°.':'Zmień zapytanie lub wybierz inną kategorię.'
  const btn=gallery.querySelector('button')
  if(pool.length)btn.textContent='Pokaż najbliższe'
  btn.onclick=()=>{
   $('#accuracy').value='500'
   if(!pool.length){$('#scope').value='';$('#query').value='';facet={};refine();selectTab(0)}
   render()
  }
 }
 if(list.length)appendCards(gallery,0)
 icons()
}
function updateBadge(div,p){
 const old=div.querySelector('.sketched')
 if(!loadBook(p.id).lines.length){old?.remove();return}
 if(old)return
 const badge=document.createElement('span')
 badge.className='sketched';badge.textContent='Szkic';div.append(badge)
}
function appendCards(gallery,start){
 const end=Math.min(start+36,list.length)
 for(let i=start;i<end;i++){
  const p=list[i]
  const div=document.createElement('div')
  div.className='card'
  div.innerHTML='<button class="photo" aria-label="Otwórz zdjęcie '+(i+1)+'"></button><button class="save" data-i="heart"></button>'
  div.title=(p.title||'Moje zdjęcie')+' · '+displayPose(p.pose.map((v,i)=>p.mirror&&i!==1?-v:v))
  photo(div.firstChild,p)
  div.firstChild.onclick=()=>view(list,i)
  mark(div.lastChild,p)
  updateBadge(div,p)
  gallery.append(div)
 }
 if(end<list.length){
  const more=document.createElement('button')
  more.className='wide'
  more.textContent='Pokaż więcej ('+end+' z '+list.length+')'
  more.onclick=()=>{more.remove();appendCards(gallery,end)}
  gallery.append(more)
 }
 icons()
}
function selectTab(n,f=0){
 if(f===3&&$('#scope').value==='fresh')$('#scope').value=''
 tab=n;filter=f
 document.querySelectorAll('nav button').forEach((el,i)=>{
  el.classList.toggle('active',i===tab);el.onclick=()=>selectTab(i)
 })
 $('#filters').replaceChildren()
 ;['Wszystkie','Kobiety','Mężczyźni','Moje zdjęcia'].forEach((name,i)=>{
  if(mode&&i>0&&i<3)return
  const el=document.createElement('button')
  el.textContent=name;el.classList.toggle('active',i===filter)
  el.onclick=()=>selectTab(tab,i)
  $('#filters').append(el)
 })
 render()
}
const modal=$('#modal')
let timer,finishSketch
modal.onclose=()=>{finishSketch?.();finishSketch=null;clearInterval(timer);modal.classList.remove('drawing');if($('#scope').value)render();if(tab!==2)document.querySelectorAll('#gallery .card').forEach((el,i)=>updateBadge(el,list[i]))}
function show(heading,html){
 finishSketch?.();finishSketch=null
 modal.classList.remove("large","drawing")
 clearInterval(timer)
 $('article').innerHTML=`<div class="line"><h2>${heading}</h2><button id="close" aria-label="Zamknij" data-i="close"></button></div>${html}`
 $('#close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 icons()
}
function view(items,index,session){
 const p=items[index]
 const next=delta=>view(items,(index+delta+items.length)%items.length,session)
 studio(p,index,items.length,session)
 if(!session){
  mark($('#save'),p)
  $('#prev').onclick=()=>next(-1);$('#next').onclick=()=>next(1)
  if(!p.source)$("#remove").onclick=async()=>{
   if(!confirm('Usunąć zdjęcie z aplikacji?'))return
   try{await forgetPhoto(p);forgetBook(p.id)}catch{alert("Nie można usunąć zdjęcia.");return}
   favorites=favorites.filter(id=>id!==p.id)
   write("favorites",favorites);modal.close();render()
  }
  return
 }
 let left=session.seconds*1000,last=performance.now(),paused=false
 $('#pause').onclick=e=>{
  paused=!paused;last=performance.now();e.target.textContent=paused?'Wznów':'Pauza'
 }
 function tick(){
  const now=performance.now()
  if(!paused)left-=now-last
  last=now
  $('#time').textContent=Math.ceil(left/1000)+' s'
  if(left>0)return
  historyLog.push({...session,date:Date.now(),photo:p.id,mode});write('sessions',historyLog)
  if(tab===2)render()
  if(index+1<items.length)next(1)
  else show('Koniec sesji',`<p>Ukończone rundy: ${items.length}. Czas rysowania: ${items.length*session.seconds} s. Porównaj szkice i wybierz jeden element do poprawy przy kolejnym podejściu.</p>`)
 }
 tick();timer=setInterval(tick,100)
}
$('#practice').onclick=()=>{
 const pool=tab===2?[...library,...custom].filter(p=>(p.mode||0)===mode).map(rankStudy):list
 if(!pool.length)return show('Brak zdjęć','<p>Wybierz inną kategorię przed rozpoczęciem sesji.</p>')
 const tasks=['Gest','Proporcje','Światłocień']
 const hints=['Jedną linią zaznacz kierunek głowy i szyi. Dodaj owal i linię oczu. Pomiń detale.','Porównaj szerokość i wysokość głowy. Zaznacz oś twarzy, oczy, podstawę nosa i brodę. Sprawdź odległości siatką.','Włącz szarość. Zmruż oczy i podziel twarz na trzy plamy — światło, półton i cień.']
 show('Sesja na czas',`
 <label>Ćwiczenie<select id="task">${tasks.map(t=>'<option>'+t+'</option>').join('')}</select></label>
 <p id="hint">${hints[0]}</p>
 <label>Czas na szkic<select id="duration"><option>30</option><option selected>60</option><option>120</option><option>300</option></select>sekund</label>
 <label>Liczba rund<select id="count"><option>1</option><option>3</option><option selected>5</option><option>10</option></select></label>
 <label>Otwórz szkicownik obok zdjęcia <input id="usePad" type="checkbox"></label>
 <label>Najpierw najrzadziej ćwiczone <input id="priority" type="checkbox" checked></label>
 <p>Wylosuję zdjęcia z bieżącego widoku (${pool.length}).</p>
 <div class="tools"><button class="primary" id="start">Rozpocznij sesję</button></div>`)
 if(mode){
  hints[0]='Zaznacz główną linię ruchu. Dodaj duże bryły i kierunki kończyn lub osi. Pomiń detale.'
  hints[1]='Zmierz stosunek szerokości do wysokości. Porównaj skrajne punkty i odległości między nimi z siatką.'
  $('#hint').textContent=hints[0]
 }
 $('#task').onchange=e=>$('#hint').textContent=hints[e.target.selectedIndex]
 $('#start').onclick=()=>{
  const queue=practiceQueue(pool,+$('#count').value,historyLog,$('#priority').checked)
  view(queue,0,{sketch:$('#usePad').checked,seconds:+$('#duration').value,task:$('#task').value})
 }
}
$('#add').onclick=importDialog
initializeModes()
restorePhotos()
