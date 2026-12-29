/* FR-wenkf-004 offline workbook writer with field-ID mapping for FR-wenkf-008. */
function exportWorkbook(template, records, matches) {
  const base=['提交用户ID','工单状态','当前负责人','提交日期'];
  const active=new Set(template.fields.map(f=>f.id));
  const columns=new Map(template.fields.map(f=>[f.id,f]));
  for(const row of records) for(const f of row.fields || []) if(!columns.has(f.id)) columns.set(f.id,f);
  const fields=[...columns.values()], taken=new Set(base);
  const head=[...base,...fields.map(f=>{
    const title=f.name+(active.has(f.id)?'':'（历史已删除）');
    const name=taken.has(title)?title+'（'+f.id+'）':title;
    taken.add(name);return name;
  })];
  function cell(value){
    if(!Array.isArray(value))return value??'';
    return value.map(m=>typeof m==='string'?m:(/^https?:/.test(m.url||'')?m.url:m.name||'本地附件')).join('\n');
  }
  const rows=matches.map(t=>[t.user,t.status,staff[t.owner]||t.owner,t.created.replaceAll('/','-'),
    ...fields.map(f=>cell(t.answers?.[f.id]))]);
  const escx=s=>E(String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,''));
  function crc32(a){let c=~0;for(const b of a){c^=b;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1}return (~c)>>>0}function u32(n){return new Uint8Array([n&255,n>>>8&255,n>>>16&255,n>>>24&255])}function bytes(s){return new TextEncoder().encode(s)}
  function zip(files){let chunks=[],offset=0,central=[];for(const [name,data] of files){let n=bytes(name),d=typeof data==='string'?bytes(data):data,h=new Uint8Array(30+n.length);new DataView(h.buffer).setUint32(0,0x04034b50,true);new DataView(h.buffer).setUint16(8,0,true);new DataView(h.buffer).setUint32(18,d.length,true);new DataView(h.buffer).setUint32(22,d.length,true);new DataView(h.buffer).setUint32(14,crc32(d),true);new DataView(h.buffer).setUint16(26,n.length,true);h.set(n,30);chunks.push(h,d);let c=new Uint8Array(46+n.length);let v=new DataView(c.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(8,20,true);v.setUint32(16,crc32(d),true);v.setUint32(20,d.length,true);v.setUint32(24,d.length,true);v.setUint16(28,n.length,true);v.setUint32(42,offset,true);c.set(n,46);central.push(c);offset+=h.length+d.length}let cd=central.reduce((n,x)=>n+x.length,0),out=[...chunks,...central],e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,cd,true);v.setUint32(16,offset,true);out.push(e);let total=out.reduce((n,x)=>n+x.length,0),z=new Uint8Array(total),p=0;out.forEach(x=>{z.set(x,p);p+=x.length});return z}
  const originalZip=zip;zip=function(files){for(const f of files){if(f[0]==='xl/worksheets/sheet1.xml')f[1]=f[1].replace('<sheetData>','<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="4" width="23" customWidth="1"/><col min="5" max="100" width="32" customWidth="1"/></cols><sheetData>').replaceAll('<c t="inlineStr">','<c s="1" t="inlineStr">');if(f[0]==='[Content_Types].xml')f[1]=f[1].replace('</Types>','<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');if(f[0]==='xl/_rels/workbook.xml.rels')f[1]=f[1].replace('</Relationships>','<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');}files.push(['xl/styles.xml','<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Microsoft YaHei"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>']);return originalZip(files)};
  let sheet='<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+[head,...rows].map((row,i)=>'<row r="'+(i+1)+'">'+row.map(v=>'<c t="inlineStr"><is><t xml:space="preserve">'+escx(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';return zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],['_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],['xl/workbook.xml','<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="用户工单" sheetId="1" r:id="rId1"/></sheets></workbook>'],['xl/_rels/workbook.xml.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],['xl/worksheets/sheet1.xml',sheet]])}

function openExport(id) {
  const template=db.templates.find(item=>item.id===id);
  if(!isAdmin()||!template)return toast('当前无权导出该模板。');
  dialog('导出用户工单', `
    <div class="ex-target"><span>工单类型</span><strong>${E(template.name)}</strong></div>
    <div class="ex-options">
      <fieldset><legend>工单状态 <span class="required">*</span></legend>
      <div class="ex-status"><label><input type="checkbox" value="处理中" checked>处理中</label><label><input type="checkbox" value="已完结" checked>已完结</label></div>
      <p>按导出时的当前状态筛选，可多选。</p></fieldset>
      <fieldset><legend>提交日期</legend>
      <div class="ex-mode"><label><input type="radio" name="ex-period" value="all" checked><span>全部</span></label><label><input type="radio" name="ex-period" value="custom"><span>自定义区间</span></label></div>
      <div class="ex-dates" hidden><label>开始日期<input type="date" id="ex-start"></label><span>至</span><label>结束日期<input type="date" id="ex-end"></label></div>
      <p>按工单提交时间（北京时间）筛选，包含起止两天。</p></fieldset>
      <p class="ex-note">导出当前组织中此模板的用户工单。用户填写的日期按原答案单独列出，未填写时留空。</p>
    </div>
    <div class="ex-result" role="status" hidden></div>`,
    '<button id="ex-redo" hidden>重新导出</button><button id="ex-close">取消</button><button id="ex-submit" class="primary">确认导出</button>');
  const modal=$('#dialog-host .dialog');
  modal.classList.add('ex-modal');
  const options=modal.querySelector('.ex-options'), result=modal.querySelector('.ex-result');
  const close=$('#ex-close'), redo=$('#ex-redo'), confirm=$('#ex-submit'), dates=$('.ex-dates');
  const error=$('#dialog-error');
  let file=null;
  options.addEventListener('input',event=>{event.stopPropagation();error.textContent=''});
  options.addEventListener('change',()=>{dates.hidden=!$('input[name="ex-period"][value="custom"]').checked});
  close.onclick=()=>closeDialog(true);
  redo.onclick=()=>{
    file=null;options.hidden=false;result.hidden=true;redo.hidden=true;
    close.textContent='取消';confirm.textContent='确认导出';
  };
  confirm.onclick=async ()=>{
    if(!isAdmin()||!db.templates.some(t=>t.id===id)){closeDialog(true);return toast('当前无权导出该模板。')}
    if(file){
      const link=document.createElement('a');
      link.download=file.name;link.href=URL.createObjectURL(file.blob);
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);return;
    }
    const statuses=[...modal.querySelectorAll('.ex-status input:checked')].map(c=>c.value);
    const all=dates.hidden, start=$('#ex-start').value, end=$('#ex-end').value;
    if(!statuses.length){error.textContent='请至少选择一个工单状态';return}
    if(!all&&(!start||!end||start>end)){error.textContent='请选择有效的起止日期，开始日期不得晚于结束日期。';return}
    const records=db.tickets.filter(t=>t.templateId===id&&t.source==='用户提交');
    const matches=records.filter(t=>{
      const date=t.created.slice(0,10).replaceAll('/','-');
      return statuses.includes(t.status)&&(all||(date>=start&&date<=end));
    }).sort((a,b)=>a.created.localeCompare(b.created)||a.id.localeCompare(b.id));
    if(!matches.length){error.textContent='暂无符合条件的工单，请调整状态或提交日期。';return}
    error.textContent='';
    const st=statuses.length===2?'全部状态':statuses[0];
    const range=all?'全部日期':start+' 至 '+end;
    const filename=['用户工单',template.name,st,range,now().replace(/\D/g,'')].join('_').replace(/[\\/:*?"<>|]/g,'_')+'.xlsx';
    try {
      const data=exportWorkbook(template,records,matches);
      options.hidden=true;result.hidden=false;result.textContent='正在生成 Excel…';
      confirm.disabled=true;
      await new Promise(resolve=>setTimeout(resolve,260));
      if(!modal.isConnected||!isAdmin())return;
      file={name:filename,blob:new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})};
      result.innerHTML=`<strong>✓ 导出成功，共 ${matches.length} 条</strong><span>${E(st)} · ${E(range)}</span><p>${E(filename)}</p>`;
      close.textContent='关闭';redo.hidden=false;confirm.textContent='下载 Excel';confirm.disabled=false;
    } catch {
      redo.onclick();confirm.disabled=false;error.textContent='导出失败，请重试。';
    }
  };
}
