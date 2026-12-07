const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const m=require('./model.js');
test('tracker validates input and preserves status and next date',()=>{
 const row=m.record({company:' Campus Lab ',role:'Frontend Intern',date:'2026-12-10',stage:'Interview'},'one');
 assert.deepEqual(row,{id:'one',company:'Campus Lab',role:'Frontend Intern',date:'2026-12-10',stage:'Interview'});
 assert.deepEqual(m.restore(JSON.stringify({rows:[row],practice:'Hello'})),{rows:[row],practice:'Hello'});
 assert.equal(m.record({company:'',role:'Role'},'two'),null);
 assert.equal(m.record({...row,date:'2026-02-31'},'two').date,'');
 assert.deepEqual(m.restore('{'),{rows:[],practice:''});
});
test('every guide point has a diagram, illustration and practice',()=>{
 const curriculum=vm.runInNewContext(fs.readFileSync('./content.js','utf8')+';JobCampusGuide');
 assert.equal(curriculum.length,6);
 assert.equal(curriculum.flatMap(m=>m.points).length,25);
 for(const p of curriculum.flatMap(m=>m.points)){assert.equal(p.diagram.length,3);assert.ok(p.title&&p.before&&p.after&&p.body&&p.practice);}
});
