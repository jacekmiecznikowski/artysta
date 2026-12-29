const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const resources=[...fs.readFileSync('index.html','utf8').matchAll(/script src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1],'utf8'))
const combined=resources.join('\n')
new vm.Script(combined)
vm.runInNewContext(combined.split('const $=')[0]+
 '\nlet angles;'+combined.slice(combined.indexOf('function match('),combined.indexOf('const normalize='))+
 `
 assert.equal(images.length,18)
 assert.equal(new Set(files).size,18)
 for(const p of portraits){
  const bytes=Buffer.from(p.src.split(',')[1],'base64')
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
  angles=p.pose
  assert.equal(match(p).d,0)
  angles=[-angles[0],angles[1],-angles[2]]
  assert.equal(match(p).d,0)
  assert.ok(p.source.startsWith('https://commons.wikimedia.org/'))
 }
 assert.ok(boneMesh.every(t=>t.flat().every(Number.isFinite)))
 assert.ok(mesh.every(t=>t.flat().every(Number.isFinite)))
 console.log('OK: 18 photos, file sizes, source links, pose distances, mirror symmetry and finite mesh')
 `,{assert,Buffer,console})
