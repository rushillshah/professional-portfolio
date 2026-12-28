import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { load } from 'cheerio'
import { pages, origin, pageType, structuredData } from '../waterfront/pages.js'

const template=readFileSync('dist/index.html','utf8')
const paths=Object.keys(pages)
for(const path of paths){
  const $=load(template)
  const [title,description]=pages[path]
  $('title').text(title)
  $('link[rel=canonical]').attr('href',origin+path)
  $('meta[name=description],meta[property="og:description"]').attr('content',description)
  $('meta[property="og:title"]').attr('content',title)
  $('meta[property="og:url"]').attr('content',origin+path)
  $('meta[property="og:type"]').attr('content',pageType(path))
  $('#page-schema').text(JSON.stringify(structuredData(path)).replaceAll('<','\\u003c'))

  const [,section,slug]=path.split('/')
  const pane=section||'home'
  $('body').attr('data-view',pane)
  $('[data-pane]').attr('hidden','')
  const active=$('[data-pane="'+pane+'"]').removeAttr('hidden')
  const selected='a[href="'+path+'"]'
  $('nav a').removeAttr('aria-current')
  $('nav a').filter((_,a)=>$(a).attr('href').split('/')[1]===section).attr('aria-current','page')
  // Keep the essay out of other pages' readable text until a visitor opens it.
  if(pane!=='writing'){
    const essay=$('[data-pane=writing] article')
    essay.replaceWith('<template>'+$.html(essay)+'</template>')
  }
  let content=active
  if(pane==='work'){
    if(slug){
      $('#work-index').attr('hidden','')
      $('.project-switch '+selected).attr('aria-current','page')
      content=$('[data-project="'+slug+'"]').removeAttr('hidden')
      $('#count').text(($('[data-project]').index(content)+1)+' / '+$('[data-project]').length)
    }else $('.project-switch,.stepper').attr('hidden','')
  }
  if(active.find('.subnav').length){
    active.find('article').attr('hidden','')
    const tab=active.find('.subnav '+selected).attr('aria-current','page')
    content=$('#'+tab.attr('aria-controls')).removeAttr('hidden')
  }
  if(path!=='/'){
    $('.bio h1')[0].tagName='h2'
    const heading=content.find('h2').first()
    if(!heading.length)throw Error('No heading for '+path)
    heading[0].tagName='h1'
  }
  const out='dist/'+(section?path.slice(1):'index')+'.html'
  mkdirSync(dirname(out),{recursive:true})
  writeFileSync(out,$.html())
}
const urls=paths.map(path=>'  <url><loc>'+origin+path+'</loc>'+
  (path==='/'?'<image:image><image:loc>'+origin+'/portrait.png</image:loc></image:image>':'')+'</url>')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.join('\n')+'\n</urlset>\n')
console.log('Rendered '+paths.length+' portfolio pages')
