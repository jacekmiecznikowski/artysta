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
let bones=true
function loadSculpt(){
 const bytes=Uint8Array.from(atob(boneData),ch=>ch.charCodeAt(0))
 const n=new DataView(bytes.buffer).getUint32(0,true)
 const pos=new Int16Array(bytes.buffer,4,n*3)
 const normals=new Int8Array(bytes.buffer,4+6*n,3*n)
 const quads=new Uint16Array(bytes.buffer,4+10*n)
 const vertices=new Float32Array(2*n*7),indices=new Uint32Array(3*quads.length)
 let k=0
 for(const sign of [1,-1]){
  const offset=sign===1?0:n
  for(let i=0;i<n;i++){
   let j=(offset+i)*7
   for(let axis=0;axis<3;axis++){
    const mult=axis?1:sign
    vertices[j+axis]=mult*pos[3*i+axis]/16000
    vertices[j+3+axis]=mult*normals[3*i+axis]/127
   }
   vertices[j+6]=bytes[4+n*9+i]/255
  }
  for(let i=0;i<quads.length;i+=4)
   for(const a of [0,1,2,0,2,3])indices[k++]=offset+quads[i+a]
 }
 return {vertices,indices}
}
const boneMesh=loadSculpt()
// Average the normals shared by triangles on the portrait model.
function smoothHead(){
 const map=new Map(),vertices=[],indices=[]
 for(const face of mesh){
  const [a,b,c]=face
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i])
  for(const p of face){
   if(!map.has(p)){
    map.set(p,vertices.length/7)
    vertices.push(...p,0,0,0,1)
   }
   const i=map.get(p)
   indices.push(i)
   vertices[i*7+3]+=y*w-z*v
   vertices[i*7+4]+=z*u-x*w
   vertices[i*7+5]+=x*v-y*u
  }
 }
 for(let i=3;i<vertices.length;i+=7){
  const len=Math.hypot(vertices[i],vertices[i+1],vertices[i+2])||1
  for(let j=0;j<3;j++)vertices[i+j]/=len
 }
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
const faceMesh=smoothHead()
const size3D=540, depth=new Float32Array(size3D**2)
const screen=new Float32Array(Math.max(boneMesh.vertices.length,faceMesh.vertices.length)/7*4)
function drawHead(canvas,[yaw,pitch,roll]){
 const size=size3D
 if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),pixels=image.data
 depth.fill(-Infinity)
 const {vertices,indices}=bones?boneMesh:faceMesh
 const rad=Math.PI/180
 const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),p=Math.cos(pitch*rad),q=Math.sin(pitch*rad)
 const r=Math.cos(roll*rad),t=Math.sin(roll*rad),scale=size*(bones?.375:.319)
 const xx=r*c-t*q*s,xy=-t*p,xz=r*s+t*q*c
 const yx=t*c+r*q*s,yy=r*p,yz=t*s-r*q*c
 const zx=-p*s,zy=q,zz=p*c
 for(let i=0,j=0;i<vertices.length;i+=7,j+=4){
  const x=vertices[i],y=vertices[i+1]+(bones?.10:-.12),z=vertices[i+2]
  screen[j]=size*.5+scale*(xx*x+xy*y+xz*z)
  screen[j+1]=size*.495+scale*(yx*x+yy*y+yz*z)
  screen[j+2]=zx*x+zy*y+zz*z
  const a=vertices[i+3],b=vertices[i+4],d=vertices[i+5]
  const nx=xx*a+xy*b+xz*d,ny=yx*a+yy*b+yz*d,nz=zx*a+zy*b+zz*d
  const light=-.45*nx-.73*ny+.51*nz
  const rim=Math.max(0,.63*nx-.72*ny-.4*nz)
  screen[j+3]=(102+134*Math.max(0,light)+35*Math.min(0,light)+32*rim**3+16*Math.max(0,light)**12)*vertices[i+6]
 }
 for(let i=0;i<indices.length;i+=3){
  const a=4*indices[i],b=4*indices[i+1],d=4*indices[i+2]
  const x=screen[a],y=screen[a+1],z=screen[a+2],color=screen[a+3]
  const u=screen[b]-x,v=screen[b+1]-y,h=screen[d]-x,k=screen[d+1]-y
  const det=u*k-v*h
  if(Math.abs(det)<.00001)continue
  const left=Math.max(0,Math.ceil(x+Math.min(0,u,h))),right=Math.min(size-1,x+Math.max(0,u,h))
  const top=Math.max(0,Math.ceil(y+Math.min(0,v,k))),bottom=Math.min(size-1,y+Math.max(0,v,k))
  for(let row=top;row<=bottom;row++){
   for(let col=left;col<=right;col++){
    const m=((col-x)*k-(row-y)*h)/det,n=((row-y)*u-(col-x)*v)/det
    if(m<0||n<0||m+n>1)continue
    const index=row*size+col
    const front=z+m*(screen[b+2]-z)+n*(screen[d+2]-z)
    if(front<=depth[index])continue
    depth[index]=front
    const tone=color+m*(screen[b+3]-color)+n*(screen[d+3]-color)
    const j=index*4
    pixels[j]=tone+5;pixels[j+1]=tone*.972+3;pixels[j+2]=tone*.892+4;pixels[j+3]=255
   }
  }
 }
 ctx.putImageData(image,0,0)
}
