import { pages, origin, route, pageType, structuredData } from './pages.js'
import { mumbaiMedian } from './air.js'
import { carFact, cityFacts, hazeFact, trafficCount } from './mumbai.js'
import { seaBirds } from './flight.js'
import { createMonsoon, conditions, weatherLifetime } from './monsoon.js'
import { shoreline } from './shoreline.js'
import { Sun, Moon, Cloud, CloudSun, CloudMoon, CloudRain, CloudFog, CloudLightning } from './icons.json'
import SunCalc from 'suncalc'
import { litDisc, moonAt } from './astronomy.js'
import { starField } from './starlight.js'

function waterfront(){
  const root=document.getElementById('rs-waterfront')
  const get=s=>root.querySelector(s), slider=get('input'), sound=get('#rs-sound'), now=get('.rs-now')
  let rainAmount=0,cloudAmount=0,rainFrame,localWeather=null
  const prefs={time:null,forecast:null,section:'home'}
  const clamp=t=>Math.min(1,Math.max(0,t))
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t))
  const rgb=s=>s.match(/../g).map(v=>parseInt(v,16))
  const theme={
    midnight:'09132a 324569 102038 131e39 050d21 f7edc9',
    twilight:'222046 ab6074 2d3858 442849 131834 ffb585',
    afterglow:'aaa6da ff997d 767ba1 765579 262440 ff723c',
    sunrise:'ffe1c7 f99b7d 97a3b6 816f85 342f49 ff6946',
    noon:'c2e2f6 fff2d6 63aac0 558395 193948 fff8dc',
    sunset:'ffdda6 fa966d 888a9e 775d76 302840 ff6035',
    clouds:'9bb3c2 c2c7cf 5c879a 425c6f 152f44 e9eeee',
    storm:'15202e 435768 26394b 213349 071321 abbdcd'
  }
  for(const key of Object.keys(theme))theme[key]=theme[key].split(' ').map(rgb)
  const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t)))
  const make=(tag,obj)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in obj)el.setAttribute(k,obj[k]);return el}
  shoreline(get,make)
  const drawStars=starField(get('#rsm-stars'))
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const monsoon=createMonsoon(get('.monsoon'),reduce)
  const weatherButtons=[...root.querySelectorAll('[data-weather]')]
  const ambientLevel=.20
  let ctx,master,tracks,enabled=true,day=1,weather=0
  const samples=['/birds.mp3','/breeze.mp3','/rain.mp3']
  async function loopAudio(url){
    const res=await fetch(url)
    if(!res.ok)throw new Error('Could not load '+url)
    const buffer=await ctx.decodeAudioData(await res.arrayBuffer())
    const node=ctx.createBufferSource(),gain=ctx.createGain()
    const fade=Math.round(1.6*buffer.sampleRate)
    for(let channel=0;channel<buffer.numberOfChannels;channel++){
      const data=buffer.getChannelData(channel)
      for(let i=0;i<fade;i++){
        const j=data.length-fade+i,theta=i/fade*Math.PI/2
        data[j]=data[j]*Math.cos(theta)+data[i]*Math.sin(theta)
      }
    }
    node.buffer=buffer;node.loop=true;node.loopStart=fade/buffer.sampleRate;node.loopEnd=buffer.duration
    gain.gain.value=0;node.connect(gain);gain.connect(master);node.start(0,node.loopStart)
    return gain
  }
  function mixAudio(){
    if(!tracks)return
    const levels=[day*.14*(1-weather*.94),(.51-day*.14)*(1-weather*.52),weather*.42]
    tracks.forEach((track,i)=>track.gain.setTargetAtTime(levels[i],ctx.currentTime,.25))
    const audible=enabled&&!document.hidden
    master.gain.setTargetAtTime(audible?ambientLevel:0,ctx.currentTime,audible ? .32 : .035)
  }
  function labelSound(){
    const playing=enabled&&ctx?.state==='running'
    const name=playing?'Sound on':enabled?'Play sound':'Sound off'
    sound.title=playing?'Mute sound':'Play sound'
    sound.setAttribute('aria-label',name)
    sound.setAttribute('aria-pressed',String(playing))
    get('#rs-wave').setAttribute('d',playing?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 9 6 6m0-6-6 6')
  }
  function resumeAudio(){
    if(!enabled||!ctx||ctx.state==='running'||document.hidden)return
    ctx.resume().catch(labelSound)
  }
  async function startAudio(){
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)()
      master=ctx.createGain()
      master.gain.value=0
      master.connect(ctx.destination)
      ctx.onstatechange=labelSound
      labelSound()
      // Autoplay may be suspended until an actual click, tap or key press.
      tracks=await Promise.all(samples.map(loopAudio))
      mixAudio()
    }catch{
      enabled=false
      labelSound()
      sound.disabled=true
      get('#rs-alert').textContent='Sound is unavailable in this browser.'
    }
  }
  sound.onclick=()=>{
    enabled=!enabled||ctx.state!=='running'
    resumeAudio()
    labelSound()
    mixAudio()
  }
  function allowAudio(event){
    if(event.isTrusted&&!sound.contains(event.target))resumeAudio()
  }
  document.addEventListener('click',allowAudio,true)
  document.addEventListener('keydown',allowAudio,true)
  const min=d=>(d.getUTCHours()*60+d.getUTCMinutes()+330)%1440
  function paint(){
    const current=new Date(),t=prefs.time??min(current),live=prefs.time===null
    const today=new Date(+current+330*60000)
    today.setUTCHours(6,30,0,0)
    const times=SunCalc.getTimes(today,19.04,72.82)
    get('#rsm-day').dataset.detail='Sunrise '+prettyTime(times.sunrise)+' · Sunset '+prettyTime(times.sunset)+' IST'
    const a=min(times.sunrise),b=min(times.sunset),f=(t-a)/(b-a)
    const distance=Math.min(t-a,b-t),morning=f<.5
    const warmth=morning?theme.sunrise:theme.sunset
    day=clamp((distance+36)/57)
    weather=rainAmount
    let colors
    if(distance < -34)colors=blend(theme.midnight,theme.twilight,(distance+84)/50)
    else if(distance < -15)colors=blend(theme.twilight,theme.afterglow,(distance+34)/19)
    else if(distance < 0)colors=blend(theme.afterglow,warmth,(distance+15)/15)
    else colors=blend(warmth,theme.noon,(distance-12)/129)
    if(cloudAmount)colors=blend(colors,blend(theme.storm,theme.clouds,day),.29*cloudAmount+.59*weather)
    ;['sky','haze','sea','shore','pier','sun'].forEach((s,i)=>root.style.setProperty('--'+s,'rgb('+colors[i].join(',')+')'))
    const [r,g,bl]=colors[0]
    root.style.setProperty('--ink',r*.26+g*.64+bl*.1>126?'#112031':'#fff9f0')
    root.classList.toggle('dark',distance < -20)
    root.style.setProperty('--dust',day>.4?'#efdbb7':'#9fa6bf')
    const instant=live?current:new Date(+today+(t-720)*60000)
    const lunar=moon(instant)
    const x=635+222*clamp(f),y=203-117*Math.sin(Math.PI*clamp(f))+Math.max(0,-distance)*3
    const nx=690+160*clamp((t-b+(t<b?1440:0))/(1440-b+a))
    function move(s,x,y,opacity){const item=get(s);item.setAttribute('transform','translate('+x+' '+y+')');item.style.opacity=clamp(opacity)}
    const sunVisibility=(1-weather)*(1-.24*cloudAmount)
    const night=clamp(-distance/30)
    const moonVisibility=night*night*(3-2*night)*clamp(lunar.altitude*16)*(1-.24*cloudAmount-.17*weather)
    // As the sky brightens, the shaded limb disappears before the sunlit face.
    get('#lunar-shadow').style.opacity=night**3
    get('#lunar-markings').style.opacity=.09*night**2
    get('#moon-glow').style.opacity=.22*lunar.fraction*night**2
    move('#rsm-day',x,y,clamp((distance+28)/28)*sunVisibility)
    move('#rsm-night',nx,215-206*clamp(Math.sin(lunar.altitude)),moonVisibility)
    const sunlight=clamp((distance+24)/25)*sunVisibility*.76
    const moonlight=moonVisibility*lunar.fraction*.85*(1-.16*weather)
    move('#rsm-glint',nx,0,moonlight)
    move('#sun-glint',x,0,sunlight)
    drawStars(instant,clamp((-distance-10)/56),hazeLevel,lunar.fraction*clamp(Math.sin(lunar.altitude)*1.6),.35*cloudAmount+.65*weather)
    get('.rs-flock').style.opacity=(1-weather)*day
    get('#rsm-lamps').style.opacity=1-day
    setTraffic(trafficCount(t))
    cars.style.setProperty('--lamps',1-day)
    cars.style.setProperty('--body',.45+day*.55)
    get('#rsm-windows').style.opacity=Math.max(1-day,weather*.3)*.82
    monsoon(cloudAmount,weather,day)
    const clock=(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t>=720?' PM':' AM')+' IST'
    const phase=distance<-48?'Night':distance<0?(morning?'Dawn':'Dusk'):distance<45?(morning?'Sunrise':'Sunset'):t<720?'Morning':'Afternoon'
    get('.timebox time').textContent=clock;get('.at-time').textContent=clock;slider.value=t;slider.setAttribute('aria-valuetext',clock)
    get('.rs-scene-label').textContent=phase
    for(const button of weatherButtons)button.setAttribute('aria-pressed',String(button.dataset.weather===prefs.forecast))
    now.setAttribute('aria-pressed',String(live && prefs.forecast===null))
    now.title=localWeather?'Live Mumbai time and weather':'Live Mumbai time · weather unavailable'
    get('.rs-art').setAttribute('aria-label','Bandra–Worli Sea Link, '+phase.toLowerCase()+', '+(prefs.forecast??localWeather?.label??'weather unavailable'))
    updateDetails()
    mixAudio()
  }
  const lunarPath=get('#moonLight')
  let lastMinute, lunarState
  function moon(date) {
    const minute=Math.floor(date.getTime()/60000)
    if(minute===lastMinute)return lunarState
    lastMinute=minute
    lunarState=moonAt(date)
    const {fraction,percent,altitude,rotation,name,waxing}=lunarState
    const label=name+' · '+percent+'% lit'
    lunarPath.setAttribute('d',litDisc(fraction))
    const tilt='rotate('+rotation+')'
    lunarPath.setAttribute('transform',tilt)
    get('#earthshine').setAttribute('gradientTransform',tilt)
    // Keep the glow on the illuminated side without shifting the Moon's hover target.
    const offset=32*(1-fraction)
    get('#lunar-halo').setAttribute('gradientTransform',tilt+' translate('+offset+' 0) scale('+(1-offset/100)+')')
    const lunarFacts={
      'New moon':'The sunlit face points away from us.',
      'First quarter':'Half of the visible face is lit, and the lit part is growing.',
      'Full moon':'The side facing us is almost entirely in sunlight.',
      'Last quarter':'Half of the visible face is lit, and the lit part is shrinking.'
    }
    const detail=lunarFacts[name]||((fraction>.5?'More':'Less')+' than half is lit. The bright part '+(waxing?'grows':'shrinks')+' each night.')
    const orb=get('#rsm-night')
    orb.dataset.phase=label
    orb.dataset.detail=detail
    orb.setAttribute('aria-label',label)
    get('#lunar').textContent=label+(altitude<0?' · Below horizon':'')
    return lunarState
  }
  let hazeLevel=0
  function haze(reading) {
    setFact(get('#haze-hit'),hazeFact(reading))
    showComparison(reading?.pm)
    const value=reading?.value??null
    hazeLevel=value===null?0:clamp((value-25)/260)
    root.style.setProperty('--smog',hazeLevel*.4)
    get('#rsm-city').style.opacity=.82-hazeLevel*.35
    get('#mist').style.opacity=.62*hazeLevel
  }
  const airButton=get('#air span'),cityAir=get('#city-air'), status=get('#air-reading'),refresh=get('#refresh')
  const prettyTime=t=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(t).toUpperCase()
  function showComparison(pm){
    get('#particle-scores').hidden=!pm
    get('#pm-summary').textContent=pm?'India '+pm.indian+' · US ≈'+pm.american:'Unavailable'
    get('#particle-note').textContent=pm?'Daily scores · '+pm.count+' stations':'No recent PM₂.₅ data.'
    if(!pm)return
    get('#pm-india').textContent=pm.indian
    get('#pm-us').textContent='≈'+pm.american
    get('#pm-india-label').textContent=pm.indiaLabel
    get('#pm-us-label').textContent=pm.usLabel
  }
  async function air() {
    if(refresh.disabled)return
    refresh.disabled=true
    try{
      const res=await fetch('https://api.dharun.dev/v1/air-quality?city=Mumbai',{signal:AbortSignal.timeout(10000),credentials:'omit',referrerPolicy:'no-referrer'})
      if(!res.ok)throw Error('AQI')
      const reading=mumbaiMedian((await res.json()).data,Date.now())
      const {value,stamp,count}=reading
      cityAir.textContent=airButton.textContent='AQI '+value
      get('#air-score').textContent=value
      status.textContent='Indian scale · '+count+' stations · '+prettyTime(stamp)+' IST'
      haze(reading)
    }catch{
      get('#air-score').textContent='—'
      status.textContent='No recent readings'
      cityAir.textContent=airButton.textContent='AQI —'
      haze(null)
    }finally{refresh.disabled=false;paint()}
  }
  refresh.onclick=air
  let anim
  function smoothReturn(){
    const from=prefs.time,to=min(new Date())
    if(from===null||reduce.matches){prefs.time=null;paint();return}
    cancelAnimationFrame(anim)
    let t0=performance.now()
    function step(start){
      const p=clamp((start-t0)/850)
      prefs.time=p<1?Math.round(from+(to-from)*p*p*(3-2*p)):null
      paint()
      if(p<1)anim=requestAnimationFrame(step)
    }
    anim=requestAnimationFrame(step)
  }
  slider.oninput=()=>{cancelAnimationFrame(anim);prefs.time=slider.valueAsNumber;paint()}
  function transitionWeather(){
    cancelAnimationFrame(rainFrame)
    const mode=prefs.forecast??localWeather?.mode
    const start=performance.now(),wasRain=rainAmount,wasCloud=cloudAmount
    const wet=mode==='rain'?1:0
    const overcast=prefs.forecast===null?(localWeather?.density??0):(mode==='clear'?0:1)
    const cloudDelay=overcast<wasCloud ? .29 : 0
    function change(now){
      const p=reduce.matches?1:clamp((now-start)/1050)
      const ease=x=>x*x*(3-2*x)
      cloudAmount=wasCloud+(overcast-wasCloud)*ease(clamp((p-cloudDelay)/.71))
      rainAmount=wasRain+(wet-wasRain)*ease(clamp((p-(wet ? .29 : 0))/.71))
      paint()
      if(p<1)rainFrame=requestAnimationFrame(change)
    }
    change(start)
  }
  now.onclick=()=>{
    prefs.forecast=null
    transitionWeather()
    smoothReturn()
  }
  for(const button of weatherButtons)button.onclick=()=>{
    const target=button.dataset.weather
    prefs.forecast=target
    transitionWeather()
  }
  const weatherIcons={Sun,Moon,Cloud,CloudSun,CloudMoon,CloudRain,CloudFog,CloudLightning}
  const badge=get('#weather-badge'),reading=get('#weather-reading')
  function displayWeather(report){
    localWeather=report
    badge.hidden=report?.temperature==null
    get('#clouds').hidden=!report
    get('#weather-icon').replaceChildren()
    if(report){
      const {temperature,icon,label,stamp,layers}=report
      const degrees=temperature===null?'':' · '+temperature+'°C'
      const summary=label+degrees+' · '+prettyTime(stamp)+' IST'
      badge.querySelector('svg')?.remove()
      badge.insertAdjacentHTML('afterbegin',weatherIcons[icon])
      badge.querySelector('span').textContent=temperature===null?'':temperature+'°C'
      badge.title='Mumbai · '+summary
      badge.setAttribute('aria-label','Mumbai forecast, '+summary+'. Open scene settings')
      get('#weather-icon').append(badge.querySelector('svg').cloneNode(true))
      reading.textContent=summary
      get('#clouds').textContent='Cloud cover · '+layers
    }else reading.textContent='Weather unavailable'
    if(prefs.forecast===null)transitionWeather()
    else paint()
  }
  let fetchingWeather=false
  async function refreshWeather(){
    if(fetchingWeather)return
    fetchingWeather=true
    let report
    try{
      const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=19.04&longitude=72.82&current=temperature_2m,is_day,weather_code,precipitation,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high&timeformat=unixtime',
        {signal:AbortSignal.timeout(8500),credentials:'omit',referrerPolicy:'no-referrer'})
      if(response.ok)report=conditions((await response.json()).current)
    }catch{
      // Retain a recent reading during transient network failures.
    }finally{fetchingWeather=false}
    if(report||!localWeather||Date.now()-localWeather.stamp>=weatherLifetime)displayWeather(report??null)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){mixAudio();return}
    const age=localWeather?Date.now()-localWeather.stamp:Infinity
    if(age>=weatherLifetime)displayWeather(null)
    if(age>=15*60000)refreshWeather()
    paint()
    resumeAudio()
  })

  // Water
  // Tapered facets share a travelling swell, with more space between crests near the viewer.
  function seaSurface(){
    const tint=(parent,fill,opacity)=>{const p=make('path',{fill,opacity});get(parent).append(p);return p}
    const water=[tint('#ripples','var(--pier)',.115),tint('#ripples','var(--haze)',.22),tint('#ripples','var(--shore)',.15)]
    const glints=[.14,.31,.48,.68].map(opacity=>tint('#glint-pattern','currentColor',opacity))
    let seed=71
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const patches=[]
    for(let j=0;j<21;j++){
      const depth=j/20,y=287+depth*38+depth*depth*134
      const stride=25+depth*69
      for(let x=-stride;x<1040;x+=stride){
        patches.push([x+rand()*stride,y+rand()*(1+depth*8),stride*(.22+.7*rand()),depth,Math.floor(rand()*3),rand()*6.28])
      }
    }
    const reflections=Array.from({length:116},(_,i)=>[rand()-.5,rand()*6.28,rand(),i/116])
    const f=n=>Math.round(n*10)/10
    function crest(x,y,w,h){
      return 'M'+f(x-w)+' '+f(y)+'q'+f(w*.7)+' '+f(-h*1.32)+' '+f(w*2)+' '+f(h*.08)+'q'+f(-w*.82)+' '+f(h*.87)+' '+f(-w*2)+' '+f(-h*.08)+'Z'
    }
    let last=-1
    return t=>{
      if(t>0&&t-last<.05)return
      last=t
      const paths=['','',''],glow=['','','','']
      for(const [x,y,w,z,k,phase] of patches){
        const swell=Math.sin(phase+t*1.15),roll=Math.sin(x*.013+y*.32+t*1.3)
        const width=w*(.65+.21*swell+.14*roll)
        paths[k]+=crest(x+roll*(3+z*8),y+swell*(.72+z*2),width,(.58+4.7*z)*(.96+roll*.36+weather*.5))
      }
      for(const [offset,a,r,z] of reflections){
        const sparkle=.5+.5*Math.sin(t*(1.54+r*1.3)+a)
        const x=offset*(98-30*z)+Math.sin(t*.92+z*36)*7
        const y=287+z*57+z*z*37+Math.sin(a+t*1.35)*1.38
        const strength=(1-Math.abs(offset)*1.65)*(1-z)*(.42+.58*sparkle)
        glow[Math.min(3,Math.floor(strength*5))]+=crest(x,y,(2+17*r)*(.18+sparkle)*(1-z*z),(.42+z*1.9)*(.32+sparkle))
      }
      water.forEach((path,i)=>path.setAttribute('d',paths[i]))
      glints.forEach((path,i)=>path.setAttribute('d',glow[i]))
    }
  }

  // Motion
  function startMotion(){
    const colors=['#bd4330','#325b7c','#e8e6da','#efac45','#4f786b','#374465','#bfcbc9','#b75b4e']
    const fleet=[]
    for(const direction of [-1,1]){
      // Add cars in gaps across the bridge, keeping both directions active at night.
      const offsets=direction===1?[754,215,496,987,88,631,350,872,572,7,415,907,122]:
        [404,960,159,669,289,795,529,44,712,238,820]
      offsets.forEach((x,i)=>{
        const el=make('g',{}),body=make('g',{class:'body'}),beam=make('g',{class:'beam'})
        const tint=colors[(i*3+direction+1)%colors.length]
        const van=i%5===2
        body.append(make('path',{fill:tint,d:van?'M-9 -1V-7Q-9 -8 -7 -8H3L7 -4L9 -3V-1Z':'M-8 -1V-4L-5 -5L-3 -7H3L6 -4L8 -3V-1Z'}))
        body.append(make('path',{fill:'#102736',d:'M-2.6 -6.4H0V-4H-4.4ZM.9 -6.4H2.7L5 -4H.9Z'}))
        for(const cx of [-5,5])body.append(make('circle',{cx,cy:-1.15,r:1.6,fill:'#122030'}))
        beam.append(make('path',{d:'M8 -3L21 -2L8 -1Z',fill:'#fffdd4',opacity:.36}))
        beam.append(make('circle',{cx:8,cy:-2.6,r:1.3,fill:'#fff9c6'}))
        beam.append(make('circle',{cx:-8,cy:-2.5,r:1.1,fill:'#fc573b'}))
        const halo=make('ellipse',{class:'car-halo',cx:0,cy:-4,rx:13,ry:8,fill:'url(#traffic-light)'})
        el.append(halo,body,beam);cars.append(el)
        fleet.push({x,el,direction,order:i,scale:(direction<0?.72:.95)*(i%3===0?1.14:1)})
      })
    }
    fleet.sort((a,b)=>a.order-b.order)
    const fly=seaBirds(get('.rs-flock'),make)
    const waves=seaSurface()
    let last=-1000,start=performance.now()
    function frame(now){
      if (now-last<1000/36&&!reduce.matches)return
      last=now
      const t=reduce.matches?0:(now-start)/1000
      waves(t)
      for(const {x,el,direction,scale} of fleet){
        const dx=((x+t*(direction===1?39:-29))%1040+1040)%1040-20
        el.setAttribute('transform','translate('+dx.toFixed(2)+' '+(direction<0?-6:-3)+') scale('+(scale*direction)+' '+scale+')')
      }
      fly(t)
    }
    let animation
    function run(now){frame(now);if(!reduce.matches)animation=requestAnimationFrame(run)}
    const visible=()=>{cancelAnimationFrame(animation);if(!document.hidden)run(performance.now())}
    reduce.addEventListener('change',visible)
    document.addEventListener('visibilitychange',visible)
    visible()
    let active=0
    return count=>{
      if(count===active)return
      fleet.forEach(({el},i)=>el.style.opacity=i<count?1:0)
      active=count
    }
  }

  // Details
  const tip=get('#scene-tip'),sun=get('#rsm-day'),orb=get('#rsm-night'),bridge=get('#span-hit')
  const cars=get('#cars')
  const labels=new Map([[bridge,'Bandra–Worli Sea Link'],[sun,'Mumbai today'],[orb,'Moon over Mumbai']])
  bridge.dataset.detail='Across Mahim Bay, from Bandra in the north to Worli in the south.'
  function setFact(el,{title,detail,source}){
    labels.set(el,title)
    el.dataset.detail=detail
    el.dataset.source=source
  }
  for(const [id,fact] of Object.entries(cityFacts))setFact(get('#'+id),fact)
  labels.set(cars,'Mumbai traffic')
  setFact(get('#haze-hit'),{...hazeFact(null),source:'Checking Mumbai stations…'})
  let activeSpot=null,pinned=false,hoverDelay,hoverPoint
  function dismiss(){
    clearTimeout(hoverDelay)
    if(activeSpot)activeSpot.removeAttribute('aria-describedby')
    activeSpot=null
    pinned=false
    tip.hidden=true
  }
  function updateDetails(){
    for(const el of [sun,orb]){
      const visible=Number(el.style.opacity)>.1
      el.setAttribute('aria-hidden',!visible)
      el.setAttribute('tabindex',visible?'0':'-1')
      if(!visible&&activeSpot===el)dismiss()
    }
    if(activeSpot){
      tip.querySelector('b').textContent=activeSpot.dataset.phase||labels.get(activeSpot)
      tip.querySelector('span').textContent=activeSpot.dataset.detail
      const source=tip.querySelector('small')
      source.hidden=!activeSpot.dataset.source
      source.textContent=activeSpot.dataset.source||''
    }
  }
  function positionTip(el,event){
    const sky=el===sun||el===orb
    const box=el.getBoundingClientRect()
    const pointer=!sky&&event.clientX!==undefined&&(event.clientX||event.clientY)
    const x=pointer?event.clientX:box.left+box.width*.5
    const y=pointer?event.clientY:sky?box.top+box.height*.5:box.top
    const gap=sky?Math.min(86,box.width*.24+12):22
    const above=y-gap-tip.offsetHeight
    tip.style.left=Math.max(12,Math.min(innerWidth-tip.offsetWidth-12,x-tip.offsetWidth/2))+'px'
    tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-10,above>=12?above:y+gap))+'px'
  }
  function showDetails(el,event){
    if(el.getAttribute('aria-hidden')==='true')return
    if(activeSpot!==el){
      dismiss()
      if(el===cars)setFact(el,carFact())
    }
    activeSpot=el
    el.setAttribute('aria-describedby','scene-tip')
    updateDetails()
    tip.hidden=false
    positionTip(el,event)
  }
  for(const el of labels.keys()){
    el.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||pinned)return
      clearTimeout(hoverDelay)
      hoverPoint=e
      hoverDelay=setTimeout(()=>showDetails(el,hoverPoint),el.id==='haze-hit'?260:110)
    })
    el.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||pinned)return
      if(activeSpot!==el){hoverPoint=e;return}
      if(el===sun||el===orb)return
      if(!hoverPoint||Math.abs(e.clientX-hoverPoint.clientX)>100){
        hoverPoint=e
        positionTip(el,e)
      }
    })
    el.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='mouse')return
      clearTimeout(hoverDelay)
      if(el===activeSpot&&!pinned)dismiss()
    })
    el.addEventListener('focus',e=>{if(el.matches(':focus-visible'))showDetails(el,e)})
    el.addEventListener('blur',()=>{if(el===activeSpot)dismiss()})
    el.addEventListener('click',e=>{
      if(activeSpot===el&&pinned){dismiss();return}
      showDetails(el,e);pinned=true
    })
    el.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();showDetails(el,e)}
    })
  }
  window.addEventListener('scroll',dismiss,{passive:true})
  window.addEventListener('resize',dismiss)
  document.addEventListener('pointerdown',e=>{if(!activeSpot?.contains(e.target))dismiss()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeSpot){e.stopPropagation();dismiss()}})

  function updateMetadata(path){
    const [title,description]=pages[path]
    document.title=title
    document.querySelector('link[rel=canonical]').href=origin+path
    document.querySelector('meta[property="og:url"]').content=origin+path
    document.querySelector('meta[property="og:title"]').content=title
    document.querySelector('meta[property="og:type"]').content=pageType(path)
    document.querySelector('meta[name=description]').content=description
    document.querySelector('meta[property="og:description"]').content=description
    const schema=document.getElementById('page-schema')
    schema.textContent=JSON.stringify(structuredData(path))
  }

  // Navigation
  function startNavigation(){
    const links=[...root.querySelectorAll('nav a')]
    const panes=[...root.querySelectorAll('[data-pane]')]
    const projects=[...root.querySelectorAll('[data-project]')]
    const choices=[...root.querySelectorAll('.project-switch a')]
    const workLabel=get('#work-label')
    function showProjectName(){
      const active=choices.find(a=>a.matches(':hover, :focus-visible'))
      workLabel.textContent=active?.getAttribute('aria-label')||'Selected work'
    }
    for(const choice of choices){
      for(const type of ['pointerenter','pointerleave','focus','blur']){
        choice.addEventListener(type,showProjectName)
      }
    }
    const interests=get('.more-interests')
    function showInterest(button){
      interests.querySelector('[data-open]')?.removeAttribute('data-open')
      button?.setAttribute('data-open','')
    }
    for(const button of interests.querySelectorAll('button')){
      button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showInterest(button)})
      button.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')showInterest()})
      button.addEventListener('focus',()=>showInterest(button))
      button.addEventListener('blur',()=>showInterest())
      button.addEventListener('click',()=>{
        button.focus({preventScroll:true})
        showInterest(button)
      })
    }
    interests.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&interests.querySelector('[data-open]')){
        e.stopPropagation()
        showInterest()
      }
    })
    const views=get('#views'),bar=get('nav i')
    const toggle=get('#skills-toggle'),skills=get('#technical-skills')
    function showSkills(open){
      toggle.setAttribute('aria-expanded',String(open))
      toggle.querySelector('span').textContent=open?'Hide technical skills':'View technical skills'
      get('.engineering-intro').inert=open
      skills.inert=!open
    }
    toggle.onclick=()=>showSkills(skills.inert)
    let index=0,first=true
    function moveIndicator(){
      const link=get('nav [aria-current]')
      bar.style.width=link.offsetWidth+'px'
      bar.style.transform='translateX('+link.offsetLeft+'px)'
    }
    function select(link,selected){
      if(selected)link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    }
    function render(){
      const path=route(location.pathname,location.hash)
      if(location.hash&&(path!==location.pathname||location.hash==='#home'))history.replaceState(null,'',path+location.search)
      const [key,item]=path.slice(1).split('/')
      const next=panes.find(p=>p.dataset.pane===key)||panes[0]
      const page=next.dataset.pane
      const tabs=[...next.querySelectorAll('.subnav a')]
      const current=tabs.find(link=>link.pathname===path)||tabs[0]
      const wasHidden=next.hidden
      const hadFocus=views.contains(document.activeElement)
      dismiss()
      root.dataset.view=prefs.section=page
      panes.forEach(p=>p.hidden=p!==next)
      links.forEach(a=>select(a,a.pathname.split('/')[1]===key))
      index=projects.findIndex(p=>p.dataset.project===item)
      get('#work-index').hidden=index>=0
      get('.stepper').hidden=get('.project-switch').hidden=index<0
      projects.forEach((p,i)=>{p.hidden=i!==index;select(choices[i],i===index)})
      get('#count').textContent=(index+1)+' / '+projects.length
      for(const tab of tabs){
        select(tab,tab===current)
        document.getElementById(tab.getAttribute('aria-controls')).hidden=tab!==current
      }
      if(!skills.inert&&current?.pathname!=='/skills/engineering')showSkills(false)
      if(page==='work')showProjectName()
      const essay=next.querySelector('template')
      if(essay)essay.replaceWith(essay.content)
      next.scrollTop=0
      moveIndicator()
      if(!first&&hadFocus&&(wasHidden||document.activeElement.closest('[hidden]'))){
        const dest=page==='home'?get('.contact'):next.querySelector('.close')
        dest.focus({preventScroll:true})
      }
      if(!first&&!reduce.matches){
        const target=wasHidden?next:next.querySelector('article:not([hidden])')
        if(target)target.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,easing:'cubic-bezier(.2,.72,.24,1)'})
      }
      first=false
      const heading=[...next.querySelectorAll('h1,h2')].find(el=>!el.closest('[hidden]'))
      for(const el of views.querySelectorAll('h1,h2')){
        const tag=el===heading?'h1':'h2'
        if(el.localName===tag)continue
        const replacement=document.createElement(tag)
        replacement.className=el.className
        replacement.append(...el.childNodes)
        el.replaceWith(replacement)
      }
      updateMetadata(path)
    }
    function navigate(path){
      if(path!==location.pathname)history.pushState(null,'',path)
      render()
    }
    root.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
      const a=event.target.closest('a[href]')
      if(!a||a.target||a.origin!==location.origin||!Object.hasOwn(pages,a.pathname))return
      event.preventDefault()
      navigate(a.pathname)
    })
    function step(dir){
      const start=index<0&&dir<0?0:index
      navigate(choices[(start+dir+projects.length)%projects.length].pathname)
    }
    get('.stepper button:first-child').onclick=()=>step(-1)
    get('.stepper button:last-child').onclick=()=>step(1)
    let touch
    views.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
    views.addEventListener('touchend',e=>{
      if(!touch||prefs.section!=='work')return
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
      if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*1.7)step(dx<0?1:-1)
      touch=null
    },{passive:true})
    window.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||get('#details').matches(':popover-open'))return
      if(e.key==='Escape'&&!skills.inert){
        showSkills(false)
        toggle.focus()
        return
      }
      if(e.key==='Escape'&&prefs.section!=='home'){navigate('/');return}
      const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
      if(!dir)return
      if(e.target.closest('nav,.subnav')){
        const subnav=e.target.closest('.subnav')
        const group=subnav?[...subnav.querySelectorAll('a')]:links
        const a=group[(group.indexOf(e.target.closest('a'))+dir+group.length)%group.length]
        a.focus();a.click()
      }else if(prefs.section==='work'){
        if(e.target.closest('.project-switch'))choices[(index+dir+choices.length)%choices.length].focus()
        step(dir)
      }else return
      e.preventDefault()
    })
    const feedback=get('#copy-status')
    let fade
    get('#copy').onclick=async()=>{
      const email=get('.email-row a')
      try{
        await navigator.clipboard.writeText(email.textContent.trim())
        feedback.textContent='Email copied'
      }catch{
        const range=document.createRange()
        range.selectNodeContents(email)
        getSelection().removeAllRanges();getSelection().addRange(range)
        feedback.textContent='Email selected. Use Copy to save it.'
      }
      clearTimeout(fade)
      fade=setTimeout(()=>feedback.textContent='',2600)
    }
    render()
    window.addEventListener('popstate',render)
    window.addEventListener('hashchange',render)
    new ResizeObserver(moveIndicator).observe(get('nav'))
    document.fonts.ready.then(moveIndicator)
  }

  const setTraffic=startMotion()
  startNavigation();paint();startAudio();air();refreshWeather()
  setInterval(()=>{
    if(localWeather&&Date.now()-localWeather.stamp>=weatherLifetime)displayWeather(null)
    else if(prefs.time===null)paint()
  },15000)
  setInterval(air,1800000)
  setInterval(refreshWeather,900000)
}
waterfront()
