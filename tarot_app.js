// ===== 无忧塔罗 · APP LOGIC =====

// ===== Access Control System =====
// Access codes (base64 encoded for light obfuscation)
const _ACCESS_CODES=[
  'V1ktQTNLNy1NOVgy','V1ktQjhOMi1QNFE3','V1ktQzVSOS1UMUw2',
  'V1ktRDJTNi1XOEoz','V1ktRTdUMy1YNUs5','V1ktRjFVOC1ZMk00',
  'V1ktRzlWNC1aN041','V1ktSDNXMi1BOFA2','V1ktSjZYOS1CMVEz',
  'V1ktSzRZNy1DNVIy','V1ktTDhaMy1EOVM2','V1ktTTJBNS1FN1Qx',
  'V1ktTjdCMS1GM1U4','V1ktUDlDNC1HNlYy','V1ktUTVEOC1IMVc3',
  'V1ktUjFFNi1KM1g5','V1ktUzhGMi1LNFk1','V1ktVDNHNy1MNlox',
  'V1ktVTZIOS1NMkE4','V1ktVjRKMS1ON0Iz'
];
function _decode(s){return atob(s);}
// Generate device fingerprint from browser characteristics
function _getDeviceFP(){
  const c=[
    navigator.userAgent,navigator.language,
    (navigator.languages||[]).join(','),
    window.screen.width+'x'+window.screen.height,
    window.screen.colorDepth,new Date().getTimezoneOffset(),
    window.devicePixelRatio,navigator.platform,
    navigator.hardwareConcurrency||0,navigator.maxTouchPoints||0
  ];
  const raw=c.join('|');
  let h=0;
  for(let i=0;i<raw.length;i++){h=((h<<5)-h)+raw.charCodeAt(i);h=h&h;}
  return Math.abs(h).toString(36)+'_'+raw.length.toString(36);
}
// Check if current device is already activated
function _checkAccess(){
  try{
    const s=localStorage.getItem('wuyou_tarot_access');
    if(!s)return false;
    const d=JSON.parse(s);
    if(d.fp!==_getDeviceFP())return false;
    return true;
  }catch(e){return false;}
}
// Submit access code
function submitAccessCode(){
  const input=document.getElementById('accessCodeInput');
  const msg=document.getElementById('accessMsg');
  const code=input.value.trim().toUpperCase();
  if(!code){msg.textContent='\u2717 \u8BF7\u8F93\u5165\u8BBF\u95EE\u7801';msg.className='ag-msg error';return;}
  const valid=_ACCESS_CODES.some(c=>_decode(c).toUpperCase()===code);
  if(!valid){
    msg.textContent='\u2717 \u8BBF\u95EE\u7801\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5\u540E\u91CD\u8BD5';
    msg.className='ag-msg error';input.value='';return;
  }
  const fp=_getDeviceFP();
  localStorage.setItem('wuyou_tarot_access',JSON.stringify({code:btoa(code),fp:fp,at:new Date().toISOString()}));
  msg.textContent='\u2713 \u9A8C\u8BC1\u6210\u529F\uFF0C\u6B63\u5728\u8FDB\u5165...';
  msg.className='ag-msg success';
  setTimeout(()=>{unlockAccess();},800);
}
function unlockAccess(){
  const gate=document.getElementById('accessGate');
  gate.classList.add('hide');
  setTimeout(()=>{gate.style.display='none';document.getElementById('cover').style.display='flex';},800);
}
// Initialize access check on page load
(function initAccess(){
  if(_checkAccess()){
    document.getElementById('accessGate').style.display='none';
    document.getElementById('cover').style.display='flex';
  }else{
    document.getElementById('accessGate').style.display='flex';
    document.getElementById('cover').style.display='none';
    setTimeout(()=>document.getElementById('accessCodeInput').focus(),500);
    document.getElementById('accessCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')submitAccessCode();});
  }
})();

// --- Cover Page Transition ---
function enterApp(){
  document.getElementById('cover').classList.add('hide');
  setTimeout(()=>{
    document.getElementById('cover').style.display='none';
    document.getElementById('app').style.display='block';
  },1200);
}

// --- Navigation ---
document.querySelectorAll('.nav-item').forEach(item=>{
  item.addEventListener('click',()=>{
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
    document.getElementById('sec-'+item.dataset.sec).classList.add('active');
  });
});

// --- Home ---
function renderHome(){
  // Daily card - pick based on date so it's consistent throughout the day
  const today=new Date();
  const seed=today.getFullYear()*1000+(today.getMonth()+1)*50+today.getDate();
  const dailyCard=TAROT[seed%78];
  const isReversed=seed%3===0;
  const dailyKeyword=isReversed?dailyCard.rk:dailyCard.uk;
  const dailyMeaning=isReversed?dailyCard.r:dailyCard.u;
  const dailyFortune=dailyCard.fortune||'';
  
  document.getElementById('sec-home').innerHTML=`
    <div class="hero">
      <h1>🌟 无忧塔罗 · 韦特塔罗神秘学殿堂</h1>
      <div class="sub">The Sacred Wisdom of Rider-Waite Tarot</div>
      <div class="desc">78张牌完整解读 · 炼金术 · 卡巴拉生命之树 · 占星术 · 四元素 · 灵数学 · 荣格原型<br>经典牌阵 · 案例解析 · 塔罗典籍 · 西方神秘学全体系</div>
    </div>
    <div class="daily-card-section">
      <div class="daily-label">✨ 今日指引牌 ✨</div>
      <div class="daily-card-wrap" onclick="showCard(${dailyCard.id})">
        <div class="dc-icon ${isReversed?'reversed':''}">${dailyCard.ic}</div>
        <div class="dc-info">
          <div class="dc-name">${dailyCard.n} <span style="font-size:0.75em;color:${isReversed?'#e74c3c':'#2ecc71'}">${isReversed?'▼ 逆位':'▲ 正位'}</span></div>
          <div class="dc-en">${dailyCard.e} · ${dailyCard.num}</div>
          <div class="dc-kw">${dailyKeyword}</div>
          <div class="dc-meaning">${dailyMeaning.length>150?dailyMeaning.substring(0,150)+'...':dailyMeaning}</div>
          <div class="dc-fortune">🌟 ${dailyFortune}</div>
          <div class="dc-hint">💡 点击查看完整解读</div>
        </div>
      </div>
    </div>
    <div class="feature-grid">
      ${[
        {ic:'🃏',t:'78张牌完整解读',d:'大阿卡纳22张+小阿卡纳56张，每张包含韦特画面详解、正逆位牌意、运势/爱情/事业/财运/家庭/学业/寻物/性格/健康九大角度解读、时间阴阳属性、黄道星座宫位对应',sec:'cards'},
        {ic:'🔮',t:'经典牌阵系统',d:'单张指引、三张时序、凯尔特十字、马蹄铁、关系牌阵、四季牌阵、二选一牌阵、年运牌阵、爱情十字架牌阵，附逻辑说明与抽牌模拟',sec:'spreads'},
        {ic:'📜',t:'神秘学知识库',d:'炼金术大业、卡巴拉生命之树22路径、占星术行星星座、四元素体系、灵数学、塔罗结构、阴阳学说、荣格原型，揭开塔罗背后完整知识体系',sec:'knowledge'},
        {ic:'📚',t:'塔罗典籍与结构',d:'《其实你已经很塔罗了》《78度的智慧》《荣格与塔罗原型旅程》等经典著作推荐，以及塔罗78张牌的完整结构解析',sec:'books'},
        {ic:'📖',t:'经典案例解析',d:'爱情、事业、自我探索三类实战案例，从抽牌到解读的完整思路，学会将牌意串联成有逻辑的叙事',sec:'cases'}
      ].map(f=>`<div class="feature-card" onclick="goTo('${f.sec}')">
        <div class="fc-bg">${f.ic}</div>
        <div class="fc-icon">${f.ic}</div>
        <h3>${f.t}</h3><p>${f.d}</p></div>`).join('')}
    </div>`;
}
function goTo(sec){document.querySelector('.nav-item[data-sec="'+sec+'"]').click();}

// --- Cards ---
let currentFilter='all';
function renderFilters(){
  const filters=[{id:'all',n:'全部'},{id:'major',n:'大阿卡纳'},{id:'wands',n:'权杖 🔥'},{id:'cups',n:'圣杯 💧'},{id:'swords',n:'宝剑 🌬️'},{id:'pentacles',n:'星币 ⭐'}];
  document.getElementById('filterBar').innerHTML=filters.map(f=>`<div class="filter-btn${f.id==='all'?' active':''}" onclick="filterCards('${f.id}',this)">${f.n}</div>`).join('')+`<input class="search-box" type="text" placeholder="搜索牌名..." oninput="searchCards(this.value)">`;
}
function filterCards(f,el){currentFilter=f;document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));el.classList.add('active');renderCards();}
function searchCards(q){renderCards(q.toLowerCase());}
function renderCards(search){
  const filtered=TAROT.filter(c=>{const matchF=currentFilter==='all'||c.s===currentFilter;const matchS=!search||c.n.toLowerCase().includes(search)||c.e.toLowerCase().includes(search);return matchF&&matchS;});
  document.getElementById('cardGrid').innerHTML=filtered.map(c=>`<div class="tarot-card ${c.s}" onclick="showCard(${c.id})"><div class="tc-num">${c.num}</div><div class="tc-icon">${c.ic}</div><div class="tc-name">${c.n}</div><div class="tc-en">${c.e}</div></div>`).join('');
}

function showCard(id){
  const c=TAROT[id];
  // Determine yin/yang class
  const yinYangClass = c.yinYang && c.yinYang.indexOf('阳')>=0 && c.yinYang.indexOf('阴')<0 ? 'yang' : (c.yinYang && c.yinYang.indexOf('阴')>=0 && c.yinYang.indexOf('阳')<0 ? 'yin' : 'yin');
  const isBalance = c.yinYang && c.yinYang.indexOf('阳')>=0 && c.yinYang.indexOf('阴')>=0;

  document.getElementById('modalContent').innerHTML=`
    <div class="modal-header">
      <div class="modal-close" onclick="closeModal()">✕</div>
      <div class="mh-icon">${c.ic}</div>
      <h2>${c.n}</h2>
      <div class="mh-en">${c.e} · ${c.num}</div>
      <div class="mh-tags">
        <span class="mh-tag">${c.ast}</span>
        <span class="mh-tag">${c.el}元素</span>
        <span class="mh-tag">${c.num2}</span>
      </div>
      <div class="attr-bar">
        ${c.time?`<span class="attr-chip time">⏰ ${c.time}</span>`:''}
        ${c.yinYang?`<span class="attr-chip ${isBalance?'yin':yinYangClass}">☯ ${c.yinYang}</span>`:''}
        ${c.zodiac?`<span class="attr-chip zodiac">♈ ${c.zodiac}</span>`:''}
      </div>
    </div>
    <div class="modal-body">
      <div class="mb-section">
        <h3>🖼️ 韦特画面详解</h3>
        <p>${c.img}</p>
      </div>
      <div class="mb-section">
        <h3>⚖️ 正位与逆位</h3>
        <div class="mb-meaning">
          <div class="meaning-box meaning-up">
            <h4>▲ 正位</h4>
            <div class="kw">${c.uk}</div>
            <p>${c.u}</p>
          </div>
          <div class="meaning-box meaning-rev">
            <h4>▼ 逆位</h4>
            <div class="kw">${c.rk}</div>
            <p>${c.r}</p>
          </div>
        </div>
      </div>
      <div class="mb-section">
        <h3>🔮 多角度牌意</h3>
        <div class="aspect-grid">
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💕</span><span class="ab-title">爱情（正位）</span></div><div class="ab-content">${c.love||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💔</span><span class="ab-title">爱情（逆位）</span></div><div class="ab-content">${c.loveR||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💼</span><span class="ab-title">事业（正位）</span></div><div class="ab-content">${c.career||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">📉</span><span class="ab-title">事业（逆位）</span></div><div class="ab-content">${c.careerR||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💰</span><span class="ab-title">财运（正位）</span></div><div class="ab-content">${c.wealth||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💸</span><span class="ab-title">财运（逆位）</span></div><div class="ab-content">${c.wealthR||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">🏠</span><span class="ab-title">家庭</span></div><div class="ab-content">${c.family||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">📚</span><span class="ab-title">学业</span></div><div class="ab-content">${c.edu||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">🔍</span><span class="ab-title">寻物</span></div><div class="ab-content">${c.lost||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">🎭</span><span class="ab-title">性格</span></div><div class="ab-content">${c.personality||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">🌟</span><span class="ab-title">运势</span></div><div class="ab-content">${c.fortune||'—'}</div></div>
          <div class="aspect-box"><div class="ab-header"><span class="ab-icon">💊</span><span class="ab-title">健康</span></div><div class="ab-content">${c.health||'—'}</div></div>
        </div>
      </div>
      <div class="mb-section">
        <h3>✦ 关键象征符号</h3>
        <ul class="symbol-list">${c.sym.map(s=>`<li>${s}</li>`).join('')}</ul>
      </div>
      <div class="mb-section">
        <h3>🔗 神秘学对应</h3>
        <div class="corr-grid">
          <div class="corr-item"><div class="ci-label">占星</div><div class="ci-value">${c.ast}</div></div>
          <div class="corr-item"><div class="ci-label">元素</div><div class="ci-value">${c.el}</div></div>
          <div class="corr-item"><div class="ci-label">灵数</div><div class="ci-value">${c.num2}</div></div>
          <div class="corr-item"><div class="ci-label">卡巴拉</div><div class="ci-value" style="font-size:0.72em">${c.kab}</div></div>
          <div class="corr-item"><div class="ci-label">炼金术</div><div class="ci-value" style="font-size:0.72em">${c.alc}</div></div>
        </div>
      </div>
      <div class="mb-section">
        <h3>📖 神话与原型</h3>
        <p>${c.myth}</p>
      </div>
    </div>`;
  document.getElementById('cardModal').classList.add('show');
}
function closeModal(){document.getElementById('cardModal').classList.remove('show');}
document.getElementById('cardModal').addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal();});

// --- Spreads ---
let currentSpread=0;let drawnCards=[];let cardReversals=[]; // cardReversals stores reversal state per position
function renderSpreadSelector(){
  document.getElementById('spreadSelector').innerHTML=SPREADS.map((s,i)=>`<div class="spread-option${i===0?' active':''}" onclick="selectSpread(${i})"><h3>${s.n}</h3><div class="so-cards">${s.cards}张牌</div>${s.tag?`<span class="so-tag">${s.tag}</span>`:''}<div class="so-desc">${s.desc}</div></div>`).join('');
  selectSpread(0);
}
function selectSpread(i){
  currentSpread=i;drawnCards=[];cardReversals=[];
  document.querySelectorAll('.spread-option').forEach((o,j)=>o.classList.toggle('active',j===i));
  const s=SPREADS[i];
  document.getElementById('spreadArea').innerHTML=`<div class="spread-layout">
    <div class="spread-positions">${s.positions.map((p,j)=>`<div class="spread-pos"><div class="sp-card" id="pos-${j}" onclick="drawOne(${j})"><span class="sp-num">${j+1}</span><span class="sp-icon">🃏</span></div><div class="sp-label">${p}</div></div>`).join('')}</div>
    <button class="draw-btn" onclick="drawAll()">🔮 抽牌占卜</button>
    ${s.logic?`<p style="text-align:center;color:var(--text-d);font-size:0.85em;margin-top:12px;max-width:600px;margin-left:auto;margin-right:auto">${s.logic}</p>`:''}
    <div class="spread-result" id="spreadResult"></div></div>`;
}
function drawOne(pos){
  if(drawnCards[pos]!==undefined)return;
  const s=SPREADS[currentSpread];
  let available=TAROT.map((c,i)=>i).filter(i=>!drawnCards.includes(i));
  if(available.length===0)return;
  const pick=available[Math.floor(Math.random()*available.length)];
  drawnCards[pos]=pick;
  cardReversals[pos]=Math.random()<0.35; // Store reversal state
  const c=TAROT[pick];
  const el=document.getElementById('pos-'+pos);
  el.classList.add('drawn');
  el.innerHTML=`<span class="sp-num">${pos+1}</span><span class="sp-icon">${c.ic}</span>`;
  if(drawnCards.filter(x=>x!==undefined).length===s.cards)showSpreadResult();
}
function drawAll(){
  const s=SPREADS[currentSpread];
  if(drawnCards.filter(x=>x!==undefined).length===s.cards){showSpreadResult();return;}
  drawnCards=[];cardReversals=[];
  // Shuffle animation for ritual feel
  const overlay=document.createElement('div');
  overlay.className='shuffle-overlay';
  overlay.id='shuffleOverlay';
  const shuffleCardsIcons=['🃏','🪄','🔥','💧','🗡️','⭐','🌙','☀️','🦁','🤸','💀','⚗️'];
  const picked=[];for(let i=0;i<7;i++)picked.push(shuffleCardsIcons[Math.floor(Math.random()*shuffleCardsIcons.length)]);
  overlay.innerHTML=`<div class="shuffle-container">
    <div class="shuffle-cards-row">${picked.map(ic=>`<div class="shuffle-mini-card">${ic}</div>`).join('')}</div>
    <div class="shuffle-text">✨ 洗牌中 · 静心等待 ✨</div>
    <div class="shuffle-progress"><div class="shuffle-progress-bar" id="shuffleBar"></div></div>
  </div>`;
  document.body.appendChild(overlay);
  // Animate progress bar
  const bar=document.getElementById('shuffleBar');
  let prog=0;
  const progTimer=setInterval(()=>{prog+=10;bar.style.width=prog+'%';},250);
  // After 2.5s, do the actual draw
  setTimeout(()=>{
    clearInterval(progTimer);
    overlay.remove();
    for(let j=0;j<s.cards;j++)drawOne(j);
  },2500);
}
function showSpreadResult(){
  const s=SPREADS[currentSpread];
  document.getElementById('spreadResult').innerHTML='<h3 style="color:var(--gold);margin-bottom:12px">🃏 抽牌结果与解读</h3>'+
    drawnCards.map((cardId,j)=>{
      const c=TAROT[cardId];
      const isReversed=cardReversals[j];
      const keyword=isReversed?c.rk:c.uk;
      const meaning=isReversed?c.r:c.u;
      const revStyle=isReversed?'transform:rotate(180deg);filter:brightness(0.7)':'';
      const revColor=isReversed?'#e74c3c':'#2ecc71';
      const revLabel=isReversed?'▼ 逆位':'▲ 正位';
      return `<div class="result-card" style="cursor:pointer" onclick="showCard(${cardId})">
        <div class="rc-icon" style="${revStyle}">${c.ic}</div>
        <div class="rc-body">
          <div class="rc-pos">位置${j+1}: ${s.positions[j]}</div>
          <div class="rc-name">${c.n} (${c.e}) <span style="font-size:0.8em;color:${revColor}">${revLabel}</span></div>
          <div class="rc-meaning"><strong>关键词:</strong> ${keyword}<br><strong>解读:</strong> ${meaning.length>200?meaning.substring(0,200)+'...':meaning}<br><strong>运势:</strong> ${c.fortune||'—'}</div>
          <div style="margin-top:6px;font-size:0.75em;color:var(--gold-d);font-style:italic">💡 点击查看完整牌意</div>
        </div>
      </div>`;
    }).join('')+
    `<div style="text-align:center;margin-top:16px"><button class="draw-btn" onclick="selectSpread(${currentSpread})" style="font-size:0.9em;padding:8px 24px">🔄 重新抽牌</button></div>`;
}

// --- Knowledge Base ---
// Related tarot cards for each knowledge entry
const KB_RELATED_CARDS={
  alchemy:[0,1,13,14,15,17,18,19,20,21],
  kabbalah:[0,1,2,3,4,5,6,7,8,9,10,21],
  astrology:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],
  elements:[2,3,4,7,17,21],
  numerology:[0,1,2,3,4,5,6,7,8,9,10],
  tarotstructure:[0,1,2,3,4,21],
  yinYang:[0,2,4,7,12,16,17,18,19,21],
  jung:[0,1,2,3,4,9,15,16,19,21]
};
function renderKB(){
  document.getElementById('kbGrid').style.display='grid';
  document.getElementById('kbGrid').innerHTML=KNOWLEDGE.map(k=>`<div class="kb-card" onclick="showKB('${k.id}')"><div class="kb-icon">${k.ic}</div><h3>${k.n}</h3><div class="kb-en">${k.en}</div><p>${k.desc}</p></div>`).join('');
  document.getElementById('kbDetail').innerHTML='';
}
function showKB(id){
  const k=KNOWLEDGE.find(x=>x.id===id);
  let html=`<div class="kb-detail show"><h2>${k.ic} ${k.n}</h2><div class="kb-sub">${k.en}</div>`;
  k.sections.forEach(sec=>{
    html+=`<h3>${sec.h}</h3>`;
    if(sec.p)html+=`<p>${sec.p.replace(/\n/g,'<br>')}</p>`;
    if(sec.table){html+=`<table class="kb-table">`;sec.table.forEach((row,i)=>{html+='<tr>'+row.map((cell,j)=>(i===0?'<th>':'<td>')+cell+(i===0?'</th>':'</td>')).join('')+'</tr>';});html+=`</table>`;}
    if(sec.elements){html+=`<div class="element-grid">`;sec.elements.forEach(e=>{html+=`<div class="el-box ${e.el}"><div class="eb-icon">${e.ic}</div><div class="eb-name">${e.n}</div><div class="eb-desc">${e.desc}</div></div>`;});html+=`</div>`;}
  });
  // Related tarot cards section
  const relatedIds=KB_RELATED_CARDS[id]||[];
  if(relatedIds.length>0){
    html+=`<h3>🃏 相关塔罗牌</h3><p style="font-size:0.82em;color:var(--text-dd);margin-bottom:10px">点击牌面图标查看完整解读</p>`;
    html+=`<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px">`;
    relatedIds.forEach(cid=>{
      const c=TAROT[cid];
      html+=`<div style="background:var(--bg3);border:1px solid rgba(212,175,55,0.15);border-radius:10px;padding:10px;width:80px;text-align:center;cursor:pointer;transition:all .3s" onmouseover="this.style.borderColor='var(--gold)';this.style.transform='translateY(-3px)'" onmouseout="this.style.borderColor='rgba(212,175,55,0.15)';this.style.transform=''" onclick="closeKBDetail(${cid})">`;
      html+=`<div style="font-size:1.8em">${c.ic}</div><div style="font-size:0.78em;color:var(--gold-l);font-weight:bold;margin-top:4px">${c.n}</div><div style="font-size:0.6em;color:var(--text-dd)">${c.num}</div>`;
      html+=`</div>`;
    });
    html+=`</div>`;
  }
  html+=`<button class="kb-back" onclick="renderKB()">← 返回知识库</button></div>`;
  document.getElementById('kbGrid').style.display='none';
  document.getElementById('kbDetail').innerHTML=html;
}
function closeKBDetail(cardId){
  document.getElementById('kbDetail').innerHTML='';
  document.getElementById('kbGrid').style.display='grid';
  showCard(cardId);
}

// --- Books ---
function renderBooks(){
  let html=`<div class="books-intro">📚 塔罗典籍是理解塔罗深层智慧的钥匙。以下书籍涵盖了从入门到精通、从实战到理论的完整学习路径。参考作者包括 Paul Fenton-Smith、Rachel Pollack、Joan Bunning、Sallie Nichols 等塔罗与心理学领域的大师。同时附上塔罗78张牌的完整结构解析，帮助你系统理解韦特塔罗的设计哲学。</div>`;
  html+=`<div class="book-grid">`;
  BOOKS.forEach(b=>{
    html+=`<div class="book-card">
      <div class="bc-icon">${b.ic}</div>
      <h3>${b.n}</h3>
      <div class="bc-author">作者: ${b.author}</div>
      <div class="bc-desc">${b.desc}</div>
      <div class="bc-pts">${b.pts.map(p=>`<div class="bc-pt">${p}</div>`).join('')}</div>
    </div>`;
  });
  html+=`</div>`;
  // Tarot structure summary
  html+=`<div class="structure-section">
    <h3>🃏 塔罗78张牌完整结构</h3>
    <p>标准韦特塔罗共<strong style="color:var(--gold-l)">78张牌</strong>，由<strong style="color:var(--gold-l)">22张大阿卡纳</strong>(Major Arcana)和<strong style="color:var(--gold-l)">56张小阿卡纳</strong>(Minor Arcana)组成。</p>
    <p><strong style="color:var(--gold-l)">大阿卡纳（0-21）</strong>：代表灵魂旅程的22个阶段，从愚者(0)的纯真起点到世界(21)的圆满终点。每张大阿卡纳对应卡巴拉生命之树的22条路径、希伯来字母表的22个字母和一个炼金术阶段。分为三个序列：1-7意识层面（外在征服），8-14潜意识层面（内在探索），15-21超意识层面（灵性超越）。</p>
    <p><strong style="color:var(--gold-l)">小阿卡纳（56张）</strong>：分为四个花色，每个花色14张：</p>
    <p>🔥 <strong style="color:var(--fire)">权杖 Wands</strong>（火元素）— 意志与行动，对应白羊/狮子/射手<br>
    💧 <strong style="color:var(--water)">圣杯 Cups</strong>（水元素）— 情感与关系，对应巨蟹/天蝎/双鱼<br>
    🌬️ <strong style="color:var(--air)">宝剑 Swords</strong>（风元素）— 思维与冲突，对应双子/天秤/水瓶<br>
    ⭐ <strong style="color:var(--earth)">星币 Pentacles</strong>（土元素）— 物质与现实，对应金牛/处女/摩羯</p>
    <p>每个花色包含：<strong>数字牌(Ace到10)</strong>共10张——代表该元素的10个发展阶段；<strong>宫廷牌(侍从/骑士/王后/国王)</strong>共4张——代表该元素在四个卡巴拉世界中的显化。宫廷牌也代表人物类型：国王=成熟男性，王后=成熟女性，骑士=年轻男性，侍从=年轻人/小孩。</p>
  </div>`;
  document.getElementById('booksContent').innerHTML=html;
}

// --- Cases ---
function renderCases(){
  document.getElementById('caseGrid').style.display='grid';
  document.getElementById('caseGrid').innerHTML=CASES.map(c=>`<div class="case-card" onclick="showCase(${c.id})"><span class="cc-tag ${c.type}">${c.tag}</span><h3>${c.title}</h3><p>${c.q}</p></div>`).join('');
  document.getElementById('caseDetail').innerHTML='';
}
function showCase(id){
  const c=CASES.find(x=>x.id===id);
  let html=`<div class="case-detail show"><h2>${c.title}</h2><div class="cd-sub">${c.q}</div><div class="case-cards">`;
  c.cards.forEach(card=>{html+=`<div class="case-card-item"><div class="cci-icon">${card.icon}</div><div class="cci-name">${card.name}</div><div class="cci-pos">${card.pos}</div></div>`;});
  html+=`</div>`;
  c.analysis.forEach(a=>{html+=`<h3>${a.h}</h3><p>${a.p}</p>`;});
  html+=`<button class="case-back" onclick="renderCases()">← 返回案例列表</button></div>`;
  document.getElementById('caseGrid').style.display='none';
  document.getElementById('caseDetail').innerHTML=html;
}

// --- Init ---
renderHome();renderFilters();renderCards();renderSpreadSelector();renderKB();renderBooks();renderCases();