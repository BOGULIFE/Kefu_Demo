// Calendar dates are stored as YYYY-MM-DD. UTC arithmetic here never shifts a selected day.
const prPad=n=>String(n).padStart(2,'0');
const prDay=86400000;
function initPeriod(f){
  return f.period ||= {mode:'fixed',unit:'week',start:'',end:'',back:1};
}
function prISO(ms){
  if(!Number.isFinite(ms))return '';
  const d=new Date(ms);
  return d.getUTCFullYear()>=1&&d.getUTCFullYear()<=9999?d.toISOString().slice(0,10):'';
}
function prValid(v){return /^\d{4}-\d\d-\d\d$/.test(v)&&prISO(Date.parse(v))===v}
function prAt(y,m,d){
  if(y<1||y>9999||m<1||m>12)return '';
  const s=String(y).padStart(4,'0')+'-'+prPad(m)+'-';
  const last=new Date(s+'01');
  last.setUTCMonth(last.getUTCMonth()+1,0);
  return s+prPad(Math.min(d,last.getUTCDate()));
}
function prProblem(p){
  const fixed=p.mode==='fixed';
  if(!p.start)return ['start','请选择开始时间'];
  if(!p.end)return ['end','请选择结束时间'];
  if(fixed){
    if(!prValid(p.start)||!prValid(p.end))return [prValid(p.start)?'end':'start','请选择有效日期'];
    if(p.start>p.end)return ['end','开始时间不能晚于结束时间'];
  }else{
    if(!['week','month','year'].includes(p.unit))return ['unit','请选择周期单位'];
    for(const key of ['start','end']){
      const v=p[key];
      const ok=p.unit==='year'?prValid('2000-'+v):/^\d+$/.test(v)&&+v>=1&&+v<=(p.unit==='week'?7:31);
      if(!ok)return [key,key==='start'?'请选择有效的开始时间':'请选择有效的结束时间'];
    }
    if(!/^\d+$/.test(String(p.back)))return ['back','请输入 0 或更大的整数'];
    if(!Number.isSafeInteger(+p.back))return ['back','日期超出可支持范围，请调整回溯期数'];
    if(+p.back===0&&(p.unit==='year'?p.start>p.end:+p.start>+p.end))return ['back','同一周期内开始时间不能晚于结束时间，请调整日期或增加回溯期数'];
  }
  return null;
}
function periodRange(f,day){
  const p=initPeriod(f);
  if(prProblem(p))return null;
  if(p.mode==='fixed')return {start:p.start,end:p.end};
  if(!prValid(day))return null;
  const [y,m]=day.split('-').map(Number), ms=Date.parse(day);
  function resolve(v,offset){
    if(p.unit==='week')return prISO(ms+(+v-1-(new Date(ms).getUTCDay()+6)%7-7*offset)*prDay);
    if(p.unit==='year')return prAt(y-offset,+v.slice(0,2),+v.slice(3));
    const index=y*12+m-1-offset;
    return prAt(Math.floor(index/12),index%12+1,+v);
  }
  const shift=resolve(p.end,0)>day?1:0;
  const end=resolve(p.end,shift), start=resolve(p.start,shift+Number(p.back));
  return start&&end&&start<=end?{start,end}:null;
}
function periodError(f){
  return prProblem(initPeriod(f))?.[1] || (periodRange(f,demoDay)?'':'日期超出可支持范围，请调整回溯期数');
}
const prWeek=['一','二','三','四','五','六','日'];
const prUnits={week:'周',month:'个月',year:'年'};
function prChoices(n,suffix,padded=false){
  return Array.from({length:n},(_,i)=>[padded?prPad(i+1):String(i+1),String(i+1)+suffix]);
}
function prSelect(k,caption,list,v){
  return '<select data-pr="'+k+'" aria-label="'+caption+'">'+opts([['',caption],...list],String(v||''))+'</select>';
}
function prPair(p,k){
  const title=k==='start'?'开始':'结束',v=p[k]||'';
  let control='';
  if(p.mode==='fixed')control='<input type="date" min="0001-01-01" max="9999-12-31" data-pr="'+k+'" aria-label="'+title+'时间" value="'+E(v)+'">';
  else if(p.unit==='year'){
    const [mm,dd]=v.split('-'),max=mm?new Date(Date.UTC(2000,+mm,0)).getUTCDate():31;
    control='<div class="pr-md">'+prSelect(k+'Month',title+'月',prChoices(12,'月',true),mm)+prSelect(k+'Day',title+'时间',prChoices(max,'日',true),dd)+'</div>';
  }else control=prSelect(k,'请选择'+title+'时间',p.unit==='week'?prWeek.map((d,i)=>[String(i+1),'周'+d]):prChoices(31,'日'),v);
  return '<div class="pr-part"><span>'+title+'时间'+'</span>'+control+'</div>';
}
function prRangeText(r){
  if(!r)return '请完善周期设置';
  return r.start===r.end?'仅可选 '+r.start:'可选 '+r.start+' 至 '+r.end;
}
function prNotice(f){
  const r=periodRange(f,demoDay);
  if(r)return '<div class="pr-snapshot">'+prRangeText(r)+'</div>';
  const p=f.period;
  return p.start&&p.end?'<div class="error">'+E(periodError(f))+'</div>':'<div class="pr-snapshot">请完善周期设置</div>';
}
function periodConfig(f){
  const p=initPeriod(f),flex=p.mode==='flex';
  const choices=[['fixed','固定周期'],['flex','灵活周期']].map(([k,label])=>'<label><input type="radio" name="pr-'+E(f.id)+'" value="'+k+'" data-pr="mode" '+(p.mode===k?'checked':'')+'><span>'+label+'</span></label>').join('');
  const unit=flex?'<div class="pr-part pr-unit"><span>周期单位</span><select aria-label="周期单位" data-pr="unit">'+opts([['week','自然周'],['month','自然月'],['year','自然年']],p.unit)+'</select></div>':'';
  const back=flex?'<div class="pr-part pr-back"><span>回溯期数</span><div><input type="text" inputmode="numeric" data-pr="back" aria-label="回溯期数" placeholder="输入期数" value="'+E(p.back)+'"><em>'+prUnits[p.unit]+'</em></div></div>':'';
  const hint=flex?'从最近已到的结束时间所在周期往前数，0 表示同一周期。'+(p.unit==='week'?'':'当月没有指定日期时取月末，下期仍按原设置计算。'):'可选范围固定，包含开始和结束当天。';
  const selection=[['single','单选日期'],['range','日期范围选择']].map(([k,label])=>'<label><input type="radio" name="choiceMode-'+E(f.id)+'" value="'+k+'" data-pr="selection" '+((f.selection||'single')===k?'checked':'')+'><span>'+label+'</span></label>').join('');
  return '<div class="pr-box"><div class="pr-toggles"><b>日期选择方式</b><div role="radiogroup" aria-label="日期选择方式">'+selection+'</div></div><div class="pr-toggles"><b>限定周期方式</b><div role="radiogroup" aria-label="限定周期方式">'+choices+'</div></div><div class="pr-values '+(flex?'is-flex '+p.unit:'')+'">'+unit+prPair(p,'start')+prPair(p,'end')+back+'</div><div class="pr-hint">'+hint+'</div><div class="pr-note" aria-live="polite">'+prNotice(f)+'</div></div>';
}
function prMini(r){
  const prefix=r.end.slice(0,7),d=new Date(prefix+'-01'),first=(d.getUTCDay()+6)%7;
  const month=+prefix.slice(5),last=+prAt(+prefix.slice(0,4),month,31).slice(-2);
  const days=1+(Date.parse(r.end)-Date.parse(r.start))/prDay;
  let grid=prWeek.map(d=>'<small>'+d+'</small>').join('')+'<i></i>'.repeat(first);
  for(let n=1;n<=last;n++){
    const date=prefix+'-'+prPad(n),inside=r.start<=date&&date<=r.end;
    grid+='<span class="'+(inside?'pr-in':'')+(date===r.start?' pr-head':'')+(date===r.end?' pr-tail':'')+'"><i>'+n+'</i></span>';
  }
  return '<div class="pr-cal" aria-hidden="true"><div class="pr-cal-head">'+prefix.slice(0,4)+' 年 '+month+' 月 <strong>共 '+days+' 天可选</strong></div><div class="pr-grid">'+grid+'</div></div>';
}
function periodPreview(f){
  const r=periodRange(f,demoDay);
  const first=builder.fields.find(x=>x.type===DATE_TYPE&&periodRange(x,demoDay));
  return '<div class="pr-empty">'+(f.selection==='range'?'请选择日期范围':'请选择日期')+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v5M16 3v5"/></svg></div><div class="pr-summary" aria-live="polite">'+(r?((f.period.mode==='flex'?'<span>若今天（'+E(demoDay)+'）打开</span>':'')+prRangeText(r)):'请完善周期设置')+'</div>'+(r&&f===first?prMini(r):'');
}
function prHandle(el){
  const card=el.closest('.field-editor'),box=el.closest('.pr-box');
  if(!box||!card||!builder)return;
  const f=builder.fields.find(item=>item.id===card.dataset.field);
  if(!f||f.type!==DATE_TYPE)return;
  const p=initPeriod(f),k=el.dataset.pr,v=el.value;
  builder.dirty=true;
  if(k==='selection')f.selection=v;else if(k==='mode'||k==='unit'){
    f.period={mode:k==='mode'?v:p.mode,unit:k==='unit'?v:'week',start:'',end:'',back:1};
  }else if(k.endsWith('Month')||k.endsWith('Day')){
    const key=k.startsWith('start')?'start':'end';
    const mm=box.querySelector('[data-pr="'+key+'Month"]').value,dd=box.querySelector('[data-pr="'+key+'Day"]').value;
    const keep=dd&&(!mm||prValid('2000-'+mm+'-'+dd));
    p[key]=(mm||dd)?mm+'-'+(keep?dd:''):'';
  }else p[k]=k==='back'&&/^\d+$/.test(v)&&Number.isSafeInteger(+v)?+v:v;
  if(k==='mode'||k==='unit'||k.endsWith('Month')){
    box.outerHTML=periodConfig(f);
    card.querySelector('[data-pr="'+k+'"]'+(k==='mode'?':checked':''))?.focus({preventScroll:true});
  }else box.querySelector('.pr-note').innerHTML=prNotice(f);
  const preview=$('#preview-fields');
  if(preview)preview.innerHTML=previewFields();
  const err=$('#builder-error');
  if(err)err.textContent='';
}
document.addEventListener('input',e=>{if(e.target.dataset.pr==='back')prHandle(e.target)});
document.addEventListener('change',e=>{if(e.target.dataset.pr)prHandle(e.target)});
