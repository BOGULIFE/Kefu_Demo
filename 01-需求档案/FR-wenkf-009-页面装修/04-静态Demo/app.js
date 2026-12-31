(()=>{
const stage=$('#stage'),tools=$('#tools'),layer=$('#layer'),alertBox=$('#toast');
const params=new URLSearchParams(location.search),sceneId=n=>'DX'+String(n).padStart(2,'0');
const initial=scenes.findIndex((_,i)=>sceneId(i+1)===(params.get('scene')||'').toUpperCase())+1;
let sid=initial||(params.get('client')==='h5'?15:1),org='甲',page='home',mobile=false;
let repo=null, db={},draft=null,acl=true,readState='',ipState='',ipErr='',ipUndo=null,seq=0,job=0;
let saveState='',readError=false,failSave='',uploadFail=false,h5mode='',contentWidth=390,closing=null,toastTimer;
let screen=null,panelOrigin=null,collapsed=false,readGen=0,transient=false;
const live=()=>db[org],orgName=()=>org+'组织';
const count=d=>d.items.filter(it=>it.enabled).length;
const locked=()=>['busy','checking','unknown','conflict'].includes(saveState);
const serviceDirty=()=>!same(draft.items,live().items);
const dirty=()=>!!draft&&(serviceDirty()||draft.ip!==live().ip);
const canSave=()=>dirty()&&!locked()&&!ipState&&!readState&&acl;
const options=(pairs,val)=>pairs.map(([v,l])=>`<option value="${esc(v)}"${String(val)===String(v)?' selected':''}>${esc(l)}</option>`).join('');
const btn=(act,label,cls='',ex='')=>`<button type="button" class="${cls}" data-act="${act}" ${ex}>${label}</button>`;
const dis=b=>b?'disabled':'';
function toast(msg){
 alertBox.textContent=msg;alertBox.classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>alertBox.classList.remove('show'),3000)
}
function dismiss(){
 layer.innerHTML='';closing=null;
 if(panelOrigin?.isConnected)panelOrigin.focus({preventScroll:true});panelOrigin=null
}
function pop(title,body,footer,onAccept,wide=false){
 if(!layer.innerHTML)panelOrigin=document.activeElement;
 layer.innerHTML=`<div class="veil"><section class="pop ${wide?'settings':''}" aria-modal="true" role="dialog" aria-labelledby="popLabel"><header><h2 id="popLabel">${title}</h2>${btn('dismiss',ic('close',21),'mutebtn','aria-label="关闭"')}</header><div class="popbody">${body}</div><footer>${footer}</footer></section></div>`;
 closing=onAccept;$('.pop footer button:last-child')?.focus()
}
function confirmAction(title,content,ok,fn,cancel='取消'){
 pop(title,`<div class="ask">${esc(content)}</div>`,btn('dismiss',cancel,'btn')+btn('accept',ok,'btn primary'),fn)
}
function clearEdit(){
 seq++;readGen++;job++;serviceEditor.close();readState=ipState=ipErr=saveState='';ipUndo=null;draft=copy(live());
}
function leaving(next,force=false){
 const busy=['busy','checking','unknown'].includes(saveState);
 const change=dirty()||ipState||serviceEditor.isOpen();
 const proceed=()=>{clearEdit();next()};
 if(busy)return confirmAction('离开当前页面？','离开不会撤销已提交的操作，请重新进入后核对结果。','确认离开',proceed,'留在当前页');
 if(change||force)return confirmAction(change?'有未保存的修改':'切换演示场景？',change?'继续离开会放弃当前编辑和待保存的图片，已生效配置不受影响。':'切换场景会载入该场景的示例。常规场景中的已保存配置会保留。',change?'放弃修改':'继续',proceed,change?'继续编辑':'取消');
 proceed()
}
function openDB(){
 return new Promise(resolve=>{
  try{
   const req=indexedDB.open('youbao-009-offline-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('home');
   req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>resolve(null)
  }catch{resolve(null)}
 })
}
function readSaved(key){
 return new Promise(resolve=>{
  if(!repo)return resolve(null);
  try{const q=repo.transaction('home').objectStore('home').get(key);
   q.onsuccess=()=>{
    for(const item of q.result?.items||[])if(item.target==='leave')item.target='support';
    resolve(q.result)
   };q.onerror=()=>resolve(null)
  }catch{resolve(null)}
 })
}
function commit(key,value,force=false){
 return new Promise(resolve=>{
  if(transient||!repo)return resolve({value});
  try{
   const t=repo.transaction('home','readwrite'),st=t.objectStore('home'),q=st.get(key);
   let result;
   q.onsuccess=()=>{
    const old=q.result;
    if(!force&&old&&old.rev!==value.rev-1){result={conflict:old};return}
    if(force)value.rev=(old?.rev||value.rev)+1;
    st.put(value,key);result={value};
   };
   t.oncomplete=()=>resolve(result);t.onabort=()=>resolve({error:true})
  }catch{resolve({error:true})}
 })
}
const session={};
async function enter(n,first=false){
 sid=n;org='甲';acl=true;mobile=first&&params.has('client')?params.get('client')==='h5':n>=15;
 page=n===1?'home':'edit';transient=![1,15].includes(n);db=transient?{甲:seed(n),乙:base()}:{甲:await readSaved('甲')||base(),乙:await readSaved('乙')||base()};
 if(!transient&&!repo&&session.main)db=session.main;
 if(!transient)session.main=db;
 clearEdit();readError=false;uploadFail=false;failSave=n===12?'fail':n===13?'unknown':'';
 h5mode=n===18?'error':n===20?'linkError':'';contentWidth=390;
 if(n===11){draft.items.unshift(makeItem(2));draft.items[2].enabled=false;draft.ip=sampleIP}
 if(n===12){draft.ip=sampleIP;draft.items.reverse();draft.items[2].enabled=false}
 if(n===13)draft.items.push(makeItem(2));
 if(n===14)draft.items.reverse();
 if(!first){
  const url=new URL(location.href);
  url.searchParams.set('scene',sceneId(n));url.searchParams.set('client',mobile?'h5':'admin');
  try{history.replaceState(null,'',url)}catch{}
 }
 if(n===2&&!mobile)loadPage(900);else render();
 if(n>=5&&n<=8&&!mobile)openEdit(n===7||n===8?draft.items[2].id:null)
}
async function loadPage(delay=240){
 page='edit';readState='loading';const id=++readGen,who=org;
 render();
 const [data]=await Promise.all([transient?null:readSaved(who),new Promise(r=>setTimeout(r,delay))]);
 if(id!==readGen||who!==org||!acl)return;
 if(data&&!dirty())db[who]=data;
 readState=readError?'error':'';readError=false;
 if(!readState)draft=copy(live());
 render()
}

function bar(){
 tools.innerHTML=`<div class="identity"><b>FR-wenkf-009</b><span>原型演示</span></div><div class="client">${btn('admin',ic('pc',16)+'管理后台',!mobile?'active':'')}${btn('mobile',ic('phone',16)+'移动端 H5',mobile?'active':'')}</div>
 <div class="tool-end">${mobile?`<span class="t-org">${orgName()}</span><select id="device" aria-label="模拟手机宽度">${options([320,366,390,430].map(x=>[x,x+' px']),contentWidth)}</select>${btn('fresh',ic('refresh',15),'smalltool','aria-label="刷新首页" title="刷新首页"')}`:''}
 <select id="scenes" aria-label="原型场景">${['管理后台','移动端 H5'].map((v,j)=>`<optgroup label="${v}">${options(scenes.map((s,i)=>[i+1,`${sceneId(i+1)}  ${s}`]).filter(([n])=>j?n>=15:n<15),sid)}</optgroup>`).join('')}</select>
 ${btn('settings',ic('tune',16)+'演示设置','smalltool')}</div>`;
 fitBar()
}
function fitBar(){document.documentElement.style.setProperty('--bar',tools.offsetHeight+'px')}
new ResizeObserver(fitBar).observe(tools);
function phone(preview){
 const frame=$('#deviceFrame');if(!frame)return;
 screen=frame;frame.dataset.preview=preview?'1':'0';frame.srcdoc=H5_SOURCE
}
function syncPhone(){
 if(!screen?.isConnected||!screen.contentWindow)return;
 const preview=screen.dataset.preview==='1';
 const shown=preview?draft:live();
 screen.contentWindow.postMessage({type:'render',preview,data:{ip:shown.ip,items:shown.items.filter(it=>it.enabled).map(it=>it.target==='template'?{...it,form:ticketTemplates[it.templateId]}:it),org},mode:preview?'':h5mode},'*')
}
window.addEventListener('message',e=>{
 if(!screen?.isConnected||e.source!==screen.contentWindow)return;
 if(e.data?.type==='h5-ready')syncPhone();
 if(e.data?.type==='h5-retry'){h5mode='';syncPhone()}
});
const frameTag='<iframe title="H5 客服首页" id="deviceFrame"></iframe>';
function renderMobile(){
 stage.innerHTML=`<main class="h5stage"><div class="device" style="--width:${contentWidth}px">${frameTag}</div></main>`;
 phone(false)
}
const groups=[
 ['服务工作',[['grid','工作台'],['chat','会话接待'],['file','工单处理'],['image','产品需求'],['tick','结果反馈']]],
 ['服务资料',[['clock','会话历史'],['user','用户记录'],['chat','快捷回复'],['layout','问题导航']]],
 ['管理与运营',[['people','客服列表'],['file','附件管理'],['tick','可靠任务'],['stats','数据统计'],['grid','产品与入口'],['layout','页面装修']]],
 ['系统管理',[['user','人员管理'],['people','角色管理'],['menu','菜单管理']]]
];
function sidebar(){
 return `<aside class="nav"><div class="brand"><strong>豹</strong><div><b>右豹</b><small>服务每一个真实问题</small></div></div><nav>${groups.map(([name,rows])=>`<div class="navgroup">${name}</div>${rows.filter(([,s])=>s!=='页面装修'||acl).map(([icon,s])=>btn(s==='页面装修'?'home':'other',ic(icon,17)+`<span>${s}</span>`,s==='页面装修'?'selected':'',`title="${s}"`)).join('')}`).join('')}</nav></aside>`
}
function head(){
 return `<header class="header"><div class="crumb">${btn('collapse',ic('menu',20),'mutebtn','aria-label="折叠或展开菜单"')}<span>右豹</span><i>/</i>${btn('home','页面装修','crumbpage')}${acl&&page==='edit'?'<i>/</i><b>首页装修</b>':''}</div>
 <div class="headuser">${btn('messages',ic('bell',15)+'<span>消息</span>')}${btn('org',orgName()+ic('down',14))}${btn('mobile','用户 H5 ↗','orange')}
 ${btn('account',`<span class="avatar">${acl?'管':'客'}</span><span class="name"><b>${acl?'系统管理员':'普通客服'}</b><small>${acl?'管理员 / 客服':'客服'}</small></span>`)}</div></header>`
}
function pageTitle(title){
 return `<div class="heading"><div><div class="overline">YOU BAO / SERVICE OPERATIONS</div><h1>${title}</h1></div><div class="status"><span><i></i>在线</span><span>排队 0 位</span><span>本组织 0 / 10</span></div></div>`
}
function landing(){
 const item=live();
 return `${pageTitle('页面装修')}<section class="card landing">
 <div class="poster"><div class="posterPhone">${frameTag}</div></div>
 <div class="intro"><div class="introtitle"><h2>首页</h2><span>${ic('phone',14)}移动端 H5</span></div>
 <p>更换首页顶部 IP 形象，配置服务入口及展示顺序。</p>
 <div class="summary">
 <div><span>IP 形象</span><div><img src="${item.ip||LEOPARD}" alt="">${item.ip?'自定义形象':'默认形象'}</div></div>
 <div><span>服务模块</span><div>已开启 <b>${count(item)}</b> 个，共 ${item.items.length} 个</div></div>
 <div><span>生效范围</span><div>${orgName()}</div></div></div>
 <div class="introactions">${btn('enter',ic('edit')+'装修首页','btn primary large')}${btn('mobile',ic('eye')+'查看 H5','btn large')}</div>
 </div></section>`
}

function ipBlock(){
 const diff=draft.ip!==live().ip;
 return `<div class="blocktitle"><h2>IP 形象</h2>${diff?'<mark>待保存</mark>':''}</div>
 <div class="iprow"><div class="ipicon"><img src="${draft.ip||LEOPARD}" alt="首页顶部形象">${ipState==='loading'?'<div class="spin"></div>':''}</div>
 <div class="ipops"><div class="btnrow"><b>${draft.ip?'自定义形象':'默认形象'}</b>
 ${btn('choose',ic('upload',15)+(ipState?'重新选择':'更换图片'),'btn compact',dis(locked()))}
 ${ipState||diff?btn('ipCancel',ipUndo!==null&&!draft.ip&&!ipState?'撤销恢复':'取消更换','link',dis(locked())):''}
 ${draft.ip&&!ipState?btn('ipDefault','恢复默认','link',dis(locked())):''}</div>
 <p>建议使用 460 × 460 像素的透明图片</p><p>支持 PNG、JPG、WebP 静态图片，大小不超过 2 MB</p>
 ${ipState?`<div role="status" class="${ipErr?'danger':'orange'}">${esc(ipErr||'上传中…')}</div>`:''}</div></div>`
}
function listBlock(){
 const list=draft.items,n=count(draft);
 const heading=`<div class="blocktitle"><h2>服务模块</h2><small>已开启 <strong>${n}</strong> 个，共 ${list.length} 个</small>
 ${serviceDirty()?'<mark>待保存</mark>':''}<div class="module-actions">${list.length?btn('deleteAll','全部删除','link danger',dis(locked())):''}${btn('new',ic('plus',16)+'新增模块','btn compact add',dis(locked()))}</div></div>`
 if(!list.length)return heading+'<div class="empty-services">暂无服务模块，首页将隐藏服务区。可点击「新增模块」重新添加。</div>'
 return heading+`
 ${!n?'<div class="warning">当前首页不展示服务模块</div>':''}
 <div class="tbl"><table><thead><tr><th>模块信息</th><th>跳转目标</th><th>展示</th><th>排序</th><th>操作</th></tr></thead>
 <tbody>${list.map((it,i)=>{
  const target=it.target==='template'?'工单模板 · '+ticketTemplates[it.templateId][0]:it.target==='url'?it.url:destNames[it.target]||'站内服务';
  return `<tr data-index="${i}" class="${it.enabled?'':'disabledRow'}">
  <td><div class="svc"><span class="art">${serviceArt(it.pic,it.image)}</span><div><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></div></div></td>
  <td><span class="target" style="white-space:normal;overflow-wrap:anywhere" tabindex="0" title="${esc(target)}">${esc(target)}</span>${it.invalid?'<small class="danger">目标已不可用</small>':''}</td>
  <td>${btn('toggle',`<span class="switch ${it.enabled?'on':''}"></span>${it.enabled?'开启':'关闭'}`,'switchBtn',`role="switch" aria-checked="${it.enabled}" aria-label="${esc(it.title)}，展示" ${dis(locked())}`)}</td>
  <td><div class="movers">${['up','down'].map((a,j)=>btn(a,ic(a,16),'move',`title="${j?'下移':'上移'}" aria-label="${j?'下移':'上移'}${esc(it.title)}" ${dis(locked()||(j?i===list.length-1:i===0))}`)).join('')}</div></td>
  <td class="row-actions">${btn('edit','编辑','link',`aria-label="编辑${esc(it.title)}" ${dis(locked())}`)}${btn('delete','删除','link danger',`aria-label="删除${esc(it.title)}" ${dis(locked())}`)}</td></tr>`}).join('')}</tbody></table></div>
 <p class="hint">关闭后仅隐藏首页入口，保留模块配置及排序。</p>`
}
function actions(){
 const status={busy:'保存中…',checking:'正在核对保存结果',unknown:'暂时无法确认保存结果',conflict:'首页配置已更新，请核对最新配置',error:'保存失败，修改已保留，请重试',invalid:'目标已不可用，请改选目标或关闭展示'};
 const note=status[saveState]||(ipState?'请先完成或取消换图':dirty()?'有未保存的修改':'');
 return `<div class="saveinfo">${note?`<b class="${['conflict','error','invalid'].includes(saveState)?'danger':'orange'}" role="status">${note}</b>`:''}<small>保存后仅对当前组织（${orgName()}）生效</small></div>
 <div class="btnrow">${btn('home','返回','btn')}${saveState==='conflict'?btn('reload','重新加载','btn primary'):saveState==='unknown'?btn('verify','再次核对','btn primary'):btn('save',saveState==='busy'?'保存中…':saveState==='error'?'重试保存':'保存','btn primary save',dis(!canSave()))}</div>`
}
function editPage(){
 return `<div class="edithead">${btn('home',ic('back',19),'back','title="返回页面装修"')}<h1>首页装修</h1>${btn('goPreview',ic('eye')+'查看预览','link toPreview')}</div>
 <div class="editor">
 <div class="left"><section class="card" id="ip">${ipBlock()}</section><section class="card" id="services">${listBlock()}</section><div class="savebar">${actions()}</div></div>
 <aside class="card preview" id="preview"><div class="blocktitle"><h2>首页预览</h2><span id="phase"></span>${btn('goEdit','返回编辑','link toPreview')}</div>
 <div class="previewphone">${frameTag}</div><small>仅供预览，保存后生效</small></aside>
 </div>`
}
function phase(){
 const p=$('#phase');if(!p)return;
 p.innerHTML=['busy','checking','unknown'].includes(saveState)?'<mark>待确认</mark>':dirty()?'<mark>待保存</mark>':'<span class="ok">已生效</span>'
}
function render(){
 bar();screen=null;
 if(mobile){renderMobile();return}
 let content=!acl&&page==='backstage'?'<div class="card zero"><h2>工作台</h2><p>当前账号未获页面装修权限，请在顶部演示设置中切换权限。</p></div>':!acl?`<div class="card zero">${ic('alert',36)}<h2>暂无页面装修权限</h2>${btn('backstage','返回后台','btn')}</div>`:page==='home'?landing():readState?`<div class="card zero">${readState==='loading'?'<div class="spin"></div>正在加载首页配置…':`<h2>配置加载失败，请重试</h2>${btn('enter','重试','btn primary')}${btn('home','返回页面装修','link')}`}</div>`:editPage();
 stage.innerHTML=`<div class="shell ${collapsed?'collapsed':''}">${sidebar()}<div class="workspace">${head()}<main class="work"><div class="wrap">${content}</div></main></div></div><input type="file" hidden id="ipFile" accept=".png,.jpg,.jpeg,.webp">`;
 const nav=$('.nav nav'),sel=$('.nav .selected');
 if(sel&&sel.offsetTop+sel.offsetHeight>nav.clientHeight)nav.scrollTop=sel.offsetTop+sel.offsetHeight-nav.clientHeight+10;
 phase();phone(true)
}
function update(focusIndex=-1,act='edit'){
 if(mobile||!$('#ip'))return;
 const x=$('.tbl')?.scrollLeft||0;
 $('#ip').innerHTML=ipBlock();$('#services').innerHTML=listBlock();$('.savebar').innerHTML=actions();if($('.tbl'))$('.tbl').scrollLeft=x;
 phase();syncPhone();
 if(focusIndex>=0){
  const row=$(`[data-index="${focusIndex}"]`);if(!row)return;
  const trigger=$(`[data-act="${act}"]:not(:disabled)`,row)||$('[data-act=edit]',row);
  trigger?.focus({preventScroll:true});row.scrollIntoView({block:'nearest'})
 }
}
function change(i=-1,act){
 if(!locked())saveState='';
 update(i,act)
}
function openEdit(id){
 if(locked()||!acl||readState)return;
 const items=draft.items,item=items.find(it=>it.id===id);
 const prev=document.activeElement;
 serviceEditor.open({item:item?copy(item):null,items:copy(items),uploadFail:()=>{const fail=uploadFail;uploadFail=false;return fail},
 onCommit(value){
  let i=item?items.indexOf(item):items.findLastIndex(x=>x.enabled)+1;
  if(item)items[i]=value;else items.splice(i,0,value);
  change(i);toast('模块已确定，请在首页装修页保存')
 },onCancel(){prev?.focus({preventScroll:true})}})
}
async function upload(file){
 if(!file||locked()||!acl)return;
 const id=++seq;
 ipState='loading';ipErr='';ipUndo=null;change();
 const fail=uploadFail;uploadFail=false;
 try{
  const [image]=await Promise.all([window.readUpload(file),new Promise(r=>setTimeout(r,350))]);
  if(id!==seq||!acl)return;
  if(fail)throw Error('上传失败，请重试');
  draft.ip=image;ipState='';change()
 }catch(err){
  if(id!==seq)return;
  ipErr=err.message||'图片无法读取，请重新选择';ipState='error';change()
 }
}
function removeServices(index){
 if(locked()||!acl||!draft.items.length)return;
 const all=index===null,items=draft.items;
 const title=all?`确认删除全部 ${items.length} 个服务模块？`:`确认删除「${items[index].title}」？`;
 const note=all||items.length===1?'保存后首页将隐藏整个服务区，顶部 IP 形象不变。':'保存后该入口将从首页移除，其余入口自动补位。';
 confirmAction(title,note+'删除不会影响对应的业务数据。',all?'全部删除':'删除',()=>{
  if(all)items.length=0;else items.splice(index,1);
  change(items.length?Math.min(index,items.length-1):-1);
  if(!items.length)document.querySelector('[data-act=new]').focus({preventScroll:true});
 });
}
function rowAction(a,i){
 if(locked()||!acl||!draft.items[i])return;
 const it=draft.items[i];
 if(a==='edit')return openEdit(it.id);
 if(a==='toggle'){
  if(it.invalid&&!it.enabled)return toast('目标已不可用，请先编辑并更换目标');
  it.enabled=!it.enabled;change(i,a)
 }else{
  const j=i+(a==='up'?-1:1);
  if(!draft.items[j])return;
  [draft.items[i],draft.items[j]]=[draft.items[j],it];change(j,a);
  toast(`${it.title}已移至第 ${j+1} 位`)
 }
}
function saved(){
 clearEdit();update();toast('已保存，当前组织首页已生效')
}
async function save(){
 if(!canSave()||serviceEditor.isOpen())return;
 const bad=serviceDirty()?draft.items.findIndex(it=>it.enabled&&it.invalid):-1;
 if(bad>=0){saveState='invalid';update(bad);return}
 const id=++job,who=org,store=db,behavior=failSave,payload=copy(draft);
 payload.rev++;failSave='';saveState='busy';update();
 const result=behavior==='fail'?{error:true}:behavior==='conflict'?{conflict:copy(live())}:await commit(who,payload);
 if(result.value)store[who]=result.value;
 await new Promise(r=>setTimeout(r,440));
 if(job!==id||!acl)return;
 if(result.conflict){saveState='conflict';update();return}
 if(result.error){saveState='error';update();return}
 if(behavior==='unknown'){
  saveState='checking';update();
  setTimeout(()=>{if(job===id){saveState='unknown';update()}},800)
 }else saved()
}
function verify(){
 if(saveState!=='unknown')return;
 const id=job;saveState='checking';update();
 setTimeout(()=>{if(job===id)saved()},500)
}

function settings(){
 const ctl=(id,title,pairs,val)=>`<label>${title}<select id="${id}">${options(pairs,val)}</select></label>`;
 const html=`<div class="sceneHint"><b>${sceneId(sid)} · ${scenes[sid-1]}</b><p>${hints[sid-1]}</p></div>
 <div class="opts">${ctl('setOrg','模拟组织',[['甲','甲组织'],['乙','乙组织']],org)}
 ${ctl('setAcl','后台权限',[[1,'有页面装修权限'],[0,'无页面装修权限']],+acl)}
 ${ctl('setSave','下次保存',[['','正常保存'],['fail','保存失败'],['unknown','响应丢失，核对结果'],['conflict','他人已保存，发生冲突']],failSave)}
 ${ctl('setLoad','读取与上传',[['','正常'],['fail','后台读取失败'],['upload','下一次上传失败']],uploadFail?'upload':'')}
 ${ctl('setH5','H5 模拟状态',[['','正常'],['error','配置加载失败'],['iconError','服务图标加载失败'],['ipError','顶部形象加载失败'],['denied','目标无权限'],['expired','身份过期'],['stopped','服务停用'],['linkError','链接无法打开']],h5mode)}
 ${ctl('setNum','示例服务数量',[['','保留当前配置'],...Array.from({length:10},(_,i)=>[i,i+' 个入口'])],'')}</div>
 <p class="settingsTip">调整数量会载入临时示例。${transient?'当前为独立场景，刷新后恢复初始示例。':repo?'常规配置保存在本浏览器。':'本浏览器仅保留本次打开期间的数据。'}</p>`;
 pop('演示设置',html,btn('reset','重置场景','link reset')+btn('dismiss','取消','btn')+btn('accept','应用设置','btn primary'),(vals)=>{
  const {setOrg:who,setAcl,setSave,setLoad,setH5,setNum}=vals;
  const access=setAcl==='1',changeOrg=who!==org,forced=setNum!==''||setLoad==='fail';
  const apply=()=>{
   const resetUI=changeOrg||forced||acl!==access;
   org=who;acl=access;h5mode=setH5;failSave=setSave;uploadFail=setLoad==='upload';
   if(setNum!==''){
    db=copy(db);transient=true;
    const n=+setNum;
    db[org]={...base(Math.max(n,2)),ip:live().ip};
    if(!n)db[org].items.forEach(it=>it.enabled=false);
    if(n===1)db[org].items.length=1;
    if(sid===17&&n>=6){db[org].items[n-1].title='常用服务指南';db[org].items[n-1].sub='查看常用服务指南'}
   }
   if(resetUI)clearEdit();
   if(!acl){mobile=false;page='edit'}
   else if(page==='backstage')page='home';
   if(setLoad==='fail'&&acl){mobile=false;readError=true;loadPage(550);return}
   if(resetUI||mobile)render();
   toast('演示设置已更新')
  };
  if(!access||(!changeOrg&&!forced))apply();else leaving(apply);
 },true);
}
function reset(){
 dismiss();
 confirmAction('重置当前场景？',transient?'将恢复当前场景的初始示例。':'将清除甲、乙组织在本原型中的本地配置，恢复小豹和双卡。','重置',async()=>{
  clearEdit();
  if(!transient){
   session.main=null;
   await Promise.all(['甲','乙'].map(k=>commit(k,base(),true)))
  }
  await enter(sid)
 })
}
function switchOrg(){
 const who=org==='甲'?'乙':'甲';
 confirmAction('切换组织',`当前为${orgName()}，切换后将加载${who}组织的首页配置。`,'切换到'+who+'组织',()=>leaving(()=>{org=who;clearEdit();if(page==='edit')loadPage();else render()}))
}
async function fresh(){
 if(!transient){
  const who=org,seen=await readSaved(org);
  if(org===who&&seen&&seen.rev>live().rev){
   if(!dirty())draft=copy(seen);
   db[org]=seen
  }
 }
 syncPhone();toast('首页已刷新')
}
function showClient(isMobile){
 if(mobile===isMobile)return;
 if(serviceEditor.isOpen())return confirmAction('关闭编辑表单？','尚未确定的单个模块内容将被放弃，首页装修中的其他修改仍会保留。','关闭并切换',()=>{serviceEditor.close();showClient(isMobile)});
 mobile=isMobile;render()
}
function handleClick(e){
 const b=e.target.closest('[data-act]');
 if(!b||b.disabled)return;
 const a=b.dataset.act;
 if(layer.innerHTML&&!layer.contains(b))return;
 switch(a){
 case 'dismiss':dismiss();break;
 case 'accept':{
  const accept=closing,vals=Object.fromEntries([...layer.querySelectorAll('select')].map(s=>[s.id,s.value]));
  dismiss();accept?.(vals);break}
 case 'home':leaving(()=>{page='home';render();$('[data-act=enter]')?.focus({preventScroll:true})});break;
 case 'enter':loadPage();break;
 case 'mobile':showClient(true);break;
 case 'admin':showClient(false);break;
 case 'fresh':fresh();break;
 case 'collapse':collapsed=!collapsed;$('.shell').classList.toggle('collapsed',collapsed);break;
 case 'org':switchOrg();break;
 case 'account':settings();break;
 case 'backstage':page='backstage';render();break;
 case 'messages':toast('暂无新消息');break;
 case 'other':toast(`${b.textContent.trim()}为已有功能，本次演示仅开放「页面装修」`);break;
 case 'choose':$('#ipFile').click();break;
 case 'ipCancel':seq++;ipState=ipErr='';draft.ip=ipUndo??live().ip;ipUndo=null;change();break;
 case 'ipDefault':seq++;ipUndo=draft.ip;draft.ip='';change();break;
 case 'new':openEdit(null);break;
 case 'deleteAll':removeServices(null);break;
 case 'delete':removeServices(+b.closest('tr').dataset.index);break;
 case 'edit':case 'up':case 'down':case 'toggle':rowAction(a,+b.closest('tr').dataset.index);break;
 case 'save':save();break;
 case 'verify':verify();break;
 case 'reload':confirmAction('重新加载最新配置？','重新加载将替换本页尚未保存的修改。','重新加载',()=>{clearEdit();loadPage()});break;
 case 'goPreview':$('#preview').scrollIntoView({behavior:'smooth'});break;
 case 'goEdit':$('.work').scrollTo({top:0,behavior:'smooth'});break;
 case 'settings':settings();break;
 case 'reset':reset();break
 }
}
document.addEventListener('click',handleClick);
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='scenes'){
  const next=+el.value;el.value=sid;leaving(()=>enter(next))
 }else if(el.id==='device'){
  contentWidth=+el.value;$('.device').style.setProperty('--width',contentWidth+'px')
 }else if(el.id==='ipFile'){const file=el.files[0];el.value='';upload(file)}
});
document.addEventListener('keydown',e=>{
 if(!layer.innerHTML)return;
 if(e.key==='Escape'){e.preventDefault();dismiss()}
 if(e.key==='Tab'){
  const controls=[...layer.querySelectorAll('select,button')],first=controls[0],last=controls.at(-1);
  if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
  if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
 }
});
window.addEventListener('beforeunload',e=>{
 if(dirty()||ipState||locked()||serviceEditor.isOpen()){e.preventDefault();e.returnValue=''}
});
async function boot(){
 repo=await openDB();
 const img=new Image();img.src=sampleIP;
 try{
  await img.decode();const c=document.createElement('canvas');c.width=c.height=360;
  c.getContext('2d').drawImage(img,0,0,360,349);sampleIP=c.toDataURL('image/png')
 }catch{sampleIP=LEOPARD}
 await enter(sid,true)
}
boot();
})();
