// A compressed Bandra-side panorama. Coordinates are in the bridge's 1000 × 350 viewBox.
export function shoreline(get,make){
  let seed=1984
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const int=n=>Math.floor(random()*n)
  const city=get('#rsm-city'),lights=get('#rsm-windows')
  const path=(group,d,fill,opacity=1)=>{if(d)group.append(make('path',{d,fill,opacity}))}
  const rect=(x,y,w,h)=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z'
  const warm=['','','']
  function district(blocks,opacity,detail){
    let mass='',shadow='',ledges='',roof='',glass=''
    for(const [x,w,h,style=0] of blocks){
      const top=286-h
      mass+=rect(x,top,w,h)
      const flank=Math.max(2,Math.round(w*.24))
      shadow+=rect(x+w-flank,top,flank,h)
      if(style===1){
        mass+=rect(x+2,top-4,w-4,4)+rect(x+4,top-7,w-8,3)
        roof+=rect(x+w-5,top-13,.7,9)
      }else if(style===2){
        mass+=rect(x,top-4,2,4)+rect(x+w-2,top-4,2,4)
        ledges+=rect(x+1,top-3,w-2,1)
        shadow+=rect(x+3,top,1,h)
      }else if(style===3){
        mass+='M'+x+' '+top+'l'+w+' -6v6Z'
        for(let j=2;j<w-flank;j+=3)ledges+=rect(x+j,top,.65,h)
      }else{
        mass+=rect(x+1,top-2,Math.ceil(w*.44),2)
        if(h>29)roof+=rect(x+3,top-5,1,4)
      }
      if(!detail)continue
      for(let y=top+3;y<282;y+=style===2?3:4){
        if(style===2||y%8===0)ledges+=rect(x-0.4,y,w+.8,.65)
        for(let j=1;j<w-1;j+=3){
          if(random()<.46)glass+=rect(x+j,y-1.7,1.45,1.05)
          if(random()<.22)warm[int(3)]+=rect(x+j,y-1.7,1.35+int(2)*.65,1)
        }
      }
    }
    const group=make('g',{opacity})
    city.append(group)
    path(group,mass,'var(--shore)')
    path(group,shadow+roof,'var(--pier)',.51)
    path(group,glass,'var(--pier)',.38)
    path(group,ledges,'var(--haze)',.34)
  }
  // A few dense ridges recede into the mist, then fall away towards the sea.
  const far=[],flats=[]
  for(let x=-6;x<842;){
    const w=5+int(13)
    const density=Math.max(0,1-x/840)
    const cluster=.35+.65*Math.abs(Math.sin(x*.021))
    far.push([x,w,Math.round((14+int(76))*Math.sqrt(density)*cluster)+5])
    x+=w+int(4)
  }
  district(far,.42,false)
  function towerCrane(x,y,scale,facing){
    const frame=make('g',{transform:'translate('+x+' '+y+') scale('+(scale*facing)+' '+scale+')',
      fill:'none',stroke:'var(--shore)','stroke-linejoin':'round','stroke-width':0})
    city.append(frame)
    get('#cranes').append(make('path',{transform:frame.getAttribute('transform'),
      d:'M-14 -11H34V5H20V15H6V30H-6V5H-14Z'}))
    // The mast disappears behind the unfinished roof. The short arm carries the counterweight.
    let truss='',bracing=''
    for(let i=0;i<10;i++)bracing+='M-1 '+(i*3)+'l2 1.5 -2 1.5'
    for(let i=-10;i<30;i+=4)truss+='M'+i+' 0l2 -1.45 2 1.45'
    frame.append(make('path',{d:'M-1 30V0L0 -8L1 0V30M-11 0H32L30 -1.45H-11Z','stroke-width':.76}))
    frame.append(make('path',{d:truss+bracing+'M-10 -1.5L0 -8L15 -1.5M0 -8L28 -1.5M10 0V12l.55 1 .55 -1V0','stroke-width':.4}))
    path(frame,'M-11 -2h4v3h-4ZM-1 -2h5v3h-5ZM9 -.2h3v1h-3ZM10 12h1v1.4h-1Z','var(--shore)')
    path(frame,rect(1,-1.7,2,1.5),'var(--haze)',.8)
    lights.append(make('circle',{cx:x,cy:y-8*scale,r:.67*scale,fill:'#ff9770'}))
  }
  towerCrane(135,209,1,1)
  towerCrane(482,225,.72,-1)
  district([
    [-8,22,44,2],[18,10,52],[30,14,54],[53,18,75,2],[78,11,49],[94,13,82,3],
    [108,14,74,3],[126,21,45],[155,12,37],[174,20,67,1],[196,17,69,1],[218,13,49,2],
    [253,21,43,2],[287,15,68],[303,16,67],[328,12,45],[344,17,83,2],[363,16,83,2],
    [386,11,57],[402,16,51],[439,15,68,3],[459,11,49],[489,14,34,2],[520,9,45],
    [539,12,39],[560,14,27],[605,8,36],[625,13,33,1],[647,10,28],[674,16,20],
    [705,9,24],[730,9,29],[743,12,21],[791,10,17],[823,8,12]
  ],.8,true)
  district([[9,13,35],[39,18,38,2],[67,17,51,1],[113,14,48],[148,12,64,2],[200,11,41],
    [230,14,87,1],[246,11,75,2],[273,9,32],[311,16,42,2],[361,18,41],[394,12,33],
    [415,16,74,2],[444,18,42],[477,10,39],[504,14,30],[583,10,25],[659,13,22]],.96,true)
  for(let x=0;x<839;){
    const w=6+int(16)
    flats.push([x,w,6+Math.round((1-x/860)*(8+int(15)))])
    x+=w+int(4)
  }
  district(flats,1,true)
  warm.forEach((d,i)=>path(lights,d,['#ffd496','#ffe8bb','#c9e4ff'][i],[.83,.96,.64][i]))
  // Long sea-facing shelves, with smaller broken slabs sitting in the shallows.
  const rocks=get('#shore-rocks')
  const pier='var(--pier)',shore='var(--shore)',sky='var(--haze)'
  const slabs=[
    // Each profile shares a 100 × 30 footprint. Its upper planes catch the sky.
    ['M0 26L6 18 18 15 24 8 49 3 68 4 81 12 86 20 96 22 100 27 75 30 16 29Z',
     'M6 18L18 15 24 8 49 3 68 4 54 9 52 13 34 14 26 18Z',
     'M68 4L81 12 86 20 96 22 100 27 81 26 73 21 56 20 52 13 54 9Z'],
    ['M0 27L9 19 20 18 33 8 61 6 76 1 85 4 90 15 96 18 100 28 57 30 18 29Z',
     'M9 19L20 18 33 8 61 6 76 1 85 4 64 11 43 12 39 16Z',
     'M85 4L90 15 96 18 100 28 82 27 83 20 68 18 64 11Z'],
    ['M0 25L7 12 21 5 40 4 52 8 62 8 70 15 84 16 100 27 65 30 10 29Z',
     'M7 12L21 5 40 4 52 8 38 9 27 13Z',
     'M52 8H62L70 15 84 16 100 27 83 24 78 21 55 20 44 14 38 9Z'],
    ['M0 28L6 20 16 16 22 6 29 2 50 1 61 6 69 19 89 22 100 28 64 30Z',
     'M16 16L22 6 29 2 50 1 61 6 46 6 40 10 28 10Z',
     'M61 6L69 19 89 22 100 28 71 26 64 23 49 22 40 10 46 6Z']
  ]
  function slab(x,y,w,h,profile,wet=false){
    if(wet){
      const water=make('g',{transform:'translate('+x+' '+y+') scale('+w/100+' 1)'})
      rocks.append(water)
      path(water,'M-11 0Q18 -2 85 -1L114 0 77 1 88 2 23 3 29 1Z',pier,.36)
      path(water,'M-18 1L10 .3 36 1 6 1.4ZM61 3.4L104 2.7 92 3.6ZM82 0L120 -.4 100 .5Z',sky,.55)
    }
    const stone=make('g',{transform:'translate('+x+' '+(y-h)+') scale('+w/100+' '+h/30+')'})
    rocks.append(stone)
    const [body,top,flank]=slabs[profile]
    path(stone,body,pier)
    path(stone,flank,shore,.39)
    path(stone,top,sky,wet ? .32 : .19)
  }
  path(rocks,'M0 303L46 305 68 311 129 311 142 316 113 321 139 325 177 323 201 328 248 330 267 335 237 340 211 340 205 343 178 345 210 347 226 350 285 350 315 356 292 365 219 368 198 383 152 391 130 410 144 445H0Z',pier)
  path(rocks,'M196 345l17 -1 6 1 -9 .6ZM224 342l9 -1 16 .5 -13 1ZM244 340l15 -1 7 .6 -12 .5ZM123 322l10 -.7 6 .7 -8 .4Z',sky,.5)
  for(const stone of [
    [98,307,26,5,2],[130,309,12,3,0],[154,315,37,7,1],[180,316,25,4,2],
    [215,319,9,2,0],[270,321,26,5,0],[288,322,13,3,2],[318,331,38,8,2],
    [306,332,22,4,1],[363,334,11,3,3],[225,341,15,4,2],[237,340,23,5,0],[260,334,30,8,1],[279,335,17,4,2],
    [345,353,49,10,0],[377,354,33,6,2],[413,362,19,4,1],[299,360,38,9,3]
  ])slab(...stone,true)
  // Stagger joints and heights by hand so the nearer ledges overlap without forming rows.
  for(const stone of [
    [-17,309,55,12,0],[20,308,27,7,1],[40,310,38,9,2],[68,313,36,8,0],
    [92,314,39,7,1],[120,316,30,6,2],[139,317,13,4,0],
    [2,321,70,16,1],[58,318,41,9,2],[84,322,27,7,3],[102,323,20,6,0],
    [-25,334,76,25,3],[37,333,55,16,0],[77,334,70,13,1],[126,328,46,8,2],
    [151,330,35,12,1],[179,333,45,9,2],[208,336,33,10,0],[232,337,43,9,2],
    [110,342,66,16,3],[163,344,58,12,2],[188,343,41,8,1],
    [-14,348,94,21,1],[53,353,76,23,2],[97,362,87,18,0],[158,355,67,13,1],
    [199,358,82,15,0],[267,358,56,13,2],[233,366,77,14,1],[288,369,28,8,2],
    [-30,384,115,42,0],[61,379,65,30,3],[107,387,93,29,2],[171,375,80,21,1],
    [194,386,41,13,2],[141,393,68,14,0],[93,414,91,28,1],[-45,424,174,49,1]
  ])slab(...stone)
}
