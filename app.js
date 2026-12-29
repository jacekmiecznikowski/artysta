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
 drawHead($('#head'),angles)
 render()
}
function drag(el,fn){
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId)
  let x=e.clientX,y=e.clientY
  el.onpointermove=p=>{fn(p.clientX-x,p.clientY-y);x=p.clientX;y=p.clientY}
  el.onlostpointercapture=()=>el.onpointermove=null
 }
}
drag($('#head'),(x,y)=>{
 angles[0]=Math.max(-90,Math.min(90,angles[0]+Math.round(x)))
 angles[1]=Math.max(-45,Math.min(45,angles[1]-Math.round(y)))
 update()
})
$('#reset').onclick=()=>{angles=[0,0,0];update()}
$('#random').onclick=()=>{
 const next=portraits.filter(p=>String(p.pose)!==String(angles))
 angles=[...next[Math.floor(Math.random()*next.length)].pose]
 if(Math.random()<.5){angles[0]*=-1;angles[2]*=-1}
 update()
}
function match(p){
 const distance=sign=>p.pose.reduce((sum,v,i)=>sum+(angles[i]-v*(i===1?1:sign))**2,0)
 const mirror=!!p.source&&distance(-1)<distance(1)
 return {...p,mirror,d:distance(mirror?-1:1)}
}
const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const displayPose=([y,p,r])=>[-y,p,r].map(v=>v+'°').join(' / ')
$('#anatomy').onclick=e=>{
 bones=!bones
 e.currentTarget.textContent=bones?'Pokaż głowę':'Pokaż czaszkę'
 update()
}
$('#accuracy').onchange=render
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
 $('#title').textContent=['Portrety','Ulubione','Postępy'][tab]
 $('#options').hidden=$('#add').hidden=$('#search').hidden=tab===2
 const gallery=$('#gallery')
 if(tab===2){
  const seconds=historyLog.reduce((n,e)=>n+e.seconds,0)
  gallery.innerHTML=`<div class="wide"><h2>${historyLog.length} ukończonych rund · ${Math.floor(seconds/60)} min ${seconds%60} s</h2><p>Ostatnie ćwiczenia</p>${historyLog.slice(-10).reverse().map(e=>'<p>'+new Date(e.date).toLocaleDateString('pl')+' · '+e.seconds+' s · '+e.task+'</p>').join('')||'<p>Uruchom sesję na czas, aby zapisać pierwszą rundę.</p>'}</div>`
  return
 }
 const term=normalize($('#query').value.trim())
 const pool=[...custom,...portraits].filter(p=>normalize([p.title,p.credit,files[p.id]].join(' ')).includes(term)).filter(p=>(!tab||favorites.includes(p.id))&&(!filter||p.group===filter)).map(match).sort((a,b)=>a.d-b.d)
 const ranked=pool.filter(p=>p.d<=Number($('#accuracy').value)**2)
 $('#results').textContent=ranked.length+' z '+pool.length+'  ·  '+displayPose(angles)
 if(ranked.length && ranked.length===list.length && gallery.querySelector(".card") && ranked.every((p,i)=>p.id===list[i].id&&p.mirror===list[i].mirror)){
  gallery.querySelectorAll(".save").forEach((el,i)=>mark(el,list[i]))
  return
 }
 list=ranked
 gallery.replaceChildren()
 if(!list.length){
  gallery.innerHTML='<div class="wide"><h2>Brak dopasowań</h2><p></p><button>Wyczyść filtry</button></div>'
  gallery.querySelector('p').textContent=pool.length?'Najbliższy portret różni się o około '+Math.round(Math.sqrt(pool[0].d))+'°.':'Zmień zapytanie lub wybierz inną kategorię.'
  const btn=gallery.querySelector('button')
  if(pool.length)btn.textContent='Pokaż najbliższe'
  btn.onclick=()=>{
   $('#accuracy').value='200'
   if(!pool.length){$('#query').value='';selectTab(0)}
   render()
  }
 }
 list.forEach((p,i)=>{
  const div=document.createElement('div')
  div.className='card'
  div.innerHTML='<button class="photo" aria-label="Otwórz portret '+(i+1)+'"></button><button class="save" data-i="heart"></button>'
  div.title=(p.title||'Moje zdjęcie')+' · '+displayPose(p.pose.map((v,i)=>p.mirror&&i!==1?-v:v))
  photo(div.firstChild,p)
  div.firstChild.onclick=()=>view(list,i)
  mark(div.lastChild,p)
  gallery.append(div)
 })
 icons()
}
function selectTab(n,f=0){
 tab=n;filter=f
 document.querySelectorAll('nav button').forEach((el,i)=>{
  el.classList.toggle('active',i===tab);el.onclick=()=>selectTab(i)
 })
 $('#filters').replaceChildren()
 ;['Wszystkie','Kobiety','Mężczyźni','Moje zdjęcia'].forEach((name,i)=>{
  const el=document.createElement('button')
  el.textContent=name;el.classList.toggle('active',i===filter)
  el.onclick=()=>selectTab(tab,i)
  $('#filters').append(el)
 })
 render()
}
const modal=$('#modal')
let timer
modal.onclose=()=>clearInterval(timer)
function show(heading,html){
 modal.classList.remove("large")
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
  if(!p.source)$("#remove").onclick=()=>{
   if(!confirm('Usunąć zdjęcie z aplikacji?'))return
   custom=custom.filter(a=>a.id!==p.id);favorites=favorites.filter(id=>id!==p.id)
   write('custom',custom);write('favorites',favorites);modal.close();render()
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
  historyLog.push({...session,date:Date.now()});write('sessions',historyLog)
  if(tab===2)render()
  if(index+1<items.length)next(1)
  else show('Koniec sesji',`<p>Ukończone rundy: ${items.length}. Czas rysowania: ${items.length*session.seconds} s. Porównaj szkice i wybierz jeden element do poprawy przy kolejnym podejściu.</p>`)
 }
 tick();timer=setInterval(tick,100)
}
$('#practice').onclick=()=>{
 const pool=tab===2?portraits.map(match):list
 if(!pool.length)return show('Brak portretów','<p>Wybierz inną kategorię przed rozpoczęciem sesji.</p>')
 const tasks=['Gest','Proporcje','Światłocień']
 const hints=['Jedną linią zaznacz kierunek głowy i szyi. Dodaj owal i linię oczu. Pomiń detale.','Porównaj szerokość i wysokość głowy. Zaznacz oś twarzy, oczy, podstawę nosa i brodę. Sprawdź odległości siatką.','Włącz szarość. Zmruż oczy i podziel twarz na trzy plamy — światło, półton i cień.']
 show('Sesja na czas',`
 <label>Ćwiczenie<select id="task">${tasks.map(t=>'<option>'+t+'</option>').join('')}</select></label>
 <p id="hint">${hints[0]}</p>
 <label>Czas na portret<select id="duration"><option>30</option><option selected>60</option><option>120</option><option>300</option></select>sekund</label>
 <label>Liczba rund<select id="count"><option>1</option><option>3</option><option selected>5</option><option>10</option></select></label>
 <p>Przygotuj szkicownik. Wylosuję portrety z bieżącego widoku (${pool.length}).</p>
 <div class="tools"><button class="primary" id="start">Rozpocznij sesję</button></div>`)
 $('#task').onchange=e=>$('#hint').textContent=hints[e.target.selectedIndex]
 $('#start').onclick=()=>{
  const queue=[]
  while(queue.length<+$('#count').value){
   const bag=pool.slice()
   while(bag.length&&queue.length<+$('#count').value)queue.push(...bag.splice(Math.floor(Math.random()*bag.length),1))
  }
  view(queue,0,{seconds:+$('#duration').value,task:$('#task').value})
 }
}
$('#add').onclick=()=>{
 show('Dodaj zdjęcie',`<p>Najpierw ustaw model jak na zdjęciu. Przypisany kąt to ${displayPose(angles)}. Zdjęcie zostanie zapisane tylko w tej przeglądarce.</p>
 <label><input id="upload" type="file" accept="image/*"></label><p id="error"></p>`)
 $('#upload').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
   const img=await createImageBitmap(file),canvas=document.createElement('canvas')
   const ratio=Math.min(1,1000/Math.max(img.width,img.height))
   canvas.width=img.width*ratio;canvas.height=img.height*ratio
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   img.close()
   if(!modal.open||!e.target.isConnected)return
   custom.unshift({title:'Moje zdjęcie',pose:[...angles],id:Date.now(),src:canvas.toDataURL('image/jpeg',.82),group:3})
   write('custom',custom);$('#query').value='';modal.close();selectTab(0,3)
  }catch{$('#error').textContent='Nie można odczytać obrazu. Spróbuj pliku JPG lub PNG.'}
 }
}
selectTab(0);update()
