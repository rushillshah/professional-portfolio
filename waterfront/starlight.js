import catalog from './stars.json'
import { starVectors, westernSky } from './astronomy.js'

// Yale Bright Star Catalogue, V/50. The colors are an illustrative spectral palette.
const colors = { O:'#9fbdff', B:'#b2d2ff', A:'#d7e6ff', F:'#f6f5ff', G:'#fff0c8', K:'#ffd4a0', M:'#ffb49a' }
const stars = starVectors(catalog)
const clamp = x => Math.max(0,Math.min(1,x))

export function starField(layer) {
  const dots=[]
  let minute=-1
  let points=[]
  return function draw(date, darkness, haze, moonlight, rain) {
    const time=Math.floor(date.getTime()/60000)
    layer.style.opacity=darkness*(1-rain)
    if(!darkness || rain===1)return
    const moved=time!==minute
    if(moved){
      minute=time
      points=westernSky(date,stars)
    }
    // Haze and moonlight wash out faint stars first. Visibility is illustrative.
    const limitingMagnitude=5.25-haze*2.1-moonlight*.65-(1-darkness)*2.5
    let i=0
    for(const point of points){
      const {cx,cy,star}=point
      if(star.mag>=limitingMagnitude)break
      if(!dots[i]){
        const node=document.createElementNS('http://www.w3.org/2000/svg','circle')
        layer.append(node)
        dots.push(node)
      }
      const dot=dots[i++]
      if(dot.point!==point){
        dot.point=point
        dot.setAttribute('cx',cx.toFixed(3)+'%')
        dot.setAttribute('cy',cy.toFixed(3)+'%')
        dot.setAttribute('r',(.62+.19*(4.5-star.mag)).toFixed(2))
        dot.setAttribute('fill',colors[star.type]||'#fff8ed')
        dot.style.animationDelay=-(cx%6)+'s'
        dot.classList.toggle('twinkle',star.mag<2.6)
      }
      const horizon=clamp((100-cy)/22)
      dot.style.opacity=(clamp(limitingMagnitude-star.mag)*horizon*clamp(.94-star.mag*.1)).toFixed(3)
    }
    for(;i<dots.length;i++)dots[i].style.opacity='0'
  }
}
