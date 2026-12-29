/* H5 single-day picker. All comparisons use the range captured by the open form. */
let dpState=null;
const dpCalIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 15h3"/></svg>';
const dpDays='一二三四五六日';
const dpPad=n=>String(n).padStart(2,'0');
const dpISO=(y,m,d)=>String(y).padStart(4,'0')+'-'+dpPad(m)+'-'+dpPad(d);
const dpWeek=dt=>(new Date(dt+'T00:00:00Z').getUTCDay()+6)%7;
const dpValid=r=>r?.start&&r?.end&&r.start<=r.end;
const dpRangeText=r=>r.start===r.end?'仅可选 '+r.start:'可选日期 '+r.start+' 至 '+r.end;

function dateInput(f){
  const v=formDraft.values[f.id]||'',err=formDraft.errors[f.id]||'', r=formDraft.ranges?.[f.id];
  const prompt=f.selection==='range'?'请选择日期范围':'请选择日期';
  const fail=formDraft.rangeFailed||!dpValid(r), locked=fail||formDraft.unknown||busy;
  return '<div class="form-field dp-field" id="field-'+f.id+'">'+
    '<label for="input-'+f.id+'">'+(f.required?'<span class="required">*</span>':'')+E(f.name)+'</label>'+fieldHelp(f)+
    '<div class="dp-line"><button type="button" class="dp-input'+(v?'':' dp-empty')+'" id="input-'+f.id+'" data-dp-open="'+f.id+'" aria-haspopup="dialog" aria-label="'+E(f.name)+(f.required?'，必填':'，选填')+'，'+E(v||prompt)+'" aria-describedby="range-'+f.id+' error-'+f.id+'" '+(locked?'disabled':'')+'><span>'+E(v||prompt)+'</span>'+dpCalIcon+'</button>'+
    (!f.required&&v?'<button class="dp-clear" type="button" aria-label="清除'+E(f.name)+'" data-dp-clear="'+f.id+'" '+(locked?'disabled':'')+'>清除</button>':'')+'</div>'+
    '<div class="dp-hint'+(fail?' dp-fail':'')+'" id="range-'+f.id+'" aria-live="polite">'+
    (fail?'可选日期获取失败，请重试。<button type="button" data-action="range-retry">重试</button>':dpRangeText(r))+'</div>'+
    '<div class="error" id="error-'+f.id+'" role="alert">'+E(err)+'</div></div>';
}

function dpWrite(id,value){
  const f=formDraft?.template.fields.find(item=>item.id===id), r=formDraft?.ranges?.[id];
  if(!f||!dpValid(r)||formDraft.rangeFailed||formDraft.unknown||busy)return;
  if(answerError(f,value))return;
  formDraft.values[id]=value;
  formDraft.dirty=true;
  setFormError(id,'');
  const line=document.getElementById('field-'+id);
  if(line)line.outerHTML=dateInput(f);
  document.getElementById('input-'+id)?.focus({preventScroll:true});
}

function closePicker(){
  if(!dpState)return;
  const {phone,layer,id,ro}=dpState;
  dpState=null;
  ro?.disconnect();
  window.removeEventListener('resize',dpPosition);
  window.removeEventListener('scroll',dpPosition);
  phone.inert=false;
  layer.remove();
  document.getElementById('input-'+id)?.focus({preventScroll:true});
}
function dpPosition(){
  if(!dpState)return;
  const {phone,layer}=dpState;
  if(!phone.isConnected)return closePicker();
  const rect=phone.getBoundingClientRect();
  Object.assign(layer.style,{left:rect.left+'px',top:rect.top+'px',height:rect.height+'px',width:rect.width+'px',borderRadius:getComputedStyle(phone).borderRadius});
}
function openPicker(id){
  const r=formDraft?.ranges?.[id], f=formDraft?.template.fields.find(x=>x.id===id), phone=$('.phone');
  if(!f||!phone||!dpValid(r)||formDraft.rangeFailed||formDraft.unknown||busy)return;
  closePicker();
  $('#toast').style.display='none';
  const range=f.selection==='range',raw=formDraft.values[id]||'';
  const v=raw&&!answerError(f,raw)?raw:'', [start,end]=v.split(' 至 '), focus=end||start||r.end;
  const layer=document.createElement('div');
  layer.className='dp-layer';
  layer.innerHTML='<section class="dp-sheet" role="dialog" aria-modal="true" aria-labelledby="dp-title" aria-describedby="dp-desc">'+
    '<header><h3 id="dp-title">'+E(f.name)+'</h3><p id="dp-desc">'+dpRangeText(r)+'</p>'+(range?'<div class="range-progress" aria-live="polite"></div>':'')+'</header>'+
    '<div class="dp-scroll"><div class="dp-month"></div><div class="dp-week" aria-hidden="true">'+[...dpDays].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="dp-grid"></div></div>'+
    '<footer><button type="button" data-dp="cancel">取消</button><button type="button" class="dp-submit" data-dp="ok">确定</button></footer></section>';
  dpState={id,r,phone,layer,draft:formDraft,v,range,start,end,focus,month:focus.slice(0,7)};
  phone.parentElement.append(layer);
  phone.inert=true;
  dpPosition();
  window.addEventListener('resize',dpPosition);
  window.addEventListener('scroll',dpPosition);
  if(window.ResizeObserver){dpState.ro=new ResizeObserver(dpPosition);dpState.ro.observe(phone);}
  layer.addEventListener('keydown',dpKey);
  layer.addEventListener('click',e=>{
    if(!dpState||dpState.layer!==layer)return;
    const b=e.target.closest('button');
    if(e.target===layer||b?.dataset.dp==='cancel')return closePicker();
    if(!b||b.disabled)return;
    const s=dpState;
    if(b.dataset.dp==='ok'){
      if(!s.v)return;
      closePicker();
      if(s.draft===formDraft)dpWrite(id,s.v);
    }else if(b.dataset.day){
      const d=s.focus=b.dataset.day;
      if(s.range){
        if(!s.start||s.end){s.start=d;s.end=s.r.start===s.r.end?d:''}
        else [s.start,s.end]=[s.start,d].sort();
        s.v=s.end?s.start+' 至 '+s.end:'';
      }else s.v=d;
      dpMark();
    }else if(b.dataset.step){
      const [year,month]=s.month.split('-').map(Number), slot=year*12+month-1+Number(b.dataset.step);
      dpChangeMonth(Math.floor(slot/12),slot%12+1);
    }
  });
  layer.addEventListener('change',e=>{
    if(!e.target.matches('.dp-month select'))return;
    dpChangeMonth(+layer.querySelector('.dp-year').value,+layer.querySelector('.dp-monthnum').value,e.target.className);
  });
  dpDraw();
}
function dpChangeMonth(y,m,focusClass=''){
  const s=dpState, mm=dpISO(y,m,1).slice(0,7),lo=s.r.start.slice(0,7),hi=s.r.end.slice(0,7);
  s.month=mm<lo?lo:mm>hi?hi:mm;
  const selected=s.range?(s.end?.startsWith(s.month)?s.end:s.start):s.v;
  s.focus=selected?.startsWith(s.month)?selected:s.r.start.startsWith(s.month)?s.r.start:s.month+'-01';
  dpDraw(focusClass);
}
function dpDraw(focusClass=''){
  const {layer,month,r,focus}=dpState;
  const [y,m]=month.split('-').map(Number),lo=r.start.slice(0,7),hi=r.end.slice(0,7);
  const options=(a,b,current,unit)=>Array.from({length:b-a+1},(_,i)=>'<option value="'+(a+i)+'" '+(a+i===current?'selected':'')+'>'+(a+i)+unit+'</option>').join('');
  const arrow=(dir,label,disabled)=>'<button type="button" aria-label="'+label+'" data-step="'+dir+'" '+(disabled?'disabled':'')+'><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dir===1?'M9 5l7 7-7 7':'M15 5l-7 7 7 7')+'"/></svg></button>';
  layer.querySelector('.dp-month').innerHTML=arrow(-1,'上个月',month===lo)+
    '<select class="dp-year" aria-label="选择年份">'+options(+lo.slice(0,4),+hi.slice(0,4),y,'年')+'</select>'+
    '<select class="dp-monthnum" aria-label="选择月份">'+options(y===+lo.slice(0,4)?+lo.slice(5):1,y===+hi.slice(0,4)?+hi.slice(5):12,m,'月')+'</select>'+arrow(1,'下个月',month===hi);
  const days=new Date(month+'-01T00:00:00Z');
  days.setUTCMonth(m,0);
  const first=dpWeek(month+'-01');
  let html='<span></span>'.repeat(first);
  for(let i=1;i<=days.getUTCDate();i++){
    const d=month+'-'+dpPad(i),blocked=d<r.start||d>r.end;
    html+='<button type="button" data-day="'+d+'" aria-label="'+y+'年'+m+'月'+i+'日 星期'+dpDays[(first+i-1)%7]+(blocked?' 不可选':'')+'" '+(blocked?'disabled':'')+'>'+i+'</button>';
  }
  layer.querySelector('.dp-grid').innerHTML=html;
  dpMark();
  const target=layer.querySelector(focusClass?'.'+focusClass:'[data-day="'+focus+'"]');
  target?.focus({preventScroll:true});
  if(!focusClass)target?.scrollIntoView({block:'nearest'});
}
function dpMark(){
  const {layer,v,focus,range,start,end}=dpState;
  if(range)layer.querySelector('.range-progress').textContent=!start?'请选择开始日期':!end?start+'  起  ·  请选择结束日期':v+'（共 '+(1+(Date.parse(end)-Date.parse(start))/86400000)+' 天）';
  for(const b of layer.querySelectorAll('button[data-day]')){
    b.tabIndex=b.dataset.day===focus?0:-1;
    const d=b.dataset.day;
    b.setAttribute('aria-pressed',String(range?(d===start||d===end):d===v));
    b.classList.toggle('between-days',!!(range&&end&&d>start&&d<end));
  }
  const ok=layer.querySelector('[data-dp="ok"]');
  ok.disabled=!v;
  ok.setAttribute('aria-label',v?'确定 '+v:'确定');
}
function dpKey(e){
  if(!dpState)return;
  const s=dpState;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePicker();return;}
  if(e.key==='Tab'){
    const items=[...s.layer.querySelectorAll('button:not(:disabled):not([tabindex="-1"]),select')];
    const i=items.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1)?.focus();}
    if(!e.shiftKey&&i===items.length-1){e.preventDefault();items[0]?.focus();}
    return;
  }
  const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!step||!e.target.dataset.day)return;
  e.preventDefault();
  const next=new Date(Date.parse(e.target.dataset.day+'T00:00:00Z')+step*86400000).toISOString().slice(0,10);
  if(next<s.r.start||next>s.r.end)return;
  s.focus=next;s.month=next.slice(0,7);dpDraw();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-dp-open],button[data-dp-clear]');
  if(!b||b.disabled)return;
  if(b.dataset.dpOpen)openPicker(b.dataset.dpOpen);
  else dpWrite(b.dataset.dpClear,'');
});
