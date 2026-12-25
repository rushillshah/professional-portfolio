// Regenerate with node scripts/build-stars.mjs from the repository root.
// Hoffleit & Warren, 1991, Bright Star Catalogue, 5th ed., CDS V/50, via NASA HEASARC.
import {readFile,writeFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
const url='https://heasarc.gsfc.nasa.gov/FTP/heasarc/dbase/tdat_files/heasarc_bsc5p.tdat.gz'
const compressed=process.argv[2]?await readFile(process.argv[2]):await (await fetch(url)).arrayBuffer()
const source=gunzipSync(compressed).toString('latin1')
const fields=source.match(/^line\[1\] = (.*)$/m)[1].trim().split(/\s+/)
const rows=[]
for(const line of source.split('<DATA>')[1].split('\n')){
  const cells=line.split('|')
  const read=key=>cells[fields.indexOf(key)]?.trim()
  if(!read('ra')||!read('dec')||!read('vmag'))continue
  const mag=Number(read('vmag')),dec=Number(read('dec'))
  if(mag>4.5||dec < -71)continue
  const type=read('spect_type').match(/[OBAFGKM]/)?.[0]||''
  rows.push([Number(read('ra')),dec,mag,type])
}
if(rows.length<800)throw new Error('Unexpected Bright Star Catalog response')
rows.sort((a,b)=>a[2]-b[2])
await writeFile(new URL('../waterfront/stars.json',import.meta.url),'[\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
