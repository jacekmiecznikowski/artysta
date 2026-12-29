// Cross sections from crown to chin: height, half width, front and back depths.
const skull = [
 [-1.23,.02,-.08,-.12],[-1.2,.26,.18,-.4],[-1.12,.48,.41,-.66],
 [-.98,.65,.6,-.84],[-.8,.76,.72,-.96],[-.58,.81,.79,-1.03],
 [-.34,.82,.82,-1.06],[-.21,.81,.83,-1.05],[-.14,.80,.83,-1.04],
 [-.06,.79,.78,-1.02],[0,.79,.77,-1],[.08,.8,.78,-.97],
 [.16,.79,.8,-.94],[.26,.76,.8,-.88],[.33,.74,.8,-.81],
 [.4,.72,.81,-.73],[.48,.7,.82,-.61],[.55,.68,.82,-.5],
 [.62,.67,.81,-.4],[.7,.65,.81,-.29],[.8,.61,.8,-.15],
 [.9,.49,.82,.06],[1,.34,.8,.32],[1.06,.23,.74,.49],[1.08,.12,.65,.55]
]
for(let i=skull.length-1;i>0;i--){
 const a=skull[i-1],b=skull[i]
 if(a[0]>=-.34&&b[0]<=.8)skull.splice(i,0,...[.33,.67].map(t=>a.map((v,j)=>v+(b[j]-v)*t)))
}
const mesh=[]
function surface(rows,n,point){
 let prev
 for(let r=0;r<rows;r++){
  const ring=Array.from({length:n},(_,i)=>point(r,2*Math.PI*i/n))
  if(prev)ring.forEach((p,i)=>{
   const j=(i+1)%n
   mesh.push([prev[i],prev[j],p],[p,prev[j],ring[j]])
  })
  prev=ring
 }
}
const bell=(x,w)=>Math.exp(-((x/w)**2))
surface(skull.length,76,(r,a)=>{
 let [y,w,f,b]=skull[r], x=w*Math.sin(a), c=Math.cos(a), u=Math.abs(x)
 let z=(b+f)/2+c*(f-b)/2
 if(c>0){
  const eye=u-.34, lid=y+.018+.04*eye
  z+=c*(.11*bell(u-.48,.23)*bell(y-.06,.66)
   +.095*bell(eye,.25)*bell(y+.17+.05*Math.sin(10*eye),.082)
   -.17*bell(eye,.26)*bell(lid,.122)+.139*bell(eye,.151)*bell(lid,.069)
   -.052*bell(lid+.042-.8*eye*eye,.013)*bell(eye,.165)
   -.035*bell(lid-.035+.68*eye*eye,.013)*bell(eye,.165)
   +.085*bell(u-.46,.18)*bell(y-.16,.13)
   +.22*bell(u,.115)*bell(y-.15,.27)+.164*bell(u,.123)*bell(y-.27,.083)
   +.115*bell(u-.14,.066)*bell(y-.316,.057)-.04*bell(u-.1,.04)*bell(y-.36,.023)
   +.06*bell(u,.32)*bell(y-.54,.18)
   +.086*bell(u-.07,.15)*bell(y-.52,.03)-.065*bell(u,.238)*bell(y-.565+.016*bell(u-.13,.06),.014)
   +.075*bell(u,.177)*bell(y-.61,.04)-.047*bell(u,.19)*bell(y-.7,.056)
   +.067*bell(u,.23)*bell(y-.9,.126))
 }
 return [x,y,z]
})
for(const s of [-1,1]){
 surface(13,16,(r,a)=>{
  const t=r*Math.PI/12
  return [s*(.765+.115*Math.sin(t)*Math.cos(a)-.047*Math.cos(t)),.15+.246*Math.cos(t),-.103+.148*Math.sin(t)*Math.sin(a)-.06*Math.cos(t)]
 })
}
surface(5,32,(i,a)=>[Math.sin(a)*[.46,.46,.49,.62,.89][i],[.22,.87,1.19,1.42,1.56][i],Math.cos(a)*[.51,.49,.51,.58,.67][i]-.24+.08*i/4])
// A separate study mesh with recessed orbits, nasal aperture and dental arches.
const headMesh=mesh.splice(0)
const cranium=skull.filter(s=>s[0]<.67)
surface(cranium.length,92,(r,a)=>{
 const [y,w,f,b]=cranium[r],c=Math.cos(a)
 let x=w*Math.sin(a),z=(b+f)/2+c*(f-b)/2
 const u=Math.abs(x)
 if(y>.25){
  const narrow=Math.min(1,(y-.25)*4)
  x*=1-.39*narrow
  z+=narrow*(.35-.46*c)
  if(c<0)z+=narrow*.12
 }
 if(c>0){
  const eye=Math.hypot((u-.34)/.226,(y+.004)/.183)
  const nose=Math.hypot(u/(.105+.14*(y-.18)),(y-.275)/.15)
  z+=c*(.12*bell(eye-1,.24)-.41/(1+Math.exp((eye-.91)*19))
   +.19*bell(u,.115)*bell(y-.06,.14)-.30/(1+Math.exp((nose-.9)*18))
   +.17*bell(u-.56,.14)*bell(y-.185,.1)
   -.125*bell(u-.64,.13)*bell(y+.13,.28))
 }
 return [x,y,z]
})
// Mandible curves upward towards the two hinges.
surface(53,16,(r,a)=>{
 const u=(r-26)/26,k=Math.abs(u), hinge=Math.max(0,(k-.72)/.28)
 const angle=u*1.58
 const width=.062+.035*Math.cos(angle)
 return [(.54+width*Math.sin(a))*Math.sin(angle),
  .85-.10*k-.55*hinge+.12*Math.cos(a),
  .72-.89*k**2+width*Math.sin(a)*Math.cos(angle)+hinge*.10*Math.sin(a)]
})
for(const lower of [false,true])for(let i=-6;i<6;i++){
 const a=(i+.5)*.216
 surface(8,10,(r,t)=>{
  const v=r/7*Math.PI, radius=Math.sin(v)**.36
  return [.435*Math.sin(a)+.049*radius*Math.cos(t),
   (lower?.666:.547)+.062*Math.cos(v),
   .345+.45*Math.cos(a)+.052*radius*Math.sin(t)]
 })
}
const boneMesh=mesh.splice(0)
mesh.push(...headMesh)
let bones=true
function drawHead(canvas,[yaw,pitch,roll]){
 const size=canvas.width=canvas.height=840,ctx=canvas.getContext('2d')
 const rotate=(a,b,t)=>[a*Math.cos(t)-b*Math.sin(t),a*Math.sin(t)+b*Math.cos(t)]
 const rad=Math.PI/180, cache=new Map()
 function project(point){
  if(cache.has(point))return cache.get(point)
  let [x,y,z]=point
  ;[x,z]=rotate(x,z,-yaw*rad)
  ;[y,z]=rotate(y,z,pitch*rad)
  ;[x,y]=rotate(x,y,roll*rad)
  cache.set(point,[x,y,z])
  return [x,y,z]
 }
 const faces=(bones?boneMesh:mesh).map(tri=>{
  const [a,b,c]=tri.map(project)
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i])
  let l=y*w-z*v,m=z*u-x*w,n=x*v-y*u
  const light=(-.52*l-.74*m+.43*n)/(Math.sign(n)*Math.hypot(l,m,n)||1)
  let tone=Math.round(115+126*Math.max(0,light)+35*Math.min(0,light))
  if(bones&&tri[0][2]>.18&&tri[0][2]<.62&&tri[0][1]<.41){
   const [x,y,z]=tri[0]
   if(Math.hypot((Math.abs(x)-.34)/.23,y/.19)<1||Math.hypot(x/.12,(y-.27)/.16)<1)tone*=.42
  }
  return {a,b,c,tone,d:a[2]+b[2]+c[2]}
 })
 ctx.translate(size/2,size*.46)
 faces.sort((a,b)=>a.d-b.d).forEach(({a,b,c,tone:t})=>{
  ctx.fillStyle=ctx.strokeStyle='rgb('+t+','+(t*.967)+','+(t*.91)+')'
  ctx.beginPath()
  for(const [x,y] of [a,b,c])ctx.lineTo(x*267,y*267)
  ctx.closePath();ctx.fill();ctx.stroke()
 })
}
