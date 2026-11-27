// 교육용 가상 모델. 시간 단위·대기 관측값·국가별 실제 효과를 나타내지 않습니다.
const clamp = (value, low=0, high=100) => Math.max(low, Math.min(high, value));
const radians = value => value * Math.PI / 180;
function baseOzone(lat, lon) {
  const a=radians(lat), b=radians(lon);
  return clamp(51 - 17*Math.sin(a)**2 + 9*Math.cos(2*b)*Math.cos(a) + 5*Math.sin(3*b+a)*Math.cos(a));
}
function spatialWeight(lat, lon, country) {
  const a=radians(lat), b=radians(country.lat), d=radians(lon-country.lon);
  const cosine=clamp(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(d),-1,1);
  const distance=Math.acos(cosine);
  return .25 + .75*Math.exp(-distance*distance/(2*.65*.65));
}
function createCampaign(country) {
  const base=baseOzone(country.lat,country.lon);
  return {round:0,base,ozone:base,climate:20,counts:[0,0,0,0,0],log:[]};
}
function advanceCampaign(state, action, index) {
  const repeats=state.counts[index];
  const multiplier=1/(1+.6*repeats);
  const previous=state.log.at(-1);
  // 다른 행동을 바로 이어 선택할 때에만 조합 효과를 부여합니다.
  const combo=Boolean(previous && previous.index!==index && (action[2]>0||action[3]>0) && (previous.rawOzone>0||previous.rawClimate>0));
  const ozoneGain=action[2]*.5*multiplier+(combo&&action[2]>0?1:0);
  const climateGain=action[3]*.5*multiplier+(combo&&action[3]>0?1:0);
  const beforeOzone=state.ozone, beforeClimate=state.climate;
  // 매 선택마다 동일한 가상 환경 부담이 적용됩니다. 1회는 실제 기간이 아닙니다.
  state.ozone=clamp(state.ozone+ozoneGain-.7);
  state.climate=clamp(state.climate+climateGain-.4);
  state.round++; state.counts[index]++;
  const record={round:state.round,index,name:action[0],headline:action[4],description:action[1],resources:action[5],rawOzone:action[2],rawClimate:action[3],beforeOzone,beforeClimate,ozone:state.ozone,climate:state.climate,deltaOzone:state.ozone-beforeOzone,deltaClimate:state.climate-beforeClimate,multiplier,combo};
  state.log.push(record);
  return record;
}
function localOzone(lat,lon,country,state) {
  return clamp(baseOzone(lat,lon)+(state?state.ozone-state.base:0)*spatialWeight(lat,lon,country));
}
function ozoneColor(value) {
  const stops=[[0,[188,66,57]],[40,[237,139,73]],[60,[233,204,94]],[80,[70,175,129]],[100,[45,155,181]]];
  for(let i=1;i<stops.length;i++)if(value<=stops[i][0]){
    const t=(value-stops[i-1][0])/(stops[i][0]-stops[i-1][0]);
    return stops[i][1].map((v,j)=>Math.round(stops[i-1][1][j]*(1-t)+v*t));
  }
  return stops.at(-1)[1];
}
