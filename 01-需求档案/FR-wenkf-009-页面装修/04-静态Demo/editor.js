// FR-wenkf-009 • P03 新增／编辑服务模块。抽屉内始终编辑副本，提交给 P02 后才更新预览。
(() => {
  'use strict';
  const icons = {work:'工单',check:'复核',wallet:'收益',book:'教程',msg:'留言',tool:'工具',cloud:'资源',headset:'客服'};
  const targets = {tickets:'工单记录',review:'自助复核中心',directory:'全部问题',support:'人工客服',template:'工单模板'};
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', {granularity:'grapheme'}) : null;
  const lengthOf = text => Array.from(segmenter ? segmenter.segment(text) : text).length;
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const glyph = path => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const tick = glyph('M5 12.5 9.5 17 19 7');
  const upload = glyph('M12 15V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5');
  const validURL = value => {
    if (!/^https:\/\/[^\s\\/?#@]+(?:[/?#]|$)/i.test(value) || /[\u0000-\u0020\\\u007F]/.test(value)) return false;
    try {
      const u = new URL(value);
      return u.protocol==='https:' && !!u.hostname && !u.username && !u.password;
    } catch { return false; }
  };

  // 校验文件容器，防止改后缀的文件或动画图混入静态素材。
  async function readIcon(file) {
    if (file.size > 2*1024*1024) throw Error('图片不能超过 2 MB');
    if (!/\.(png|jpg|jpeg|webp)$/i.test(file.name)) throw Error('请选择 PNG、JPG、JPEG 或 WebP 静态图片');
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf), view = new DataView(buf);
    const code = n => String.fromCharCode(...bytes.subarray(n,n+4));
    const jpg = bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    const png = code(0)==='\x89PNG';
    const webp = code(0)==='RIFF' && code(8)==='WEBP';
    if (!(png||webp||jpg)) throw Error('图片无法读取，请重新选择');
    if (png || webp) {
      for (let i=png?8:12; i+8<=bytes.length;) {
        const tag = code(png ? i+4 : i);
        if(tag==='acTL'||tag==='ANIM'||tag==='ANMF') throw Error('请选择静态图片，不支持动图');
        const size = view.getUint32(png ? i : i+4,webp);
        i += size + (png?12:8+(size%2));
      }
    }
    const dataURL = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(Error('图片无法读取，请重新选择'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(new Blob([buf], {type: png?'image/png':webp?'image/webp':'image/jpeg'}));
    });
    const testImg = new Image();
    testImg.src = dataURL;
    await testImg.decode().catch(()=>{throw Error('图片无法读取，请重新选择');});
    return dataURL;
  }

  let active = null;
  function close() {
    if(active) active.dispose();
  }
  function open({item=null,items=[],onCommit,onCancel,uploadFail=false}={}) {
    close();
    const previous = document.activeElement;
    const root = document.createElement('div');
    root.className = 'svc-edit';
    let request = 0, busy=false, failNext=uploadFail===true, failed='', tried=null;
    let image = item?.pic==='custom' ? (item.image || '') : '';
    const list = {...targets};
    if(item?.target && item.target!=='url' && !Object.hasOwn(list,item.target)) list[item.target] = item.targetName || item.title || item.target;
    const isOldTarget = value => !!item?.invalid && value===item.target;
    const textBox = (key,label,max,hint) => `
      <div class="sve-field">
        <label class="sve-label" for="sve-${key}">${label}</label>
        <div class="sve-input"><input id="sve-${key}" type="text" placeholder="${hint}" value="${esc(item?.[key])}" aria-required="true" aria-describedby="sve-${key}-count sve-${key}-err" autocomplete="off">
          <span id="sve-${key}-count" class="sve-count">0/${max}</span></div>
        <div id="sve-${key}-err" class="sve-error" role="alert"></div>
      </div>`;
    const choices = (key,opts,value) => `<div class="sve-modes">${Object.entries(opts).map(([id,title])=>`
      <label><input type="radio" value="${id}" name="sve-${key}" ${value===id?'checked':''}><span>${title}</span></label>`).join('')}</div>`;
    const iconGrid = Object.entries(icons).map(([id,title])=>`
      <label class="sve-choice">
        <input type="radio" name="sve-pic" value="${id}" ${item?.pic===id?'checked':''} aria-label="${title}" aria-describedby="sve-pic-err">
        <span class="sve-art" aria-hidden="true">${window.serviceArt(id,'')}</span>
        <span>${title}</span><i aria-hidden="true">${tick}</i>
      </label>`).join('');
    root.innerHTML = `<form class="sve-panel" role="dialog" aria-modal="true" aria-labelledby="sve-titlebar" novalidate>
      <div class="sve-head">
        <h2 id="sve-titlebar">${item?'编辑':'新增'}服务模块</h2>
        <button type="button" class="sve-close" aria-label="关闭">${glyph('M5 5l14 14M19 5 5 19')}</button>
      </div>
      <div class="sve-main">
        ${textBox('title','名称',6,'请输入入口名称')}
        ${textBox('sub','入口说明',8,'请输入入口说明')}
        <fieldset class="sve-field">
          <legend class="sve-label">图标</legend>
          ${choices('art',{preset:'预设图标',custom:'上传图片'},item?.pic==='custom'?'custom':'preset')}
          <div class="sve-grid">${iconGrid}</div>
          <div class="sve-custom">
            <input id="sve-file" type="file" accept="image/png,image/jpeg,image/webp" hidden>
            <div class="sve-art sve-sample" aria-hidden="true"></div>
            <div class="sve-upload">
              <div class="sve-upload-actions">
                <button id="sve-pick" type="button" aria-describedby="sve-pic-hint sve-pic-err"></button>
                <button id="sve-retry" type="button" hidden>重试</button>
                <button id="sve-revert" type="button" hidden>恢复原图</button>
              </div>
              <span id="sve-pic-hint">PNG、JPG、JPEG 或 WebP 静态图，单张不超过 2 MB。建议使用正方形图片。</span>
              <span class="sve-upload-state" aria-live="polite"></span>
            </div>
          </div>
          <div id="sve-pic-err" class="sve-error" role="alert"></div>
        </fieldset>
        <fieldset class="sve-field">
          <legend class="sve-label">跳转目标</legend>
          ${choices('dest',{inside:'站内目标',url:'自定义 HTTPS 链接'},item?.target==='url'?'url':'inside')}
          <div class="sve-inside">
            <button type="button" id="sve-target" aria-label="站内目标" aria-expanded="false" aria-describedby="sve-target-err"></button>
            <input type="hidden" id="sve-template">
            <div class="cascade" hidden>
              <div>${Object.entries(list).map(([key,name])=>`<button type="button" data-site="${esc(key)}" ${isOldTarget(key)?'disabled':''}>${esc(name)}${isOldTarget(key)?'（已停用）':''}${key==='template'?glyph('M9 6l6 6-6 6'):''}</button>`).join('')}</div>
              <div id="sve-template-row" hidden>${Object.entries(ticketTemplates).map(([key,[name]])=>`<button type="button" data-tpl="${key}">${name}</button>`).join('')}</div>
            </div>
          </div>
          <input type="text" inputmode="url" spellcheck="false" autocomplete="off" id="sve-url" aria-label="自定义 HTTPS 链接" placeholder="请输入完整的 HTTPS 链接" aria-required="true" aria-describedby="sve-target-err" value="${esc(item?.url)}">
          <div id="sve-target-err" class="sve-error" role="alert"></div>
          <div class="sve-warning" hidden>目标已不可用，当前模块已关闭。请在开启前改选可用目标。</div>
        </fieldset>
      </div>
      <div class="sve-foot">
        <span>确定后请在首页装修页保存</span>
        <div><button class="sve-cancel" type="button">取消</button><button class="sve-submit" type="submit">确定</button></div>
      </div>
    </form>`;
    const $ = selector => root.querySelector(selector);
    const field = name => $('#sve-'+name);
    const option = name => $('input[name="sve-'+name+'"]:checked')?.value || '';
    const custom = () => option('art')==='custom';
    const outside = () => option('dest')==='url';
    const alive = () => root.isConnected && active?.root===root;
    const errors = (key,message,el=field(key)) => {
      const msg = field(key+'-err');
      if(msg.textContent!==message) msg.textContent = message;
      el?.setAttribute('aria-invalid',String(!!message));
      return !message;
    };

    field('template').value=item?.templateId||'';
    field('target').value = item?.target && item.target!=='url' ? item.target : '';
    const verifyText = key => {
      const value = field(key).value.trim(), max = key==='title'?6:8;
      const label = key==='title'?'入口名称':'入口说明';
      let message = '';
      if(!value) message = '请填写'+label;
      else if(lengthOf(value)>max) message=label+'最多 '+max+' 个字';
      else if(key==='title' && items.some(other => (!item || item.id!==other.id) && other.title.trim()===value)) message='该名称已使用，请换一个名称';
      return errors(key,message);
    };
    for(const key of ['title','sub']) {
      const input=field(key), count=field(key+'-count'), max=key==='title'?6:8;
      const update = () => {
        const n = lengthOf(input.value.trim());
        count.textContent = n+'/'+max;
        count.classList.toggle('sve-over',n>max);
        if(n>max || field(key+'-err').textContent) verifyText(key);
      };
      input.oninput = e=>{if(!e.isComposing) update();};
      input.oncompositionend = update;
      input.onblur = ()=>verifyText(key);
      update();
    }

    const iconFocus = () => custom()?field('pick'):$('input[name="sve-pic"]');
    const checkIcon = () => errors('pic',custom() ? failed || (image?'':'请上传图片') : (option('pic')?'':'请选择图标'),iconFocus());
    function updateIcon() {
      $('.sve-grid').hidden = custom();
      $('.sve-custom').hidden = !custom();
      $('.sve-submit').disabled = custom() && busy;
      field('retry').hidden = !failed || !tried;
      field('revert').hidden = !item?.pic || (item.pic==='custom' && image===item.image && !busy && !failed);
      field('pick').innerHTML=upload+'<span>'+(image||busy||failed?'重新选择':'选择图片')+'</span>';
      $('.sve-sample').innerHTML = image ? '<img alt="" src="'+esc(image)+'">' : glyph('M4 4h16v16H4ZM4 16l5-5 3 3 3-2 5 5M14 9h1');
      $('.sve-upload-state').textContent = busy?'上传中…':failed?'':image?'图片已就绪':'';
      errors('pic',failed,iconFocus());
    }
    async function uploadFile(file) {
      const token = ++request;
      tried = file;
      busy = true;
      failed = '';
      updateIcon();
      try {
        const [data] = await Promise.all([readIcon(file),new Promise(resolve=>setTimeout(resolve,400))]);
        if(!alive() || token!==request) return;
        if(failNext || (typeof uploadFail==="function" && uploadFail())) { failNext=false; throw Error('上传失败，请重试'); }
        image = data;
      } catch(err) {
        if(!alive() || token!==request) return;
        failed = err.name==='Error'?err.message:'图片无法读取，请重新选择';
      }
      busy=false;
      updateIcon();
    }
    function resetUpload() {
      request++;
      tried=null;
      failed='';
      busy=false;
      updateIcon();
    }
    field('pick').onclick=()=>field('file').click();
    field('file').onchange=event=>{
      const file=event.target.files[0];
      event.target.value='';
      if(file) uploadFile(file);
    };
    field('retry').onclick=()=>{if(tried) uploadFile(tried);};
    field('revert').onclick=()=>{
      if(item.pic==='custom') image=item.image;
      else {
        $('input[name="sve-art"][value="preset"]').checked=true;
        $('input[name="sve-pic"][value="'+item.pic+'"]').checked=true;
        image='';
      }
      resetUpload();
      (custom()?field('pick'):$('input[name="sve-pic"]:checked')).focus();
    };
    const siteBtn=field('target'), menu=$('.cascade'), branch=field('template-row');
    function hideCascade(){
      menu.hidden=true;
      siteBtn.setAttribute('aria-expanded','false');
    }
    function highlight(key){
      branch.hidden=key!=='template';
      for(const b of menu.querySelectorAll('button')){
        b.classList.toggle('active',b.dataset.site===key);
        b.classList.toggle('chosen',b.dataset.site===siteBtn.value || (siteBtn.value==='template'&&b.dataset.tpl===field('template').value));
      }
    }
    siteBtn.onclick=()=>{
      if(!menu.hidden)return hideCascade();
      highlight(siteBtn.value);
      menu.hidden=false;
      siteBtn.setAttribute('aria-expanded','true');
      const box=siteBtn.getBoundingClientRect(), area=$('.sve-main').getBoundingClientRect();
      const above=box.top-area.top,below=area.bottom-box.bottom;
      menu.classList.toggle('above',below<218&&above>below);
      menu.style.maxHeight=Math.max(90,Math.max(above,below)-10)+'px';
    };
    menu.querySelectorAll('button').forEach(b=>{
      const key=b.dataset.site;
      if(key)b.onmouseenter=b.onfocus=()=>highlight(key);
      b.onclick=()=>{
        if(key==='template'){highlight(key);return}
        siteBtn.value=key||'template';
        field('template').value=b.dataset.tpl||'';
        hideCascade();validateTarget();siteBtn.focus();
      };
    });
    root.addEventListener('pointerdown',e=>{if(!e.target.closest('.sve-inside'))hideCascade()});
    root.addEventListener('focusin',e=>{if(!e.target.closest('.sve-inside'))hideCascade()});
    function validateTarget(show=true) {
      const site = field('target');
      const url = field('url');
      const external = outside();
      const invalid = !external && isOldTarget(site.value);
      $('.sve-warning').hidden=!(invalid && !item.enabled);
      $('.sve-inside').hidden=external;
      site.disabled=external;
      const tpl=field('template'), needsTemplate=!external&&site.value==='template';
      tpl.disabled=!needsTemplate;
      site.innerHTML=esc(site.value ? list[site.value]+(needsTemplate&&tpl.value?' / '+ticketTemplates[tpl.value][0]:'') : '请选择站内目标')+glyph('M6 9l6 6 6-6');
      if(external)hideCascade();
      tpl.classList.toggle('sve-blank',!tpl.value);
      tpl.removeAttribute('aria-invalid');
      site.classList.toggle('sve-blank',!site.value);
      url.hidden=!external;
      url.disabled=!external;
      (external?site:url).removeAttribute('aria-invalid');
      let message='';
      if(invalid && item.enabled) message='目标已不可用，请改选目标或关闭展示';
      else if(show && external && !validURL(url.value.trim())) message='请填写有效的 HTTPS 链接';
      else if(show && !external && !site.value) message='请选择站内目标';
      else if(show && needsTemplate && !tpl.value) message='请选择工单模板';
      return errors('target',message,external?url:site);
    }
    field('url').onblur=()=>{if(outside()) validateTarget();};
    field('url').oninput=()=>{if(field('target-err').textContent) validateTarget();};
    root.addEventListener('change',event=>{
      const el = event.target;
      if(el.name==='sve-art') resetUpload();
      if(el.name==='sve-pic') checkIcon();
      if(el.name==='sve-dest') validateTarget(false);
      if(el===field('target')||el===field('template')) validateTarget(el!==field('target')||el.value!=='template');
    });
    updateIcon();
    validateTarget(false);
    function cancel() {
      if(!alive()) return;
      close();
      onCancel?.();
    }
    $('.sve-close').onclick = $('.sve-cancel').onclick = cancel;
    root.addEventListener('click',event=>event.stopPropagation());
    $('form').onsubmit=event=>{
      event.preventDefault();
      event.stopPropagation();
      if(!alive() || busy) return;
      const issues=[];
      if(!verifyText('title')) issues.push(field('title'));
      if(!verifyText('sub')) issues.push(field('sub'));
      if(!checkIcon()) issues.push(iconFocus());
      if(!validateTarget()) issues.push(outside()?field('url'):field('target'));
      if(issues.length) {
        const first=issues[0];
        first.focus({preventScroll:true});
        first.closest('.sve-field').scrollIntoView({block:'nearest'});
        return;
      }
      const value = {
        ...item,
        id:item?.id ?? (window.crypto?.randomUUID?.() || 's-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)),
        title:field('title').value.trim(),
        sub:field('sub').value.trim(),
        pic:custom()?'custom':option('pic'),
        image:custom()?image:'',
        templateId:field('template').disabled?'':field('template').value,
        target:outside()?'url':field('target').value,
        url:outside()?field('url').value.trim():'',
        enabled:item?.enabled ?? true
      };
      if(!isOldTarget(value.target)) delete value.invalid;
      close();
      onCommit?.(value);
    };
    function trap(event) {
      // 外层演示设置和权限确认框独立管理键盘焦点。
      if(event.isComposing || event.target?.closest?.('#tools, #layer') ||
          document.getElementById('layer')?.hasChildNodes()) return;
      if(event.key==='Escape') {
        event.preventDefault();
        event.stopPropagation();
        if(!menu.hidden){hideCascade();siteBtn.focus();return}
        cancel();
      } else if(event.key==='Tab') {
        const first=$('.sve-close'), last=$('.sve-submit').disabled?$('.sve-cancel'):$('.sve-submit');
        if(!root.contains(document.activeElement)||(event.shiftKey ? document.activeElement===first : document.activeElement===last)){
          event.preventDefault();
          (event.shiftKey?last:first).focus();
        }
      }
    }
    active = {root,dispose() {
      request++;
      active=null;
      document.removeEventListener('keydown',trap,true);
      root.remove();
      if(previous?.isConnected) previous.focus({preventScroll:true});
    }};
    document.body.append(root);
    document.addEventListener('keydown',trap,true);
    field('title').focus({preventScroll:true});
  }
  window.readUpload = readIcon;
  window.serviceEditor = {open,close,isOpen:()=>!!active};
})();
