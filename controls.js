let mode=0,preset=0,side=1,spread=65,fingers=[...gestures[0]],joints={},facet={},axes=false
const activeMode=()=>mode
const models=['Czaszka 3D','Manekin 3D','Czaszka psowatych','Czworonóg 3D','Dłoń 3D']
const jointNames=['Łokieć L','Nadgarstek L','Kolano L','Kostka L','Łokieć P','Nadgarstek P','Kolano P','Kostka P']
function choosePreset(i){
 preset=i;joints={}
 if(mode===4){fingers=[...gestures[i]];spread=i===0?78:54}
}
function capturePose(){
 if(mode===4)return {preset,side,fingers:[...fingers],spread}
 if(mode===1||mode===3)return {preset,joints:structuredClone(joints)}
 return {}
}
function limbPositions(index,offsets){
 const result=[]
 makeRig(1,index,null,0,1,offsets||{},result)
 return result
}
function poseCost(p){
 if(mode===4){
  const values=p.fingers||gestures[p.preset]
  return Math.sqrt(values.reduce((sum,v,i)=>sum+(v-fingers[i])**2,0)/5)+Math.abs((p.spread??55)-spread)*.15
 }
 if(mode===1){
  const target=limbPositions(preset,joints),candidate=limbPositions(p.preset,p.joints)
  let sum=0
  for(let i=0;i<8;i++){
   for(let j=0;j<3;j++)sum+=(target[i][j]-candidate[i][j])**2
  }
  return 112*Math.sqrt(sum/8)
 }
 if(mode===3)return p.preset===preset?0:80
 return 0
}
function roundCounts(log){
 const counts=new Map()
 for(const entry of log)if(entry.photo!=null)counts.set(entry.photo,(counts.get(entry.photo)||0)+1)
 return counts
}
function practiceQueue(pool,count,log,prioritize){
 const counts=roundCounts(log)
 const queue=[]
 while(pool.length&&queue.length<count){
  const bag=pool.slice()
  while(bag.length&&queue.length<count){
   const choices=bag.length>1?bag.filter(p=>p.id!==queue.at(-1)?.id):bag
   const score=p=>counts.get(p.id)||0
   const min=prioritize?Math.min(...choices.map(score)):0
   const tied=prioritize?choices.filter(p=>score(p)===min):choices
   const item=tied[Math.floor(Math.random()*tied.length)]
   bag.splice(bag.indexOf(item),1)
   queue.push(item)
  }
 }
 return queue
}
function eligible(){
 const scope=$('#scope').value
 const counts=roundCounts(historyLog)
 const term=normalize($('#query').value.trim())
 return [...custom,...library].filter(p=>{
  if((p.mode||0)!==mode||tab===1&&!favorites.includes(p.id)||filter&&filter!==p.group)return false
  if(scope==='fresh'&&p.release!==14)return false
  if(scope==='unseen'&&counts.has(p.id)||scope==='done'&&!counts.has(p.id))return false
  if(scope==='drawn'&&!loadBook(p.id).lines.length)return false
  if(!Object.entries(facet).every(([key,v])=>!v||String(p[key])===v))return false
  return normalize([p.title,p.credit,files[p.id],p.expression,p.color,presetNames[mode][p.preset]].join(' ')).includes(term)
 })
}
function rankStudy(item){
 const p=match(item)
 if(mode===4)p.mirror=(p.side||1)!==side
 const sign=p.mirror?-1:1
 const wrap=a=>(a+540)%360-180
 const delta=wrap(angles[2]-sign*p.pose[2])
 const align=$('#align').checked
 p.turn=align?delta:0
 p.d=wrap(angles[0]-sign*p.pose[0])**2+(angles[1]-p.pose[1])**2+(align?0:delta**2)
 if(!$('#crop').checked)p.size=0
 const weight=Number($('#weight')?.value??60)/100
 p.score=(1-weight)*Math.sqrt(p.d)+weight*poseCost(p)
 return p
}
function resetMode(n){
 $('#scope').value=''
 mode=n;facet={};angles=[[ -32,10,3],[-25,0,0],[-46,0,0],[-60,0,0],[0,0,0]][mode]
 side=1;choosePreset(0)
 $('#modelTitle').textContent=models[mode]
 $('#dragHint').textContent=mode===1?'Przesuń punkt lub przeciągnij tło, aby obrócić':'Przeciągnij, aby obrócić'
 $('#query').value=''
 $('#query').placeholder=['Szukaj osoby lub źródła…','Szukaj pozy lub osoby…','Szukaj gatunku…','Szukaj gatunku lub pozy…','Szukaj gestu…'][mode]
 $('#query').setAttribute('aria-label',$('#query').placeholder)
 $('#accuracy').value=mode?'500':'30'
 $('#align').checked=false;$('#crop').checked=true
 $('#focal').value=121;$('#zoom3d').value=100
 $('#r2').min=mode===4?-180:-45;$('#r2').max=mode===4?180:45
 $('#r0').min=mode===4?-180:-90;$('#r0').max=mode===4?180:90
 document.querySelectorAll('#modes button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)))
 panel();refine();selectTab(tab===2?0:tab);update()
}
function refine(){
 const el=$('#refine')
 el.replaceChildren()
 function selector(label,key,pairs){
  const sel=document.createElement('select')
  sel.setAttribute('aria-label',label)
  sel.add(new Option(label,''))
  for(const [text,value] of pairs)sel.add(new Option(text,value))
  sel.onchange=()=>{facet[key]=sel.value;render()}
  el.append(sel)
 }
 if(!mode){
  selector('Mimika','expression',expressions.map(v=>[v,v]))
  selector('Intensywność','intensity',['Subtelna','Umiarkowana','Wyrazista'].map(v=>[v,v]))
  selector('Kolorystyka','color',[['Kolor','kolor'],['Monochromatyczne','monochromatyczne']])
 }
 if(mode===2||mode===3)selector('Gatunek','title',[...new Set(studies.filter(p=>p.mode===mode).map(p=>p.title))].sort((a,b)=>a.localeCompare(b,"pl")).map(v=>[v,v]))
 if(presetNames[mode].length){
  selector(mode===4?'Każdy gest':'Wszystkie pozy','preset',presetNames[mode].map((v,i)=>[v,i]))
  const label=document.createElement('label')
  label.innerHTML='Kąt <input id="weight" type="range" min="0" max="100" value="60" aria-label="Waga pozy"> Poza'
  el.append(label)
  $('#weight').oninput=render
 }
}
function panel(){
 const el=$('#poseControls')
 el.replaceChildren()
 if(!presetNames[mode].length)return
 const presetSelect=document.createElement('select')
 presetSelect.setAttribute('aria-label','Ustawienie modelu')
 presetNames[mode].forEach((v,i)=>presetSelect.add(new Option(v,i)))
 presetSelect.value=preset
 presetSelect.onchange=()=>{choosePreset(+presetSelect.value);panel();update()}
 el.append(presetSelect)
 if(mode===4){
  const button=document.createElement('button')
  button.textContent=side===1?'Prawa':'Lewa'
  button.onclick=()=>{side=-side;panel();update()}
  el.append(button)
  const bar=document.createElement('div')
  bar.className='palm'
  for(const [name,y,r] of [['Wnętrze',0,0],['Grzbiet',180,0],['Bok',90,0],['↶ 90°',null,-90],['↷ 90°',null,90]]){
   const b=document.createElement('button')
   b.textContent=name
   b.onclick=()=>{angles=y===null?[angles[0],angles[1],(angles[2]+r+540)%360-180]:[y,0,0];update()}
   bar.append(b)
  }
  el.append(bar)
 }
 if(mode===3)return
 const details=document.createElement('details')
 details.innerHTML='<summary>'+(mode===4?'Zgięcie palców i rozstaw':'Położenie stawów')+'</summary>'
 el.append(details)
 function slider(label,value,low,high,oninput){
  const row=document.createElement('label')
  row.innerHTML=label+'<input type="range" min="'+low+'" max="'+high+'" value="'+value+'">'
  row.lastChild.oninput=e=>{oninput(+e.target.value);update()}
  details.append(row)
 }
 if(mode===4){
  ;['Kciuk','Wskazujący','Środkowy','Serdeczny','Mały'].forEach((label,i)=>slider(label,fingers[i],0,100,v=>fingers[i]=v))
  slider('Rozstaw',spread,0,100,v=>spread=v)
 }else{
  const joint=document.createElement('select')
  joint.id='jointSelect'
  joint.setAttribute('aria-label','Staw')
  jointNames.forEach((v,i)=>joint.add(new Option(v,i)))
  details.append(joint)
  joint.onchange=()=>{
   details.querySelectorAll('label').forEach(el=>el.remove())
   const point=joints[joint.value]??[0,0,0]
   ;['Poziom','Pion','Głębia'].forEach((name,i)=>slider(name,point[i]*100,-45,45,v=>{point[i]=v/100;joints[joint.value]=point}))
  }
  joint.onchange()
 }
}
function drawStudy(){
 const canvas=$('#head'),f=Number($('#focal').value),z=Number($('#zoom3d').value)
 $('#mm').textContent=f===121?'Orto':f+' mm'
 $('#percent').textContent=z+'%'
 const model=mode===0?boneMesh:mode===2?canine:makeRig(mode,preset,fingers,spread,side,joints)
 const camera=drawHead(canvas,angles,model,z/100,f===121?0:7/f)
 if(mode===1)drawHandles(canvas,camera)
 if(!axes)return
 const ctx=canvas.getContext('2d')
 ctx.save();ctx.translate(270,270);ctx.rotate(angles[2]*Math.PI/180)
 ctx.lineWidth=4
 ctx.setLineDash([12,12]);ctx.strokeStyle='#c19b2a'
 ctx.beginPath();ctx.arc(0,0,249,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])
 for(let i=0;i<2;i++){
  const a=angles[i]*Math.PI/180
  ctx.strokeStyle=i?'#159f88':'#9661db'
  ctx.beginPath()
  for(let t=-90;t<=90;t++){
   const h=206*Math.sin(t*Math.PI/180),d=206*Math.cos(t*Math.PI/180)*Math.sin(a)
   ctx.lineTo(i?h:d,i?-d:h)
  }
  ctx.stroke()
 }
 ctx.restore()
}
function initializeModes(){
 modes.forEach((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name;button.onclick=()=>resetMode(i);$('#modes').append(button)
 })
 $('#align').onchange=$('#crop').onchange=render
 $('#axes').onclick=()=>{axes=!axes;$('#axes').setAttribute('aria-pressed',axes);drawStudy()}
 $('#focal').oninput=$('#zoom3d').oninput=drawStudy
 $('#expand').onclick=()=>{
  const big=$('aside').classList.toggle('big')
  $('#expand').title=big?'Zmniejsz model':'Powiększ model'
  $('#expand').setAttribute('aria-label',$('#expand').title)
 }
 $('#layout').onclick=()=>{
  const two=$('#gallery').classList.toggle('two')
  $('#layout').textContent=two?'2 kolumny':'3 kolumny'
 }
 setupShelf()
 resetMode(0)
}
