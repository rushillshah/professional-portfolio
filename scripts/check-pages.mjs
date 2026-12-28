import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from 'cheerio'
import {pages, origin, route} from '../waterfront/pages.js'

const sitemap=readFileSync('dist/sitemap.xml','utf8')
const titles=new Set(),descriptions=new Set(),linked=new Set()
for(const [path,[title,description]] of Object.entries(pages)){
  const $=load(readFileSync('dist/'+(path.slice(1)||'index')+'.html','utf8'))
  const url=origin+path
  assert(sitemap.includes('<loc>'+url+'</loc>'))
  assert.equal($('title').text(),title)
  assert.equal($('meta[name=description]').attr('content'),description)
  assert.equal($('link[rel=canonical]').attr('href'),url)
  assert.equal($('meta[property="og:url"]').attr('content'),url)
  assert.equal(JSON.parse($('#page-schema').text()).url,url)
  if(path==='/writing/mumbai'){
    const article=$('[data-pane=writing] article')
    const schema=JSON.parse($('#page-schema').text())
    assert.equal(schema['@type'],'BlogPosting')
    assert.equal(article.find('h1').text(),schema.headline)
    assert.equal(article.find('time').attr('datetime'),schema.datePublished)
    assert.equal(article.find('a[href="/"],a[href="'+origin+'/"]').length,0)
    assert(article.find('p').length>0)
  }
  assert.equal($('h1').length,1)
  assert.equal($('h1').closest('[hidden]').length,0,path)
  assert.equal($('[data-pane]:not([hidden])').length,1)
  assert.equal($('nav [aria-current]').length,1)
  assert.equal(route('/',path==='/'?'#home':'#'+path.slice(1)),path)
  assert(!titles.has(title)&&!descriptions.has(description))
  titles.add(title);descriptions.add(description)
  for(const a of $('a[href^="/"]')){
    const href=$(a).attr('href')
    assert(Object.hasOwn(pages,href),href)
    if(!$(a).closest('[hidden]').length)linked.add(href)
  }
}
assert.deepEqual(linked,new Set(Object.keys(pages)))
assert.equal(route('/','#about/interests'),'/about/passions')
console.log(titles.size+' linked pages with unique metadata and visible headings')
