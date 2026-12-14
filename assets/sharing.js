export const invitationShare=Object.freeze({
  title:'私に届いた、王国からの招待状',
  text:'リトル・ミュー王国から、私宛てに招待状が届きました。私を案内する猫にも、そっと会ってみてください。'
});

export const invitationShareSearch='?mode=mobile&share=invitation-v3';

export function invitationResultURL(base,token){
  const url=new URL('index.html',base);
  url.search=invitationShareSearch;
  url.hash=`record=${token}`;
  return url.href;
}

export function invitationSharePayload(url){
  return {...invitationShare,url};
}

export function invitationCopyText(url){
  return `${invitationShare.text}\n${url}`;
}
