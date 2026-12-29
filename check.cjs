const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const resources=[...fs.readFileSync('index.html','utf8').matchAll(/script src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1],'utf8'))
const combined=resources.join('\n')
new vm.Script(combined)
vm.runInNewContext(combined.split('const $=')[0]+
 '\nlet angles;'+combined.slice(combined.indexOf('function match('),combined.indexOf('const normalize='))+
 `
 assert.equal(images.length,18)
 assert.equal(new Set(files).size,18)
 assert.equal(library.length,81)
 assert.equal(new Set(library.map(p=>p.id)).size,81)
 assert.equal(new Set(library.map(p=>p.source)).size,71)
 for(const p of library){
  const bytes=Buffer.from(p.src.split(',')[1],'base64')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
  angles=p.pose
  assert.equal(match(p).d,0)
  angles=[-angles[0],angles[1],-angles[2]]
  assert.equal(match(p).d,0)
  assert.ok(p.source.startsWith('https://commons.wikimedia.org/'))
 }
 assert.ok(boneMesh.vertices.every(Number.isFinite))
 assert.ok(boneMesh.indices.every(i=>i*7<boneMesh.vertices.length))
 assert.ok(boneMesh.indices.length>300000)
 for(const m of [1,3,4]){
  mode=m
  for(let i=0;i<presetNames[m].length;i++){
   choosePreset(i)
   const result=makeRig(mode,preset,fingers,spread,side,joints)
   assert.ok(result.vertices.length>0&&result.vertices.every(Number.isFinite))
   assert.ok(result.indices.every(v=>v*7<result.vertices.length))
   assert.equal(poseCost(capturePose()),0)
   if(m===1&&i===6)assert.ok(limbPositions(i,{})[1][1]>1)
   if(m===4&&i===6)assert.ok(result.vertices[1]>0)
  }
 }
 assert.ok(canine.vertices.every(Number.isFinite))
 assert.ok(canine.indices.every(i=>i*7<canine.vertices.length))
 console.log('OK: 71 photos, 81 studies, file sizes, source links, pose distances, mirror symmetry and finite mesh')
 `,{assert,Buffer,console,atob,structuredClone})
const estimate=vm.runInNewContext(fs.readFileSync('import.js','utf8')+'\nestimatePose')
assert.equal(estimate({},500,500),null)
for(const [yaw,pitch,roll] of [[-32,10,3],[0,0,0],[62,-20,15]]){
 const [y,p,r]=[yaw,pitch,roll].map(v=>Math.PI*v/180)
 const m=new Float32Array(16)
 m[2]=-Math.sin(y)*Math.cos(p);m[10]=Math.cos(y)*Math.cos(p)
 m[4]=Math.sin(r)*Math.cos(p);m[5]=Math.cos(r)*Math.cos(p);m[6]=Math.sin(p)
 const result=estimate({facialTransformationMatrixes:[{data:m}],faceLandmarks:[[{x:.3,y:.2},{x:.7,y:.8}]]},400,500)
 assert.equal(result.pose.join(),[yaw,pitch,roll].join())
 assert.ok(result.size>0)
}
console.log('OK: pose extraction on synthetic matrices')
