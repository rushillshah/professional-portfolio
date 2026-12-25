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
  const crane=make('path',{d:'M135 237v-36l-12 8h42l-30 -8 1 7M157 210v9M482 263v-40l-17 6h26l-9 -6',fill:'none',stroke:'var(--pier)','stroke-width':.72,opacity:.68})
  city.append(crane)
  warm.forEach((d,i)=>path(lights,d,['#ffd496','#ffe8bb','#c9e4ff'][i],[.83,.96,.64][i]))
  // Interlocking coastal basalt, broken by tide pools and a few detached outcrops.
  const rocks=get('#shore-rocks')
  const pools='M0 305L49 301L80 305L133 306L206 316L163 321L218 326L319 330L364 336L258 339L296 347L361 351L367 357L321 360L339 369L232 383L219 432H0Z'
  path(rocks,pools,'var(--pier)')
  for(let row=0;row<11;row++){
    let body='',tops='',sides='',edge=''
    const end=[149,210,154,339,271,205,387,353,301,286,204][row]
    const unit=6+row*1.8
    for(let x=-10;x<end;){
      const y=303+row*8+Math.round(Math.sin(x*.044+row)*2)+int(5)
      const w=Math.round(unit*(.72+random()*1.57))
      const h=Math.round(w*(.14+random()*.26))
      const a=Math.round(w*(.1+random()*.37)),b=Math.round(w*(.53+random()*.39))
      const cap='M'+x+' '+y+'L'+(x+a)+' '+(y-h+int(5)-2)+' '+(x+b)+' '+(y-h)+' '+(x+w)+' '+(y-2)
      body+=cap+'l-2 3 -'+b+' '+(1+int(4))+'Z'
      tops+=cap+'L'+(x+b-2)+' '+(y-h+2)+' '+(x+a+1)+' '+(y-h+3)+'Z'
      sides+='M'+(x+w)+' '+(y-2)+'L'+(x+b)+' '+(y-h)+'l-2 '+h+'Z'
      if(random()<.42)edge+=rect(x+w,y+1,2+int(w),.64)
      x+=w*(.8+random()*.38)
      x=Math.round(x)
      if(random()<.06)x+=int(15)
    }
    path(rocks,edge,'var(--haze)',.44)
    path(rocks,body,'var(--pier)')
    path(rocks,sides,'var(--shore)',.76)
    path(rocks,tops,'var(--sea)',.33)
  }
  path(rocks,'M240 319l4 -3 8 -1 4 4 -7 1Zm128 20 8 -6 10 1 6 5 -12 2Zm-95 -19 2 -2 4 2zM425 350l6 -3 9 1 5 4 -13 1Z','var(--pier)')
  path(rocks,'M230 321h33l-19 1ZM361 342h40l-19 1ZM417 354h36l-21 1Z','var(--haze)',.5)
}
