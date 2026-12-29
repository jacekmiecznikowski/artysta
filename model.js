function loadSculpt(data=boneData){
 const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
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
const size3D=540, depth=new Float32Array(size3D**2)
const screen=new Float32Array(boneMesh.vertices.length/7*4)
function drawHead(canvas,[yaw,pitch,roll],model=boneMesh,zoom=1,focal=0){
 const size=size3D
 if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),pixels=image.data
 depth.fill(-Infinity)
 const {vertices,indices}=model
 const rad=Math.PI/180
 const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),p=Math.cos(pitch*rad),q=Math.sin(pitch*rad)
 const r=Math.cos(roll*rad),t=Math.sin(roll*rad),scale=size*(model===boneMesh?.375:.345)*zoom
 const xx=r*c-t*q*s,xy=-t*p,xz=r*s+t*q*c
 const yx=t*c+r*q*s,yy=r*p,yz=t*s-r*q*c
 const zx=-p*s,zy=q,zz=p*c
 for(let i=0,j=0;i<vertices.length;i+=7,j+=4){
  const x=vertices[i],y=vertices[i+1]+(model===boneMesh?.1:0),z=vertices[i+2]
  const factor=scale/(1-focal*(zx*x+zy*y+zz*z))
  screen[j]=size*.5+factor*(xx*x+xy*y+xz*z)
  screen[j+1]=size*.495+factor*(yx*x+yy*y+yz*z)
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
 // Reuse the exact camera basis for picking and dragging on the model.
 const right=[xx,xy,xz],down=[yx,yy,yz]
 return {right,down,project([x,y,z]){
  const factor=scale/(1-focal*(zx*x+zy*y+zz*z))
  return {x:size*.5+factor*(xx*x+xy*y+xz*z),y:size*.495+factor*(yx*x+yy*y+yz*z),factor}
 }}
}
