// Store strokes in page coordinates. Photo pixels never enter the saved drawing.
const notebooks=new Map()
function loadBook(id){
 if(!notebooks.has(id))notebooks.set(id,{lines:read('sketch.'+id,[]),redo:[]})
 return notebooks.get(id)
}
function forgetBook(id){
 notebooks.delete(id)
 try{localStorage.removeItem('sketch.'+id)}catch{}
}
function strokeLine(ctx,line){
 ctx.save()
 ctx.globalCompositeOperation=line.erase?'destination-out':'source-over'
 ctx.strokeStyle=line.color
 ctx.lineCap=ctx.lineJoin='round'
 const pts=line.points
 for(let i=0;i<pts.length;i+=3){
  const prev=i?i-3:i
  ctx.lineWidth=line.width*pts[i+2]
  ctx.beginPath();ctx.moveTo(pts[prev],pts[prev+1]);ctx.lineTo(pts[i]+.01,pts[i+1]);ctx.stroke()
 }
 ctx.restore()
}
function mountSketch(p,ref,initial){
 const book=loadBook(p.id)
 const canvas=$('#paper'),ctx=canvas.getContext('2d')
 const layer=document.createElement('canvas')
 layer.width=layer.height=1100
 const ink=layer.getContext('2d')
 let pending=null
 const hint=$('#sketchHint')
 const eraser=$('#eraser')
 const blend=$('#trace')
 function paint(){
  ctx.fillStyle='#fffcf6';ctx.fillRect(0,0,1100,1100)
  ctx.globalAlpha=Number(blend.value)/100
  ctx.drawImage(ref,0,0);ctx.globalAlpha=1
  ctx.drawImage(layer,0,0)
 }
 function redraw(){
  ink.clearRect(0,0,1100,1100)
  book.lines.forEach(line=>strokeLine(ink,line))
  $('#backLine').disabled=!book.lines.length
  $('#forwardLine').disabled=!book.redo.length
  paint()
 }
 function save(){
  try{
   localStorage.setItem('sketch.'+p.id,JSON.stringify(book.lines))
   hint.textContent='Szkic zapisany lokalnie'
  }catch{hint.textContent='Brak miejsca na zapis. Pobierz szkic PNG.'}
  redraw()
 }
 function addPoint(e){
  const r=canvas.getBoundingClientRect()
  const x=Math.round(1100*(e.clientX-r.left)/r.width),y=Math.round(1100*(e.clientY-r.top)/r.height)
  const pressure=e.pointerType==='pen'?Math.round((.25+.95*e.pressure)*100)/100:1
  const pts=pending.points
  if(pts.length&&pts.at(-3)===x&&pts.at(-2)===y)return
  pts.push(x,y,pressure)
  strokeLine(ink,{...pending,points:pts.slice(-6)})
 }
 canvas.onpointerdown=e=>{
  if(pending||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  pending={width:Number($('#nib').value),color:$('#pencil').value,erase:eraser.classList.contains('active'),points:[]}
  addPoint(e);paint()
 }
 canvas.onpointermove=e=>{
  if(!pending||!canvas.hasPointerCapture(e.pointerId))return
  const points=e.getCoalescedEvents?.()
  for(const sample of points?.length?points:[e])addPoint(sample)
  paint()
 }
 function finish(){
  if(!pending)return
  book.lines.push(pending);book.redo=[];pending=null;save()
 }
 canvas.onlostpointercapture=finish
 canvas.onpointerup=finish
 $('#backLine').onclick=()=>{if(book.lines.length){book.redo.push(book.lines.pop());save()}}
 $('#forwardLine').onclick=()=>{if(book.redo.length){book.lines.push(book.redo.pop());save()}}
 eraser.onclick=()=>eraser.classList.toggle('active')
 $('#pencil').oninput=()=>eraser.classList.remove('active')
 $('#blank').onclick=()=>{
  if(book.lines.length&&confirm('Wyczyścić szkic? Możesz odzyskać kreski przyciskiem „Ponów”.')){
   book.redo=book.lines.splice(0).reverse();save()
  }
 }
 $('#paperPNG').onclick=()=>{
  const output=document.createElement('canvas')
  output.width=output.height=1100
  const c=output.getContext('2d')
  c.fillStyle='#fffcf6';c.fillRect(0,0,1100,1100);c.drawImage(layer,0,0)
  downloadImage(output,'Artysta-szkic')
 }
 blend.oninput=paint
 const toggle=$('#sketchMode')
 function enable(enabled){
  modal.classList.toggle('drawing',enabled)
  $('#pad').hidden=!enabled
  toggle.textContent=enabled?'Zamknij szkicownik':'Szkicownik'
  if(enabled)redraw()
 }
 toggle.onclick=()=>enable($('#pad').hidden)
 enable(initial)
 return {paint,finish}
}
