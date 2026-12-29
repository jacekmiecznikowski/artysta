let handles=[],basis
function drawHandles(canvas,camera){
 basis=camera
 const ctx=canvas.getContext('2d')
 handles=limbPositions(preset,joints).map(p=>camera.project(p))
 ctx.save()
 ctx.lineWidth=3
 handles.forEach(({x,y},i)=>{
  ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2)
  ctx.fillStyle=i===Number($('#jointSelect')?.value)?'#ffc75e':'#f6f5ff'
  ctx.strokeStyle='#51409e';ctx.fill();ctx.stroke()
 })
 ctx.restore()
}
function pickJoint(canvas,e){
 const r=canvas.getBoundingClientRect()
 const factor=canvas.width/Math.min(r.width,r.height)
 const x=(e.clientX-r.left-r.width/2)*factor+canvas.width/2
 const y=(e.clientY-r.top-r.height/2)*factor+canvas.height/2
 const distances=handles.map(p=>Math.hypot(p.x-x,p.y-y))
 const nearest=Math.min(...distances)
 if(nearest>Math.max(18,10*factor))return false
 const i=distances.indexOf(nearest)
 const joint=$('#jointSelect')
 joint.value=String(i);joint.onchange()
 const start=[...(joints[i]??=[0,0,0])],camera=basis
 const unit=factor/handles[i].factor
 canvas.onpointermove=event=>{
  if(event.pointerId!==e.pointerId)return
  const dx=event.clientX-e.clientX,dy=event.clientY-e.clientY
  const inputs=document.querySelectorAll('#poseControls input')
  for(let k=0;k<3;k++){
   const sign=preset===6&&k!==2?-1:1
   const shift=sign*unit*(dx*camera.right[k]+dy*camera.down[k])
   const v=Math.max(-.45,Math.min(.45,start[k]+shift))
   joints[i][k]=v
   if(inputs[k])inputs[k].value=Math.round(v*100)
  }
  update()
 }
 canvas.onlostpointercapture=()=>canvas.onpointermove=null
 update()
 return true
}

function currentPose(){
 return {mode,angles:[...angles],...capturePose(),zoom:+$('#zoom3d').value,focal:+$('#focal').value,axes}
}
function restorePose(saved){
 selectTab(0)
 resetMode(saved.mode)
 choosePreset(saved.preset??0)
 angles=[...saved.angles];axes=saved.axes
 $('#axes').setAttribute('aria-pressed',String(axes))
 $('#zoom3d').value=saved.zoom;$('#focal').value=saved.focal
 if(saved.mode===4){side=saved.side;spread=saved.spread;fingers=[...saved.fingers]}
 if(saved.mode===1)joints=structuredClone(saved.joints)
 panel();update()
}
function poseImage(saved){
 const c=document.createElement('canvas')
 const model=saved.mode===0?boneMesh:saved.mode===2?canine:makeRig(saved.mode,saved.preset,saved.fingers,saved.spread,saved.side,saved.joints)
 drawHead(c,saved.angles,model,saved.zoom/100,saved.focal===121?0:7/saved.focal)
 return c
}
function downloadImage(canvas,name){
 const link=document.createElement('a')
 link.download=name+'.png';link.href=canvas.toDataURL();link.click()
}
let savedPoses=[]
function storeShelf(next){
 try{
  localStorage.setItem('artysta.poses',JSON.stringify(next))
  savedPoses=next
  $('#poseShelf').textContent='Moje pozy · '+next.length
  return true
 }catch{
  alert('Nie udało się zapisać ustawień. Sprawdź dostępne miejsce w pamięci przeglądarki.')
  return false
 }
}
function namePose(old){
 const pose=old||currentPose()
 show(old?'Zmień nazwę':'Zapisz pozę',`<form id="poseForm">
 <label for="poseName">Nazwa pozy</label><input id="poseName" maxlength="60" required autocomplete="off">
 <p>Ustawienia modelu i kamery pozostaną na tym urządzeniu.</p>
 <div class="tools"><button class="primary">Zapisz</button></div></form>`)
 const input=$('#poseName')
 input.value=old?.name||modes[mode]+' · '+displayPose(angles)
 input.focus();input.select()
 $('#poseForm').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(!name)return
  const next=old?savedPoses.map(p=>p===old?{...old,name}:p):[{...pose,name},...savedPoses]
  if(storeShelf(next))shelf()
 }
}
function shelf(){
 show('Moje pozy','<div id="savedList"></div>')
 const el=$('#savedList')
 if(!savedPoses.length)el.innerHTML='<p>Ustaw model i kliknij „Zapisz pozę”. W tym miejscu znajdziesz swoje ustawienia ze wszystkich pięciu trybów.</p>'
 for(const pose of savedPoses){
  const row=document.createElement('div')
  row.className='poseRow'
  row.innerHTML='<button class="poseOpen"><span></span></button><button class="rename">Nazwij</button><button class="del">Usuń</button>'
  const open=row.querySelector('.poseOpen')
  open.prepend(poseImage(pose))
  open.querySelector('span').textContent=pose.name
  open.onclick=()=>{modal.close();restorePose(pose)}
  row.querySelector('.rename').onclick=()=>namePose(pose)
  row.querySelector('.del').onclick=()=>{
   if(confirm('Usunąć pozę „'+pose.name+'”?')&&storeShelf(savedPoses.filter(p=>p!==pose)))shelf()
  }
  el.append(row)
 }
}
function setupShelf(){
 savedPoses=read('artysta.poses',[])
 $('#poseShelf').textContent='Moje pozy · '+savedPoses.length
 $('#savePose').onclick=()=>namePose()
 $('#poseShelf').onclick=shelf
 $('#modelPNG').onclick=()=>downloadImage(poseImage(currentPose()),'Artysta-model')
}
