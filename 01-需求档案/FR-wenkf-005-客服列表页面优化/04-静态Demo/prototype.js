// FR-wenkf-005 list extension. The original detail and XLSX writer remain reusable.
const presets=['全部','今日','昨日','近7天','近一月','自定义'];
const listLabels=['接待总数','评价总数','满意率','好评 · 4—5星','中评 · 3星','差评 · 1—2星','创建工单数','处理中工单数','已完结工单数'];
const listKeys=keys.flatMap(k=>k==='ratings'?[k,'satisfaction']:[k]);
const L={preset:'全部',from:START,to:TODAY,editing:false,draftFrom:START,draftTo:TODAY,error:'',filter:'全部客服',search:'',loading:false,failure:'',asof:stamp(),org:0,scene:'overview',scroll:0,scrollX:0,focusIndex:0,token:0};
const orgName=()=>L.org?'右豹 · 华东':'右豹';
let permissions=true, targetAvailable=true,capacityFail=false;
const afterDays=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const sampleLedger={
 sessions:[{id:'cross',participants:[{agent:0,date:'2026-11-30'},{agent:1,date:'2026-12-01'},{agent:0,date:'2026-12-01'}]},...Array.from({length:9},(_,i)=>({id:'B-'+i,participants:[{agent:1,date:'2026-12-01'}]}))],
 ratings:[{id:'cross-r',agent:0,date:'2026-12-01',stars:5},...Array.from({length:9},(_,i)=>({id:'B-r-'+i,agent:1,date:'2026-12-01',stars:2}))],
 tickets:[{id:'W',date:'2026-11-01',creator:0,handled:[0,1,0],handler:1,status:'closed'}]
};
const ledgers=[0,1].map(org=>{
 const sessions=[],ratings=[],tickets=[];
 // Each session has an explicit first-contact date per participating agent.
 days.forEach((date,d)=>{
  if(d===0)return;
  [0,1,5,6].forEach(i=>{
   const count=20+(d*13+i*9+org*17)%58;
   for(let j=0;j<count;j++){
    const id=`o${org}-s${d}-${i}-${j}`,participants=[{agent:i,date}];
    const transfer=j===0&&i===0;
    if(transfer)participants.push({agent:1,date});
    sessions.push({id,participants});
    if(j%8===0){const good=j%24!==16,neutral=!good&&d%2===0;ratings.push({id:id+'-r',agent:transfer?1:i,date,stars:good?5:neutral?3:2});}
   }
   const ticketCount=2+(d+i+org)%4;
   for(let j=0;j<ticketCount;j++){
    const transferred=j===0,handler=transferred?(i===0?1:0):i;
    const status=d>28&&j===1?'processing':d>30&&j===2?'waiting':'closed';
    tickets.push({id:`o${org}-t${d}-${i}-${j}`,date,creator:i,handled:transferred?[...new Set([i,handler])]:[i],handler,status});
   }
  });
 });
 // Explicit cross-day transfer and ticket sample from the PRD.
 sessions.push({id:`o${org}-cross`,participants:[{agent:0,date:'2026-11-30'},{agent:1,date:'2026-12-01'}]});
 ratings.push({id:`o${org}-cross-r`,agent:0,date:'2026-12-01',stars:5});
 tickets.push({id:`o${org}-W`,date:'2026-11-01',creator:0,handled:[0,1],handler:1,status:'closed'});
 return{sessions,ratings,tickets};
});
function loadData(){
 const rows=users.map(()=>days.map(date=>({date,...Object.fromEntries(keys.map(k=>[k,0]))})));
 const row=(i,date)=>rows[i].find(r=>r.date===date);
 const ledger=L.scene==='statistics'?sampleLedger:ledgers[L.org];
 ledger.sessions.forEach(s=>{const counted=new Set();s.participants.forEach(p=>{if(!counted.has(p.agent)){row(p.agent,p.date).sessions++;counted.add(p.agent);}});});
 ledger.ratings.forEach(r=>{const x=row(r.agent,r.date);x.ratings++;x[r.stars>=4?'good':r.stars===3?'neutral':'bad']++;});
 ledger.tickets.forEach(t=>{row(t.creator,t.date).created++;if(t.status==='processing')row(t.handler,t.date).processing++;if(t.status==='closed')[...new Set(t.handled)].forEach(i=>row(i,t.date).closed++);});
 data.splice(0,data.length,...rows);
}
loadData();
function visibleUsers(){return users.map((u,i)=>({...u,i})).filter(u=>(L.filter==='全部客服'||L.filter==='接待中'&&u.active||L.filter==='离开'&&!u.active)&&(u.name.toLowerCase().includes(L.search.toLowerCase())||u.id.toLowerCase().includes(L.search.toLowerCase())));}
function rowTotal(i){return sum(data[i].filter(r=>r.date>=L.from&&r.date<=L.to));}
function rangeText(){return `${L.from} 至 ${L.to}（含首尾日）`;}
function listNumber(value){return L.loading?'<span class="skeleton" aria-label="数据加载中"></span>':fmt(value);}
function infoButton(text,label){return `<button class="info-icon" data-info="${escape(text)}" aria-label="${escape(label)}说明">i</button>`;}
function rules(){return `<p class="summary-foot">所选范围累计；数量按匹配客服相加，不限当前页。</p><div class="notice"><span class="symbol">ⓘ</span><span>接待按开始接待日期、评价按提交日期、工单按创建日期统计。工单为统计截至时间的当前状态，不代表历史日末状态。</span></div><details class="rules"><summary>统计口径说明</summary><ul><li>接待按会话次数，同一客服对同一会话只计1次；转接为每位实际接待客服各计1次，转回不重复。评价按提交日归最后接待客服。</li><li>转接会话、多人经手已完结工单分别计入各客服；汇总代表客服工作量，不是组织去重数量。</li><li>创建工单仅统计本人创建，创建不代表经手；处理中仅含已接取且当前仍由本人处理，不含待接取或已转交。</li><li>已完结统计曾实际接取经手、当前已完结的工单；同客服同工单同指标去重，不只计最终完结人。</li><li>创建与状态指标的集合不同，不要求“处理中＋已完结＝创建”。满意率按汇总好评÷汇总评价，不平均各客服百分比。</li></ul></details>`;}
function summary(t,count){return `<section class="panel summary-panel" aria-busy="${L.loading}"><div class="section-head"><h2>所选日期汇总 <span class="sub">${escape(L.preset==='全部'?'全部可统计历史':L.preset)}</span></h2><span class="update">${L.loading?'统计更新中':`统计截至：${L.asof}（北京时间）`}</span></div><div class="metrics"><div class="metric-group"><div class="metric-group-label">接待数据</div><div class="metric-label">累计接待总数 ${infoButton('全部匹配客服在所选范围内的接待会话次数之和；同客服同会话去重，转接各客服分别计数。','累计接待总数')}</div><div class="metric-number" data-summary="sessions">${listNumber(t.sessions)}<small>次</small></div><div class="hint">所选日期范围累计</div></div><div class="metric-group"><div class="metric-group-label">服务评价</div><div class="evaluation-top"><span class="metric-label">评价总数</span><span class="metric-number" data-summary="ratings">${listNumber(t.ratings)}<small>条</small></span></div><div class="evaluation-bottom">${[['好评总数','good','good','4—5星'],['中评总数','neutral','','3星'],['差评总数','bad','bad','1—2星']].map(([label,k,color,stars])=>`<div><div class="metric-label">${label}<small class="hint"> · ${stars}</small></div><div class="mini-num ${color}" data-summary="${k}">${listNumber(t[k])}</div></div>`).join('')}<div class="satisfaction-item"><div class="metric-label">满意率 ${infoButton('汇总好评总数÷汇总评价总数×100%，保留两位小数；无评价显示—，不平均各客服百分比。','满意率')}</div><div class="mini-num" data-summary="satisfaction" ${!t.ratings&&!L.loading?'aria-label="暂无评价"':''}>${L.loading?skeleton():satisfaction(t)}</div></div></div></div><div class="metric-group ticket-group"><div class="metric-group-label">工单数据 · 按工单创建日期统计</div><div class="ticket-metrics">${[['创建工单数','created','本人亲自创建的工单，创建本身不计入经手。'],['处理中工单数','processing','已实际接取、当前仍由本人处理，工单状态为处理中；不含待接取、已转交或已完结。'],['已完结工单数','closed','曾实际接取经手、当前已完结。同客服同工单去重，不同客服分别计数。']].map(([label,k,help])=>`<div><div class="metric-label">${label} ${infoButton(help,label)}</div><div class="metric-number" data-summary="${k}">${listNumber(t[k])}</div></div>`).join('')}</div><div class="ticket-foot">当前状态统计，不代表历史日末快照</div></div></div>${!L.loading&&count&&!t.sessions&&!t.ratings&&!t.created&&!t.processing&&!t.closed?'<div class="result-note">该范围暂无服务数据</div>':''}${rules()}</section>`;}
function listError(){const config={error:['数据加载失败，请重试','查询条件已保留，重试将重新获取汇总和列表。'],expired:['当前统计结果已失效，请刷新数据','汇总与列表将按当前条件统一刷新。'],'data-error':['统计数据暂不可用，请重试','源数据异常，未知数值不作为0或无评价展示。']}[L.failure]||['数据加载失败，请重试','请重试当前查询。'];return `<section class="panel"><div class="error-box" role="alert"><div class="error-symbol">!</div><h3>${config[0]}</h3><p>${config[1]}</p><button class="primary" id="list-retry">${L.failure==='expired'?'刷新数据':'重试'}</button></div></section>`;}
list=function(){
 if(!permissions)return `<div class="shell"><div class="page-heading"><h1>客服列表</h1><span class="org-context">当前组织 · ${orgName()}</span></div><section class="panel"><div class="error-box"><div class="error-symbol">⊘</div><h3>暂无客服列表访问权限</h3><p>当前页面不展示受限统计。请联系管理员确认现有角色权限。</p><button data-placeholder>返回可访问页面</button></div></section></div>`;
 const visible=visibleUsers(),totals=visible.map(u=>rowTotal(u.i)),t=sum(totals),bad=!!L.failure;
 return `<div class="shell"><div class="page-heading"><div><div class="eyebrow">YOU BAO / SERVICE OPERATIONS</div><h1>客服列表</h1></div>${availability()}</div><section class="panel"><div class="toolbar"><div class="segmented" aria-label="统计日期范围">${presets.map(p=>`<button data-list-preset="${p}" aria-pressed="${(L.editing?'自定义':L.preset)===p}" class="${(L.editing?'自定义':L.preset)===p?'active':''}">${p}</button>`).join('')}</div><div class="buttons"><button id="list-refresh-data" ${state.exporting||L.editing||L.loading?'disabled':''}>↻ 刷新数据</button><button class="primary" id="list-export" ${state.exporting||L.editing||L.loading||bad?'disabled':''}>${state.exporting?'<span class="spinner"></span>导出中':'↓ 导出数据'}</button></div></div>${L.editing?`<div class="custom-box"><div class="date-inputs"><label for="list-from">开始日期 <input id="list-from" type="date" min="${START}" max="${TODAY}" value="${L.draftFrom}" aria-describedby="list-date-help list-date-error"></label><span>至</span><label for="list-to">结束日期 <input id="list-to" type="date" min="${START}" max="${TODAY}" value="${L.draftTo}" aria-describedby="list-date-help list-date-error"></label><button id="list-query" class="primary">查询</button><button id="list-cancel">取消</button></div><p class="hint" id="list-date-help">自定义范围最多1年，含首尾日；全部可查看完整历史。</p><p class="form-error" id="list-date-error" role="alert">${escape(L.error)}</p><div class="pending">日期尚未生效，请查询或取消；结果仍使用已生效日期范围。</div></div>`:''}<div class="range-meta"><strong>统计范围：${rangeText()}${L.preset==='近一月'?' · 最近30天含今日':''}</strong><span>${L.loading?'正在查询目标条件':bad?'当前条件统计不可用':'汇总与列表使用同一统计结果'}</span></div><div class="scope"><span class="scope-count">${L.loading?'匹配客服查询中':bad?'匹配客服待查询':`匹配客服${visible.length}位`}</span><span class="scope-chip">当前状态：${escape(L.filter)}</span><span class="scope-chip">姓名／编号：${escape(L.search||'不限')}</span></div>${exportBox()}</section>${bad?listError():summary(t,visible.length)}<section class="panel"><div class="panel-header"><div><h2>客服列表</h2><p>查看本组织的当前状态、容量和所选时间的服务数据。</p></div></div><div class="stat-tabs">${[['全部客服',users.length,''],['接待中',users.filter(u=>u.active).length,'orange'],['在线',0,'green'],['在线 · 不分配',0,'gold'],['离开',users.filter(u=>!u.active).length,'']].map(([label,count,color])=>`<button class="stat-tab ${L.filter===label?'selected':''}" data-list-filter="${label}" aria-pressed="${L.filter===label}">${label==='全部客服'?label:`<span class="pill ${color}"><span class="dot"></span>${label}</span>`}<b>${count}</b></button>`).join('')}</div><div class="search-row"><label for="list-search"><span class="sr-only">按客服姓名或编号筛选</span><input id="list-search" placeholder="按客服姓名或编号筛选" value="${escape(L.search)}"></label><span class="update">当前状态与占用 · ${L.asof.slice(11)}</span></div><div class="table-wrap" id="service-table-scroll" tabindex="0" aria-label="客服数据表，可左右滚动"><table class="service-table"><thead><tr><th>客服</th><th>当前状态</th><th>本组织占用 / 配额</th>${listLabels.map((label,i)=>`<th class="num">${label}${i===0?infoButton('所选日期内的接待会话次数；不按独立用户人数去重。','接待总数'):i===2?infoButton('所选日期内该客服好评数÷评价总数×100%，保留两位小数；无评价显示—。','满意率'):i>5?infoButton(['本人创建；创建不等于经手。','本人已接取且当前正在处理，不含待接取及已转交。','曾实际接取经手且当前已完结；不同客服分别计数。'][i-6],label):''}</th>`).join('')}<th>操作</th></tr></thead><tbody>${visible.map((u,index)=>`<tr data-agent="${u.i}"><td class="name"><b title="${escape(u.name)}">${escape(u.name)}</b><small>${escape(u.id)}</small></td><td>${pill(u)}${!u.active?`<small>${u.disabled?'人员已停用':'当前离开'}</small>`:''}</td><td><div class="capacity-num">${u.occupied} / ${u.capacity}</div><small>可用名额 ${u.active?Math.max(0,u.capacity-u.occupied):0}</small><small>全局 ${u.occupied} / ${u.capacity}</small></td>${listKeys.map(k=>`<td class="num ${k==='satisfaction'?(totals[index].ratings?'accent':'zero'):k==='good'?'good':k==='bad'&&totals[index][k]?'bad':!totals[index][k]?'zero':''}" data-value="${k}">${bad?'<span aria-label="统计不可用">不可用</span>':L.loading?'<span class="loading-cell" aria-label="统计加载中"></span>':k==='satisfaction'?satisfaction(totals[index]):fmt(totals[index][k])}</td>`).join('')}<td class="op-cell"><div class="row-actions">${u.readonly?'<span class="read-only">只读</span>':`<button class="text" data-capacity="${u.i}">调整容量</button>`}<button class="text" data-detail="${u.i}">详细数据</button></div></td></tr>`).join('')||`<tr><td colspan="13" class="empty-list">${L.loading?'正在查找匹配客服…':bad?'当前条件暂不可用，请重试':`未找到符合条件的客服，请调整姓名／编号或状态筛选`}</td></tr>`}</tbody></table></div><div class="table-guide"><span>← 左右滚动查看全部统计列 →</span><span>数量按全部匹配客服汇总 · 当前状态与容量不按历史日期回溯</span></div></section><div class="footer-note">FR-wenkf-005 · 静态交互原型 · 所有数据均为演示数据 · 演示日期 ${TODAY}</div></div>`;
};

function startListExport(){
 if(!permissions||state.exporting||L.loading||L.editing||L.failure)return;
 resetExport();const token=++exportId;
 const agents=visibleUsers(),totals=agents.map(u=>rowTotal(u.i)),total=sum(totals);
 const org=orgName(),from=L.from,to=L.to,asof=L.asof,preset=L.preset,filter=L.filter,search=L.search;
 state.from=from;state.to=to;state.exporting=true;state.exportStatus='busy';render();
 setTimeout(()=>{
  if(token!==exportId||state.view!=='list'||!permissions)return;
  state.exporting=false;
  try{
   const summaryRows=[['客服列表数据（演示数据，非真实业务）'],['组织名称',org],['日期选项',preset],['开始日期',from],['结束日期',to],['客服状态筛选',filter],['姓名／编号筛选',search||'不限'],['匹配客服数',agents.length],['统计截至时间',asof+' 北京时间'],...listKeys.map((k,i)=>[listLabels[i],k==='satisfaction'?satisfaction(total):total[k]]),['满意率口径','好评数÷评价总数×100%，保留两位小数；无评价显示—；汇总不平均客服百分比'],['统计口径','接待按开始接待日期，评价按提交日期，工单按创建日期；工单状态为统计截至时间当前状态；数量按匹配客服相加'],['数据声明','FR-wenkf-005本地模拟数据，仅供原型演示']];
   const agentRows=[['客服姓名','客服编号','当前状态','本组织占用','配额',...listLabels],...agents.map((u,i)=>[u.name,u.id,u.active?'接待中':'离开',u.occupied,u.capacity,...listKeys.map(k=>k==='satisfaction'?satisfaction(totals[i]):totals[i][k])])];
   state.exportFilename=`客服列表数据_演示数据_${org}_${from}_${to}.xlsx`;
   state.exportUrl=URL.createObjectURL(makeXlsx([['汇总信息',summaryRows],['客服列表',agentRows]]));
   state.exportStatus='success';render();download();
  }catch(error){state.exportStatus='failed';render();console.error(error);}
 },1400);
}

function saveDraft(){if($('#list-from')){L.draftFrom=$('#list-from').value;L.draftTo=$('#list-to').value;}}
function validateListDates(a,b){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(a)||!/^\d{4}-\d{2}-\d{2}$/.test(b)||!Number.isFinite(Date.parse(a))||!Number.isFinite(Date.parse(b)))return '请选择完整、有效的日期范围';
 if(a>b)return '开始日期不能晚于结束日期';
 if(a<START)return '开始日期不能早于2026-10-30';
 if(b>TODAY)return '结束日期不能晚于今日';
 const [y,m,d]=a.split('-').map(Number),lastDay=new Date(Date.UTC(y+1,m,0)).getUTCDate();
 const anniversary=new Date(Date.UTC(y+1,m-1,Math.min(d,lastDay))).toISOString().slice(0,10);
 if(b>=anniversary)return '自定义日期范围最多1年，请缩小范围或选择全部';
 return '';
}
function runListQuery({delay=380,keepFailure=false}={}){
 if(!permissions)return;
 resetExport();saveDraft();const token=++L.token;L.loading=true;if(!keepFailure)L.failure='';
 if(L.preset!=='自定义')[L.from,L.to]=calcRange(L.preset);
 render();
 setTimeout(()=>{if(token!==L.token||state.view!=='list'||!permissions)return;L.loading=false;L.asof=stamp();render();},delay);
}
const originalBind=bind;
bind=function(){
 originalBind();
 $$('[data-info]').forEach(el=>{el.title='查看统计说明';el.onclick=()=>{const dialog=$('#info-dialog');$('#info-title').textContent=el.getAttribute('aria-label')||'统计说明';$('#info-copy').textContent=el.dataset.info;dialog.showModal();};});
 if(state.view!=='list')return;
 $$('[data-list-preset]').forEach(el=>el.onclick=()=>{saveDraft();if(el.dataset.listPreset==='自定义'){L.editing=true;L.draftFrom=L.from;L.draftTo=L.to;L.error='';render();$('#list-from').focus();return;}L.editing=false;L.error='';L.preset=el.dataset.listPreset;runListQuery();});
 $$('[data-list-filter]').forEach(el=>el.onclick=()=>{saveDraft();L.filter=el.dataset.listFilter;runListQuery();});
 if($('#list-search'))$('#list-search').oninput=e=>{saveDraft();const pos=e.target.selectionStart;L.search=e.target.value;runListQuery({delay:240});$('#list-search').focus();$('#list-search').setSelectionRange(pos,pos);};
 if($('#list-from'))$('#list-from').oninput=saveDraft;
 if($('#list-to'))$('#list-to').oninput=saveDraft;
 if($('#list-query'))$('#list-query').onclick=()=>{saveDraft();L.error=validateListDates(L.draftFrom,L.draftTo);if(L.error){$('#list-date-error').textContent=L.error;const field=L.error.includes('结束')?$('#list-to'):$('#list-from');field.setAttribute('aria-invalid','true');field.focus();return;}L.from=L.draftFrom;L.to=L.draftTo;L.preset='自定义';L.editing=false;L.error='';runListQuery();};
 if($('#list-cancel'))$('#list-cancel').onclick=()=>{L.editing=false;L.error='';render();$(`[data-list-preset="${L.preset}"]`).focus();};
 if($('#list-refresh-data'))$('#list-refresh-data').onclick=()=>runListQuery();
 if($('#list-export'))$('#list-export').onclick=startListExport;
 if($('#export-retry'))$('#export-retry').onclick=startListExport;
 if(state.exporting)$$('[data-list-preset],[data-list-filter],#list-search,#org-switch,[data-detail]').forEach(el=>el.disabled=true);
 if($('#list-retry'))$('#list-retry').onclick=()=>{L.failure='';L.scene='overview';runListQuery();};
 const wrap=$('#service-table-scroll');if(wrap){wrap.scrollLeft=L.scrollX;wrap.onscroll=()=>L.scrollX=wrap.scrollLeft;}
};
const originalDetail=detail;
detail=function(){if(!targetAvailable)return `<div class="shell"><button class="text back" data-list>← 返回客服列表</button><section class="panel">${pageError('missing')}</section></div>`;return originalDetail().replaceAll('所属组织 右豹','所属组织 '+orgName()).replaceAll('当前组织 · 右豹','当前组织 · '+orgName());};
const originalOpenDetail=openDetail;
openDetail=function(i){if(!permissions)return;L.token++;L.loading=false;resetExport();L.scroll=window.scrollY;L.focusIndex=i;L.editing=false;originalOpenDetail(i);};
openList=function(){const wasDetail=state.view==='detail';resetExport();queryId++;L.token++;state.view='list';state.scene='normal';state.loading=false;L.loading=false;render();if(wasDetail){window.scrollTo(0,L.scroll);$(`[data-detail="${L.focusIndex}"]`)?.focus({preventScroll:true});}};
const originalRender=render;
render=function(){originalRender();document.title='右豹 · '+(state.view==='list'?'客服列表优化':'客服详细数据')+' Demo';$('#org-switch').value=String(L.org);$('#org-switch').disabled=state.view==='list'&&state.exporting;};
$('#crumb-list').onclick=openList;
document.querySelectorAll('#navigation [data-list]').forEach(b=>b.onclick=openList);
$('#capacity-save').onclick=()=>{const input=$('#capacity-value');if(!input.reportValidity())return;if(capacityFail){toast('保存失败，请重试；当前筛选条件已保留。');capacityFail=false;return;}users[state.capacityIndex].capacity=Number(input.value);$('#capacity').close();render();toast('接待配额已保存，仅影响本地演示。');$(`[data-capacity="${state.capacityIndex}"]`)?.focus({preventScroll:true});};
$('#org-switch').onchange=e=>{L.org=Number(e.target.value);L.token++;queryId++;resetExport();Object.assign(L,{preset:'全部',from:START,to:TODAY,editing:false,error:'',filter:'全部客服',search:'',failure:'',scrollX:0,scene:'overview'});permissions=true;targetAvailable=true;state.view='list';loadData();runListQuery();};
const help=document.createElement('dialog');help.id='info-dialog';help.className='info-dialog';help.innerHTML='<form method="dialog"><div class="dialog-head"><h2 id="info-title">统计说明</h2><button class="icon-btn" aria-label="关闭统计说明">×</button></div><p id="info-copy"></p><div class="dialog-actions"><button>知道了</button></div></form>';document.body.append(help);
const sceneOptions=[['overview','默认全部'],['export','刷新与导出数据'],['date','近一月'],['custom','自定义编辑'],['filter','联合筛选'],['zero','有客服无业务'],['empty','无匹配客服'],['statistics','统计样本与口径'],['loading','查询加载中'],['error','查询失败'],['expired','结果失效'],['detail','详情往返'],['capacity','调整容量'],['access','无权限'],['missing','客服不可访问'],['data-error','源数据异常']];
$('#demo-panel').innerHTML=`<b class="demo-heading">原型演示 · 非产品功能</b><p>全部为本地演示数据，固定日期${TODAY}。状态切换不修改真实系统。</p><label for="scene">审阅场景</label><select id="scene">${sceneOptions.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select><button class="demo-action" id="simulate-status">模拟客服思思接待中／离开</button><button class="demo-action" id="simulate-revoke">模拟撤销／恢复查看权限</button><button class="demo-action" id="simulate-capacity-fail">下一次容量保存失败</button><p>切组织使用页头现有组织选择器。原列表无分页，本次不新增；详情仍保留每日记录分页。</p>`;
$('#simulate-status').onclick=()=>{users[0].active=!users[0].active;if(state.view==='list')runListQuery();else render();toast('已更新客服思思当前状态 · 演示');};
$('#simulate-revoke').onclick=()=>{permissions=!permissions;L.token++;queryId++;resetExport();state.view='list';L.loading=false;render();};
$('#simulate-capacity-fail').onclick=()=>{capacityFail=true;toast('下次容量保存将模拟失败；可再次保存重试。');};
function applyScene(scene){
 L.token++;queryId++;resetExport();permissions=true;targetAvailable=true;capacityFail=false;
 Object.assign(L,{scene,preset:'全部',from:START,to:TODAY,editing:false,error:'',filter:'全部客服',search:'',failure:'',loading:false,scrollX:0});
 Object.assign(state,{view:'list',scene:'normal',loading:false,editing:false});
 if(scene==='date'){L.preset='近一月';[L.from,L.to]=calcRange(L.preset);}
 if(scene==='custom'){L.editing=true;L.draftFrom='2026-11-01';L.draftTo='2026-11-30';}
 if(scene==='filter'){L.filter='接待中';L.preset='近7天';[L.from,L.to]=calcRange(L.preset);}
 if(scene==='zero'){L.preset='自定义';L.from=START;L.to=START;}
 if(scene==='empty')L.search='无匹配客服';
 if(scene==='loading')L.loading=true;
 if(['error','expired','data-error'].includes(scene))L.failure=scene;
 if(scene==='access')permissions=false;
 loadData();
 render();
 if(scene==='statistics'){const d=$('.rules');d.open=true;d.insertAdjacentHTML('beforeend','<p class="sample-note">演示样本：会话跨11月30日／12月1日转接并转回，客服思思仅计首次接待，双方各计1次；客服派大星另有9次接待。好评1／评价10，满意率10.00%。工单W由思思11月1日创建、双方经手、12月1日完结，因此查询创建日汇总为创建1、处理中0、已完结2；只查询完结日工单为0。</p>');}
 if(scene==='detail'||scene==='missing'){targetAvailable=scene!=='missing';openDetail(0);}
 if(scene==='capacity')$('[data-capacity="0"]').click();
 $('#scene').value=scene;$('#demo-panel').hidden=true;
}
$('#scene').onchange=e=>applyScene(e.target.value);
const params=new URLSearchParams(location.search);
if(params.get('embed')==='1'||params.get('embedded')==='1')document.body.classList.add('embedded');
const initial=params.get('scene')||'overview';
applyScene(sceneOptions.some(([name])=>name===initial)?initial:'overview');
