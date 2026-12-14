import {seriesSeal} from './ornaments.js?v=20261214-portrait-only';
import {esc,button,startTemplate,envelopeTemplate,letterTemplate,takehomeTemplate} from './templates.js?v=20261214-portrait-only';
import {questionAt} from './questions.js?v=20261214-portrait-only';
import {classify,encode,decode,presentedOrder,isLegacyRecord} from './engine.js?v=20261214-portrait-only';
import {freshSeed} from './random.js?v=20261214-portrait-only';
import {invitationSharePayload,invitationCopyText,invitationResultURL} from './sharing.js?v=20261214-portrait-only';

const app=document.querySelector('#app');
const params=new URLSearchParams(location.search);
const storeMode=params.get('mode')==='store';
const STORE_IDLE_MS=180_000;
const STORAGE={progress:'lmk6-progress',record:'lmk6-record'};

document.documentElement.dataset.mode=storeMode?'store':'mobile';
if(storeMode)document.querySelector('.brand')?.insertAdjacentHTML('beforeend','<small>ROYAL RECEPTION DESK</small>');

let portraitLoader,diagnosisLoader,storyLoader,qrLoader;
const loadPortraits=()=>portraitLoader??=import('./portraits.js?v=20261214-portrait-only').catch(error=>{portraitLoader=null;throw error;});
const loadDiagnoses=()=>diagnosisLoader??=import('./diagnoses.js?v=20261214-portrait-only').catch(error=>{diagnosisLoader=null;throw error;});
const loadStories=()=>storyLoader??=import('./stories.js?v=20261214-portrait-only').catch(error=>{storyLoader=null;throw error;});
const preloadResult=()=>Promise.all([loadPortraits(),loadDiagnoses(),loadStories()]);

let answers=Array(6).fill(undefined);
let seed=freshSeed();
let cursor=0,record=null,idleTimer,idleDeadline=0,renderRun=0;

function storageGet(key,persistent=false){try{return (persistent?localStorage:sessionStorage).getItem(key);}catch{return null;}}
function storageSet(key,value,persistent=false){try{(persistent?localStorage:sessionStorage).setItem(key,value);}catch{}}
function storageRemove(key,persistent=false){try{(persistent?localStorage:sessionStorage).removeItem(key);}catch{}}
function clearSession(){storageRemove(STORAGE.progress);storageRemove(STORAGE.record);}
function go(route){if(location.hash===`#${route}`)render();else location.hash=route;}
function on(id,handler){document.getElementById(id)?.addEventListener('click',handler);}

function resetStore(){
  record=null;
  clearSession();
  idleDeadline=0;
  go('start');
}

function armIdleReset(){
  clearTimeout(idleTimer);
  if(!storeMode||!location.hash||location.hash==='#start'){idleDeadline=0;return;}
  idleDeadline=Date.now()+STORE_IDLE_MS;
  idleTimer=setTimeout(resetStore,STORE_IDLE_MS);
}

function shell(content,className=''){
  app.innerHTML=`<article class="sheet ${className}">${content}</article>`;
  app.removeAttribute('aria-busy');
  window.scrollTo({top:0,behavior:'auto'});
  const heading=app.querySelector('h1');
  if(heading){
    heading.tabIndex=-1;
    heading.classList.add('route-heading');
    document.title=`${heading.textContent.trim()}｜リトル・ミュー王国`;
    requestAnimationFrame(()=>heading.focus({preventScroll:true}));
  }
  armIdleReset();
}

for(const eventName of ['pointerdown','keydown','touchstart','wheel'])window.addEventListener(eventName,()=>{if(storeMode)armIdleReset();},{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(storeMode&&document.visibilityState==='visible'&&idleDeadline&&Date.now()>=idleDeadline)resetStore();
});

function restart(){
  answers=Array(6).fill(undefined);
  seed=freshSeed();
  cursor=0;
  record=null;
  clearSession();
  go('quiz');
}

function rememberProgress(){
  storageSet(STORAGE.progress,JSON.stringify({answers:answers.map(value=>value===undefined?null:value),seed,cursor}));
}

function saveRecord(persist=!storeMode){
  const value=JSON.stringify(record);
  storageSet(STORAGE.record,value);
  if(persist)storageSet(STORAGE.record,value,true);
}

function start(){shell(startTemplate(storeMode),'cover opening');on('begin',restart);}

function quiz(){
  const question=questionAt(cursor,answers,seed);
  const order=presentedOrder(cursor,seed);
  const cut=question.scene.lastIndexOf('。');
  const context=cut>=0?question.scene.slice(0,cut+1):'';
  const prompt=cut>=0?question.scene.slice(cut+1):question.scene;
  const choices=order.map((value,index)=>{
    const selected=answers[cursor]===value;
    return `<button type="button" role="radio" data-value="${value}" class="choice ${selected?'selected':''}" aria-checked="${selected}" tabindex="${selected||answers[cursor]===undefined&&index===0?0:-1}"><span class="choice-letter">${index?'B':'A'}</span><span>${esc(value?question.b:question.a)}</span></button>`;
  }).join('');

  shell(`<div class="question-top"><span>第${cursor+1}問 / 6</span>${cursor?button('back','ひとつ戻る','text-button'):''}</div><div class="progress" role="progressbar" aria-label="診断の進み具合" aria-valuemin="1" aria-valuemax="6" aria-valuenow="${cursor+1}"><span style="width:${(cursor+1)/6*100}%"></span></div><p class="eyebrow">A MOMENT IN THE KINGDOM</p>${context?`<p class="question-scene">${esc(context)}</p>`:''}<h1 class="question">${esc(prompt)}</h1><div class="choices" role="radiogroup" aria-label="二つの選択肢">${choices}</div>${button('next',cursor===5?'招待状を受け取る':'次の問いへ')}<p class="fine">どちらもよくても、今少し心が向く方を。<br>正解や、よい答えはありません。</p>`,'quiz');

  const nextButton=document.querySelector('#next');
  nextButton.disabled=answers[cursor]===undefined;
  const choiceButtons=[...app.querySelectorAll('[data-value]')];
  const selectChoice=choice=>{
    const value=Number(choice.dataset.value);
    if(cursor<2&&answers[cursor]!==value)for(let index=cursor+1;index<3;index++)answers[index]=undefined;
    answers[cursor]=value;
    rememberProgress();
    choiceButtons.forEach(element=>{
      const selected=Number(element.dataset.value)===value;
      element.classList.toggle('selected',selected);
      element.setAttribute('aria-checked',String(selected));
      element.tabIndex=selected?0:-1;
    });
    nextButton.disabled=false;
  };
  choiceButtons.forEach((choice,index)=>{
    choice.addEventListener('click',()=>selectChoice(choice));
    choice.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      const direction=event.key==='ArrowUp'||event.key==='ArrowLeft'?-1:1;
      const target=choiceButtons[(index+direction+choiceButtons.length)%choiceButtons.length];
      selectChoice(target);
      target.focus();
    });
  });
  on('back',()=>{cursor--;rememberProgress();quiz();});
  on('next',()=>{
    if(cursor<5){cursor++;rememberProgress();quiz();return;}
    record={answers:[...answers],seed};
    saveRecord();
    void preloadResult().catch(()=>{});
    go('letter');
  });
}

function result(){return classify(record.answers,record.seed);}
function selectedPortrait(portraits){return portraits.find(item=>item.id===result().id);}
function openedLetter(){shell(letterTemplate(),'royal-letter');on('receive',()=>go('portrait'));}
function letter(){shell(envelopeTemplate(),'cover arrival');on('unseal',openedLetter);}
function resultURL(){return invitationResultURL(location.href,encode(record));}

function loadQRCode(){
  if(globalThis.QRCode)return Promise.resolve();
  if(!qrLoader)qrLoader=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=new URL('./qrcode.min.js',import.meta.url);
    script.onload=resolve;
    script.onerror=()=>{qrLoader=null;reject(Error('QR library failed to load'));};
    document.head.append(script);
  });
  return qrLoader;
}

async function renderQRCode(target){
  if(!target)return;
  try{
    await loadQRCode();
    target.replaceChildren();
    new QRCode(target,{text:resultURL(),width:220,height:220,colorDark:'#414638',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
    target.dataset.ready='true';
  }catch{target.textContent='QRコードを表示できませんでした。画面を再読み込みしてください。';}
}

function setStatus(message){const status=document.querySelector('#status');if(status)status.textContent=message;}

async function shareInvitation(){
  try{
    if(navigator.share)await navigator.share(invitationSharePayload(resultURL()));
    else await copyInvitation();
  }catch(error){if(error.name!=='AbortError')setStatus('共有できませんでした。招待状のリンクをコピーしてお試しください。');}
}

async function copyInvitation(){
  const text=invitationCopyText(resultURL());
  try{
    let copied=false;
    if(navigator.clipboard?.writeText)try{await navigator.clipboard.writeText(text);copied=true;}catch{}
    if(!copied){
      const field=document.createElement('textarea');
      try{
        field.value=text;
        field.setAttribute('readonly','');
        field.style.cssText='position:fixed;inset:auto auto 0 -9999px';
        document.body.append(field);
        field.select();
        copied=Boolean(document.execCommand?.('copy'));
      }finally{field.remove();}
    }
    if(!copied)throw Error('Copy unavailable');
    setStatus('招待状の文とリンクをコピーしました。');
  }catch{
    const status=document.querySelector('#status');
    if(status)status.innerHTML=`リンクを長押ししてコピーできます。<br><a href="${esc(resultURL())}">私に届いた招待状をひらく</a>`;
  }
}

async function portraitPage(){
  const [{portraits},{diagnoses},{stories}]=await preloadResult();
  if(location.hash!=='#portrait'||!record)return;
  const portrait=selectedPortrait(portraits);
  if(!portrait){go('start');return;}
  const diagnosis=diagnoses[portrait.id],story=stories[portrait.id];
  const actions=takehomeTemplate(storeMode);
  shell(`<header class="portrait-masthead"><p class="eyebrow">ROYAL PORTRAIT GALLERY</p><p class="portrait-proclamation">国王陛下が選んだ、あなたの一枚</p></header><p class="collection">${seriesSeal(portrait.series)}<span><small>心象肖像集</small><b>${esc(portrait.category)}</b></span></p><figure class="art"><img src="assets/${portrait.series}.webp" alt="${esc(portrait.category)}を彩る挿絵"></figure><p class="label center">あなたの心象肖像</p><h1 class="portrait-title">${esc(portrait.title)}</h1><p class="diagnosis-lead">${esc(diagnosis.lead)}</p><div class="diagnosis-body">${diagnosis.paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}</div><section class="guide"><p class="eyebrow">YOUR GUIDE IN LITTLE MEW</p><p class="label center">あなたを案内する猫</p><p class="guide-number">No.${String(story.number).padStart(2,'0')}</p><h2>${esc(story.name)}</h2><div class="guide-story">${story.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div></section><section class="selection"><p class="eyebrow">LITTLE MEW SELECTION</p><p class="label">この一枚に似合うもの</p><p>${esc(portrait.goods)}</p></section>${actions}${button('again',storeMode?'最初の画面へ戻る':'もう一度診断する','text-button')}`,`portrait theme-${portrait.series}`);
  on('again',()=>{if(storeMode)resetStore();else restart();});
  if(storeMode)void renderQRCode(document.querySelector('#qr'));
  on('copy',copyInvitation);
  on('share',shareInvitation);
}

function method(){
  shell(`<p class="eyebrow">ABOUT THE PORTRAITS</p><h1>心象肖像について</h1><p class="body">六つの小さな場面を通じて、24の心象肖像から、あなたに重なる一枚と、王国を案内する猫を選びます。</p><p class="body">最初の二問は「時間の物語・誰かの想い・暮らしの楽しみ」への関心を比べ、第三問では残った二つを比べます。後半の三問では、受け継いだものの楽しみ方、美しさの見つめ方、喜びの味わい方を一つずつ尋ねます。</p><p class="body">答えに応じて進む分岐式なので、どの道筋でも必ず一つの心象肖像に決まります。同率を抽選で解消する方式や、回答とは無関係な結果抽選は使っていません。</p><p class="body">質問紙設計の原則を参考にしていますが、六問で人格全体や傾向の強さを測れるわけではありません。LMK独自の質問・分類は、実際の回答者による信頼性・妥当性の検証前です。物語との出会いを楽しむ、短い好みの案内です。</p><p class="body">質問の組み合わせ順と、選択肢の表示順は診断ごとに入れ替わります。ただし、同じ意味の選択肢を選べば同じ肖像へ着く設計です。答えが変わったときには、別の猫が案内役になることがあります。</p><p class="fine">参考：<a href="https://www.pewresearch.org/writing-survey-questions/">Pew Research Center：質問紙の設計</a> ／ <a href="https://www.cdc.gov/nchs/ccqder/question-evaluation/cognitive-interviewing.html">CDC：認知インタビュー</a></p>${button('home','王国の入口へ')}`);
  on('home',()=>go('start'));
}

function routeError(route){return ()=>{if(location.hash===`#${route}`&&!app.querySelector('.route-error'))shell('<h1 class="route-error">心象肖像を開けませんでした。</h1><p class="body">通信をお確かめのうえ、もう一度お試しください。</p><a href="#start">王国の入口へ</a>');};}

function render(){
  const run=++renderRun;
  const route=location.hash.slice(1)||'start';
  if(route.startsWith('record=')){
    const token=route.slice(7);
    if(isLegacyRecord(token)){location.replace(`archive-nine/index.html${location.search}${location.hash}`);return;}
    const decoded=decode(token);
    if(!decoded){shell('<h1>招待状を開けませんでした。</h1><p class="body">リンクが途中で切れていないかお確かめください。</p><a href="#start">王国の入口へ</a>');return;}
    record=decoded;
    // Received invitations belong to their sender and must not replace the
    // recipient's own completed portrait saved on this device.
    saveRecord(false);
    history.replaceState(null,'','#letter');
    letter();
    return;
  }
  if(['dossier','history'].includes(route)){go(record?'portrait':'start');return;}
  if(['letter','portrait'].includes(route)&&!record){go('start');return;}
  if(route==='quiz')quiz();
  else if(route==='letter')letter();
  else if(route==='portrait'){
    app.setAttribute('aria-busy','true');
    void portraitPage().catch(routeError('portrait')).finally(()=>{if(run===renderRun)app.removeAttribute('aria-busy');});
  }
  else if(route==='method')method();
  else start();
}

function restoreState(){
  const sessionRecord=storageGet(STORAGE.record);
  const persistentRecord=!storeMode&&storageGet(STORAGE.record,true);
  if(sessionRecord){
    try{record=decode(encode(JSON.parse(sessionRecord)));}
    catch{storageRemove(STORAGE.record);}
  }
  if(!record&&persistentRecord){
    try{record=decode(encode(JSON.parse(persistentRecord)));}
    catch{storageRemove(STORAGE.record,true);}
  }
  const rawProgress=storageGet(STORAGE.progress);
  if(rawProgress)try{
    const progress=JSON.parse(rawProgress);
    const valid=progress&&Array.isArray(progress.answers)&&progress.answers.length===6&&progress.answers.every(value=>value===null||value===0||value===1)&&Number.isInteger(progress.cursor)&&progress.cursor>=0&&progress.cursor<6&&Number.isInteger(progress.seed)&&progress.seed>=0&&progress.seed<=0xffffffff;
    if(valid){
      answers=progress.answers.map(value=>value===null?undefined:value);
      seed=progress.seed;
      cursor=progress.cursor;
    }else storageRemove(STORAGE.progress);
  }catch{storageRemove(STORAGE.progress);}
}

restoreState();
if(/^#(?:invitation_page|result_|provenance_page)/.test(location.hash))location.replace(`preview-v15.html${location.search}${location.hash}`);
else{window.addEventListener('hashchange',render);render();}
