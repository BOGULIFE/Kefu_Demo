'use strict';
const el=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=new URL(location.href);
const embedded=url.searchParams.get('embed')==='1';
document.body.classList.toggle('embed',embedded);
let timer,orgId=0,page=0,byMessage=false,view='chat',current=0,channel=0,rooms=[],demoStep=0;
const qs=['工单在哪看结果？','那我的工单今天一定能办完吗？','工单在哪看结果？能赔多少？'];
const reply='您可以在客服首页打开「工单记录」，选择对应工单查看进度。工单完结后，您还可以在详情中查看处理结果。';
const sceneTitles=['初始接待','生成回复建议','多问部分命中','生成失败与重试','采纳替换草稿','人工发送与重试','未命中后优化','保护原意与金额','知识库列表','导入批次','新增问答','编辑冲突','上传文档','更新已有文档','Excel 问答导入','批量校验失败','无维护权限','切换会话与版本','隐私与键盘操作','窄屏与长文本','问题导航关联','Excel 收益表'];
function toast(s){clearTimeout(timer);el('toast').textContent=s;el('toast').hidden=false;timer=setTimeout(()=>el('toast').hidden=true,2500)}
window.toast=toast;
function legacy(s){toast(s+'为原有功能，本次演示聚焦 AI 辅助回复与知识库')}
const groups=[['服务工作','工作台','会话接待','工单处理','产品需求','结果反馈'],['服务资料','会话历史','用户记录','快捷回复','问题导航','AI知识库'],['管理与运营','客服列表','人员管理','角色管理','菜单管理','附件管理','飞书通知','可靠任务','数据统计','服务设置','产品与入口','组织管理']];
const icons=['M12 2 22 12 12 22 2 12Z M8 12l4-4 4 4-4 4Z','M21 11a9 9 0 1 0-17 4L3 21l6-2a9 9 0 0 0 12-8Z M7 11h.1m4.8 0h.1m4.8 0h.1','M4 3h16v18H4z M8 8h8M8 12h8M8 16h6','M12 3 21 12 12 21 3 12Z','M5 19 19 5M8 5h11v11','M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9Zm0 3v6l4 2','M12 4a4 4 0 1 1 0 8 4 4 0 1 1 0-8M5 21v-2a7 6 0 0 1 14 0v2','M14 2 4 14h7l-1 8 10-13h-7z','M8 8a4 4 0 1 1 6 3.5q-2 1-2 4M12 19v.5','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'];
function nav(){
 let n=0;
 el('nav').innerHTML=groups.map(g=>'<small>'+g[0]+'</small>'+g.slice(1).map(t=>{
  const id=t==='会话接待'?'chat':t==='AI知识库'?'knowledge':t==='问题导航'?'guide':'';
  return '<button class="'+(id===view?'active':'')+'" onclick="'+(id?"go('"+id+"')":"legacy('"+t+"')")+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+icons[n++%10]+'"/></svg>'+t+'</button>'
 }).join('')).join('')
}
function go(v,scene=0){
 view=v;el('menu').hidden=true;el('where').textContent=v==='chat'?'会话接待':v==='guide'?'问题导航':'AI知识库';
 el('chat').hidden=v!=='chat';el('knowledge').hidden=v==='chat';
 el('ask').textContent=v==='chat'?'模拟提问':'返回接待';
 if(innerWidth<=1020)document.body.classList.remove('compact');
 nav();
 if(v==='chat'){el('knowledge').replaceChildren();showRoom()}
 else {room().compare=null;room().busy=false;room().version++;if(v==='guide')Guide.mount(el('knowledge'),orgId,true,scene);else KB.mount(el('knowledge'),orgId,scene)}
}
function switchOrg(id){orgId=id;initRooms();go(view)}
function initRooms(){
 current=channel=page=demoStep=0;el('search').value='';
 rooms=Array.from({length:20},(_,i)=>({id:(orgId?780300:350410)+i,label:i>2&&i%3===0?'游客':'用户 '+((orgId?780300:350410)+i),live:i<2||i===19,
  messages:[{text:'您好',time:'16:51'}],draft:'',files:[],answer:[],state:'',seq:0,version:0,notice:'',lastQ:'',compare:null}));
 rooms[1].draft='我先帮你查查，没说一定能赔。';
}
const room=()=>rooms[current];
function renderList(){
 const names=orgId?['华东服务','华东-企业号']:['右豹','右豹-企业号'];
 el('channels').innerHTML=names.map((t,i)=>'<button class="'+(channel===i?'chosen':'')+'" onclick="changeChannel('+i+')">'+t+'<small>在线 '+(i?1:rooms.slice(0,2).filter(r=>r.live).length)+' · 未读 0</small></button>').join('');
 const search=el('search').value.trim();
 let list=rooms.map((r,i)=>i).filter(i=>(channel?i===19:i!==19)&&(rooms[i].label+rooms[i].id).includes(search));
 const pages=Math.max(1,Math.ceil(list.length/12));page=Math.max(0,Math.min(page,pages-1));
 el('people').innerHTML=list.slice(page*12,page*12+12).map(i=>{
 const r=rooms[i],last=r.messages.at(-1);
 return '<button class="person '+(current===i?'selected':'')+'" onclick="selectRoom('+i+')"><span>'+(r.label==='游客'?'游客':String(r.id).slice(-2))+'</span><div><time>'+(i>1?'12/'+(18-i%12):'12/18')+' '+last.time+'</time><b>'+r.label+'</b><small>'+safe(byMessage?last.text:names[channel]+' · '+(r.live?'人工接待':'已结束'))+'</small></div></button>'}).join('')||'<div class="system">未找到用户</div>';
 el('pages').innerHTML='<button '+(page?'':'disabled')+' onclick="page--;renderList()">上一页</button><span>第 '+(page+1)+' 页 · 共 '+list.length+' 位用户</span><button '+(page+1>=pages?'disabled':'')+' onclick="page++;renderList()">下一页</button>';
}
function changeList(i){byMessage=!!i;document.querySelectorAll('.segments button').forEach((b,k)=>b.classList.toggle('on',i===k));renderList()}
function changeChannel(i){channel=i;page=0;el('search').value='';selectRoom(i?19:0)}
function selectRoom(i){const prev=room();prev.busy=false;prev.compare=null;prev.version++;current=i;document.querySelector('.work').classList.remove('showList');showRoom()}
function showRoom(){
 const r=room();renderList();el('draft').value=r.draft;
 el('contact').innerHTML='<b>'+r.id+'</b><small>'+(r.live?'<i class="green"></i>　人工接待 · 用户在线':'会话已结束')+'</small><div>'+el('org').selectedOptions[0].textContent+' · 会话 ea40dc0a-8616-'+r.id+' · '+(r.live?'实时连接正常':'历史记录')+'</div>';
 el('composer').hidden=!r.live;historyView();aiView();controls();
}
function historyView(){
 const r=room(),h=el('history');
 const sys=s=>'<div class="system"><span>'+s+'</span></div>';
 h.innerHTML='<div class="system">以上是全部聊天记录</div>'+sys('你好，欢迎来到右豹客服。当前为流程演示，你可以查看常见问题或直接联系人工。')+r.messages.map((m,i)=>'<div class="msg '+(m.mine?'mine':'')+'"><small>'+(m.mine?'系统管理员':r.id)+' · 12/18 '+m.time+'</small><br><div class="bubble">'+safe(m.text)+'</div><div><button class="plain" onclick="copyMsg('+i+')">复制</button><button class="plain" onclick="quoteMsg('+i+')">引用</button></div></div>'+(i===0?sys('已记录你的问题，正在为你联系人工客服。')+sys('人工客服 系统管理员 已接入。'):'')).join('')+(!r.live?sys('本次会话已结束'):'');
 h.scrollTop=h.scrollHeight
}
async function copyMsg(i){try{await navigator.clipboard.writeText(room().messages[i].text);toast('已复制')}catch{toast('请选中文字复制')}}
function quoteMsg(i){if(!room().live)return toast('会话已结束');replaceDraft('「'+room().messages[i].text+'」\n'+room().draft)}
function controls(){
 const r=room(),s=r.draft;
 el('count').textContent=(s||r.files.length)?s.length+' / 2000 字 · '+r.files.length+' / 5 个附件':'每条最多 2000 字 / 5 个附件';
 el('polish').disabled=!s.trim()||!!r.busy||!!r.compare||!r.live;
 el('polish').textContent=r.busy?'正在优化…':'✦ 优化话术';
 el('send').disabled=!r.live||(!s.trim()&&!r.files.length)||s.length>2000||!!r.sending;
 el('send').textContent=r.sending?'发送中…':'发送消息';
 el('draftNotice').textContent=s.length>2000?'请精简至 2000 字以内':r.notice;
 el('files').innerHTML=r.files.map((s,i)=>'<button onclick="room().files.splice('+i+',1);controls()" title="移除附件">'+safe(s.slice(0,22))+' ×</button>').join('')
}
function attach(input){const fs=Array.from(input.files);input.value='';if(fs.length+room().files.length>5)return toast('每条最多 5 个附件');room().files.push(...fs.map(f=>f.name));controls()}
function typing(){
 const r=room();r.version++;r.busy=false;r.draft=el('draft').value;r.notice='';
 if(r.compare){r.compare=null;aiView()}controls()
}
function replaceDraft(text){el('draft').value=text;typing();el('draft').focus()}
function aiView(){
 const log=el('history');
 const pinned=log.scrollHeight-log.scrollTop-log.clientHeight<24;
 paintAI();
 if(pinned)log.scrollTop=log.scrollHeight;
}
function paintAI(){
 const r=room(),a=el('ai');if(!r.live){a.innerHTML='';return}
 const c=r.compare;
 if(c){
  a.innerHTML='<div class="aiCompare"><div><b>'+(c.opt?'原文':'当前草稿')+'</b><p>'+safe(c.old)+'</p></div><div><b>'+(c.opt?'优化稿':'回复建议')+'</b><p>'+safe(c.text)+'</p></div></div><div class="aiEnd"><small style="margin-right:auto">仅替换文字，保留附件</small><button class="bd" onclick="finish(false)">保留原文</button><button class="use" onclick="finish(true)">'+(c.opt?'使用优化稿':'确认替换')+'</button></div>';
  a.scrollTop=0;return
 }
 if(!r.state){a.innerHTML='';return}
 if(r.state==='pending'){
  a.innerHTML='<div class="aiTitle manual"><span>✦ AI 回复建议</span><small>仅客服可见</small><button id="generateReply" class="use" onclick="generate(room())">生成回复建议</button></div>';return
 }
 if(r.state==='wait'){a.innerHTML='<div class="tip"><i class="spinner"></i>正在生成回复建议…</div>';return}
 if(r.state==='error'){a.innerHTML='<div class="tip fail">生成失败，请重试 <button class="use" onclick="generate(room())">重试</button></div>';return}
 if(!r.answer.some(Boolean)){a.innerHTML='<div class="tip">未找到答案</div>';return}
 const busy=r.redo!=null;
 const items=r.answer.map((ans,i)=>{
   if(!ans)return '<div class="tip">未找到答案</div>';
   const loading=r.redo===i;
   return '<div class="aiRow"><div><p class="aiText">'+safe(ans.text)+'</p><small>依据　'+safe(ans.title)+'</small></div>'+
    '<div class="aiOps"><button class="redo" '+(busy?'disabled':'')+' onclick="regenerate('+i+')">'+(loading?'<i class="spinner"></i> 正在重新生成…':'<span aria-hidden="true">↻</span> 重新生成')+'</button>'+
    '<button class="use" '+(busy?'disabled':'')+' onclick="take('+i+')">采纳</button></div></div>'
 }).join('');
 a.innerHTML='<div class="aiTitle">✦ AI 回复建议 <small>仅客服可见</small><button class="link" onclick="room().fold=!room().fold;aiView()">'+(r.fold?'展开 ﹀':'收起 ︿')+'</button></div>'+(r.fold?'':items)
}
function takePending(r){
 r.seq++;r.redo=null;r.fold=false;r.answer=[];r.state='pending';
 if(!r.compare?.opt)r.compare=null;
 if(view==='chat'&&room()===r){aiView();controls()}
}
function reword(answer){
 const s=answer.base,n=++answer.edition;
 if(s==='请在客服首页打开「工单记录」，选择对应工单查看进度。工单完结后，可在详情中查看处理结果。'){
   return ['请在客服首页打开「工单记录」，选择对应工单查看进度。工单完结后，可在详情中查看处理结果。','您可前往客服首页的「工单记录」，点开对应工单了解进度。待工单完结，详情页会显示处理结果。','想查看处理进度，您可以在客服首页进入「工单记录」并选择相应工单。工单完结后，您还可以在详情页查看处理结果。'][n%3]
 }
 const body=s.replace(/^您好[，！ ]*/,'');
 return ['您好，'+body,'感谢您的咨询。'+body,'关于您的问题，相关说明如下。'+body].filter(t=>t!==answer.text)[(n-1)%2]
}
function regenerate(index){
 const r=room(),item=r.answer[index];
 if(!item||r.state!=='ok'||r.redo!=null||!r.live||r.compare)return;
 const request=++r.seq;
 r.redo=index;aiView();
 setTimeout(()=>{
  if(request!==r.seq||!r.live||!rooms.includes(r))return;
  r.redo=null;item.text=reword(item);
  if(view==='chat'&&r===room())aiView()
 },620)
}
function take(i){
 const r=room(),a=r.answer[i];if(!r.live||!a||r.state!=='ok'||r.redo!=null)return;
 if(r.draft===a.text){el('draft').focus();return}
 if(r.draft.trim()){r.compare={old:r.draft,text:a.text,seq:r.seq};r.busy=false;r.version++;aiView();controls()}
 else{replaceDraft(a.text);r.adopted=true}
}
function finish(apply){
 const r=room(),c=r.compare;if(!c)return;
 r.compare=null;
 if(apply&&r.draft===c.old&&r.live&&(c.opt||c.seq===r.seq)){replaceDraft(c.text);if(!c.opt)r.adopted=true}
 else if(apply)toast('内容已更新，请重新核对');
 aiView();controls();el('draft').focus()
}
function findAnswer(q){
 const a=KB.find(orgId,q);
 if(a?.text)return a;
 return null
}
function generate(r){
 if(!r.live||!r.lastQ||!['pending','error'].includes(r.state)||r.compare)return;
 const token=++r.seq;
 r.state='wait';r.answer=[];r.fold=false;
 aiView();controls();
 setTimeout(()=>{
   if(!rooms.includes(r)||token!==r.seq||!r.live)return;
   if(r.failOnce){r.failOnce=false;r.state='error'}
   else{
    const parts=r.lastQ.split(/[?？\n]+/).map(t=>t.trim()).filter(Boolean);
    r.answer=parts.map(q=>{
     const a=findAnswer(q+'？');
     return a?{...a,base:a.text,edition:0}:null
    });
    r.state='ok'
   }
   if(view==='chat'&&room()===r)aiView()
 },710)
}
function receive(q){
 if(view!=='chat')go('chat');
 if(!room().live)changeChannel(0);
 const r=room();r.messages.push({text:q,time:'16:52'});historyView();renderList();
 if(/^(您好|你好|谢谢|好的|好|嗯)[。！!]*$/.test(q))return;
 r.lastQ=(/工单/.test(r.lastQ)&&/^(在哪|去哪|结果呢)/.test(q))?'工单'+q:q;
 takePending(r)
}
function askDemo(){if(view!=='chat'){go('chat');return}receive(qs[demoStep++%3])}
function sample(n){closeDemo();receive(qs[n]);demoStep=n+1}
el('incoming').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input'),q=input.value.trim();if(!q)return;input.value='';closeDemo();receive(q)};
function polish(){
 const r=room(),old=r.draft,s=old.trim(),v=++r.version;
 if(!s||r.busy||r.compare||!r.live)return;
 if(/^(请)?帮我(答|回|回复)(一下|下)?[吧。！!]*$/.test(s)){r.notice='请先填写要优化的回复';controls();return}
 r.busy=true;r.notice='';controls();
 setTimeout(()=>{
 if(room()!==r||r.version!==v||!r.live||r.draft!==old)return;
 r.busy=false;
 if(r.optError){r.optError=false;r.notice='优化失败，请重试';controls();return}
 if(/(保证|肯定|一定)(今天|马上)(能)?(赔|退|好)/.test(s)){r.notice='原稿与现有规则可能不一致，请核实';controls();return}
 let text=s.replace(/^亲[，,、 ]*/,'您好，').replace(/我给你催了/g,'已为您催办').replace(/今天不一定能弄好/g,'目前还无法确认今天能否处理完成').replace(/我先帮你查查/g,'我先为您核实情况').replace(/没说一定能赔/g,'目前还无法确认是否可以赔付').replace(/这\s*(\d+)\s*块还没退/g,'这笔 $1 元的款项尚未退回').replace(/审核过了才能退/g,'需要审核通过后才能办理退款').replace(/我帮你/g,'我为您').replace(/等一下|等一会儿|稍等下/g,'请您稍候').replace(/不知道/g,'目前还不确定').replace(/弄好了/g,'已处理完成').replace(/你(?!好)/g,'您').replace(/查一下|查查/g,'核实一下').replace(/点一下/g,'请点击').replace(/咋/g,'如何').replace(/, */g,'，');
 if(!/^(您好|已为您|我先|这笔|请您|感谢|抱歉)/.test(text))text='您好，'+text;
 if(!/[。！？.!?]$/.test(text))text+='。';
 if(r.invalid){r.invalid=false;r.notice='优化结果可能改变原意，请核对原文';controls();return}
 r.compare={old,text,opt:true};controls();aiView()
 },580)
}
function send(){
 const r=room();if(el('send').disabled||!r.live)return;
 const text=r.draft,files=r.files.slice(),version=r.version,seq=r.seq;
 r.sending=true;r.busy=false;controls();
 setTimeout(()=>{
 r.sending=false;
 if(!r.live||!rooms.includes(r))return;
 if(r.sendError){r.sendError=false;r.notice='发送失败，请重试';if(room()===r)controls();return}
 r.messages.push({mine:true,text:[text,...files.map(f=>'[附件] '+f)].filter(Boolean).join('\n'),time:'16:53'});
 if(seq===r.seq){r.seq++;r.state='';r.answer=[];r.redo=null}
 if(r.draft===text&&r.version===version){r.draft='';r.adopted=false}
 r.files=r.files.filter(f=>!files.includes(f));r.notice='';r.compare=null;r.version++;
 if(view==='chat'&&r===room()){showRoom();el('draft').focus()}
 },180)
}
el('draft').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send()}};
const quick=['您好，请问有什么可以帮您？','请稍等，我先为您核实一下。','感谢您的耐心等待。'];
function pop(type,b){
 const m=el('menu'),pos=b.getBoundingClientRect();
 m.innerHTML=(type==='more'?['转接会话','结束会话']:quick).map((s,i)=>'<button onclick="chooseMenu('+i+','+(type==='more')+')">'+s+'</button>').join('');
 m.hidden=false;m.style.left=Math.min(innerWidth-m.offsetWidth-8,pos.left)+'px';m.style.top=(type==='more'?pos.bottom+4:pos.top-m.offsetHeight-4)+'px'
}
function chooseMenu(i,more){
 el('menu').hidden=true;
 if(!more)return replaceDraft(room().draft+quick[i]);
 if(!room().live)return toast('当前会话已结束');
 const r=room();r.live=false;r.draft='';r.files=[];r.state='';r.version++;r.seq++;showRoom();toast(i?'已结束模拟会话':'已模拟转接，当前客服不能再回复')
}
document.addEventListener('pointerdown',e=>{if(!el('menu').contains(e.target))el('menu').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){el('menu').hidden=true;if(view==='chat'&&room()?.compare&&!el('demo').open)finish(false)}});
window.knowledgeChanged=id=>{
 if(id!==orgId)return;
 for(const r of rooms){
 if(!r.live||!r.lastQ)continue;
 if(r.adopted)r.notice='相关知识已更新，请核对';
 if(r.state)takePending(r)
 }
};
window.tryQuestion=q=>{if(el('demo').open)closeDemo();receive(q);window.scrollTo(0,0)};
window.visitGuide=id=>{go('guide',id);window.scrollTo(0,0)};
window.visitKnowledge=()=>{go('knowledge',21);window.scrollTo(0,0)};
function openDemo(){el('demo').showModal()}
function closeDemo(){el('demo').close()}
function resetDemo(){KB.reset();launchScene(1);toast('已恢复演示数据')}
function launchScene(n){
 if(el('demo').open)closeDemo();
 orgId=0;el('org').value='0';initRooms();
 if((n>=9&&n<=17)||n===21||n===22){go('knowledge',n);return}
 go('chat');if(n===1)return;
 const r=room();
 receive(n===7||n===8?qs[1]:n===3?qs[2]:qs[0]);demoStep=1;
 if(n===4)r.failOnce=true;
 if(n===5){r.draft='您好，我帮您确认一下。';r.files=['问题截图.png']}
 if(n===6){r.draft=r.answer[0]?.text||reply;r.sendError=true}
 if(n===7)r.draft='我给你催了，今天不一定能弄好。';
 if(n===8){r.draft='这 50 块还没退，审核过了才能退。';r.invalid=true}
 if(n===18)r.draft='我先帮你查查，没说一定能赔。';
 if(n===19)r.draft='您好，';
 if(n===20)r.draft='我先帮你查查，没说一定能赔。'.repeat(5);
 showRoom()
}
el('scenes').innerHTML=['会话接待','AI知识库','联动与适配'].map((name,k)=>'<h3>'+name+'</h3><div>'+sceneTitles.map((t,i)=>(i<8?0:i<17?1:2)===k?'<button onclick="launchScene('+(i+1)+')"><small>DX'+String(i+1).padStart(2,'0')+'</small>'+t+'</button>':'').join('')+'</div>').join('');
const entry=(url.searchParams.get('scene')||'').toLowerCase();
launchScene(({chat:1,hit:2,polish:7,kb:9,knowledge:9,edit:11,upload:13,excel:15,guide:21,rates:22})[entry]||(/^dx(0[1-9]|1\d|2[0-2])$/.test(entry)?+entry.slice(2):1));
