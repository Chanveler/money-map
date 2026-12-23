
(function(){
'use strict';
const D=window.MM4, OS=['US','JP','TW','CN','EU'], CS={};
D.cs.forEach(c=>CS[c.cc]=c);
const qs=new URLSearchParams(location.search);
const SORTS=['os'].concat(OS,['KR','f63','kc']);
function rowsAll(){return (D.W['21']||D.W[Object.keys(D.W)[0]]).rows;}
const S={w:qs.get('w')||'21',open:null,tab:qs.get('tab')||'sum',sort:qs.get('sort')||'os',q:'',mj:'',ind:qs.get('ind')||''};
const TG=D.T||null;
if(S.ind&&!(TG&&Object.values(TG.M).some(L=>L.some(t=>t[0]===S.ind)))) S.ind='';
function hasInd(m,i){return !!(TG&&(TG.M[m]||[]).some(t=>t[0]===i));}
if(!D.W[S.w]) S.w=D.W['21']?'21':Object.keys(D.W)[0];
if(!SORTS.includes(S.sort)) S.sort='os';
if(!['sum','os','kr'].includes(S.tab)) S.tab='sum';
const oid=qs.get('open'); if(oid){S.open=D.ids[oid]||(rowsAll().some(r=>r.m===oid)?oid:null);}
if(OS.includes(S.sort)||S.sort==='KR') S.tab=S.sort==='KR'?'kr':'os';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nm=cc=>CS[cc]?CS[cc].name:cc, fl=cc=>CS[cc]?CS[cc].flag:'';
const mob=()=>matchMedia('(max-width:760px)').matches;
function hcls(p){if(p==null)return'h3';return p>=.8?'h5':p>=.6?'h4':p>=.4?'h3':p>=.2?'h2':'h1';}
function arrow(d){if(d==null||d===0)return'';return d>0?'▲'+d:'▼'+(-d);}
function sgn(v,u,dp){if(v==null)return '<span class="na" title="자료 없음">–</span>';u=u==null?'%':u;dp=dp==null?1:dp;
  const s=v>0?'+':v<0?'−':'';return `<span class="${v>0?'pos':v<0?'neg':''} num">${s}${Math.abs(v).toFixed(dp)}${u}</span>`;}
function rows(){return D.W[S.w].rows;}
function Q(){return D.W[S.w].Q||Math.ceil(D.W[S.w].N/4);}
function isTop(r){return r.osr!=null&&r.osr<=Q();}
function tile(c,cc,m){
  if(!c) return '<span class="na" title="이 지역에 섹터 없음(3종목 미만)">–</span>';
  let tt=`${nm(cc)} ${c.n}개 섹터 중 ${c.r}위`+(c.x!=null?` · 초과수익 ${c.x>0?'+':''}${c.x}%p`:'')+(c.f?' · 종목 3~9개':'');
  if(c.cf) tt+=' · 1위 회사를 빼면 상위 1/4 안팎이 바뀜'+(c.e1?`(빼면 ${c.e1}위)`:'');
  return `<span class="tile ${hcls(c.p)}${c.cf?' conc':''}" title="${esc(tt)}">${c.f?'≈':''}${c.r}<small>${arrow(c.d)}</small></span>`;
}
function scoreCell(r){
  if(r.os==null) return `<span class="na" title="3종목↑ 칸이 있는 해외 지역이 3개 미만">지역 부족<br>${r.osn}/${r.ost}</span>`;
  return `<div class="sc" title="한국 뺀 5개 지역 중 ${r.osn}개 지역 백분위 평균 ×100"><span class="num big">${r.os.toFixed(0)}</span><small class="${r.osd>0?'pos':r.osd<0?'neg':'na'}">${r.osd?arrow(r.osd):''}</small>`+
   (r.osn<5?`<span class="nr">${r.osn}/5</span>`:'')+`<span class="sbar"><i style="width:${Math.max(0,Math.min(100,r.os))}%"></i></span></div>`;
}
function kvChip(r){
  if(!r.kv) return '';
  const c=r.kv==='한국도 상위 절반'?'up':r.kv==='한국 하위 절반'?'dn':'';
  return `<span class="chip ${c}">${esc(r.kv)}</span>`;
}
function sortKey(r){
  const s=S.sort, inf=1e9;
  if(s==='os') return r.osr==null?inf:r.osr;
  if(s==='f63'){const v=(D.S[r.m]||{}).f63;return v==null?inf:-v;}
  if(s==='kc'){const v=(D.S[r.m]||{}).kc;return v==null?inf:-v;}
  const c=r.c[s]; return c?c.r/Math.max(1,c.n)+c.r*1e-6:inf;
}
function view(){
  let R=rows().slice();
  if(S.q) R=R.filter(r=>r.m.toLowerCase().includes(S.q.toLowerCase()));
  if(S.mj) R=R.filter(r=>r.mj===S.mj);
  if(S.ind) R=R.filter(r=>hasInd(r.m,S.ind));
  R.sort((a,b)=>sortKey(a)-sortKey(b)||(a.osr==null?1e9:a.osr)-(b.osr==null?1e9:b.osr));
  return R;
}
const SORTNAME={os:'해외 점수',US:'미국 순위',JP:'일본 순위',TW:'대만 순위',CN:'중국 순위',EU:'유럽 순위',KR:'한국 순위',f63:'한국 수급 63일',kc:'한국 이익 수정'};
function topHTML(){
  const short=S.w!=='21';
  return `<div class="per" style="margin:0"><span>기간</span><span class="seg" role="group" aria-label="기간">${['1','5','21'].filter(w=>D.W[w]).map(w=>`<button type="button" data-w="${w}" aria-pressed="${S.w===w}">${w}일</button>`).join('')}</span>
   ${short?`<span class="noise" title="${esc(D.short_note)}">단기·잡음 큼</span>`:''}</div>`;
}
function sumHTML(){
  const R=rows(), q=Q(), top=R.filter(isTop);
  const short=S.w!=='21';
  const go=(r,inner)=>`<button type="button" class="pill" data-go="${esc(r.m)}">${inner}</button>`;
  let b1=top.map(r=>go(r,`${esc(r.m)} <b>${r.os.toFixed(0)}</b>`)).join('')||'<span class="na">없음</span>';
  // ② 미국 1등 업종 변화
  const u=D.uw; let b2='<span class="na">자료 없음</span>';
  if(u&&u.top){
    const t=u.top,p=u.prev;
    b2=`<div class="uw"><div>이번 주 1등 <b>${esc(t.mid)}</b> ${t.x!=null?sgn(t.x,'%p'):''}</div>`+
      (p&&p.mid?`<div>지난주 1등 ${esc(p.mid)} ${p.x!=null?sgn(p.x,'%p'):''} → ${u.changed||p.mid!==t.mid?'<span class="chg">1등 교체</span>':'<span class="chip">1등 유지</span>'}</div>`:'');
    const H=Object.keys(D.S).filter(m=>D.S[m].hi).sort((a,b)=>D.S[b].hi-D.S[a].hi).slice(0,3);
    if(H.length) b2+=`<div class="sub">52주 신고가 많은: ${H.map(m=>`${esc(m)} ${D.S[m].hi}`).join(' · ')}</div>`;
    b2+='</div>';
  }
  // ③ 한국 같은 섹터 순위·돈 들어옴
  let b3=top.map(r=>{const k=r.c.KR, s=D.S[r.m]||{};
    if(!k) return go(r,`${esc(r.m)} <span class="lo">한국 없음</span>`);
    return go(r,`${esc(r.m)} <b>${k.r}/${k.n}</b>${s.f63in?' <span class="in">돈 들어옴</span>':''}`);}).join('')||'<span class="na">없음</span>';
  return `<div class="sum3">
   <div class="sbx b1"><div class="sh">① 해외에서 강함 <span>${S.w}거래일 상위 1/4 · ${top.length}개${short?' · 단기·잡음 큼':''}</span></div><div class="sl">${b1}</div></div>
   <div class="sbx b2"><div class="sh">② 미국 1등 업종 변화 <span>5거래일 초과수익</span></div>${b2}</div>
   <div class="sbx b3"><div class="sh">③ 한국 같은 섹터 <span>한국 순위 · 돈 들어옴 = 수급 63일 상위 1/4</span></div><div class="sl">${b3}</div></div></div>`;
}
function legendHTML(){
  return `<div class="legend" aria-label="범례"><span>순위 <span class="sw"><i class="h5"></i><i class="h4"></i><i class="h3"></i><i class="h2"></i><i class="h1"></i></span> 상위→하위</span>
  <span>▲▼ 직전 같은 길이 기간 대비</span><span>≈ 3~9종목</span><span><span class="mk"></span> 1위 회사 빼면 상위 1/4 안팎 바뀜</span><span>신고 = 미국 52주 신고가 종목 수</span><span>– 없음</span></div>`;
}
function fltHTML(){
  const mjs=[...new Set(rows().map(r=>r.mj).filter(Boolean))];
  return `<div class="flt"><input id="fq" type="search" placeholder="섹터 찾기" autocomplete="off" aria-label="섹터 이름 찾기" value="${esc(S.q)}">
   <select id="fmj" aria-label="대분류"><option value="">대분류 전체</option>${mjs.map(m=>`<option${m===S.mj?' selected':''}>${esc(m)}</option>`).join('')}</select>
   ${S.ind?`<span class="xfl">우리 산업 <b>${esc(S.ind)}</b> 이름표 섹터만 <button type="button" class="ib2" id="xclr">전체 보기</button></span>`:''}
   <span class="srt">정렬: <b>${SORTNAME[S.sort]}</b>${S.sort!=='os'?' · <button type="button" class="ib2" id="srst">해외 점수 순으로</button>':''}</span><span class="cn" id="fcn"></span></div>`;
}
function th(k,inner,cls){return `<th class="${cls}" aria-sort="${S.sort===k?'ascending':'none'}"><button type="button" class="so" data-sort="${k}" aria-pressed="${S.sort===k}" title="${SORTNAME[k]} 순 정렬">${inner}</button></th>`;}
function tableHTML(){
  const R=view(), q=Q(), cols=2+1+5+4;
  let h=`<div class="tabs" role="tablist" aria-label="열 묶음">${[['sum','요약'],['os','해외'],['kr','한국']].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${S.tab===k}" class="tb-${k}">${t}</button>`).join('')}</div>`;
  h+=`<div class="tw"><table class="hm v-${S.tab}"><thead>
   <tr class="grp"><th colspan="2"></th><th colspan="6" class="gos">해외 <span>한국 뺀 5개 지역 · ${S.w}거래일 · 관찰</span></th><th colspan="4" class="gkr">한국 <span>관찰</span></th></tr>
   <tr class="lab"><th class="rk">#</th><th class="nm">섹터</th>${th('os','해외 점수<br><span>0~100</span>','c-sc gs sum')}
   ${OS.map(cc=>th(cc,`${fl(cc)}<br>${nm(cc)}${cc==='US'?'<br><span>순위·신고</span>':''}`,'g-os'+(cc==='US'?' sum':''))).join('')}
   ${th('KR',`${fl('KR')}<br>한국 순위`,'g-kr gs sum')}
   ${th('f63','수급 63일<br><span>근거 약함·3개월</span>','g-kr sum')}
   ${th('kc','이익 수정<br><span>3개월 · 관찰·시험 전</span>','g-kr')}
   <th class="g-kr kv">해외 대비<br><span>해외 상위 1/4만</span></th></tr></thead><tbody>`;
  R.forEach(r=>{
    const s=D.S[r.m]||{}, open=S.open===r.m;
    const us=r.c.US;
    h+=`<tr class="row${open?' on':''}${S.sort==='os'&&!S.q&&!S.mj&&!S.ind&&r.osr===q?' qline':''}" data-mid="${esc(r.m)}" tabindex="0" aria-expanded="${open}">
     <td class="rk num">${r.osr}</td>
     <td class="nm"><div class="n1">${esc(r.m)}</div><div class="n2"><span>${esc(r.mj)}</span>${tagsHTML(r)}${r.kv?`<span class="m-only">${kvChip(r)}</span>`:''}</div></td>
     <td class="c-sc gs sum">${scoreCell(r)}</td>
     ${OS.map(cc=>`<td class="g-os${cc==='US'?' sum':''}">${tile(r.c[cc],cc,r.m)}${cc==='US'&&us&&s.hi!=null?`<span class="hi" title="미국 52주 신고가 종목 수">신고 ${s.hi}</span>`:''}</td>`).join('')}
     <td class="g-kr gs sum">${tile(r.c.KR,'KR',r.m)}</td>
     <td class="g-kr sum">${sgn(s.f63,'%',2)}${s.f63in?'<span class="in2">돈 들어옴</span>':''}</td>
     <td class="g-kr">${sgn(s.kc)}</td>
     <td class="g-kr kv">${kvChip(r)}</td></tr>`;
    if(open) h+=`<tr class="det"><td colspan="${cols}">${detailHTML(r)}</td></tr>`;
  });
  if(!R.length) h+=`<tr><td colspan="${cols}" class="na">맞는 섹터 없음</td></tr>`;
  h+='</tbody></table></div>';
  return h;
}
let _cid=0;
function panelSVG(arr,label,color,dates,last){
  const tc=color.replace('--line-','--'),m=mob(),n=dates.length,W=m?350:560,H=m?112:120,L=30,R=36,T=20,B=last?22:6,pw=W-L-R,ph=H-T-B,id='c'+(++_cid);
  if(!arr||n<2) return `<p class="na">${label}: 이력 없음</p>`;
  const x=i=>L+pw*i/(n-1), y=v=>T+ph*(1-v/100);
  let d='',pen=false,segs=[],cur=[];
  arr.forEach((v,i)=>{if(v==null){pen=false;if(cur.length)segs.push(cur);cur=[];return;}d+=(pen?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1);pen=true;cur.push([x(i),y(v)]);});
  if(cur.length)segs.push(cur);
  const area=segs.filter(sg=>sg.length>1).map(sg=>'M'+sg[0][0].toFixed(1)+','+y(50)+sg.map(p=>'L'+p[0].toFixed(1)+','+p[1].toFixed(1)).join('')+'L'+sg[sg.length-1][0].toFixed(1)+','+y(50)+'Z').join('');
  let g='';
  [0,50,100].forEach(v=>{g+=`<line x1="${L}" x2="${L+pw}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="${v===50?1.4:.8}" ${v===50?'':'stroke-dasharray="2 3"'}/>`;g+=`<text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`;});
  if(last){let px=-99;dates.forEach((dt,i)=>{if(i===0)return;const mm=dt.slice(5,7),pm=dates[i-1].slice(5,7);if(mm!==pm&&x(i)-px>(m?26:34)&&x(i)<L+pw-10){px=x(i);g+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">${+mm}월</text>`;}});}
  let lv=null;for(let i=arr.length-1;i>=0;i--) if(arr[i]!=null){lv=arr[i];break;}
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label} 1년 흐름">
   <defs><clipPath id="${id}u"><rect x="0" y="0" width="${W}" height="${y(50)}"/></clipPath><clipPath id="${id}d"><rect x="0" y="${y(50)}" width="${W}" height="${H}"/></clipPath></defs>${g}
   <path d="${area}" fill="var(--pos)" opacity=".18" clip-path="url(#${id}u)"/><path d="${area}" fill="var(--neg)" opacity=".18" clip-path="url(#${id}d)"/>
   <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
   <text class="lb" x="${L}" y="13" style="fill:${tc}">${label}</text>
   ${lv!=null?`<text class="lb" x="${L+pw+6}" y="${Math.min(Math.max(y(lv)+4,T+10),T+ph)}" style="fill:${tc}">${lv.toFixed(0)}</text>`:''}</svg>`;
}
function leadersHTML(r){
  const L=(D.LD[S.w]||{})[r.m]||{}, LR=(D.LR[S.w]||{})[r.m]||{}; let h='';
  OS.concat(['KR']).forEach(cc=>{
    const A=L[cc]; if(!A||!A.length) return;
    const c=r.c[cc];
    h+=`<div><div class="cc">${fl(cc)} ${nm(cc)}${c?` <span class="na">${c.r}/${c.n}위${c.k?' · '+c.k+'종목':''}</span>`:''}${c&&c.cf?` <span class="chip"><span class="mk"></span> 1위 빼면 ${c.e1?c.e1+'위':'상위 1/4 안팎 바뀜'}</span>`:''}</div>`;
    h+='<div class="co hd"><span>회사</span><span>비중</span><span></span><span>기여</span></div>';
    A.forEach(x=>{const w=x[1]||0;h+=`<div class="co"><span title="${esc(x[0])}">${esc(x[0])}</span><span class="bar" title="섹터 안 시총 비중"><i style="width:${Math.min(100,w)}%"></i></span><span class="num">${w.toFixed(0)}%</span><span title="비중 × (회사 − 지역) %p">${sgn(x[2],'%p',1)}</span></div>`;});
    const rr=LR[cc]; if(rr&&rr[0]) h+=`<div class="co rest"><span>나머지 ${rr[0]}곳</span><span class="bar"><i style="width:${Math.min(100,rr[1]||0)}%"></i></span><span class="num">${(rr[1]||0).toFixed(0)}%</span><span>${sgn(rr[2],'%p',1)}</span></div>`;
    if(c&&c.x!=null) h+=`<div class="co rest"><span>합 = 섹터 초과수익</span><span></span><span></span><span>${sgn(c.x,'%p',1)}</span></div>`;
    h+='</div>';
  });
  return h||'<p class="na">대장 회사 자료 없음</p>';
}
function tagsHTML(r){
  if(!TG) return '';
  return (TG.M[r.m]||[]).map(t=>{const I=TG.I[t[0]]||{}, tt=`우리 산업 ${t[0]} · 종목 겹침 비중 ${t[1]}% · 참고 표시(계산은 공통 분류)`;
    return I.u?`<a class="xtg" href="${esc(I.u)}" target="_blank" rel="noopener" title="${esc(tt)} · 산업의 이해 열기">${esc(t[0])}</a>`:`<span class="xtg" title="${esc(tt)}">${esc(t[0])}</span>`;}).join('');
}
function oursHTML(r){
  if(!TG) return '';
  const L=TG.M[r.m]||[]; if(!L.length) return '';
  const pc=v=>v==null?'–':v+'%';
  let h=`<div class="xours"><h4>우리 산업 <span class="na">종목 겹침 시총 비중으로 붙인 참고 이름표 · 점수 계산은 공통 분류</span></h4><div class="xol">`;
  L.forEach(t=>{const I=TG.I[t[0]]||{}, c=I.c;
    let cmp;
    if(!c) cmp='<span class="na">자료 없음</span>';
    else cmp=`해외 점수 ${c.os!=null?`<b class="num">${c.os.toFixed(0)}</b> <span class="na">${c.osr}/${TG.N}위</span>`:'<span class="na">없음(지역 부족)</span>'} · 한국 ${c.kr!=null?`<b class="num">${c.kr}/${c.krn}</b>위`:'<span class="na">없음</span>'}`;
    h+=`<div class="xo"><div class="t"><b>${esc(t[0])}</b> <span class="num">${t[1]}%</span> <span class="na">한국 ${pc(t[2])} · 해외 ${pc(t[3])}</span></div>
     <div class="xa">${I.u?`<a href="${esc(I.u)}" target="_blank" rel="noopener">산업의 이해 ${esc(t[0])}</a>`:'<span class="na">산업의 이해 페이지 없음</span>'}${I.ld?`<span>한국 시총 ${I.ld[2]}위 <a href="${esc(I.ld[1])}" target="_blank" rel="noopener">${esc(I.ld[0])} 기업분석</a></span>`:''}</div>
     <div class="xc"><span class="lbl">비교용</span> 우리 분류로 계산(21거래일${TG.asof?' · '+esc(TG.asof):''}): ${cmp}</div></div>`;});
  h+='</div>';
  const X=TG.X[r.m]||[]; if(X.length) h+=`<div class="na xx">그 밖 겹침(5% 이상): ${X.map(x=>esc(x[0])+' '+x[1]+'%').join(' · ')}</div>`;
  return h+'</div>';
}
function detailHTML(r){
  const s=D.S[r.m]||{}, H=D.H;
  const etf=(s.etf||[]).length?s.etf.map(e=>`${esc(e[0])} ${sgn(e[1])}`).join(' · '):'<span class="na">전용 ETF 없음(대분류 값은 쓰지 않음)</span>';
  const tw=s.tw!=null?`${sgn(s.tw,'%',2)}${s.twin?' <span class="chip in">들어옴</span> <span class="na">대만 섹터 안 상위 1/4</span>':''}`:'<span class="na">대만에 섹터 없음</span>';
  const krl=(s.krl||[]).length?`<div class="krl"><h4>${fl('KR')} 한국 회사 보기 <span class="na">기업분석 사이트에 있는 것만</span></h4>${s.krl.map(k=>`<div class="it"><b>${esc(k[0])}</b>${k[2].map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div>`).join('')}</div>`:'';
  return `<div class="detail"><div class="dgrid"><div><h4>${esc(r.m)} · 1년 흐름 <span class="na">21거래일 순위, 매주 · 100 = 1등, 50 = 중간</span></h4>
   ${panelSVG(H.o[r.m],'해외 점수','var(--line-os)',H.d,false)}${panelSVG(H.k[r.m],'한국 순위(백분위)','var(--line-kr)',H.d,true)}</div>
   <div><h4>대장 회사 <span class="na">섹터 시총 비중 순 · 기여 = 비중 × (회사 − 지역 전체) %p · ${S.w}거래일</span></h4><div class="ld">${leadersHTML(r)}</div></div></div>
   <div class="mo3"><div><div class="t">대만 외국인+투신 21일 <span class="lbl">관찰(10개월)</span></div>${tw}</div>
    <div><div class="t">미국 ETF 순설정 21일 <span class="lbl">동시 흔적·시험 전</span></div>${etf}</div>
    <div><div class="t">해외 이익 수정 3개월 <span class="lbl">동시 흔적·시험 전</span></div>${s.oc!=null?sgn(s.oc):'<span class="na">자료 준비 중</span>'}</div></div>${oursHTML(r)}${krl}</div>`;
}
function render(keepFocus){
  const app=document.getElementById('app');
  app.innerHTML=sumHTML()+legendHTML()+fltHTML()+tableHTML();
  document.getElementById('per').innerHTML=topHTML();
  const V=view(), sc=V.filter(r=>r.os!=null).length, ns=V.length-sc, NN=D.W[S.w].N||rows().filter(r=>r.os!=null).length;
  document.getElementById('fcn').textContent=(S.q||S.mj||S.ind)?`점수 계산 섹터 ${NN}개 중 ${sc}개 표시${ns?` · 지역 부족 ${ns}개`:''}`:`점수 계산 섹터 ${NN}개${ns?` · 지역 부족 ${ns}개(맨 아래)`:''}`;
  bind();
  if(keepFocus==='fq'){const i=document.getElementById('fq');i.focus();i.setSelectionRange(i.value.length,i.value.length);}
}
function setURL(){
  const p=new URLSearchParams(location.search);
  S.w==='21'?p.delete('w'):p.set('w',S.w); S.sort==='os'?p.delete('sort'):p.set('sort',S.sort);
  S.tab==='sum'?p.delete('tab'):p.set('tab',S.tab); p.delete('open'); S.ind?p.set('ind',S.ind):p.delete('ind');
  const s=p.toString(); history.replaceState(null,'',location.pathname+(s?'?'+s:''));
}
function toggle(m,scroll){
  S.open=S.open===m?null:m; render();
  const t=document.querySelector(`tr.row[data-mid="${CSS.escape(m)}"]`);
  if(t){t.focus({preventScroll:true}); if(scroll) t.scrollIntoView({block:'start',behavior:'auto'});}
}
function bind(){
  document.querySelectorAll('.seg button[data-w]').forEach(b=>b.onclick=()=>{S.w=b.dataset.w;setURL();render();});
  document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;setURL();render();});
  document.querySelectorAll('button.so').forEach(b=>b.onclick=e=>{e.stopPropagation();S.sort=b.dataset.sort;
    if(mob()){if(OS.includes(S.sort))S.tab=S.tab==='sum'&&S.sort==='US'?'sum':'os';else if(S.sort!=='os'&&S.tab==='os')S.tab='kr';}
    setURL();render();});
  const rs=document.getElementById('srst'); if(rs) rs.onclick=()=>{S.sort='os';setURL();render();};
  const fq=document.getElementById('fq'); fq.oninput=()=>{S.q=fq.value.trim();render('fq');};
  const fm=document.getElementById('fmj'); fm.onchange=()=>{S.mj=fm.value;render();};
  const xc=document.getElementById('xclr'); if(xc) xc.onclick=()=>{S.ind='';setURL();render();};
  const xs=document.getElementById('indsel'); if(xs){xs.value=S.ind; xs.onchange=()=>{S.ind=xs.value;S.open=null;setURL();render();
    if(mob()){const a=document.getElementById('app');if(a)a.scrollIntoView({block:'start'});}};}
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S.q='';S.mj='';S.ind='';S.open=null;setURL();toggle(b.dataset.go,true);});
  document.querySelectorAll('tr.row').forEach(tr=>{
    tr.onclick=e=>{if(e.target.closest('a,button'))return;toggle(tr.dataset.mid);};
    tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(tr.dataset.mid);}};
  });
}
document.querySelectorAll('a[data-open]').forEach(a=>a.onclick=e=>{e.preventDefault();S.q='';S.mj='';S.ind='';S.open=null;setURL();
  const sa=document.querySelector('details.secall');if(sa&&mob())sa.open=false;toggle(a.dataset.open,true);});
render();
if(S.open){const t=document.querySelector(`tr.row[data-mid="${CSS.escape(S.open)}"]`);if(t)t.scrollIntoView({block:'start'});}
})();
