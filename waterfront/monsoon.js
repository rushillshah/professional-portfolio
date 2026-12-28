// The same cloud underside is used to draw the silhouette and release each drop.
const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,u)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*u)).join(',')+')'

export function createMonsoon(canvas,reduce){
  const ctx=canvas.getContext('2d')
  let width,height,depth,frame,last,clock=0
  let clouds=0,rain=0,day=0
  let layers=[],drops=[]
  const random=(a,b)=>a+(b-a)*Math.random()
  function cloudBand(level){
    const lobes=[]
    const period=width+500
    let x=0
    while(x<period){
      const radius=random(.23,1.04)*depth
      lobes.push({x,radius,fall:random(.14,.34)*depth})
      x+=radius*random(.55,1.02)
    }
    return {level,period,lobes,edge:new Float32Array(Math.ceil(width/2)+2)}
  }
  function paintBand(band,light,dark){
    const {level,period,lobes,edge}=band
    const thickness=.4+.6*clouds
    const floor=depth*(.20+level*.21)*thickness
    edge.fill(floor)
    for(const lobe of lobes){
      const x=((lobe.x+clock*(3+level*2.3))%period)-250
      const {radius,fall}=lobe
      const left=Math.max(0,Math.floor((x-radius)/2))
      const right=Math.min(edge.length,Math.ceil((x+radius)/2))
      for(let i=left;i<right;i++){
        const t=(i*2-x)/radius
        const y=floor+thickness*(fall*Math.sqrt(Math.max(0,1-t*t))+.08*depth*Math.sin(x*.014+level))
        edge[i]=Math.max(edge[i],y)
      }
    }
    const fill=ctx.createLinearGradient(0,0,0,floor+.28*depth)
    fill.addColorStop(0,dark)
    fill.addColorStop(1,light)
    ctx.fillStyle=fill
    ctx.beginPath()
    ctx.moveTo(0,0)
    for(let i=0;i<edge.length;i++)ctx.lineTo(i*2,edge[i])
    ctx.lineTo(width+4,0)
    ctx.closePath()
    ctx.fill()
  }
  function cloudBase(x){
    const i=Math.max(0,Math.min(Math.round(x/2),Math.floor(width/2)))
    return Math.max(layers[0].edge[i],layers[1].edge[i],layers[2].edge[i])
  }
  function place(drop,initial){
    const z=Math.random()**1.5
    const x=random(0,width+height*.3)
    const base=cloudBase(x)
    const end=height*(.77+.23*z+random(-.03,.04))
    const speed=(.5+.68*z)*random(.8,1.22)*Math.min(880,height*.96+210)
    Object.assign(drop,{x,y:initial?random(base,end):base,speed,end,z,
      length:random(5,11)*(1+z*1.6),slant:random(-.08,.07),
      opacity:random(.18,.65),phase:random(0,6.28)})
  }
  function shower(dt){
    const wind=.12+.065*Math.sin(clock*.67)+.046*Math.sin(clock*1.3+.8)
    const density=clamp(rain*(.88+.1*Math.sin(clock*1.35)+.09*Math.sin(clock*.44)))
    const count=Math.round(Math.min(width*height/1420,1500)*density)
    const stroke=day>.5?'#f5fbff':'#cfe9ff'
    ctx.strokeStyle=stroke
    ctx.lineCap='round'
    for(let i=0;i<count;i++){
      if(!drops[i]){
        drops[i]={}
        place(drops[i],!dt)
        if(dt)drops[i].y-=random(0,depth*.7)
      }
      const d=drops[i]
      const lean=wind+d.slant+.04*Math.sin(d.phase+clock*1.9)
      const fall=dt*d.speed
      d.x-=fall*lean
      d.y+=fall
      if(d.y>d.end || d.x< -10)place(d,false)
      if(d.x>width+5)continue
      const base=cloudBase(d.x)
      const length=Math.min(d.length,d.y-base-1)
      if(length<=0)continue
      const patch=.79+.21*Math.sin(d.x*.012+clock*.92)
      ctx.globalAlpha=rain*d.opacity*(.28+.57*d.z)*patch*clamp((d.end-d.y)/35)
      ctx.lineWidth=.55+d.z*.77
      ctx.beginPath()
      ctx.moveTo(d.x,d.y)
      ctx.lineTo(d.x+lean*length,d.y-length)
      ctx.stroke()
    }
    drops.length=count
  }
  function draw(dt){
    ctx.clearRect(0,0,width,height)
    if(!clouds)return
    const lighting=day*(1-rain*.16)
    ctx.globalAlpha=clouds
    paintBand(layers[2],mix([53,68,93],[228,235,243],lighting),mix([27,36,56],[144,164,185],lighting))
    paintBand(layers[1],mix([39,54,79],[193,207,221],lighting),mix([15,26,47],[123,144,169],lighting))
    paintBand(layers[0],mix([28,41,65],[166,185,206],lighting),mix([11,21,42],[139,159,181],lighting))
    if(rain){
      // Clip slanted tails too, including where two banks of cloud meet.
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(0,height)
      for(let x=0;x<width+2;x+=2)ctx.lineTo(x,cloudBase(x))
      ctx.lineTo(width,height)
      ctx.closePath()
      ctx.clip()
      shower(dt)
      ctx.restore()
    }
    ctx.globalAlpha=1
  }
  function tick(time){
    const dt=last===undefined?0:Math.min(.06,(time-last)/1000)
    last=time
    clock+=dt
    draw(dt)
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=undefined
    if(document.hidden||!clouds){canvas.hidden=true;return}
    canvas.hidden=false
    if(reduce.matches)draw(0)
    else frame=requestAnimationFrame(tick)
  }
  function resize(){
    width=canvas.parentElement.clientWidth
    height=canvas.parentElement.clientHeight
    depth=Math.min(229,height*.222,width*.32)
    const ratio=Math.min(devicePixelRatio,1.65)
    canvas.width=width*ratio
    canvas.height=height*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    layers=[0,1,2].map(cloudBand)
    drops=[]
    sync()
  }
  resize()
  new ResizeObserver(resize).observe(canvas.parentElement)
  document.addEventListener('visibilitychange',sync)
  reduce.addEventListener('change',sync)
  return (cover,amount,sunlight)=>{
    const restart=!!clouds!==!!cover
    clouds=cover
    rain=amount
    day=sunlight
    if(!rain)drops=[]
    if(restart||reduce.matches)sync()
  }
}

export const weatherLifetime=45*60000
const validCover=n=>Number.isFinite(n)&&n>=0&&n<=100

export function conditions(current,now=Date.now()){
  if(!current)return null
  const {time,weather_code:code,precipitation,cloud_cover:total,cloud_cover_low:low,
    cloud_cover_mid:mid,cloud_cover_high:high,temperature_2m:temp,is_day:day}=current
  const stamp=time*1000
  if(!Number.isFinite(time)||now-stamp>=weatherLifetime||stamp-now>5*60000||
     !Number.isInteger(code)||code<0||code>99||!validCover(total)||
     !Number.isFinite(precipitation)||precipitation<0)return null
  const wet=precipitation>0 || (code>=51&&code<=67) || (code>=80&&code<=99)
  const layered=[low,mid,high].every(validCover)
  // Weight by visual density. Total cover includes thin, high cloud over an otherwise open sky.
  const density=layered?Math.min(total,low+.62*mid+.18*high):total
  const highOnly=layered&&high>=25&&low<10&&mid<10
  let label,icon
  if(code>=95){label='Thunderstorms';icon='CloudLightning'}
  else if(wet){label=code>=51&&code<=57?'Drizzle':'Rain';icon='CloudRain'}
  else if(code===45||code===48){label='Fog';icon='CloudFog'}
  else if(highOnly){label='High clouds';icon=day?'CloudSun':'CloudMoon'}
  else if(total>=80){label='Overcast';icon='Cloud'}
  else if(total>=25){label='Partly cloudy';icon=day?'CloudSun':'CloudMoon'}
  else{label=total?'Mostly clear':'Clear';icon=day?'Sun':'Moon'}
  return {stamp,label,icon,temperature:Number.isFinite(temp)?Math.round(temp):null,
    mode:wet?'rain':total>=25?'cloudy':'clear',density:wet?1:density/100,
    layers:layered?low+'% low, '+mid+'% middle, '+high+'% high':total+'% cloud cover'}
}
