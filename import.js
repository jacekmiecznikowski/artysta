// MediaPipe uses column-major matrices with Y pointing up. Artysta draws Y down.
function estimatePose(result,width,height){
 const matrix=result.facialTransformationMatrixes?.[0]?.data
 const points=result.faceLandmarks?.[0]
 if(!matrix||!points?.length)return null
 const pose=[Math.atan2(-matrix[2],matrix[10]),Math.asin(Math.max(-1,Math.min(1,matrix[6]))),Math.atan2(matrix[4],matrix[5])]
   .map((v,i)=>Math.round(Math.max(i?-45:-90,Math.min(i?45:90,v*180/Math.PI))))
 if(!pose.every(Number.isFinite))return null
 const xs=points.map(p=>p.x*width),ys=points.map(p=>p.y*height)
 const x=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2
 const size=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*1.65
 return {pose,x,cy:cy-size*.06,size}
}

let detector
async function getDetector(){
 if(!detector){
  const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
  const {FaceLandmarker,FilesetResolver}=await import(root+'/vision_bundle.mjs')
  const files=await FilesetResolver.forVisionTasks(root+'/wasm')
  detector=await FaceLandmarker.createFromOptions(files,{
   baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},
   runningMode:'IMAGE',numFaces:1,outputFacialTransformationMatrixes:true
  })
 }
 return detector
}

let connection
function database(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open('ArtystaPortraits',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 return connection
}
async function records(method,value){
 const db=await database()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos',method==='getAll'?'readonly':'readwrite')
  const store=tx.objectStore('photos')
  const req=method==='getAll'?store.getAll():store[method](value)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
async function restorePhotos(){
 try{
  const saved=await records('getAll')
  custom=[...custom.filter(item=>!item.stored),...saved.reverse()]
  render()
 }catch{
  // Existing localStorage photos remain available even if IndexedDB is disabled.
 }
}
async function forgetPhoto(p){
 if(p.stored)await records('delete',p.id)
 custom=custom.filter(a=>a.id!==p.id)
 if(!p.stored)write('custom',custom.filter(a=>!a.stored))
}

function importDialog(){
 const pose=[...angles],category=activeMode(),settings=capturePose()
 show('Dodaj zdjęcia',`
  <p>Wybierz jedno lub kilka zdjęć. Kopie trafią do lokalnej galerii.</p>
  <label>Poza<select id="method"><option value="manual">Z modelu 3D</option><option value="auto">Wykryj na zdjęciach</option></select></label>
  <p id="methodHint"></p>
  <label><input id="upload" type="file" multiple accept="image/*"></label>
  <p id="status" role="status"></p><div class="tools"><button id="begin" class="primary">Importuj</button></div>`)
 if(category!==0)$('#method option[value="auto"]').remove()
 const input=$('#upload'),mode=$('#method'),status=$('#status'),begin=$('#begin')
 mode.onchange=()=>$('#methodHint').textContent=mode.value==='auto'
  ?'Tryb eksperymentalny. Wymaga pobrania MediaPipe z jsDelivr i Google. Analizuje lokalnie jedną twarz na zdjęcie. Zdjęcia bez wykrytej twarzy zostaną pominięte.'
  :'Wszystkie wybrane zdjęcia otrzymają ten sam kąt · '+displayPose(pose)
 mode.onchange()
 begin.onclick=async()=>{
  const batch=Array.from(input.files)
  if(!batch.length){status.textContent='Wybierz zdjęcia do importu.';return}
  begin.disabled=input.disabled=mode.disabled=true
  let engine,added=0,skipped=0,failed=false
  if(mode.value==='auto'){
   status.textContent='Wczytuję model wykrywania twarzy…'
   try{engine=await getDetector()}catch{
    status.textContent='Nie można wczytać MediaPipe. Sprawdź połączenie lub wybierz pozę z modelu 3D.'
    begin.disabled=input.disabled=mode.disabled=false;return
   }
  }
  for(const file of batch){
   if(!input.isConnected||!modal.open)break
   status.textContent='Przetwarzanie · '+(added+skipped+1)+' z '+batch.length
   await new Promise(resolve=>setTimeout(resolve,0))
   let item
   try{
    const img=await createImageBitmap(file),canvas=document.createElement('canvas')
    const ratio=Math.min(1,1200/Math.max(img.width,img.height))
    canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio))
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    img.close()
    const info=engine?estimatePose(engine.detect(canvas),canvas.width,canvas.height):{pose}
    if(!info){skipped++;continue}
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84))
    if(!blob)throw Error('JPEG')
    item={...info,...settings,mode:category,stored:true,title:'Moje zdjęcie',id:crypto.randomUUID(),blob,group:3}
   }catch{skipped++;continue}
   if(!input.isConnected||!modal.open)break
   try{await records('put',item)}catch{failed=true;break}
   custom.unshift(item);added++
  }
  if(added){
   $('#query').value='';$('#accuracy').value='500'
   if(category===activeMode()){facet={};$('#scope').value='';refine();selectTab(0,3)}
  }
  if(!input.isConnected||!modal.open)return
  status.textContent='Dodano '+added+' z '+batch.length+'. Pominięto '+skipped+'.'+(failed?' Brak dostępu do pamięci lokalnej lub miejsca na dysku.':'')
  if(added){
   begin.textContent='Zobacz zdjęcia'
   begin.onclick=()=>modal.close()
   begin.disabled=false
  }else begin.disabled=input.disabled=mode.disabled=false
 }
}
