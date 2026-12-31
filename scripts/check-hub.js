/* Run from the repository root with node scripts/check-hub.js. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(base, name), 'utf8');
const index = read('index.html');
const files = [...read('sw.js').matchAll(/^\s*'\.\/([^']*)',?\s*$/gm)].map(m=>m[1]);
assert.equal(new Set(files).size,files.length,'Duplicate offline resource');
for (const file of files) assert.ok(fs.existsSync(path.join(base,file)),file+' is missing');
const hub=read('assets/hub.js');
for (const name of ['assets/hub.css','assets/projects.js','assets/hub.js']) {
  assert(index.includes(name)&&files.includes(name),name+' is not included');
}
for (const [,id] of index.matchAll(/<option value="([a-z0-9-]+-\d{4})">/g)) {
  assert(hub.includes("'"+id+"'"),id+' is missing from the directory');
}
const tools=read('assets/tools.js');
for(const [id,asset] of Object.entries({
  'dodge-grand-caravan-2012':'dodge', 'jeep-grand-cherokee-2004':'jeep',
  'ford-f150-2005':'ford', 'mazda-b4000-1994':'mazda', 'chevy-equinox-2012':'chevy', 'kia-sorento-2011':'kia'
})){
  assert(hub.includes("'"+id+"','"+asset+"'"),id+' has incorrect artwork');
  assert(files.includes('assets/garage/'+asset+'.webp'),asset+' artwork absent from offline cache');
}
for (const [,id] of read('tools.html').matchAll(/href="#(\w+)"/g)) {
  assert(tools.includes(' '+id+'(){'),id+' has no renderer');
  assert(hub.includes("'"+id+"'"),id+' has no directory card');
}
for (const [,file] of hub.matchAll(/['"]\.\/((?:assets|bench|shop)\/[\w./-]+)['"]/g)) {
  if(!file.endsWith('/'))assert(files.includes(file),file+' is missing from the cache');
}
for (const file of files.filter(x=>/^(assets\/(hub|tools|projects)|bench\/|tools.html|shop\/table\/(?!lib))/.test(x)&&/\.(js|css|html)$/.test(x))) {
  assert(!/file:\/\/|[A-Z]:[\\/]Users[\\/]|[A-Z]:[\\/]Scripts[\\/]|<script[^>]+src=["']https?:/i.test(read(file)),file+' contains a local path or a remote script');
}
console.log('check-hub: ok ('+files.length+' offline resources)');
