;(function kbModule(){
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), norm=v=>v.trim().replace(/\s+/g,' ')
 const now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'})
 const names=['右豹','右豹 · 华东'],tabs=['问答','文档','导入记录','问题导航']
 const seed=[
 ['如何查看工单处理结果？','请在客服首页打开「工单记录」，选择对应工单查看进度。工单完结后，可在详情中查看处理结果。'],
 ['如何联系人工客服？','请在客服首页点击「人工客服」，描述您遇到的问题。'],
 ['如何提交反馈？','请在客服首页选择「提交工单反馈」，选择问题类型并填写相关信息。'],
 ['提现记录在哪里查看？','请进入「我的」中的钱包，选择提现记录。'],
 ['忘记登录密码怎么办？','请在登录页点击「忘记密码」，按照提示完成验证。'],
 ['如何查看活动规则？','进入活动详情页，点击「活动规则」查看参与条件。'],
 ['如何修改头像？','请打开个人资料，点击头像并选择新图片。'],
 ['如何发送截图？','请点击对话框下方图片按钮，选择截图并发送。'],
 ...['账号绑定','实名信息','收款方式','个人昵称','消息通知','账号安全','登录设备','隐私设置','任务记录','邀请记录','收益明细','推广工具','版本信息'].map(q=>['在哪里查看'+q+'？','打开「我的」，点击「'+q+'」即可查看相关信息。'])
 ]
 let data,root,o,db,tab,page,batch,box,rows,conflict,blocked,loading=false,stamp=0
 const sheetRows=[['星河计划','2.50 元 / 单','有效订单','已通过审核且未退款的订单'],['云帆计划','4.00 元 / 人','有效新增用户','首次注册且通过核验的用户']]
 const err='第 3 行，答案不能为空。请补齐后重新导入。'
 function reset(){
 Guide.reset()
 const t='2026-12-18 09:15:06'
 data=[{qa:seed.map(([q,a],i)=>({q,a,time:t,b:i<3?1:0})),docs:[
 {file:'日常接待规范.pdf',valid:t,time:t},
 {file:'项目结算标准.xlsx',sheet:true,valid:t,time:t},
 {file:'工单跟进说明.txt',busy:true,time:t},
 {file:'开票指引.pdf',demo:true,valid:t,time:t},
 {file:'服务时间说明.txt',busy:true,valid:'2026-12-16 10:30:00',time:t},
 {file:'待修正资料.pdf',error:'未提取到可读文字，请上传含正文的文档。',valid:'2026-12-15 14:20:00',time:t},
 {file:'账户常见问题.docx',error:'文档已加密，请移除密码后重新上传。',time:t}],jobs:[{file:'业务咨询问答.xlsx',error:err,time:t},{file:'接待基础问答.xlsx',id:1,n:3,time:t}]},{qa:[],docs:[],jobs:[]}]
 }
 reset()
 function find(org,q){
 const d=data[org],s=norm(q||'').replace(/[？?。！!]/g,'')
 if(!s)return null
 const linked=Guide.find(org,s)
 if(linked.matched)return linked.answer
 const sheet=d.docs.find(i=>i.valid&&i.sheet)
 if(sheet&&/收益|单价|结算标准/.test(s)&&!/到账|几时|什么时候|多久|个人|我的收益/.test(s)){
   const matches=sheetRows.filter(row=>s.includes(row[0]))
   if(matches.length)return {title:(sheet.activeFile||sheet.file)+' · 项目标准（演示数据）',text:matches.map(([name,price,unit,rule])=>name+'按'+unit+'结算，标准为'+price+'，仅适用于'+rule+'。').join('')}
 }
 const x=d.qa.find(i=>{const k=norm(i.q).replace(/[？?。！!]/g,'');return k===s||(k.length>3&&s.includes(k))})
 if(x)return {title:x.q,text:x.a}
 if(/赔|多久|时间|时限|到账|能办完|今天|几天/.test(s))return null
 const key=/工单|反馈.*哪/.test(s)?'工单处理结果':/人工客服/.test(s)?'人工客服':null
 const a=d.qa.find(i=>key?i.q.includes(key):s.length>3&&i.q.includes(s))
 if(a)return {title:a.q,text:a.a}
 const f=d.docs.find(i=>i.valid&&i.demo&&!i.sheet&&/发票/.test(s))
 return f?{title:f.file,text:'您可以在账单详情中查看开票指引。'}:null
 }
 const btn=(txt,k,cl='',dis=false)=>`<button type="button" data-kb="${k}" class="kbbtn ${cl}" ${dis?'disabled':''}>${txt}</button>`
 const link=(t,k)=>btn(t,k,'kblink'), get=s=>root.querySelector(s)
 const row=(v)=>`<tr>${v.map(i=>`<td>${i}</td>`).join('')}</tr>`
 const status=r=>r.busy?'<span class="kbtag wait">解析中</span>':r.error?'<span class="kbtag bad">解析失败</span>':'<span class="kbtag">已生效</span>'
 function header(){return `<div class="kbhead"><div><strong>YOU BAO / SERVICE OPERATIONS</strong><h1>AI知识库 <span>${names[o]}</span></h1></div>${blocked?'':`<div>${btn('↻ 刷新','refresh')}${btn('↑ 上传资料','upload')}${btn('＋ 新增问答','new','kbmain')}</div>`}</div>`}
 function renderGuide(){root.innerHTML=header()+`<section class="kbcard"><nav>${tabs.map((x,i)=>btn(x,'tab:'+i,i===tab?'kbon':'')).join('')}</nav><div id="linkedGuide"></div></section>`; Guide.mount(get('#linkedGuide'),o,false)}
 function render(){
 if(!root||!root.isConnected)return
 if(tab===3&&!blocked){renderGuide();return}
 const list=[db.qa.filter(x=>!batch||x.b===batch.id),db.docs,db.jobs][tab]
 const max=Math.max(1,Math.ceil(list.length/20));page=Math.min(max,Math.max(1,page))
 rows=list.slice((page-1)*20,page*20)
 const heads=['标准问题|答案摘要|来源|最近生效时间|维护人|操作','资料名称|文档类型|当前版本生效时间|最近上传状态|操作','文件名|提交人|提交时间|状态|本批生效|操作'][tab].split('|')
 const table=rows.map((r,i)=>{
 const file=`<b>${esc(r.file)}</b>`,state=status(r)+(r.valid&&(r.error||r.busy)?'<small>原版本仍生效</small>':'')
 const ext=tab===1?r.file.split('.').pop().toLowerCase():''
 const type=['doc','docx'].includes(ext)?'Word':['xls','xlsx'].includes(ext)?'Excel':ext.toUpperCase()
 const download=tab===1?link('下载查看','download:'+i):''
 const op=download+(r.error?link('查看原因','why:'+i)+link('修正重传','retry:'+i):r.busy?(download?'':'—'):tab===1?link('更新文件','retry:'+i):link('查看问答','group:'+i))+(tab===1?btn('删除','remove:'+i,'kblink kbremove'):'')
 return row(!tab?[`<b>${esc(r.q)}</b>`,`<div class="kbcut" title="${esc(r.a)}">${esc(r.a)}</div>`,r.b?'Excel 导入':'在线新增',r.time,'管理员',link('编辑','edit:'+i)]:tab===1?[file,esc(type),r.valid||'—',state,op]:[file,'管理员',r.time,state,r.busy?'—':(r.n||0)+' 条',op])
 }).join('')
 root.innerHTML=header()+`
 <section class="kbcard">${blocked?'<div class="kbempty">该内容不存在或无权访问</div>':`<nav>${tabs.map((x,i)=>btn(x,'tab:'+i,i===tab?'kbon':'')).join('')}</nav>
 ${batch?`<div class="kbtip">${esc(batch.file)}　${batch.time} ${link('返回全部问答','tab:0')}</div>`:''}
 ${tab===1&&db.docs.some(r=>r.valid&&r.sheet)?'<div class="kbtip">收益表演示　'+link('模拟提问 · 星河计划','askSheet:0')+link('模拟提问 · 云帆计划','askSheet:1')+'</div>':''}
 <div class="kbscroll"><table${tab===1?' class="kbdocs"':''}><thead><tr>${heads.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${loading?'':table}</tbody></table></div>
 ${loading||!rows.length?`<div class="kbempty">${loading?'正在加载…':'暂无'+tabs[tab]}</div>`:''}
 <footer>共 ${list.length} 条　 每页 20 条 <div>${btn('上一页','prev','',page<=1)} ${page} / ${max} ${btn('下一页','next','',page>=max)}</div></footer>`}</section>`
 }
 function drawer(title,body,cta){
 root.insertAdjacentHTML('beforeend',`<div class="kbmask"><section class="kbpanel" role="dialog" aria-modal="true" aria-label="${title}"><header>${title}${btn('×','close')}</header><article><div class="kbmuted">所属组织　${names[o]}</div>${body}<div role="alert" class="kberr"></div></article><footer>${btn(cta?'取消':'关闭','close')}${cta?btn(cta,'submit','kbmain'):''}</footer></section></div>`)
 get('.kbpanel input:not([type=file]),.kbpanel article button,.kbpanel footer button')?.focus()
 }
 function close(force=false){
 if(box?.type==='edit'&&!force&&((get('#kbq').value!==(box.r?.q||''))||(get('#kba').value!==(box.r?.a||'')))&&!confirm('放弃本次修改？'))return
 box=null;get('.kbmask')?.remove();render()
 }
 function downloadDocument(r){
  let file=r.uploadedFile
  if(!file){
   const data=window.kbDownloads?.[r.file]
   if(!data)return window.toast('原文件暂不可用，请重新上传')
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   file=new Blob([bytes],{type:'application/octet-stream'})
  }
  const url=URL.createObjectURL(file),a=document.createElement('a')
  a.download=r.file;a.href=url
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function edit(r){
 box={type:'edit',r}
 drawer(r?'编辑问答':'新增问答',`<label>问题 *<input id="kbq" placeholder="请输入用户常问的问题" value="${esc(r?.q)}"></label><label>答案 *<textarea id="kba" rows="9" placeholder="请写清答复、适用条件与例外">${esc(r?.a)}</textarea></label><p>来源　${r?.b?'Excel 导入':'在线新增'}</p><div class="kbtip">保存成功后，本组织接待时即可使用。</div>`,'保存')
 }
 function upload(excel,r){
 box={type:'upload',excel,r}
 drawer(r?'更新文件':'上传资料',`<p>${r?`原文档　${esc(r.file)}`:btn('上传文档','doc',excel?'':'kbon')+btn('批量导入问答','excel',excel?'kbon':'')}</p>
 <div class="kbtip">${excel?'仅支持 .xlsx，最多 5 MB、1,000 条问答。首行包含问题、答案两列。'+link('下载问答模板','tpl'):'支持 Word、PDF、TXT、Excel（.xls / .xlsx），单份不超过 100 MB。<br>收益标准等业务表格可直接上传，保留表头与行列关系，无需套用问答模板。'}</div>
 <label class="kbfile">＋ 选择文件<input type="file" accept="${excel?'.xlsx':'.doc,.docx,.pdf,.txt,.xls,.xlsx'}"></label>
 <div class="kbmuted">原型演示 · 仅模拟解析，文件不会上传</div>${excel?'':link('使用 Excel 收益表样例','sampleSheet')}${link('使用成功样例','good')}${link('使用失败样例','bad')}<p class="kbselected"></p>`,'提交上传')
 get('[data-kb=submit]').disabled=true
 get('input[type=file]').onchange=e=>pick(e.target.files[0])
 }
 function error(s){get('.kberr').textContent=s}
 function pick(f,bad=false){
 const ex=box.excel,mb=ex?5:100
 box.f=null;get('[data-kb=submit]').disabled=true;get('.kbselected').textContent=''
 if(!f)return
 if(!(ex?/\.xlsx$/i:/\.(docx?|pdf|txt|xlsx?)$/i).test(f.name)||!f.size||f.size>mb*1048576)return error('请检查文件格式，文件不能为空或超过 '+mb+' MB。')
 error('');box.f=f;box.bad=bad;get('.kbselected').innerHTML=esc(f.name)+'　'+Math.ceil(f.size/1024)+' KB '+link('移除','clear')
 get('[data-kb=submit]').disabled=false
 }
 function submit(){
 if(box.type==='edit'){
 const q=get('#kbq').value.trim(),a=get('#kba').value.trim(),r=box.r
 if(!q||!a){get(q?'#kba':'#kbq').focus();return error(q?'请填写答案':'请填写问题')}
 if(db.qa.some(i=>i!==r&&norm(i.q)===norm(q)))return error('本组织已有相同问题，请编辑原条目')
 if(conflict&&r){conflict=false;get('.kberr').innerHTML='内容已更新，请核对最新版本。<p>当前已生效　'+esc(r.a)+'</p>'+link('载入最新版本','reload');get('[data-kb=submit]').disabled=true;return}
 const item=Object.assign(r||{},{q,a,time:now()});db.qa=[item,...db.qa.filter(i=>i!==item)]
 if(!r)batch=null
 tab=0;page=1;close(true);window.toast('保存成功，已生效');window.knowledgeChanged?.(o);return
 }
 const {excel,r,f,bad}=box
 if(!f)return
 const org=o,store=db,arr=excel?db.jobs:db.docs
 let item=r||(!excel&&arr.find(i=>i.file===f.name))
 if(item?.busy)return error('该文档正在解析中')
 if(item&&!r&&!confirm('文档同名，确认更新原文档？取消后请更名再上传。'))return
 item=item||{};const id=Date.now()
 if(arr.includes(item))arr.splice(arr.indexOf(item),1)
 const time=now()
 if(!excel)item.uploadedFile=f instanceof File?f:null
 Object.assign(item,{time,busy:true,error:'',id,file:f.name})
 arr.unshift(item);page=1;batch=null;tab=excel?2:1;close(true);window.toast('已受理，正在解析')
 setTimeout(()=>{
 if(!arr.includes(item)||item.id!==id)return
 item.busy=false
 if(bad)item.error=excel?err:'未提取到可读文字，请上传含正文的文档。'
 else if(excel){
 const qs=[['如何获取发票？','请打开账单详情查看开票指引。'],['如何核对账单？','请进入钱包查看账单明细。'],['发票抬头在哪里填写？','请在开票页面填写发票抬头。']]
 if(qs.some(([q])=>store.qa.some(i=>i.q===q)))item.error='库内已有相同问题，本批生效 0 条。请移除重复问题。'
 else{item.n=3;store.qa.unshift(...qs.map(([q,a])=>({q,a,b:id,time:now()})))}
 }else{item.valid=now();item.demo=true;item.activeFile=item.file;item.activeSource=item.source;item.sheet=/\.xlsx?$/i.test(item.file)}
 if(data[org]!==store)return
 if(db===store&&!box&&get('.kbcard')&&!get('[data-guide-source]'))render()
 if(!item.error)window.knowledgeChanged?.(org)
 },1650)
 }
 function action(e){
 if(blocked)return
 const b=e.target.closest('[data-kb]');if(!b)return
 const [k,n]=b.dataset.kb.split(':'),r=rows[+n]
 if(k==='tab'||k==='group'){batch=k==='tab'?null:r;page=1;tab=batch?0:+n;render();return}
 if(k==='prev'||k==='next'){page+=k==='prev'?-1:1;render();return}
 if(k==='refresh'){loading=true;render();setTimeout(()=>{loading=false;if(!box&&get('.kbcard')&&!get('[data-guide-source]'))render()},350);return}
 if(k==='new'||k==='edit')return edit(r)
 if(k==='remove'&&tab===1&&r){
 const index=db.docs.indexOf(r)
 if(index<0||!confirm('确认删除「'+r.file+'」？\n'+(r.busy?'解析将停止。':'')+'知识库将清除该文件所有版本的知识，后续 AI 回复将不再引用。删除后无法恢复。'))return
 db.docs.splice(index,1)
 render()
 if(r.valid)window.knowledgeChanged?.(o)
 window.toast('文档已删除，相关知识已清除')
 return
 }
 if(k==='download'&&tab===1&&r)return downloadDocument(r)
 if(k==='why'){box={type:'why'};return drawer('失败详情',`<p>${esc(r.file)}</p><div class="kbtip">${esc(r.error)}</div>${tab===2?'本批生效 0 条':''}`)}
 if(k==='upload'||k==='retry')return upload(tab===2,tab===1?r:null)
 if(k==='doc'||k==='excel'){if(box.f&&!confirm('切换后需重新选择文件，继续？'))return;close(true);return upload(k==='excel')}
 if(k==='askSheet'){box=null;window.tryQuestion(sheetRows[n][0]+'的收益标准是什么？');return}
 if(k==='sampleSheet')return pick({name:'项目收益标准.xlsx',size:66458})
 if(k==='tpl')return window.downloadTemplate()
 if(k==='good'||k==='bad')return pick({name:(k==='good'?'开票指引':'待修正资料')+(box.excel?'.xlsx':'.pdf'),size:52400},k==='bad')
 if(k==='clear'){get('input[type=file]').value='';return pick()}
 if(k==='close')return close()
 if(k==='reload'){const t=box.r;close(true);return edit(t)}
 if(k==='submit')submit()
 }
 function mount(el,org,scene){
 root=el;o=Number(org);db=data[o];box=batch=null;blocked=scene===17;conflict=scene===12;loading=false
 page=1;tab=scene===21?3:scene===22?1:[10,15,16].includes(scene)?2:[13,14].includes(scene)?1:0
 root.onclick=action;root.onkeydown=e=>{if(e.key==='Escape'&&box)close()};render()
 if(scene===11||scene===12)edit(scene===12?db.qa[0]:null)
 if(scene===22){upload(false);pick({name:'项目收益标准.xlsx',size:66458})}
 if([13,14,15].includes(scene))upload(scene===15,scene===14?db.docs[0]:null)
 }
 window.KB={mount,find,reset}
})();
