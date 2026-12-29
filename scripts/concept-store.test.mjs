import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const root=new URL('../public/concept/',import.meta.url)
const data={}
for(const file of ['materials','works','wall-engine']){
  runInNewContext(readFileSync(new URL(file+'.js',root),'utf8'),{window:data})
}
const exists=file=>assert.ok(statSync(new URL(file,root)).size>0,file)
test('All catalog routes exist, with distinct identities and positive prices',()=>{
  assert.equal(data.materials.length,94)
  for(const field of ['id','path']) assert.equal(new Set(data.materials.map(item=>item[field])).size,94)
  for(const item of data.materials){
    exists(item.path+'index.html')
    assert.ok(item.price>0)
    if(item.src) exists(item.src)
  }
})
test('Keep all installation photos, posters and playable sources',()=>{
  const files=data.installations.map(item=>item.src)
  assert.equal(new Set(files).size,43)
  files.forEach(exists)
  const video=files.filter(path=>path.includes('/video-'))
  assert.equal(video.length,2)
  video.forEach(path=>exists(path.replace('.webp','.mp4')))
})
test('Sand ash rounds full sheets up at width and height boundaries',()=>{
  const ash=data.materials.find(item=>item.sku==='C807601-36')
  const count=(length,height)=>data.wallEngine.layout([{length,height}],'0',{
    kind:'panel',dimensions:{widthMm:ash.width,lengthMm:ash.length}
  })
  assert.equal(count('3,6','2.7'),3)
  assert.equal(count('3.6','2.7')*ash.price,21000)
  assert.equal(count('3.66','3'),3)
  assert.equal(count('3.67','3'),4)
  assert.equal(count('3.6','3.1'),6)
  assert.equal(count('','3'),null)
})
