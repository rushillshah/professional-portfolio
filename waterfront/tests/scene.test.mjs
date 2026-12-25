import test from 'node:test'
import assert from 'node:assert/strict'
import { seaBirds } from '../flight.js'
import { carFact } from '../mumbai.js'

test('Flocks travel in opposite directions, glide between strokes and leave the bay',()=>{
  const birds=[]
  const fly=seaBirds({append:el=>birds.push(el)},()=>({setAttribute(key,value){this[key]=value}}))
  const x=i=>Number(birds[i].transform.split('(')[1].split(' ')[0])
  fly(0)
  const start=x(0),wing=birds[0].d
  fly(4)
  assert.ok(x(0)<start-100)
  assert.notEqual(birds[0].d,wing)
  fly(13)
  assert.ok(birds.every(b=>b.opacity===0))
  fly(16)
  const reverse=x(3)
  fly(21)
  assert.ok(x(3)>reverse+100)
})

test('The per-car example uses the displayed fuel economy over 10 km',()=>{
  const {title,detail}=carFact()
  const kmPerLitre=Number(detail.match(/(\d+)\s*km\/L/)[1])
  assert.ok([10,12,15].includes(kmPerLitre))
  assert.ok(title.includes((2.35*10/kmPerLitre).toFixed(2)+' kg CO₂'))
})
