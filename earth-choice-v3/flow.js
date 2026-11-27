const $=id=>document.getElementById(id);
let selected=null,role=null,angle=120,timer=null,tilt=12,campaign=null,showOzone=true;
const campaigns=new Map(),fieldColors=new Uint8Array(91*181*3);
const fixed=value=>value.toFixed(1);
const signed=value=>(value>=0?'+':'')+fixed(value);
function campaignKey(){return selected.name+'|'+role.name;}
countries.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.name;b.setAttribute('aria-pressed','false');b.onclick=()=>selectCountry(i);$('countries').append(b)});
function resetResult(){$('result').hidden=true;}
/* SELECT_COUNTRY */
function activateRole(r){
  clearTimeout(timer);timer=null;role=r;
  if(!campaigns.has(campaignKey()))campaigns.set(campaignKey(),createCampaign(selected));
  campaign=campaigns.get(campaignKey());
  $('draw').hidden=true;$('draw').disabled=false;$('role-tools').hidden=false;
  $('campaign').hidden=false;$('choice-heading').hidden=false;$('cost-note').hidden=false;
  $('restart-status').textContent='';
  renderRole();showChoices();renderResult();renderHistory();updateField();
}
function drawRole(){
  if(!selected||timer!==null)return;
  $('draw').hidden=false;$('draw').disabled=true;$('role-tools').hidden=true;
  $('choices').replaceChildren();resetResult();$('campaign').hidden=true;$('choice-heading').hidden=true;
  $('role').innerHTML='<h3>임명장을 여는 중…</h3>';
  timer=setTimeout(()=>activateRole(roles[Math.floor(Math.random()*roles.length)]),650);
}
function renderRole(){
  $('role').innerHTML='<h3>'+role.name+' 임명장</h3><p>'+role.resource+'</p><p class="muted">'+selected.context+'</p>';
  [...$('role-tools').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(roles[i]===role)));
  $('campaign-title').textContent=selected.name+' · '+role.name;
  $('round-label').textContent=campaign.round+'회 선택';
  $('choice-heading').textContent=(campaign.round+1)+'번째 행동을 골라요 · 같은 캐릭터로 계속';
}
function showChoices(){
  if(!role||!campaign)return;
  $('choices').replaceChildren();
  role.choices.forEach((c,index)=>{
    const b=document.createElement('button'),description=document.createElement('small'),badge=document.createElement('span'),meta=document.createElement('div');
    b.textContent=c[0];description.textContent=c[1];badge.className='impact';badge.textContent=c[6];meta.className='choice-meta';
    const repeat=campaign.counts[index],ratio=1/(1+.6*repeat);
    [['누적',repeat+'회 실행 · 이번 기본 효과 '+Math.round(ratio*100)+'%'],['비용',c[5].cost],['시간',c[5].time],['노력',c[5].effort]].forEach(([label,value])=>{const line=document.createElement('span'),bold=document.createElement('b');bold.textContent=label;line.append(bold,document.createTextNode(value));meta.append(line)});
    b.append(description,badge,meta);b.onclick=()=>choose(c,index);$('choices').append(b);
  });
}
function metric(title,base,before,value){
  return '<div class="metric"><b>'+title+'</b><p class="muted">처음 '+fixed(base)+' / 이전 '+fixed(before)+'</p><strong>현재 '+fixed(value)+'/100</strong><div class="track"><div class="fill" style="width:'+value+'%"></div></div><p class="before">이번 변화 '+signed(value-before)+' · 처음부터 '+signed(value-base)+'</p></div>';
}
function choose(c,index){
  if(!campaign||timer!==null)return;
  advanceCampaign(campaign,c,index);$('restart-status').textContent='';
  renderRole();renderResult();renderHistory();showChoices();updateField();
}
function renderResult(){
  const last=campaign?.log.at(-1);
  $('result').hidden=false;
  $('headline').textContent=last?selected.name+' · '+last.round+'번째 선택 | '+last.headline:'이 캐릭터의 첫 선택을 기다리고 있어요';
  $('article').textContent=last?last.description+' '+(last.combo?'서로 다른 실천을 이어서 조합 효과가 적용됐어요. ':'')+'이번 기본 효과는 첫 실행의 '+Math.round(last.multiplier*100)+'%이며, 매 선택의 가상 부담과 지표 상한·하한을 반영했어요.':'위도·경도에 따라 출발점이 다릅니다. 다음 행동부터 결과가 누적돼요.';
  $('metrics').innerHTML=metric('선택 지점의 가상 오존층 상태',campaign.base,last?last.beforeOzone:campaign.base,campaign.ozone)+metric('가상 온실가스 감축 노력',20,last?last.beforeClimate:20,campaign.climate);
  $('choice-summary').hidden=!last;
  if(last)$('choice-summary').textContent='이번 선택의 참고 자원: 비용 '+last.resources.cost+' / 시간 '+last.resources.time+' / 노력 '+last.resources.effort;
  $('reflection').textContent='함께 생각해요 · '+selected.extra.question;
}
function renderHistory(){
  $('history').replaceChildren();const log=campaign?.log||[];
  $('empty').hidden=log.length>0;
  $('history-caption').textContent=role?selected.name+' · '+role.name+' / 총 '+log.length+'회 · 위에서부터 선택한 순서':'나라와 역할을 고르면 해당 캐릭터의 누적 기록을 볼 수 있어요.';
  for(const row of log){
    const li=document.createElement('li');li.className='round-card';
    const h=document.createElement('strong');h.textContent=row.round+'번째 · '+row.name;
    const p=document.createElement('p');p.className='delta';p.textContent='오존 '+fixed(row.beforeOzone)+' → '+fixed(row.ozone)+' ('+signed(row.deltaOzone)+') · 감축 노력 '+fixed(row.beforeClimate)+' → '+fixed(row.climate)+' ('+signed(row.deltaClimate)+')';
    const note=document.createElement('p');note.textContent='기본 효과 '+Math.round(row.multiplier*100)+'%'+(row.combo?' · 행동 조합 효과 적용':'')+' · 비용 '+row.resources.cost;
    li.append(h,p,note);$('history').append(li);
  }
}
function updateField(){
  for(let y=0;y<91;y++)for(let x=0;x<181;x++){
    const lat=90-y*2,lon=x*2-180;
    const value=campaign&&selected?localOzone(lat,lon,selected,campaign):baseOzone(lat,lon);
    const color=ozoneColor(value),i=(y*181+x)*3;fieldColors.set(color,i);
  }
  $('legend').textContent=campaign?selected.name+' · '+role.name+' · '+campaign.round+'회 누적 분포 / 다른 나라·역할의 효과와 합산되지 않아요.':'아직 선택을 쌓지 않은 초기 가상 분포입니다.';
  samplePoint(false);paint();
}
function samplePoint(move=false){
  const lat=$('sample-lat').valueAsNumber,lon=$('sample-lon').valueAsNumber;
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat< -90||lat>90||lon< -180||lon>180){$('sample-result').textContent='위도 −90~90, 경도 −180~180 사이의 숫자를 입력해 주세요.';return;}
  const base=baseOzone(lat,lon),value=campaign&&selected?localOzone(lat,lon,selected,campaign):base;
  $('sample-result').textContent='위도 '+fixed(lat)+'° · 경도 '+fixed(lon)+'° | 초기 '+fixed(base)+' → 현재 '+fixed(value)+' / 100 ('+signed(value-base)+')';
  if(move){angle=lon;tilt=lat;paint();}
}
roles.forEach(r=>{const b=document.createElement('button');b.textContent=r.name+' 체험';b.onclick=()=>activateRole(r);$('role-tools').append(b)});
$('draw').onclick=drawRole;$('redraw').onclick=drawRole;
$('retry').onclick=()=>{$('choice-heading').scrollIntoView({block:'start',behavior:'auto'});$('choices').querySelector('button')?.focus({preventScroll:true});};
$('restart').onclick=()=>{if(!campaign)return;campaign=createCampaign(selected);campaigns.set(campaignKey(),campaign);renderRole();showChoices();renderResult();renderHistory();updateField();$('restart-status').textContent='이 캐릭터의 진행을 초기화했어요.';};
$('ozone-toggle').onchange=()=>{showOzone=$('ozone-toggle').checked;paint();};
$('sample-point').onclick=()=>samplePoint(true);
