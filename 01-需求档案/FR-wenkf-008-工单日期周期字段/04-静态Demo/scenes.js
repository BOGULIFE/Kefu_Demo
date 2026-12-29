let lastTemplate=null;
function isShown(t){return Boolean(t)&&t.visible!==false}
function fieldHelp(f){
 const text=(f.description||'').trim();
 return text?'<div class="field-help">'+E(text)+'</div>':'';
}
function templateActions(t){
 const id='data-id="'+E(t.id)+'"';
 return '<div class="template-actions">'+button('导出','export','link',id)
   +'<span>预览</span><span>编辑</span><span class="remove-label">删除</span>'
   +button('复制链接','copy-template','link',id+(isShown(t)?'':' disabled title="此模板已隐藏，无法填写"'))+'</div>';
}
async function copyTemplateLink(el){
 const template=db.templates.find(t=>t.id===el.dataset.id);
 if(!isAdmin()||!isShown(template))return toast('该反馈类型暂不可用。');
 const url=new URL(location.href);
 url.hash='';url.search='';
 url.searchParams.set('client','h5');
 url.searchParams.set('templateId',template.id);
 const success=()=>toast('已复制「'+template.name+'」的 H5 填写链接');
 try{await navigator.clipboard.writeText(url.href);success();return}catch{}
 const text=document.createElement('textarea');
 text.value=url.href;text.style.cssText='position:fixed;top:0;left:0;opacity:0';
 document.body.append(text);text.select();
 let done=false;
 try{done=document.execCommand('copy')}catch{}
 text.remove();el.focus({preventScroll:true});
 if(done)return success();
 dialog('复制 H5 填写链接','<p>浏览器未允许自动复制，请手动复制下方链接。</p><textarea id="manual-link" readonly rows="4" aria-label="H5 填写链接">'+E(url.href)+'</textarea>',button('关闭','close-dialog','primary'));
 setTimeout(()=>$('#manual-link')?.select(),30);
}
actions['copy-template']=copyTemplateLink;
document.addEventListener('change',e=>{
 if(e.target.id!=='template-visible'||!builder)return;
 builder.visible=e.target.checked;builder.dirty=true;
 const trial=$('[data-action="try-form"]');
 if(trial)trial.disabled=!builder.visible;
});
document.addEventListener('input',e=>{
 if(e.target.dataset.edit!=='description'||!builder)return;
 const f=builder.fields.find(x=>x.id===e.target.dataset.id);
 if(f){f.description=e.target.value;builder.dirty=true;$('#preview-fields').innerHTML=previewFields()}
});
function sampleBuilder(s){
 let fields,title;
 if(s==='DX02'){
   demoDay='2026-12-25';title='活动补贴申请';
   fields=[dayField('activity','活动参与日期',fixedPeriod('2026-12-15'))];
 }else if(s==='DX04'){
   demoDay='2027-02-28';title='月度收益复核';
   fields=[dayField('monthDate','订单结算日期',{mode:'flex',unit:'month',start:'31',end:'31',back:1})];
 }else if(s==='DX05'){
   demoDay='2028-02-29';title='年度账单申诉';
   fields=[dayField('yearDate','收益到账日期',{mode:'flex',unit:'year',start:'02-29',end:'02-29',back:1})];
 }else{
   demoDay='2026-12-25';title=s==='DX06'?'订单补充反馈':'订单收益申诉';
   fields=s==='DX06'?orderFields():orderFields().slice(0,1);
   if(s==='DX06')Object.assign(fields[1],{selection:'range',name:'凭证有效期'});
 }
 let unique=title,number=2;
 while(db.templates.some(t=>t.name===unique))unique=title+' '+number++;
 return {name:unique,owner:'a',fields,dirty:false};
}
function answerError(f,v){
 const r=periodRange(f,formDraft.opened);
 if(!r||r.start!==formDraft.ranges[f.id]?.start||r.end!==formDraft.ranges[f.id]?.end)return '暂时无法核实可选日期，请重试';
 if(v==null||v==='')return f.required?'请选择'+f.name+(f.selection==='range'?'的起止日期':''):'';
 if(f.selection==='range'){
   const pair=typeof v==='string'?v.split(' 至 '):[];
   if(pair.length!==2||!pair.every(prValid)||pair[0]>pair[1])return '请选择完整有效的日期范围';
   return pair[0]<r.start||pair[1]>r.end?'起止日期须在 '+r.start+' 至 '+r.end+' 内':'';
 }
 if(typeof v!=='string'||!prValid(v))return '请选择一个有效日期';
 if(v<r.start||v>r.end)return f.name+'仅可选择 '+r.start+' 至 '+r.end;
 return '';
}
function quickTools(){
 let html='';
 if(client==='admin'&&isAdmin()){
   html+=button('周期配置','sample-week','shortcut');
   if(page==='builder')html+=button('保存并试填','try-form','shortcut',isShown(builder)?'':'disabled');
 }else if(client==='h5'&&compareForms&&page==='form'){
   html+=button('A · 29 日打开','sheet-a',activeSheet?'':'selected')+button('B · 30 日打开','sheet-b',activeSheet?'selected':'');
 }else if(client==='h5'&&page!=='form')html+=button('体验选日','sample-picker','shortcut');
 if(page==='form'&&scene==='DX11'&&fault==='unknown')html+='<small>模拟响应丢失</small>';
 return html+'<label class="quick-day">模拟日期 <input aria-label="模拟日期" id="quick-day" type="date" min="0001-01-01" max="9999-12-31" value="'+demoDay+'"></label>';
}
function toggleSheet(i){
 if(!compareForms||busy||formDraft?.unknown)return;
 activeSheet=i;formDraft=compareForms[i];render();
}
Object.assign(actions,{
 fold:()=>document.body.classList.toggle('folded'),
 'sample-week':()=>applyScene('DX03'),
 'sample-picker':()=>applyScene('DX08'),
 'sheet-a':()=>toggleSheet(0),'sheet-b':()=>toggleSheet(1),
 export:el=>{if(isAdmin())openExport(el.dataset.id)},
 'range-retry':()=>{formDraft.rangeFailed=Object.values(formDraft.ranges).some(r=>!r);render();if(formDraft.rangeFailed)toast('请重新进入表单。')},
 'range-fail':()=>{toolsOpen=false;formDraft.rangeFailed=true;render()},
 'try-form':()=>{if(!validateBuilder())return;saveTemplate(true)}
});
document.addEventListener('input',e=>{
 const c=e.target.closest('.field-editor');
 if(c){c.classList.remove('has-err');const msg=c.querySelector('.inline-err');if(msg)msg.textContent=''}
 if(builder&&$('#builder-error'))$('#builder-error').textContent='';
});
function barSize(){
 document.documentElement.style.setProperty('--demo',($('#demo .demo-bar')?.offsetHeight||48)+'px');
}
window.addEventListener('resize',barSize);
if(window.ResizeObserver)new ResizeObserver(barSize).observe($('#demo'));
document.addEventListener('click',e=>{
 if(toolsOpen&&!e.target.closest('.tools,[data-action="tools"]')){toolsOpen=false;demoBar()}
});
