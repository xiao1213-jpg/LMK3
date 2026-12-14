import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {portraits} from '../assets/portraits.js';
import {stories} from '../assets/stories.js';
import {diagnoses} from '../assets/diagnoses.js';

const revision='20261214-portrait-only';
for(const file of ['index.html','privacy.html','assets/app.js','assets/engine.js']){
  const source=fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
  const revisions=[...source.matchAll(/\.js\?v=([\w-]+)/g),...source.matchAll(/\.css\?v=([\w-]+)/g)].map(match=>match[1]);
  assert(revisions.length>0,`${file} must revision its active assets`);
  assert(revisions.every(value=>value===revision),`${file} has a stale active asset revision`);
}

const read=file=>fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const hash=file=>crypto.createHash('sha256').update(read(file)).digest('hex');
const css=read('assets/design.css');
const app=read('assets/app.js');
const templates=read('assets/templates.js');
const privacy=read('privacy.html');
const readme=read('README.md');

assert.equal(hash('assets/diagnoses.js'),'4bfc5f08a55891b83284160b28e2ac22c39391dacfffc22307241fdc1dfbb95c','diagnosis prose changed unexpectedly');
assert.equal(hash('assets/stories.js'),'ef440384590200c57d61bc2cf6edbb5ae72dc78a5e41e51b9aa600b3f53bee83','guide stories changed unexpectedly');
assert(!css.includes('!important'),'the production stylesheet must not depend on override stacking');
assert.match(css,/env\(safe-area-inset-left\)/);
assert.match(css,/env\(safe-area-inset-right\)/);
assert.match(css,/env\(safe-area-inset-bottom\)/);
assert.match(app,/saveRecord\(false\)/,'received invitations must not replace a local saved result');
assert.match(app,/visibilitychange/,'store expiry must be checked after backgrounding');
assert.match(app,/role="radiogroup"/,'the two answers must expose single-choice semantics');
assert.match(app,/aria-checked=/,'each answer must expose its selected state');
const restartSource=app.slice(app.indexOf('function restart()'),app.indexOf('function rememberProgress()'));
assert(!restartSource.includes('storageRemove(STORAGE.record,true)'),'starting again must keep the previous completed result until replacement');

for(const activeSource of [app,templates,privacy,readme])for(const forbidden of ['王国来歴証','来歴の星','奇譚のしるし'])assert.ok(!activeSource.includes(forbidden),`active product copy still contains ${forbidden}`);
assert.ok(!app.includes('provenanceSeed'));
assert.ok(!templates.includes('dossierTemplate'));
assert.ok(!templates.includes('historyTemplate'));

assert.equal(portraits.length,24);
assert.equal(Object.keys(stories).length,24);
assert.equal(Object.keys(diagnoses).length,24);
for(const portrait of portraits){
  assert(stories[portrait.id],`missing story for ${portrait.id}`);
  assert(diagnoses[portrait.id],`missing diagnosis for ${portrait.id}`);
}

console.log(JSON.stringify({productionRevision:revision,diagnosisOnly:true,stylesheetOverrides:0,safeAreaSupport:true,sharedRecordIsolation:true,accessibleSingleChoice:true,previousResultKeptUntilCompletion:true,portraits:portraits.length,protectedDiagnoses:Object.keys(diagnoses).length,protectedStories:Object.keys(stories).length}));
