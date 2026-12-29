function loadPhoto(img,p){
 if(!p.blob){img.src=p.src;return}
 const url=URL.createObjectURL(p.blob)
 const release=()=>URL.revokeObjectURL(url)
 img.addEventListener("load",release,{once:true})
 img.addEventListener("error",release,{once:true})
 img.src=url
}
function photo(el,p){
 const img=new Image()
 img.draggable=false
 img.alt=p.title||'Moje zdjęcie'
 img.onload=()=>{
  if(p.size){
   const size=Math.min(p.size,img.naturalWidth,img.naturalHeight)
   const left=Math.max(0,Math.min(p.x-size/2,img.naturalWidth-size))
   const top=Math.max(0,Math.min(p.cy-size/2,img.naturalHeight-size))
   img.style.cssText='width:'+img.naturalWidth*100/size+'%;left:'+-left*100/size+'%;top:'+-top*100/size+'%'
   img.style.transformOrigin=(left+size/2)*100/img.naturalWidth+'% '+(top+size/2)*100/img.naturalHeight+'%'
  }else{
   img.style.height='100%';img.style.objectFit='contain'
  }
  img.style.transform='rotate('+(p.turn||0)+'deg) scaleX('+(p.mirror?-1:1)+')'
 }
 loadPhoto(img,p)
 el.append(img)
}
function studio(p,index,total,session){
 const opened=modal.open&&modal.classList.contains('drawing')
 const license=p.rights?.match(/^CC (BY(?:-SA)?) ([0-9.]+)$/)
 const href=license?'https://creativecommons.org/licenses/'+license[1].toLowerCase()+'/'+license[2]+'/':p.rights==='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':''
 const terms=href?'<a target="_blank" rel="noopener" href="'+href+'">'+p.rights+'</a>':p.rights
 const original=p.source?`<p>${p.credit} · ${terms}</p><p>WebP · podgląd z możliwym kadrowaniem i odbiciem</p><p><a href="${p.source}" target="_blank" rel="noopener">Otwórz źródło ↗</a></p>`:''
 show(session?session.task+' · '+(index+1)+' / '+total:p.title||'Moje zdjęcie',`
 <div class="workspace"><div class="frame"><canvas width="1100" height="1100"></canvas></div>
 <div id="pad" hidden>
  <div id="sheetFrame"><canvas id="paper" width="1100" height="1100" aria-label="Kartka szkicownika"></canvas></div>
  <div class="tools">
   <input type="color" id="pencil" value="#302834" aria-label="Kolor kreski">
   <label>Grubość <input id="nib" type="range" min="1" max="42" value="5"></label>
   <button id="eraser">Gumka</button><button id="backLine">Cofnij</button><button id="forwardLine">Ponów</button>
   <button id="blank">Wyczyść</button><button id="paperPNG">Szkic PNG</button>
  </div>
  <label>Porównaj ze zdjęciem <input id="trace" type="range" min="0" max="100" value="0"></label>
  <p id="sketchHint">Kreski zapisują się na tym urządzeniu.</p>
 </div>
 <div class="panel">
 ${session?'<div class="tools"><h2 id="time"></h2><button id="pause">Pauza</button></div>':''}
 <div class="tools"><button id="sketchMode">Szkicownik</button><button id="gray">Szarość</button><button id="flip">Lustro</button><button id="notan">Notan</button><button id="grid">Siatka</button><button id="simple">Uprość</button><button id="draw">Rysuj po zdjęciu</button><button id="undo">Cofnij kreskę</button><button id="export">Zapisz PNG</button></div>
 ${[['angle','Obrót',-180,180,0],['zoom','Powiększenie',10,600,100],['light','Jasność',20,200,100],['contrast','Kontrast',10,240,100]].map(([id,name,min,max,value])=>`<label for="${id}">${name}<output></output></label><input type="range" id="${id}" min="${min}" max="${max}" value="${value}">`).join('')}
 <div class="tools"><button id="full">Całe zdjęcie</button><button id="restore">Resetuj</button></div>
 ${session?'':'<div class="tools"><button id="prev" data-i="prev" aria-label="Poprzedni"></button><button id="save" data-i="heart"></button><button id="next" data-i="next" aria-label="Następny"></button></div>'}
 <p id="pose"></p>${original}
 ${!p.source&&!session?'<div class="tools"><button id="remove">Usuń zdjęcie</button></div>':''}
 </div></div>`)
 modal.classList.add('large')
 const frame=$('.frame'),canvas=$('.frame canvas'),ctx=canvas.getContext('2d'),img=new Image()
 const pad=mountSketch(p,canvas,opened||!!session?.sketch)
 finishSketch=pad.finish
 const controls=[...$('.panel').querySelectorAll('input')]
 const active=id=>$('#'+id).classList.contains('active')
 let x=0,y=0,base=1,paths=[],start,stroke
 function paint(){
  if(!img.naturalWidth||!canvas.isConnected||!modal.open)return
  const [angle,zoom,light,contrast]=controls.map(el=>+el.value)
  controls.forEach((s,i)=>s.previousElementSibling.lastChild.textContent=s.value+(i?'%':'°'))
  const flip=active('flip')?-1:1,scale=base*zoom/100
  $('#pose').textContent='Kąt orientacyjny · '+displayPose(p.pose.map((n,i)=>n*(i===1?1:flip)))+(flip<0?' · odbicie':'')
  ctx.resetTransform();ctx.clearRect(0,0,1100,1100)
  ctx.translate(550,550);ctx.rotate(angle*Math.PI/180);ctx.scale(scale*flip,scale);ctx.translate(-x,-y)
  ctx.filter='brightness('+light+'%) contrast('+contrast+'%)'+(active('gray')?' grayscale(1)':'')
  ctx.drawImage(img,0,0);ctx.filter='none'
  if(active('notan')||active('simple')){
   const pixels=ctx.getImageData(0,0,1100,1100),d=pixels.data
   const steps=active('notan')?1:4
   for(let i=0;i<d.length;i+=4){
    const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
    d[i]=d[i+1]=d[i+2]=Math.round(l*steps/255)*255/steps
   }
   ctx.putImageData(pixels,0,0)
  }
  ctx.strokeStyle='#ff623c';ctx.lineWidth=4/scale;ctx.lineCap=ctx.lineJoin='round'
  paths.forEach(line=>{ctx.beginPath();line.forEach(point=>ctx.lineTo(point.x,point.y));ctx.stroke()})
  $('#sheetFrame').classList.toggle('lattice',active('grid'))
  if(!$('#pad').hidden)pad.paint()
 }
 function position(full){
  x=full?img.naturalWidth/2:p.x;y=full?img.naturalHeight/2:p.cy
  base=1100/(full?Math.max(img.naturalWidth,img.naturalHeight):p.size)
  $('#zoom').value=100;paint()
 }
 function restore(){
  controls.forEach(el=>el.value=el.defaultValue)
  document.querySelectorAll('.panel .active:not(#save)').forEach(el=>el.classList.remove('active'))
  $('#flip').classList.toggle('active',!!p.mirror)
  $('#angle').value=p.turn||0;frame.classList.remove('lattice');position(!p.size)
 }
 img.onload=()=>{if(canvas.isConnected&&modal.open)restore()};loadPhoto(img,p)
 controls.forEach(el=>el.oninput=paint)
 $('#full').onclick=()=>{$('#angle').value=0;position(true)}
 $('#restore').onclick=restore
 $('#undo').onclick=()=>{paths.pop();paint()}
 $("#export").onclick=()=>{
  const link=document.createElement("a")
  link.download="artysta.png";link.href=canvas.toDataURL();link.click()
 }
 for(const id of ['gray','grid','flip','notan','simple','draw']){
  $('#'+id).onclick=e=>{
   e.target.classList.toggle('active')
   if(id==='notan'||id==='simple')$(id==='simple'?'#notan':'#simple').classList.remove('active')
   frame.classList.toggle('lattice',active('grid'));paint()
  }
 }
 function point(e){
  const r=canvas.getBoundingClientRect()
  return new DOMPoint((e.clientX-r.left)*1100/r.width,(e.clientY-r.top)*1100/r.height).matrixTransform(ctx.getTransform().inverse())
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);start=point(e)
  stroke=active('draw')?[start]:null
  if(stroke)paths.push(stroke)
 }
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  const now=point(e)
  if(stroke)stroke.push(now)
  else{x+=start.x-now.x;y+=start.y-now.y}
  paint()
 }
}
