"use strict";
const $ = (sel,base=document)=>base.querySelector(sel);
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const svgData=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
let sampleIP=svgData(bot());
const ticketTemplates={
 order:['订单与收益反馈','订单编号','请描述订单或收益异常情况'],
 feedback:['产品问题反馈','功能名称','请描述操作步骤及遇到的问题'],
 appeal:['年度收益申诉','申诉年度','请说明收益差异及申诉原因'],
 invoice:['开票信息反馈','发票抬头','请说明需要核对的开票信息']
};
const destNames={tickets:'工单记录',review:'自助复核中心',support:'人工客服',directory:'全部问题'};
const fixtures=[
 ['工单记录','查看处理进度','work','tickets'],
 ['自助复核中心','提交复核申请','check','review'],
 ['帮助中心','查看使用指引','book','directory'],
 ['问题反馈','向客服留言','msg','support'],
 ['人工咨询','联系在线客服','headset','support'],
 ['操作教程','常见操作解答','tool','directory'],
 ['自助服务指南','查看常用服务指南','cloud','directory'],
 ['收益问答','了解收益与结算','wallet','directory'],
 ['使用帮助','了解常见问题','book','directory']
];
const scenes=['菜单与权限','首次加载','独立换图','重选与恢复','新增与取消','字段边界','模块图标','跳转目标','移动与关闭','目标停用','双端核对','校验与保存失败','结果未知与冲突','离开与重进','默认首页','连续减项','多行与窄屏','图片和加载异常','站内访问','自定义链接','形象与复用位置'];
const hints=[
 '从「首页」进入装修，或在演示设置中切换权限。',
 '查看首次加载过程。可模拟重新加载失败并重试。',
 '服务已全部关闭。选择一张新图，保存后切换到移动端 H5。',
 '当前已换成示例形象，可取消换图、恢复默认或撤销恢复。',
 '填写新模块，确定后仅更新预览，保存后 H5 才生效。',
 '输入超过 6 字的名称，或尝试与已关闭的「帮助中心」重名。',
 '更换预设图标，也可上传本地图片。演示设置可模拟上传失败。',
 '切换站内目标与自定义 HTTPS 链接，验证地址并确认。',
 '移动和关闭任意服务。开启数决定预览中的排列方式。',
 '「帮助中心」目标已停用，关闭该项或编辑目标后保存。',
 '已备好待保存的换图与调序。切换 H5 对比保存前后的首页。',
 '先关闭「帮助中心」或更换失效目标。第一次保存模拟失败，重试可成功。',
 '首次保存将模拟响应丢失。也可以在演示设置中切换为并发冲突。',
 '已有未保存的调序，可尝试返回或继续保存。',
 '以当前组织用户身份体验首页，点击服务卡片查看目标。',
 '可在工具栏调整展示数量，或回管理后台连续关闭中间项。',
 '调整预览宽度和入口数量，核对三列末行、长文案与滚动。',
 '初次加载失败，点击重试。演示设置还可模拟图片加载失败。',
 '点击工单记录或自助复核中心，可模拟无权限、身份失效及目标停用。',
 '选择「帮助中心」测试链接。默认演示打开失败，正常模式点击会打开示例 HTTPS 地址。',
 '仅首页顶部更换形象。进入其他问题和问题解答，查看各处原有小豹。'
];
const icons={
 menu:'M4 6h16M4 12h16M4 18h16',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',close:'M6 6l12 12M6 18 18 6',
 plus:'M4 12h16M12 4v16',tick:'M4 12l5 5 11-11',refresh:'M20 6v5h-5M4 18v-5h5M5 8a8 8 0 0 1 15 3M4 13a8 8 0 0 0 15 3',
 home:'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 layout:'M3 4h18v16H3z M3 10h18 M10 10v10',pc:'M3 4h18v13H3zM12 17v4m-4 0h8',
 phone:'M7 2.8h10q1.5 0 1.5 1.5v15.4q0 1.5-1.5 1.5H7q-1.5 0-1.5-1.5V4.3q0-1.5 1.5-1.5ZM11 18.5h2',
 chat:'M3 4h18v13h-9l-6 4v-4H3ZM7 9h10m-10 4h6',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
 bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 20q2 2 4 0M12 2v2',
 stats:'M3 20h18M6 16v-4m6 4V4m6 12V8',people:'M13 8a3.6 3.6 0 1 1-7.2 0A3.6 3.6 0 1 1 13 8ZM3 20a6.4 6 0 0 1 12.8 0M16 5q5 3 0 6m1 3q4 1 4 6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2',
 save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',
 file:'M5 3h10l4 4v14H5zM14 3v6h5M8 12h7m-7 4h5',
 tune:'M3 6h5m4 0h9M3 18h10m4 0h4M3 12h10m4 0h4M8 4v4h4V4zM13 10v4h4v-4zM13 16v4h4v-4z',
 edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M12 20h9',
 image:'M3 4h18v16H3zM3 16l5-5 5 5 4-4 4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',link:'M10 14l5-5M8 10l-3 3a4 4 0 0 0 6 6l3-3M16 14l3-3a4 4 0 0 0-6-6l-3 3',
 alert:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v6m0 3v.1',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
};
function ic(name,size=17){
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]||icons.grid}"/></svg>`;
}
window.serviceArt=(pic,image)=>{
 if(pic==='custom'&&image)return `<img src="${esc(image)}" alt="" style="width:100%;height:100%;object-fit:contain">`;
 if(pic==='work'||pic==='check')return shortcutArt(pic==='work'?'tickets':'review');
 if(pic==='headset')return vector(48,48,`<rect x="4" y="4" width="40" height="40" rx="12" fill="~0"/><path d="M13 25v-3a11 11 0 0 1 22 0v8q0 5-8 5m-14-7v-4m22 4v-4" fill="none" stroke="white" stroke-width="3"/><path d="M14 28v-4m20 4v-4" stroke="white" stroke-width="6" stroke-linecap="round"/>`,[['#ffb54b','#ff5026']]);
 return colorIcon(({msg:0,cloud:6,tool:3,wallet:5,book:1})[pic]??0)
};
function makeItem(i){
 const [title,sub,pic,target]=fixtures[i%fixtures.length];
 return {id:`item-${i}`,title,sub,pic,target,url:'',image:'',enabled:true}
}
function base(n=2){return {items:Array.from({length:n},(_,i)=>makeItem(i)),ip:'',rev:0}}
function seed(n){
 const d=base([6,7,8,9,10,12,20].includes(n)?3:n===16?5:n===17?9:2);
 if(n===3)d.items.forEach(x=>x.enabled=false);
 if(n===6)d.items[2].enabled=false;
 if([4,21].includes(n))d.ip=sampleIP;
 if([10,12].includes(n))d.items[2].invalid=true;
 if(n===20)Object.assign(d.items[2],{target:'url',url:'https://example.com/help?source=home#service'});
 return d
}
