// Run the delivered single-file script with a minimal DOM to check state transitions.
// Canvas drawing and visual layout require a real browser; this checks event wiring.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/dist/index.html','utf8');
class Element {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.hidden=false;this.disabled=false;this.attributes={};this._text='';this.value='';this.checked=false;}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 set innerHTML(v){this._html=v;this.children=[];}
 get innerHTML(){return this._html||'';}
 get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
 append(...items){this.children.push(...items);}
 prepend(...items){this.children.unshift(...items);}
 replaceChildren(...items){this.children=items;this._text='';}
 setAttribute(k,v){this.attributes[k]=v;}
 querySelector(tag){return this.children.find(c=>c.tagName===tag);}
 scrollIntoView(){} focus(){}
 getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};}
}
const elements={};
for(const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
 assert.ok(!elements[match[3]],'no duplicate HTML IDs: '+match[3]);
 const e=new Element(match[1]);e.hidden=/\bhidden\b/.test(match[2]);e.checked=/\bchecked\b/.test(match[2]);e.value=match[2].match(/\bvalue="([^"]*)"/)?.[1]||'';elements[match[3]]=e;
}
let timeout=null;
const ctx=vm.createContext({console,Uint8Array,Uint8ClampedArray,Math,Map,Number,String,Boolean,document:{getElementById:id=>{assert.ok(elements[id],'HTML ID exists: '+id);return elements[id];},createElement:tag=>new Element(tag),createTextNode:t=>{const e=new Element('text');e.textContent=t;return e;}},Image:class{},requestAnimationFrame:()=>{},setTimeout:f=>{timeout=f;return 1;},clearTimeout:()=>{timeout=null;}});
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script).runInContext(ctx);
const run=code=>vm.runInContext(code,ctx),click=id=>elements[id].onclick();
assert.equal(elements.countries.children.length,8);
elements.countries.children[7].onclick();
assert.equal(elements.cards.children.length,6);
click('draw');assert.equal(elements.draw.disabled,true);timeout();
elements['role-tools'].children[0].onclick();
assert.equal(elements.choices.children.length,5);
elements.choices.children[0].onclick();elements.choices.children[0].onclick();
assert.equal(run('campaign.round'),2);assert.equal(elements.history.children.length,2);
assert.equal(elements.choices.children.length,5,'actions remain available after choosing');
assert.ok(elements['round-label'].textContent.includes('2'));
const preserved=run('campaign.ozone');
elements['role-tools'].children[1].onclick();assert.equal(run('campaign.round'),0);
elements.choices.children[2].onclick();assert.equal(run('campaign.round'),1);
elements['role-tools'].children[0].onclick();assert.equal(run('campaign.round'),2);assert.equal(run('campaign.ozone'),preserved);
elements.countries.children[0].onclick();assert.equal(elements.result.hidden,true);
click('draw');timeout();elements['role-tools'].children[0].onclick();assert.equal(run('campaign.round'),0);
elements.choices.children[1].onclick();
elements.countries.children[7].onclick();click('draw');timeout();elements['role-tools'].children[0].onclick();
assert.equal(run('campaign.round'),2,'country and role progress resumes');
assert.equal(elements.history.children.length,2);
elements['sample-lat'].value='30';elements['sample-lon'].value='0';click('sample-point');const at0=elements['sample-result'].textContent;
elements['sample-lon'].value='90';click('sample-point');assert.notEqual(elements['sample-result'].textContent,at0);
elements['sample-lat'].value='91';click('sample-point');assert.ok(elements['sample-result'].textContent.includes('입력'));
elements['sample-lat'].value='';click('sample-point');assert.ok(elements['sample-result'].textContent.includes('입력'));
elements['ozone-toggle'].checked=false;elements['ozone-toggle'].onchange();assert.equal(run('showOzone'),false);
click('restart');assert.equal(run('campaign.round'),0);assert.equal(elements.history.children.length,0);
elements['role-tools'].children[1].onclick();assert.equal(run('campaign.round'),1,'reset affects only current character');
for(let i=0;i<8;i++){elements.countries.children[i].onclick();assert.equal(elements.cards.children.length,6);}
assert.equal(run('fieldColors.length'),91*181*3);
console.log('PASS: delivered script syntax, 8 countries, 5 choices, repeated actions, role and country resumption, scoped reset, coordinate input validation, color toggle, HTML IDs.');
