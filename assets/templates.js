export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const button=(id,text,cls='primary')=>`<button id="${id}" class="${cls}" type="button">${text}</button>`;

const cat=`<div class="cat-mark" aria-hidden="true"><svg viewBox="0 0 124 92" fill="none"><path d="M26 42V16L44 28Q62 22 80 28L98 16V42Q103 48 100 60Q93 77 62 78Q31 77 24 60Q21 49 26 42Z"/><path d="M43 48Q48 44 53 48M71 48Q76 44 81 48M57 59l5 4 5-4m-5 4v3m0 0q-6 5-11 0m11 0q6 5 11 0M38 57l-15-4m15 10-15 2m63-8 15-4m-15 10 15 2"/></svg></div>`;

export function startTemplate(storeMode=false){
  return `<p class="eyebrow">A LITTLE MEW STORY</p>${cat}<h1 class="opening-title"><span>猫になって、</span><span>王国へ。</span></h1><p class="scene">石畳の町。森の古城。<br>湖のほとりに広がる果樹園。</p><p class="intro">六つの小さな問いに答えると、<br>24の心象肖像から、あなたを案内する猫が選ばれます。</p>${button('begin','招待状を受け取りにゆく')}<p class="fine">${storeMode?'店頭端末・全6問・すべて2択':'全6問・すべて2択'}</p>`;
}

export function envelopeTemplate(){
  return `<p class="eyebrow">ST. MILK PALACE · ROYAL POST</p><h1 class="arrival-title"><span>国王陛下から、</span><span>あなたへ。</span></h1><p class="scene">紅い王室印に触れて、封をお開きください。</p><button class="envelope" id="unseal" aria-label="国王陛下からの招待状を開く"><span class="envelope-fold" aria-hidden="true"></span><span class="wax">T Ⅲ R</span></button>`;
}

export function letterTemplate(){
  return `<header class="letter-head"><p class="cypher" aria-hidden="true">T Ⅲ R</p><p class="eyebrow">ST. MILK PALACE</p><h1>国王陛下からの招待状</h1></header><div class="letter-copy"><p class="salutation">あなたへ</p><p>ティボルト三世陛下の御意により、<br>あなたをリトル・ミュー王国へ<br>お招きいたします。</p><p>六つの答えをたどり、<br>二十四の心象肖像から、<br>あなたに重なる一枚を選びました。</p><p>肖像の猫が、<br>これから王国をご案内いたします。</p></div><p class="letter-sign">国王陛下の命により<br>王室侍従長室</p>${button('receive','心象肖像を受け取る')}`;
}

export function takehomeTemplate(storeMode=false){
  if(storeMode)return `<section class="takehome takehome-store"><p class="takehome-kicker">TAKE YOUR INVITATION HOME</p><h2>招待状を、あなたの端末へ</h2><div class="qr-frame"><div id="qr" class="qr" role="img" aria-label="この心象肖像へ続く招待状をスマートフォンで開くQRコード"></div></div><p class="takehome-instruction">スマートフォンで読み取ると、<br>封を開くところから、もう一度お楽しみいただけます。</p><p class="takehome-privacy">この店頭端末に結果は残りません。</p><p id="status" class="fine" aria-live="polite"></p></section>`;
  return `<section class="takehome takehome-mobile"><p class="takehome-kicker">SHARE YOUR INVITATION</p><h2>届いた招待状を分かち合う</h2><p class="takehome-instruction">受け取った方も、王室印の封を開くところから<br>あなたの心象肖像をご覧いただけます。</p>${button('share','招待状を共有する')}${button('copy','招待状のリンクをコピー','text-button')}<p id="status" class="fine" aria-live="polite"></p></section>`;
}
