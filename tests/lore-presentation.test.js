import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startTemplate,envelopeTemplate,letterTemplate,takehomeTemplate} from '../assets/templates.js';
import {stories} from '../assets/stories.js';
import {invitationShare,invitationSharePayload,invitationCopyText,invitationShareSearch,invitationResultURL} from '../assets/sharing.js';

const start=startTemplate();
assert.ok(start.includes('24の心象肖像'));
assert.ok(start.includes('あなたを案内する猫'));
assert.ok(start.includes('招待状を受け取りにゆく'));

const envelope=envelopeTemplate();
assert.ok(envelope.includes('紅い王室印'));
assert.ok(envelope.includes('国王陛下からの招待状を開く'));

const letter=letterTemplate();
assert.ok(letter.includes('六つの答えをたどり'));
assert.ok(letter.includes('二十四の心象肖像'));
assert.ok(letter.includes('肖像の猫が'));
assert.ok(letter.includes('王国をご案内'));
assert.ok(letter.includes('心象肖像を受け取る'));
for(const forbidden of ['来歴','毛色','故郷','一件簿'])assert.ok(!letter.includes(forbidden));

const mobile=takehomeTemplate(false),store=takehomeTemplate(true);
assert.ok(mobile.includes('届いた招待状を分かち合う'));
assert.ok(mobile.includes('封を開くところから'));
assert.ok(mobile.includes('招待状を共有する'));
assert.ok(store.includes('TAKE YOUR INVITATION HOME'));
assert.ok(store.includes('この心象肖像へ続く招待状'));
assert.ok(store.includes('この店頭端末に結果は残りません'));
assert.ok(!store.includes('招待状を共有する'));

const sharedUrl='https://example.test/index.html?mode=mobile#record=example';
assert.equal(invitationShare.title,'私に届いた、王国からの招待状');
assert.equal(invitationShare.text,'リトル・ミュー王国から、私宛てに招待状が届きました。私を案内する猫にも、そっと会ってみてください。');
assert.equal(invitationShareSearch,'?mode=mobile&share=invitation-v3');
assert.equal(invitationResultURL('https://example.test/LMK3/?mode=store#portrait','abc'),'https://example.test/LMK3/index.html?mode=mobile&share=invitation-v3#record=abc');
assert.equal(invitationSharePayload(sharedUrl).url,sharedUrl);
assert.equal(invitationCopyText(sharedUrl),`${invitationShare.text}\n${sharedUrl}`);

const appSource=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
assert.ok(appSource.includes('あなたを案内する猫'));
assert.ok(appSource.includes("on('receive',()=>go('portrait'))"));
assert.ok(!appSource.includes('generateProvenance'));
assert.ok(!appSource.includes("import('./world.js"));
assert.ok(!appSource.includes("import('./rarity.js"));
const sharedRoute=appSource.slice(appSource.indexOf("if(route.startsWith('record='))"),appSource.indexOf("if(['dossier'"));
assert.ok(sharedRoute.includes('letter();'),'Shared records must begin at the sealed envelope');
assert.ok(!sharedRoute.includes('openedLetter();'),'Shared records must not skip the royal seal');

assert.equal(Object.keys(stories).length,24);
assert.deepEqual(stories.result_rebel_time_quiet.lines,[
  '虎と騎士、ふたつの伝説を受け継ぐ少年猫。',
  'でも今夜は、だれの伝説も届かない森でひとやすみ。',
  '月あかりの下なら、ただのエドウィンでいられるのです。'
]);
assert.equal(stories.result_blood_life_share.lines.at(-1),'それでもおいしいケーキが届けば、耳はちゃんと「ぴん」とするのです。');

console.log(JSON.stringify({diagnosisOnly:true,guideRole:'あなたを案内する猫',sealedShare:true,storeTakehome:true,storiesUnchanged:24}));
