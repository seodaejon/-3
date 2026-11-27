const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/model.js','utf8')+`
this.model={baseOzone,spatialWeight,createCampaign,advanceCampaign,localOzone,ozoneColor};`,context);
const m=context.model,country={lat:-25,lon:134};
const ozone=['회수','설명',16,1,'뉴스',{}],climate=['절약','설명',0,16,'뉴스',{}],none=['유지','설명',0,0,'뉴스',{}];
assert.notEqual(m.baseOzone(30,0),m.baseOzone(30,90),'same latitude varies with longitude');
assert.notEqual(m.baseOzone(0,0),m.baseOzone(60,0),'same longitude varies with latitude');
assert.ok(Math.abs(m.baseOzone(25,-180)-m.baseOzone(25,180))<1e-10,'date-line continuity');
assert.ok(Math.abs(m.spatialWeight(-25,134,country)-1)<1e-10,'full weight at selected point');
const state=m.createCampaign(country),first=m.advanceCampaign(state,ozone,0),second=m.advanceCampaign(state,ozone,0);
assert.equal(state.round,2); assert.ok(second.ozone>first.ozone);assert.ok(second.deltaOzone<first.deltaOzone,'repeating has diminishing gain');
assert.ok(Math.abs(m.localOzone(-25,134,country,state)-state.ozone)<1e-10,'map and selected metric agree');
const far={lat:25,lon:-46};
const nearbyChange=m.localOzone(country.lat,country.lon,country,state)-m.baseOzone(country.lat,country.lon);
const farChange=m.localOzone(far.lat,far.lon,country,state)-m.baseOzone(far.lat,far.lon);
assert.ok(nearbyChange>farChange,'local effects are stronger near selected country');
const a=m.createCampaign(country),b=m.createCampaign(country);
m.advanceCampaign(a,ozone,0);m.advanceCampaign(a,climate,1);
m.advanceCampaign(b,climate,1);m.advanceCampaign(b,climate,1);
assert.ok(a.ozone>b.ozone);assert.ok(b.climate>a.climate,'different action histories produce different outcomes');
assert.equal(a.log[1].combo,true);const before=a.ozone;m.advanceCampaign(a,none,4);assert.ok(a.ozone<before,'no extra action includes environmental burden');
for(let i=0;i<1000;i++)m.advanceCampaign(a,i%2?ozone:climate,i%2?0:1);
assert.ok(a.ozone>=0&&a.ozone<=100&&a.climate>=0&&a.climate<=100);
assert.equal(a.log.length,a.round);
for(let lat=-90;lat<=90;lat+=15)for(let lon=-180;lon<=180;lon+=15){const v=m.localOzone(lat,lon,country,a);assert.ok(Number.isFinite(v)&&v>=0&&v<=100);assert.ok(m.ozoneColor(v).every(c=>c>=0&&c<=255));}
assert.equal(m.createCampaign(country).round,0,'fresh campaign resets round');
console.log('PASS: coordinate variation, date line, cumulative effects, diminishing returns, combinations, baseline burden, bounds, map/metric agreement.');
