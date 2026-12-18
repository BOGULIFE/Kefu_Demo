;(function(){
 const published='已发布',draft='草稿',stopped='已停用'
 const groups=['一级分类','二级问题','三级问题']
 let stores
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const norm=v=>v.toLowerCase().replace(/[\s？?。！!，,]/g,'')
 const node=(id,parent,q,a='',state=published,alias=null)=>({id,parent,q,a,state,alias})
 function reset(){
  stores=[[
   node(1,0,'OPC协作结算','',draft),
   node(2,1,'协作结算明细在哪看？','请在协作项目的结算明细中查看。'),
   node(3,0,'常见问题'),
   node(4,3,'右豹收益可以提现到哪里？','请在钱包的提现页面查看当前可用的收款方式。',published,/收益.*提现到|提现到哪/),
   node(5,3,'字节 UID 怎么绑定？','请进入「我的」中的「账号绑定」，选择字节账号，填写 UID 后按提示确认绑定。',published,/字节.*绑定|绑定.*字节|uid.*绑|绑.*uid/),
   node(6,3,'平台有没有年龄限制？','您可以在平台服务协议中查看年龄要求，参与项目前也请核对项目的参与条件。',published,/年龄限制|年龄要求/),
   node(7,3,'平台项目数据多久更新一次？','各项目的数据更新时间可能不同，您可以在项目详情页查看更新说明。',published,/项目数据.*更新/),
   node(8,3,'手机号注销了收不到验证码无法登录怎么换绑？','请联系人工客服，说明原手机号无法接收验证码，按提示完成身份核验。',published,/手机.*换绑/),
   node(9,3,'番茄达人中心无法登录','请先确认所选账号与绑定账号一致，再重新登录达人中心。'),
   node(10,3,'账号密码怎么修改？','请前往「我的 → 账号安全 → 修改密码」，按页面提示完成验证。',published,/修改.*密码|密码.*改/),
   node(11,3,'账号注销多久后可以重新注册？','请参考注销确认页所示的重新注册条件。'),
   node(12,3,'项目审核需要多久？','请查看当前项目详情中的审核周期说明。','已停用'),
   node(13,0,'新手教程'),
   node(14,13,'如何查看项目教程？','您可以进入项目详情，打开「项目教程」查看。'),
   node(15,14,'项目教程视频在哪里？','请在项目教程页中选择「视频教程」。',published,/教程视频/),
  ],[]]
 }
 function path(list,n){
   const chain=[n]
   while(chain[0].parent){const p=list.find(i=>i.id===chain[0].parent);if(!p)break;chain.unshift(p)}
   return chain
 }
 function reason(list,n){
  if(n.state!==published)return n.state
  if(path(list,n).some(i=>i.state!==published))return '上级未发布'
  if(!n.a.trim())return '仅分类'
  return '可引用'
 }
 function find(org,q){
  const list=stores[org],s=norm(q)
  const matched=list.filter(n=>n.parent&&(norm(n.q)===s||s.includes(norm(n.q))||(n.alias&&n.alias.test(s))))
  if(!matched.length)return {matched:false}
  const ready=matched.filter(n=>reason(list,n)==='可引用')
  const hit=ready[0]
  if(!hit||ready.some(n=>n.a!==hit.a))return {matched:true,answer:null}
  return {matched:true,answer:{title:'问题导航 · '+path(list,hit).map(i=>i.q).join(' / '),text:hit.a}}
 }
 function mount(host,org,source,id){
  const list=stores[org]
  const btn=(title,act,key='',cl='')=>'<button type="button" data-g="'+act+'" data-id="'+key+'" class="kbbtn '+cl+'">'+title+'</button>'
  const link=(title,act,key)=>btn(title,act,key,'kblink')
  let selected=list.find(x=>x.id===id)||list.find(x=>x.id===5)||list[0],search=''
  let field=null
  function draw(){
   if(!host.isConnected)return
   const ready=list.filter(n=>reason(list,n)==='可引用').length
   host.innerHTML=(source?'<div class="kbhead" data-guide-source><div><strong>YOU BAO / SERVICE OPERATIONS</strong><h1>问题导航 <span>'+(org?'右豹 · 华东':'右豹')+'</span></h1></div>'+btn('查看知识库关联','linked')+'</div><section class="kbcard"><div class="gdHead"><div><b>问题导航与解决方案</b><small>新增节点最多两级，存量三级仍可维护。历史会话保留当时的答案。</small></div><div>'+btn('刷新','refresh')+btn('＋ 一级分类','add',0,'kbmain')+'</div></div>':'')+
   '<div class="gdStrip"><div><b>自动关联问题导航</b><p>本组织全部节点同步展示。问题及其上级均已发布，且有解决方案时，客服才能引用。'+(source?'':'内容由「问题导航」统一维护。')+'</p></div>'+(source?'':btn('前往问题导航','source',selected?.id))+'</div>'+
   '<div class="gdSearch"><input placeholder="搜索节点名称或解决方案" aria-label="搜索节点名称或解决方案" value="'+esc(search)+'"><span>共 '+list.length+' 个节点　·　<b>'+ready+' 条可引用</b></span><small>原型演示数据</small></div>'+
   '<div class="gdSplit"><div class="kbscroll"><table class="gdTable"><thead><tr><th>分类 / 问题</th><th>层级</th><th>状态</th><th>AI 引用</th><th>操作</th></tr></thead><tbody></tbody></table></div><div class="gdPreview"></div></div>'+(source?'</section>':'')
   host.querySelector('.gdSearch input').oninput=e=>{search=e.target.value;table()}
   table()
  }
  function table(){
   const visible=list.filter(n=>norm(path(list,n).map(i=>i.q).join('')+n.a).includes(norm(search)))
   if(!visible.includes(selected))selected=visible[0]
   host.querySelector('tbody').innerHTML=visible.map(n=>{
    const depth=path(list,n).length-1,why=reason(list,n)
    return '<tr class="'+(selected===n?'gdPicked':'')+'" data-g="select" data-id="'+n.id+'"><td style="padding-left:'+(12+depth*20)+'px">'+(depth?'':'⌄ ')+'<button class="gdName" data-g="select" data-id="'+n.id+'">'+esc(n.q)+'</button></td><td>'+groups[depth]+'</td><td><span class="kbtag '+(n.state===published?'':n.state===draft?'wait':'bad')+'">'+n.state+'</span></td><td class="'+(why==='可引用'?'gdOk':'gdDim')+'">'+(why==='可引用'?why:why==='仅分类'?why:'不可引用')+'</td><td>'+ (source?link('编辑','edit',n.id)+(depth===0?link('新增下级','add',n.id):'')+link(n.state===published?'停用':'发布','status',n.id):link('查看方案','select',n.id))+'</td></tr>'
   }).join('')||'<tr><td colspan="5" class="kbempty">暂无匹配的导航内容</td></tr>'
   const n=selected,side=host.querySelector('.gdPreview')
   if(!n){side.innerHTML='<small>暂无可预览的解决方案</small>';return}
   const why=reason(list,n)
   side.innerHTML='<small>方案预览</small><p class="gdPath">'+esc(path(list,n).map(i=>i.q).join(' / '))+'</p><h3>'+esc(n.q)+'</h3><div class="gdStatus '+(why==='可引用'?'gdOk':'')+'">'+(why==='可引用'?'✓ 已关联，可用于生成回复':'当前不可引用 · '+why)+'</div><p class="gdBody">'+esc(n.a||'此节点用于分组，请选择下级问题查看解决方案。')+'</p>'+
   (source?btn('编辑此节点','edit',n.id):btn('去源模块维护','source',n.id))+(why==='可引用'?btn('模拟提问','try',n.id,'kblink'):'')
  }
  function commit(msg){draw();window.knowledgeChanged?.(org);window.toast(msg)}
  function edit(n,parent){
   const child=n?n.parent:parent
   field=n
   host.insertAdjacentHTML('beforeend','<div class="kbmask"><section class="kbpanel" role="dialog" aria-modal="true"><header>'+(n?'编辑节点':child?'新增问题':'新增一级分类')+btn('×','cancel')+'</header><article><label>'+(child?'问题名称':'分类名称')+'<input id="guideName" value="'+esc(n?.q)+'"></label>'+(child?'<label>解决方案<textarea rows="7" id="guideText">'+esc(n?.a)+'</textarea></label>':'')+'<label>状态　<select class="bd" id="guideStatus">'+[draft,published,stopped].map(t=>'<option '+(n?.state===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label><div class="kbtip">保存后同步关联到当前组织的 AI知识库。草稿、停用内容及其下级不用于生成回复。</div></article><footer>'+(n&&!list.some(i=>i.parent===n.id)?link('删除节点','delete',n.id):'')+btn('取消','cancel')+btn('保存','save',child,'kbmain')+'</footer></section></div>')
   host.querySelector('#guideName').focus()
  }
  host.onclick=e=>{
   const b=e.target.closest('[data-g]');if(!b)return
   const k=b.dataset.g,key=+b.dataset.id,n=list.find(i=>i.id===key)
   if(k==='select'){selected=n;table();return}
   if(k==='try'&&n&&reason(list,n)==='可引用')return window.tryQuestion(n.q)
   if(k==='source')return window.visitGuide(key)
   if(!source)return
   if(k==='linked')return window.visitKnowledge()
   if(k==='refresh'){draw();window.toast('导航已刷新');return}
   if(k==='edit'||k==='add')return edit(k==='edit'?n:null,key)
   if(k==='cancel'){host.querySelector('.kbmask')?.remove();return}
   if(k==='status'){n.state=n.state===published?stopped:published;selected=n;commit('状态已更新，知识库已同步');return}
   if(k==='delete'&&n&&confirm('删除此节点？知识库将同步移除该内容。')){list.splice(list.indexOf(n),1);commit('已移除关联内容');return}
   if(k!=='save')return
   const q=host.querySelector('#guideName').value.trim(),a=host.querySelector('#guideText')?.value.trim()||'',state=host.querySelector('#guideStatus').value
   if(!q||(key&&state===published&&!a))return window.toast('请填写节点名称和有效的解决方案')
   if(field){if(field.q!==q)field.alias=null;Object.assign(field,{q,a,state});selected=field}
   else{const x=node(Math.max(0,...list.map(i=>i.id))+1,key,q,a,state);let pos=list.length
    if(key){pos=list.findIndex(i=>i.id===key)+1;while(pos<list.length&&path(list,list[pos]).some(i=>i.id===key))pos++}
    list.splice(pos,0,x);selected=x}
   search='';commit('保存成功，已同步至 AI知识库')
  }
  if(source)host.onkeydown=e=>{if(e.key==='Escape')host.querySelector('.kbmask')?.remove()}
  draw()
 }
 window.Guide={mount,find,reset}
})();
