// Geometry in model space. The neutral figure faces +Z, Y points down.
function makeRig(mode,preset,fingers,spread,side,joints,sample=null){
 const vertices=[],indices=[]
 function form(center,radii,basis=[[1,0,0],[0,1,0],[0,0,1]],shade=1){
  if(sample)return
  const first=vertices.length/7,N=16,M=10
  for(let i=0;i<=M;i++){
   const a=Math.PI*i/M
   for(let j=0;j<N;j++){
    const b=Math.PI*2*j/N
    const unit=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]
    const n=unit.map((x,k)=>x/radii[k]),len=Math.hypot(...n)
    for(let k=0;k<3;k++)vertices.push(center[k]+unit.reduce((s,v,t)=>s+v*radii[t]*basis[t][k],0))
    for(let k=0;k<3;k++)vertices.push(n.reduce((s,v,t)=>s+v*basis[t][k],0)/len)
    vertices.push(shade)
    if(i){
     const u=first+i*N+j,v=first+i*N+(j+1)%N
     indices.push(u,v,u-N,v,v-N,u-N)
    }
   }
  }
 }
 const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
 function link(a,b,r,shade=1){
  const d=a.map((v,i)=>b[i]-v),l=Math.hypot(...d)
  if(l<.001)return
  const y=d.map(v=>v/l),u=cross(y,Math.abs(y[0])<.9?[1,0,0]:[0,1,0])
  const x=u.map(v=>v/Math.hypot(...u))
  form(a.map((v,i)=>(v+b[i])/2),[r,l/2+r*.45,r],[x,y,cross(x,y)],shade)
 }
 function chain(points,r){
  points.forEach((v,i)=>{
   form(v,[r*.78,r*.78,r*.78],undefined,.83)
   if(i)link(points[i-1],v,r)
  })
 }
 if(mode===1){
  const sitting=preset===1,run=preset===2,dance=preset===3,jump=preset===4
  const waist=sitting||preset===7?.28:.025
  const lean=run?.16:dance?.17:0
  form([0,waist-.806,lean],[.116,.153,.135])
  link([0,waist-.70,lean],[0,waist-.49,lean],.075)
  form([0,waist-.41,lean*.68],[.215,.297,.151])
  form([0,waist-.045,0],[.186,.15,.135])
  link([0,waist-.38,lean],[0,waist,0],.093)
  for(const s of [-1,1]){
   const shoulder=[s*.235,waist-.55,lean],hip=[s*.127,waist,0]
   const elbow=[s*.294,waist-.24,.02],hand=[s*.31,waist+.086,.1]
   const knee=[s*.14,waist+.467,0],foot=[s*.157,waist+.918,0]
   if(sitting){elbow[2]=.12;hand[2]=.385;knee[1]=waist+.04;knee[2]=.44;foot[1]=waist+.49;foot[2]=.48}
   if(run){
    elbow[2]=.08+.235*s;hand[1]=s>0?-.45:.085;hand[2]=s>0?.60:.03
    knee[2]=-.325*s;knee[1]=.33;foot[1]=s>0?.42:.77;foot[2]=knee[2]-(s>0?.432:.10)
   }
   if(dance||jump){
    elbow[1]=-.81;hand[1]=-1.07;elbow[2]=.25*s;hand[2]=.44*s
    if(s===1||jump){knee[1]=.12;knee[2]=s*.44;foot[1]=.22;foot[2]=s*.88}
   }
   if(preset===5){
    elbow.splice(0,3,s*.31,-.27,.1);hand.splice(0,3,s*.05,-.46,.24)
    if(s===-1){knee.splice(0,3,-.48,.29,.12);foot.splice(0,3,.046,.33,.13)}
   }
   if(preset===6){
    elbow.splice(0,3,s*.234,-.84,.01);hand.splice(0,3,s*.225,-1.13,0)
    if(s===1){knee.splice(0,3,.12,.17,-.41);foot.splice(0,3,.15,.28,-.85)}
   }
   if(preset===7){
    knee.splice(0,3,s*.186,.695,.12);foot.splice(0,3,s*.166,.701,-.36)
    elbow.splice(0,3,s*.35,-.056,-.12);hand.splice(0,3,s*.33,.186,.08)
   }
   if(preset===8){
    elbow.splice(0,3,s*.44,-.766,.04);hand.splice(0,3,s*.615,-1.036,.068)
    knee.splice(0,3,s*.24,.44,.15);foot.splice(0,3,s*.397,.558,-.261)
   }
   const shift=(point,delta)=>point.map((v,i)=>v+(delta?.[i]||0))
   const a=s===1?4:0
   if(sample)sample.push(shift(elbow,joints[a]),shift(hand,joints[a+1]),shift(knee,joints[a+2]),shift(foot,joints[a+3]))
   chain([shoulder,shift(elbow,joints[a]),shift(hand,joints[a+1])],.062)
   form(shift(hand,joints[a+1]),[.053,.091,.052])
   chain([hip,shift(knee,joints[a+2]),shift(foot,joints[a+3])],.085)
   const ankle=shift(foot,joints[a+3])
   form([ankle[0],ankle[1]+.045,ankle[2]+.066],[.064,.055,.139])
  }
  if(preset===6){
   for(let i=0;i<vertices.length;i+=7){
    vertices[i]*=-1;vertices[i+1]*=-1;vertices[i+3]*=-1;vertices[i+4]*=-1
   }
   if(sample)sample.forEach(pt=>{pt[0]*=-1;pt[1]*=-1})
  }
 }else if(mode===4){
  form([0,.323,0],[.374,.495,.133])
  form([0,.804,0],[.214,.264,.127])
  for(let i=0;i<5;i++){
   let point=[side*(i===0?.254:(2.5-i)*.171),i===0?.39:i===4?.083:-.008,0]
   const path=[point],bend=fingers[i]*Math.PI/180
   for(let k=0;k<3;k++){
    let angle=(i===0?.85:(2.5-i)*.26)*spread/100
    if(preset===4&&i===0)angle=.06
    if(preset===7&&(i===1||i===2))angle=i===1?-.22:.22
    const curl=bend*[.72,1.63,2.25][k]
    const len=[.215,.341,.372,.345,.266][i]*[1,.76,.59][k]
    const dx=i===0?Math.sin(angle-bend*1.17):Math.sin(angle)*Math.cos(curl)
    point=[point[0]+side*dx*len,point[1]-len*Math.cos(angle)*Math.cos(curl),point[2]+len*Math.sin(curl)]
    path.push(point)
   }
   chain(path,i===0?.09:.075)
  }
 }else if(mode===3){
  const rest=preset===2,sit=preset===1
  const h=rest?.36:-.18
  form([0,h,0],[.241,.301,.639])
  link([0,h,.36],[0,h-.3,.64],.185)
  form([0,h-.37,.68],[.184,.21,.206])
  form([0,h-.32,.877],[.112,.105,.162])
  for(const s of [-1,1]){
   form([s*.128,h-.56,.651],[.06,.118,.053])
   for(const front of [-1,1]){
    const z=front*.413,stride=preset===3?.22*s*front:0
    const root=[s*.157,h+(sit&&front<0?.45:0),z]
    const knee=[s*.175,rest?.544:.28,z-.075*front+stride]
    const paw=[s*.17,.667,z+stride*1.57+(rest?.38*front:0)]
    chain([root,knee,paw],front<0?.089:.067)
    form([paw[0],paw[1],paw[2]+.06],[.085,.067,.124])
    if(sit&&front<0)form([s*.13,.286,-.31],[.161,.39,.253])
   }
  }
  chain([[0,h,-.51],[0,h+.103,-.8],[0,h+.33,-.94],[0,h+.42,-1.03]],.062)
 }
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
const canine=loadSculpt(canineData)
