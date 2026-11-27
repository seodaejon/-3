from pathlib import Path
import re, zipfile
root=Path(__file__).parent
(root/'dist').mkdir(exist_ok=True)
s=(root.parent/'earth-choice-v2/dist/index.html').read_text(encoding='utf-8')
s=s.replace('VERSION 2','VERSION 3').replace('버전 2','버전 3')
s=s.replace('8개 나라를 탐험하고 5가지 행동의 변화를 비교해 보세요.','위도와 경도로 지구를 살펴보고,<br>같은 캐릭터의 선택을 차곡차곡 쌓아 보세요.')
s=s.replace('<span>역할마다 5가지 선택</span>','<span>선택 누적 시뮬레이션</span>')
s=s.replace('<p id="legend" class="legend" hidden>가상 오존층 상태: 주황색(낮음) · 초록색(높음)</p>','')
mapUI='''<div class="map-controls"><label><input type="checkbox" id="ozone-toggle" checked> 가상 오존층 색 보기</label><p class="muted">위도·경도에 따른 가상 분포예요. 선택한 나라 주변에 누적 효과가 더 크게 표시됩니다.</p><div class="color-scale" aria-hidden="true"></div><div class="scale-label"><span>낮음 · 0</span><span>가상 상태 지표</span><span>100 · 높음</span></div><p id="legend" class="legend">아직 선택을 쌓지 않은 초기 분포입니다.</p><div class="coordinate-inputs"><label>위도 (−90~90)<input id="sample-lat" type="number" min="-90" max="90" step="0.1" value="-25"></label><label>경도 (−180~180)<input id="sample-lon" type="number" min="-180" max="180" step="0.1" value="134"></label><button id="sample-point">이 좌표 확인</button></div><p id="sample-result" role="status" class="coordinate-result">좌표를 입력하면 그 지점의 초기 상태와 현재 상태를 비교할 수 있어요.</p></div>'''
s=s.replace('<div class="globe-tools">',mapUI+'<div class="globe-tools">',1)
s=s.replace('<h2>2. 역할을 뽑고 선택해요</h2>','<h2>2. 캐릭터의 선택을 쌓아요</h2>')
s=s.replace('나라 정보를 참고해 내가 할 수 있는 행동을 골라 보세요.','나라와 역할마다 별도의 이야기가 이어져요. 같은 행동을 반복하거나 다른 행동을 조합해 보세요. 역할과 나라를 바꿔도 이번 실행 중의 진행은 유지돼요.')
s=s.replace('<div id="choices" class="choices"></div>','<div id="campaign" hidden><div class="campaign-banner"><strong id="campaign-title"></strong><span id="round-label"></span></div><div class="buttons"><button id="restart">이 캐릭터 처음부터</button><span id="restart-status" role="status"></span></div><p class="muted">선택 1회마다 가상 부담: 오존 −0.7 · 감축 노력 −0.4. 같은 행동의 추가 효과는 반복할수록 줄고, 서로 다른 실천을 연속 선택하면 해당 지표에 +1 조합 효과가 생겨요. 지표 범위는 0~100입니다.</p></div>')
s=s.replace('<h2 style="margin-top:22px">3. 선택이 뉴스가 되었어요</h2>','<h2 style="margin-top:22px">3. 누적된 선택의 결과</h2>')
s=s.replace('같은 가상 출발점에서 비교합니다. 실제 관측값이나 미래 예측이 아닙니다.','이전 선택의 결과에서 이어집니다. 선택 1회는 실제 연도나 회복 기간을 뜻하지 않아요.')
s=s.replace('<button id="retry">같은 역할로 다시 선택</button>','<button id="retry">다음 선택 고르기</button>')
s=s.replace('<button id="redraw">다른 역할 뽑기</button>','<button id="redraw">다른 역할 뽑기</button>')
s=s.replace('</section></section></div>','</section><h3 id="choice-heading" hidden>다음 행동을 골라요 · 같은 캐릭터로 계속</h3><div id="choices" class="choices"></div></section></div>',1)
s=s.replace('지구본 색은 위도별 가상 지표이며 NASA 관측 데이터와 연결되어 있지 않습니다.','지도는 위도·경도로 만든 가상 초기 분포에 현재 나라·캐릭터의 누적 효과를 더해 표시해요. 나라 주변에 효과를 더 크게 보이는 규칙은 학습용 연출이며 실제 대기 순환이나 오존 회복을 예측하지 않습니다. NASA 관측 데이터와 연결되어 있지 않습니다. 비용은 매 선택의 참고 정보이며 잔액에서 차감되는 예산이 아닙니다.')
s=s.replace('<h2>나의 선택 기록</h2>','<h2>현재 캐릭터의 선택 기록</h2><p id="history-caption" class="muted">나라와 역할을 고르면 해당 캐릭터의 누적 기록을 볼 수 있어요.</p>')
s=s.replace('여러 선택을 비교해 보세요. 기록은 새로고침하면 사라집니다.','아직 이 캐릭터의 선택이 없어요. 기록은 이번 실행 중에만 유지되며 새로고침하면 사라집니다.')
s=s.replace('</style>','''
.map-controls{background:#f0f6f3;border:1px solid #d9e7df;padding:16px;border-radius:14px;margin-top:14px}.map-controls label{font-weight:600}.map-controls input[type=checkbox]{width:18px;height:18px;vertical-align:middle;accent-color:#17654d}.color-scale{height:12px;background:linear-gradient(90deg,#bc4239,#ed8b49 40%,#e9cc5e 60%,#46af81 80%,#2d9bb5);border-radius:8px}.scale-label{display:flex;justify-content:space-between;font-size:14px;color:#526c60;margin:5px 0 12px}.coordinate-inputs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.coordinate-inputs label{font-size:14px}.coordinate-inputs input{display:block;width:100%;min-width:0;margin:4px 0;padding:8px;border:1px solid #a7c6b6;border-radius:8px;background:white;color:#183d33;font:inherit}.coordinate-inputs button{grid-column:1/-1}.coordinate-result{font-size:14px}.campaign-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#17654d;color:white;border-radius:12px;padding:14px}.campaign-banner strong{font-size:18px}#round-label{white-space:nowrap}#campaign{margin:16px 0}#restart-status{font-size:14px}#choice-heading{margin-top:24px}#history{list-style:none;padding:0}.round-card{border:1px solid #d9e7df!important;background:#f6faf7;border-radius:14px;padding:16px!important;margin:12px 0}.round-card p{font-size:14px}.round-card strong{font-size:17px}.round-card .delta{color:#17654d}.metric .before{font-size:14px}.fill{transition:width .25s}.source{font-size:14px}@media(prefers-reduced-motion:reduce){.fill{transition:none}}
</style>''')
start=s.index('const $=id=>')
end=s.index('// 구체 표면',start)
old=s[start:end]
# Preserve V2 country card creation; replace only flow and progression.
select=old[old.index('function selectCountry'):old.index('function drawRole')]
select=select.replace("role=null;angle", "role=null;campaign=null;angle")
select=select.replace("resetResult();", "resetResult();$('campaign').hidden=true;$('choice-heading').hidden=true;renderHistory();updateField();")
select=select.replace("$('message').textContent=selected.name+' 선택 완료!';paint()", "$('message').textContent=selected.name+' 선택 완료!';$('sample-lat').value=selected.lat;$('sample-lon').value=selected.lon;samplePoint();paint()")
flow=(root/'flow.js').read_text(encoding='utf-8')
flow=flow.replace('/* SELECT_COUNTRY */',select)
s=s[:start]+(root/'model.js').read_text(encoding='utf-8')+'\n'+flow+'\n'+s[end:]
oldcolor="if(effect!==null){const value=45+effect-12*Math.abs(latitude)/(Math.PI/2),color=value>=55?[66,191,122]:value>=43?[236,186,72]:[231,115,77];r=r*.56+color[0]*.44;g=g*.56+color[1]*.44;b=b*.56+color[2]*.44;}"
newcolor="if(showOzone){const lat=latitude*180/Math.PI,lon=((longitude*180/Math.PI+180)%360+360)%360-180;const fieldIndex=Math.round((90-lat)/2)*181+Math.round((lon+180)/2);const ci=fieldIndex*3;r=r*.3+fieldColors[ci]*.7;g=g*.3+fieldColors[ci+1]*.7;b=b*.3+fieldColors[ci+2]*.7;}"
assert oldcolor in s
s=s.replace(oldcolor,newcolor)
# Start the coordinate field after all canvas bindings exist.
s=s.replace("canvas.onpointercancel=()=>{start=null;};paint();", "canvas.onpointercancel=()=>{start=null;};updateField();paint();")
(root/'dist/index.html').write_text(s,encoding='utf-8')
(root/'README.txt').write_text('지구본 속 선택 V3\n\n실행: index.html을 브라우저로 여세요. 이미지가 포함되어 인터넷 없이 작동합니다.\nV1, V2 원본은 변경하지 않았습니다.\n\n위도와 경도에 따른 가상 오존 분포, 좌표별 초기/현재 비교, 나라·역할별 누적 행동, 반복 효과 감소와 행동 조합, 현재 캐릭터 초기화, 순서별 기록을 추가했습니다.\n나라와 역할별 기록은 이번 실행 동안 각각 유지되며 새로고침하면 사라집니다.\n모든 수치와 지도는 가상 교육용 설정입니다. 실제 측정·예측이 아닙니다. 비용은 참고 정보이며 예산 잔액에서 차감하지 않습니다.\n',encoding='utf-8')
with zipfile.ZipFile(root.parent/'earth-choice-v3.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write(root/'dist/index.html','earth-choice-v3/index.html')
 z.write(root/'README.txt','earth-choice-v3/README.txt')
print('V3 ready')
