const assert=require('node:assert/strict');
(async()=>{
 const {validateTourCollection}=await import('../scripts/experience-build.mjs');
 const point=(id,park,links=[])=>({id,park,links:links.map(target=>({target}))});
 assert.doesNotThrow(()=>validateTourCollection({views:[point('a','one',['b']),point('b','one',['a']),point('c','two')]}));
 assert.throws(()=>validateTourCollection({views:[point('a','one',['c']),point('c','two')]}),/crosses project/);
 assert.throws(()=>validateTourCollection({views:[point('a','one',['missing'])]}),/outside collection/);
 assert.throws(()=>validateTourCollection({views:[point('a','one'),point('a','one')]}),/Duplicate panorama/);
 const fs=require('node:fs');
 const html=fs.readFileSync('dist/about/index.html','utf8');
 const projects=JSON.parse(html.match(/id="catalogue-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 for(const p of projects.filter(p=>String(p.visible)==='1'&&p.panoramas?.length)){
  assert(['default','love',undefined].includes(p.panoramaCollection),p.title+': collection must be supported by the live viewer');
  const manifest=JSON.parse(fs.readFileSync('dist/tour/'+(p.panoramaCollection==='love'?'tour-love.json':'tour.json'),'utf8'));
  for(const v of p.panoramas)assert(manifest.views.some(x=>x.id===v.id),p.title+': viewer manifest must contain '+v.id);
 }
 console.log('PASS: panorama links stay within a project and reject missing or duplicate targets.');
})().catch(e=>{console.error(e);process.exitCode=1;});
