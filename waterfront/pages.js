// Shared by the build and the client so links, metadata and the sitemap stay in sync.
export const origin='https://rushillshah.com'
export const pages={
  '/':['Rushill Shah · Mumbai · Co-founder, Crucibl','I like solving annoying problems. I’m Rushill Shah, a Mumbai-based software engineer and co-founder of Crucibl. Explore my projects and open source tools.'],
  '/work':['Projects and case studies · Rushill Shah','Five projects I’ve worked on, from business operations at Crucibl and résumé exports at Candidately to open source tools for AI memory and browser testing.'],
  '/work/crucibl':['Crucibl · Voice automation for businesses · Rushill Shah','How I think about quoting, approvals and automating day-to-day operations as co-founder of Crucibl in Mumbai.'],
  '/work/candidately':['Candidately · Résumé builder and PDF exports · Rushill Shah','How I built a résumé workflow for recruiters at Candidately, from agency templates and previews to over 350,000 exports.'],
  '/work/digital-brain':['Digital Brain · Local AI memory in Obsidian · Rushill Shah','Why I built an open source tool that turns messages and notes into an editable, local Obsidian vault for AI assistants.'],
  '/work/codewiser':['CodeWiser · Learning to code with exercises · Rushill Shah','Turning textbook chapters into programming exercises and taking CodeWiser to campus with seminars and two hackathons.'],
  '/work/probeqa':['ProbeQA · Browser testing with Puppeteer · Rushill Shah','How ProbeQA turns browser edge cases into repeatable Puppeteer scenarios for developers and AI coding agents.'],
  '/about':['About Rushill Shah · Mumbai, UIUC and Crucibl','From school in Mumbai and electrical and computer engineering at UIUC to building recruiting software at Candidately and co-founding Crucibl.'],
  '/about/highlights':['Project milestones · Rushill Shah','Selected results from Crucibl, Candidately, CodeWiser and my open source projects, including résumé exports, campus hackathons and npm downloads.'],
  '/about/passions':['Mumbai, air quality and walkability · Rushill Shah','Why I care about clean air, walkable streets and public transport in Mumbai, plus a few things I do outside work.'],
  '/skills':['Product discovery · Rushill Shah','The questions I ask when a customer requests a sales dashboard, from finding the approval bottleneck to measuring a change.'],
  '/skills/engineering':['Software engineering and systems architecture · Rushill Shah','My work with business systems, web apps, AI search, PostgreSQL, Elixir, TypeScript and browser testing.'],
  '/writing/mumbai':['why i built a little bit of mumbai into my website · Rushill Shah','Why I drew the Bandra–Worli Sea Link on my homepage, how Mumbai’s air quality changes the view, and what I miss about growing up here.'],
  '/contact':['Contact Rushill Shah · Mumbai','Get in touch with Rushill Shah, co-founder of Crucibl in Mumbai, by email, LinkedIn or GitHub.']
}
export function route(pathname,hash=''){
  const legacy=hash==='#home'?'/':hash==='#about/interests'?'/about/passions':'/'+hash.slice(1)
  if(hash&&Object.hasOwn(pages,legacy))return legacy
  const path=pathname.replace(/[/]$/,'')||'/'
  return Object.hasOwn(pages,path)?path:'/'
}

const person={
  "@type": "Person",
  "@id": "https://rushillshah.com/#rushill",
  "name": "Rushill Shah",
  "url": "https://rushillshah.com/",
  "image": "https://rushillshah.com/portrait.png",
  "jobTitle": "Co-founder",
  "worksFor": {
    "@type": "Organization",
    "name": "Crucibl",
    "url": "https://crucibl.net/"
  },
  "homeLocation": {
    "@type": "City",
    "name": "Mumbai"
  },
  "alumniOf": [
    {
      "@type": "EducationalOrganization",
      "name": "University of Illinois Urbana-Champaign"
    },
    {
      "@type": "EducationalOrganization",
      "name": "Dhirubhai Ambani International School"
    }
  ],
  "sameAs": [
    "https://www.linkedin.com/in/rushill-shah-1889a3145/",
    "https://x.com/rushillshah",
    "https://instagram.com/rushillshah",
    "https://github.com/rushillshah"
  ]
}

export const pageType=path=>['/','/about'].includes(path)?'profile':path.startsWith('/writing/')?'article':'website'

export function structuredData(path){
  const [name,description]=pages[path]
  const base={'@context':'https://schema.org',name,description,url:origin+path}
  if(pageType(path)==='profile')return {...base,'@type':'ProfilePage',mainEntity:person,
    primaryImageOfPage:{'@type':'ImageObject',contentUrl:person.image,url:person.image,
      width:512,height:512,caption:'Rushill Shah in front of the London Eye'}}
  const author={'@type':'Person','@id':person['@id'],name:person.name,url:person.url}
  if(pageType(path)==='article')return {...base,'@type':'BlogPosting',headline:name.split(' · ')[0],author,
    datePublished:'2026-12-29',mainEntityOfPage:base.url,inLanguage:'en-IN'}
  const type=path==='/contact'?'ContactPage':['/work','/writing'].includes(path)?'CollectionPage':'WebPage'
  return {...base,'@type':type,author}
}
