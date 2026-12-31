// Add future requirements here. Client tabs are rendered only for entries in clients.
// Do not assign new requirement IDs automatically; the requirement owner supplies each ID.
window.DELIVERY_REQUIREMENTS=[{
 id:'FR-wenkf-001',name:'客服累计接待与详细数据',description:'从今日服务数据，延伸到单客服历史汇总、每日记录与Excel导出。',
 status:'待评审',updated:'2026-11-20',version:'V1.0',business:'在线客服',
 scope:'仅当前组织 · 沿用客服列表模块权限',
 documents:[{name:'需求单',file:'../01-需求档案/FR-wenkf-001-客服详细数据/01-需求单/需求单.md',description:'业务背景、需求范围与确认口径'},{name:'PRD',file:'../01-需求档案/FR-wenkf-001-客服详细数据/02-PRD/PRD.md',description:'功能规则、统计口径与验收标准'},{name:'UX设计需求表',file:'../01-需求档案/FR-wenkf-001-客服详细数据/03-UX设计/UX设计需求表.md',description:'页面、模块、交互及状态要求'}],
 clients:[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
 {title:'查看范围与入口',items:[
 '有「客服列表」模块权限即可查看，仅限当前组织，不新增角色或权限。',
 '列表新增「累计接待」；在「操作」中点击「详细数据」查看单个客服，保留原有「调整容量」。'
 ]},
 {title:'接待与评价怎么算',items:[
 '接待按会话次数计，同一客服对同一会话只计1次；转接时，实际接待过的客服各计1次。',
 '接待按该客服首次开始接待的日期统计；评价按提交日期统计，归属最后接待的客服。',
 '好评为4—5星，中评为3星，差评为1—2星。满意率=好评数÷评价总数×100%，保留两位小数，无评价显示—。历史满意率不受筛选影响，范围满意率按所选日期计算，两者均纳入导出汇总。每日记录在评价数右侧展示当日满意率，并同步导出；评价汇总中的满意率与好评、中评、差评同行。'
 ]},
 {title:'工单怎么算',items:[
 '工单按创建日期筛选，展示当前状态；创建工单数只计本人创建的工单。',
 '实际接取才算经手。处理中只计该客服已接取、当前仍在处理的工单，不含待接取或已转交工单。',
 '已完结计该客服曾接取经手且目前已完结的工单，同一工单只计1次。不同客服的经手完结数不能直接相加，三个工单指标也不做加总。'
 ]},
 {title:'日期查询与每日记录',items:[
 '默认查看全部，历史从2026-10-30起；可选今日、昨日、近7天、近一月或自定义日期。',
 '近7天含今日；近一月为最近30天含今日，仅统计历史起点后的日期；自定义含首尾日、跨度最多1年；全部历史不受1年限制，按北京时间归日。',
 '历史累计接待不随日期选择变化；无数据的日期保留并显示0，每页20条，按日期从近到远展示。'
 ]},
 {title:'刷新与导出',items:[
 '手动刷新数据。累计、汇总、每日记录与导出使用同一次统计结果；加载失败不能显示成0。',
 '导出Excel包含客服与组织、日期范围、历史累计、范围汇总及全部每日记录，不仅是当前页；不导出逐条会话或工单明细。',
 '查询未成功时不可导出；导出中避免重复操作，失败可重试。本次不做跨组织、多客服批量导出或统一统计页。'
 ]}
 ],scenes:[
 {id:'list',name:'客服列表',description:'累计接待列与详细数据入口',category:'主要场景'},
 {id:'all',name:'客服详细数据',description:'默认全部汇总与每日记录',category:'主要场景'},
 {id:'seven',name:'按日期查询',description:'近7天汇总，包含今日',category:'主要场景'},
 {id:'month',name:'近一月查询',description:'最近30天含今日，展示可统计历史',category:'主要场景'},
 {id:'custom',name:'自定义日期',description:'编辑、校验与查询生效',category:'主要场景'},
 {id:'exporting',name:'导出数据',description:'点击导出，查看生成与下载反馈',category:'主要场景'},
 {id:'zero',name:'无服务数据',description:'保留日期记录，各指标为0',category:'状态与异常'},
 {id:'loading',name:'数据加载中',description:'汇总与每日记录加载占位',category:'状态与异常'},
 {id:'error',name:'数据加载失败',description:'保留条件，支持重试',category:'状态与异常'},
 {id:'pageError',name:'每日记录加载失败',description:'仅表格失败，汇总保持',category:'状态与异常'},
 {id:'expired',name:'统计结果失效',description:'刷新后继续查询或导出',category:'状态与异常'},
 {id:'exportFail',name:'导出失败',description:'点击导出触发失败，可重试',category:'状态与异常'},
 {id:'permission',name:'无访问权限',description:'隐藏数据，明确权限反馈',category:'状态与异常'},
 {id:'missing',name:'客服不可访问',description:'目标不可用，返回列表',category:'状态与异常'}
 ].map(scene=>({...scene,url:'../01-需求档案/FR-wenkf-001-客服详细数据/04-静态Demo/FR-wenkf-001-客服详细数据Demo.html?scene='+scene.id}))}],
 flow:{title:'客服数据查询与导出流程',description:'从客服列表进入单客服数据，按日期查看统计，导出与页面一致的Excel。',notes:[
 '仅当前组织，沿用客服列表模块权限；无权限或客服不可访问时阻断查询。',
 '接待按开始接待日期、评价按提交日期、工单按创建日期统计。',
 '处理中仅计该客服当前接取且正在处理的工单；已完结按曾接取经手关系统计。',
 '历史起点2026-10-30；自定义跨度最多1年，全部汇总覆盖完整可统计历史。',
 '导出与当前成功查询使用同一统计截至时间，包含所选范围全部每日记录。'
 ]}
}];



window.DELIVERY_REQUIREMENTS.push({
  "id": "FR-wenkf-002",
  "name": "用户提交工单与统一工单处理",
  "description": "用户填写表单提交反馈，自动指派客服，在现有工单处理统一流转并公开处理结果。",
  "status": "待评审",
  "updated": "2026-11-20",
  "version": "V1.2",
  "business": "在线客服",
  "scope": "管理后台 + 移动端H5 · 沿用现有用户身份",
  "documents": [
    {
      "name": "需求单",
      "file": "../01-需求档案/FR-wenkf-002-用户工单/01-需求单/需求单.md",
      "description": "业务范围与已确认口径"
    },
    {
      "name": "PRD",
      "file": "../01-需求档案/FR-wenkf-002-用户工单/02-PRD/PRD.md",
      "description": "统一处理、模板及用户提交规则"
    },
    {
      "name": "UX设计需求表",
      "file": "../01-需求档案/FR-wenkf-002-用户工单/03-UX设计/UX设计需求表.md",
      "description": "页面、交互与状态设计"
    }
  ],
  "clients": [
    {
      "id": "admin",
      "name": "管理后台",
      "icon": "▣",
      "viewport": "desktop",
      "rules": [
        {
          "title": "统一入口与来源",
          "items": [
            "复用现有工单处理列表和详情，以来源区分客服创建和用户提交，不新增独立用户工单处理菜单。",
            "来源、归属、状态和关键词组合查询；来源不会因移交或完结改变。",
            "客服创建工单保留原权限、接收与处理流程，不强制套用用户表单。"
          ]
        },
        {
          "title": "权限与流转",
          "items": [
            "管理员可查看授权范围内全部用户工单，移交、完结及配置模板；默认指派给我，可切换全部。",
            "普通客服仅查看和处理当前指派给自己的用户工单；移交后原客服失去访问权限。",
            "用户提交和移交后均直接处理中，无需接收；已完结用户工单只读。"
          ]
        },
        {
          "title": "表单模板",
          "items": [
            "仅管理员创建类型；每个模板配置一个有效默认处理人，用户提交后自动指派。",
            "字段支持文本、单选项、多选项、图片、视频、长文本；可配置顺序、选项及是否必填。",
            "保存成功的模板可在H5选择；默认处理人不可用时不创建无处理人的工单。"
          ]
        },
        {
          "title": "沿用现有完结弹窗",
          "items": [
            "处理结果为已解决、未解决或转需求，默认已解决；三种分类均使工单完结，转需求不自动创建产品需求。",
            "内部处理结论、处理依据／验证记录、面向用户的结果说明均必填；前两项仅后台可见。",
            "用户仅看到处理分类和面向用户的结果说明；管理员代完结不改变当前处理人。",
            "本次不扩展FR-wenkf-001统计口径；原型权限及异常仅为模拟。"
          ]
        }
      ],
      "scenes": [
        {
          "id": "unified-list",
          "name": "统一工单列表",
          "description": "客服创建与用户提交在同一列表处理",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=unified-list"
        },
        {
          "id": "source-query",
          "name": "来源组合查询",
          "description": "来源、归属、状态与关键词筛选",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=source-query"
        },
        {
          "id": "user-detail",
          "name": "用户工单详情",
          "description": "提交内容、附件及处理记录",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=user-detail"
        },
        {
          "id": "transfer",
          "name": "移交工单",
          "description": "移交后保持处理中，无需接收",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=transfer"
        },
        {
          "id": "finish",
          "name": "完结工单",
          "description": "沿用现有弹窗，分别填写内部和公开说明",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=finish"
        },
        {
          "id": "templates",
          "name": "工单类型配置",
          "description": "管理员查看模板及默认处理人",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=templates"
        },
        {
          "id": "template-create",
          "name": "创建表单模板",
          "description": "六类字段、必填项及单一处理人",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=template-create"
        },
        {
          "id": "legacy-detail",
          "name": "原客服工单·待接收",
          "description": "保留原有接收流程",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=legacy-detail"
        },
        {
          "id": "legacy-processing",
          "name": "原客服工单·处理中",
          "description": "保留既有操作与详情",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=legacy-processing"
        },
        {
          "id": "legacy-completed",
          "name": "原客服工单·已完结",
          "description": "查看既有完结内容",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=legacy-completed"
        },
        {
          "id": "admin-errors",
          "name": "查询失败与恢复",
          "description": "失败提示及重试",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=admin-errors"
        },
        {
          "id": "empty",
          "name": "筛选无结果",
          "description": "调整查询条件后重试",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=empty"
        },
        {
          "id": "permission",
          "name": "无访问权限",
          "description": "阻断无权限访问",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=permission"
        },
        {
          "id": "loading",
          "name": "加载中",
          "description": "查询加载占位",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=admin&scene=loading"
        }
      ]
    },
    {
      "id": "h5",
      "name": "移动端H5",
      "icon": "▯",
      "viewport": "mobile",
      "rules": [
        {
          "title": "入口与身份",
          "items": [
            "在快捷问题金刚区下方、常见问题上方增加工单记录和提交工单反馈卡片，保留人工客服入口。",
            "沿用现有客服用户身份；仅可查看本人主动提交的工单，不展示关联本人的客服内部工单。"
          ]
        },
        {
          "title": "填写与提交",
          "items": [
            "先选择后台已配置的反馈类型，再填写对应表单；必填规则与模板一致，选填字段可留空。",
            "支持文本、选择、图片、视频及长文本；未完成或失败的附件需处理后提交。",
            "成功后自动指派模板处理人，直接进入处理中；成功页展示工单编号并可查看详情。",
            "无可用模板或默认处理人不可用时不创建工单；提交结果未知时核实同次提交，避免重复创建。"
          ]
        },
        {
          "title": "记录与处理结果",
          "items": [
            "记录仅展示处理中、已完结两种状态；可查看提交内容及附件。",
            "完结后展示处理分类及面向用户的结果说明，不公开内部处理结论、验证记录和后台操作日志。",
            "用户不能移交或完结工单，也不能访问其他用户或客服创建工单的详情与附件。"
          ]
        }
      ],
      "scenes": [
        {
          "id": "home",
          "name": "客服首页",
          "description": "快捷问题下方新增记录和反馈卡片",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=home"
        },
        {
          "id": "type-select",
          "name": "选择反馈类型",
          "description": "选择后台配置的表单模板",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=type-select"
        },
        {
          "id": "form",
          "name": "填写反馈表单",
          "description": "文本、选择、图片及视频输入",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=form"
        },
        {
          "id": "submit-success",
          "name": "提交成功",
          "description": "确认编号，进入工单详情",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=submit-success"
        },
        {
          "id": "records",
          "name": "工单记录",
          "description": "仅查看本人提交，可按状态筛选",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=records"
        },
        {
          "id": "record-detail",
          "name": "处理中详情",
          "description": "查看提交内容及当前处理状态",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=record-detail"
        },
        {
          "id": "completed-detail",
          "name": "已完结与处理结果",
          "description": "展示处理分类及面向用户的说明",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=completed-detail"
        },
        {
          "id": "mobile-errors",
          "name": "上传失败与重试",
          "description": "保留表单内容并恢复上传",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=mobile-errors"
        },
        {
          "id": "no-types",
          "name": "暂无反馈类型",
          "description": "无模板时不允许提交",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=no-types"
        },
        {
          "id": "no-records",
          "name": "暂无工单记录",
          "description": "引导提交反馈",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=no-records"
        },
        {
          "id": "permission",
          "name": "工单不可访问",
          "description": "不可查看他人或内部客服工单",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-002-用户工单/04-静态Demo/FR-wenkf-002-用户工单Demo.html?client=h5&scene=permission"
        }
      ]
    }
  ],
  "flow": {
    "title": "用户提交工单与统一处理流程",
    "description": "模板配置、H5申请、后台处理与用户回查；客服创建工单沿用原流程。",
    "height": 1110,
    "nodes": [
      {
        "id": "template",
        "x": 410,
        "y": 30,
        "w": 280,
        "h": 66,
        "label": "管理员：配置工单类型",
        "sub": "六类字段、必填与一个默认处理人",
        "client": "admin",
        "scene": "template-create",
        "kind": "action"
      },
      {
        "id": "home",
        "x": 410,
        "y": 140,
        "w": 280,
        "h": 66,
        "label": "用户：进入H5提交反馈",
        "sub": "快捷问题下方的新增卡片",
        "client": "h5",
        "scene": "home",
        "kind": "action"
      },
      {
        "id": "form",
        "x": 410,
        "y": 250,
        "w": 280,
        "h": 66,
        "label": "用户：选类型并填写表单",
        "sub": "沿用现有用户身份",
        "client": "h5",
        "scene": "form",
        "kind": "action"
      },
      {
        "id": "error",
        "x": 35,
        "y": 360,
        "w": 280,
        "h": 66,
        "label": "提交未成功：保留填写内容",
        "sub": "必填、上传或处理人不可用时修正重试",
        "client": "h5",
        "scene": "mobile-errors",
        "kind": "blocked"
      },
      {
        "id": "submit",
        "x": 410,
        "y": 360,
        "w": 280,
        "h": 66,
        "label": "校验成功：创建并自动指派",
        "sub": "来源为用户提交，直接处理中",
        "client": "h5",
        "scene": "submit-success",
        "kind": "system"
      },
      {
        "id": "list",
        "x": 410,
        "y": 470,
        "w": 280,
        "h": 66,
        "label": "客服：在原工单处理统一处理",
        "sub": "来源筛选，管理员全部／指派给我",
        "client": "admin",
        "scene": "unified-list",
        "kind": "action"
      },
      {
        "id": "legacy",
        "x": 785,
        "y": 470,
        "w": 280,
        "h": 66,
        "label": "客服创建工单沿用原流程",
        "sub": "保留待接收，不自动公开到H5",
        "client": "admin",
        "scene": "legacy-detail",
        "kind": "neutral"
      },
      {
        "id": "detail",
        "x": 410,
        "y": 580,
        "w": 280,
        "h": 66,
        "label": "客服：查看提交内容与附件",
        "sub": "普通客服仅可处理当前指派给自己的工单",
        "client": "admin",
        "scene": "user-detail",
        "kind": "action"
      },
      {
        "id": "transfer",
        "x": 35,
        "y": 690,
        "w": 280,
        "h": 66,
        "label": "移交其他客服",
        "sub": "保持处理中，原普通客服失去访问权",
        "client": "admin",
        "scene": "transfer",
        "kind": "action"
      },
      {
        "id": "finish",
        "x": 410,
        "y": 800,
        "w": 280,
        "h": 66,
        "label": "客服或管理员：填写完结弹窗",
        "sub": "已解决／未解决／转需求；三项说明必填",
        "client": "admin",
        "scene": "finish",
        "kind": "action"
      },
      {
        "id": "done",
        "x": 410,
        "y": 910,
        "w": 280,
        "h": 66,
        "label": "完结成功：状态更新为已完结",
        "sub": "分类与说明一并保存，不自动创建需求",
        "client": "h5",
        "scene": "completed-detail",
        "kind": "system"
      },
      {
        "id": "history",
        "x": 410,
        "y": 1020,
        "w": 280,
        "h": 66,
        "label": "用户：从工单记录查看结果",
        "sub": "仅本人提交；展示分类和公开说明",
        "client": "h5",
        "scene": "records",
        "kind": "action"
      },
      {
        "id": "private",
        "x": 785,
        "y": 910,
        "w": 280,
        "h": 66,
        "label": "内部信息仅后台可见",
        "sub": "内部处理结论、处理依据／验证记录",
        "client": "admin",
        "scene": "user-detail",
        "kind": "neutral"
      }
    ],
    "edges": [
      {
        "d": "M550 96 V140",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 206 V250",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 316 V360",
        "label": "有效",
        "x": 575,
        "y": 342,
        "negative": false
      },
      {
        "d": "M410 283 H175 V360",
        "label": "校验失败",
        "x": 220,
        "y": 272,
        "negative": true
      },
      {
        "d": "M175 360 V330 H410",
        "label": "修正重试",
        "x": 225,
        "y": 348,
        "negative": false
      },
      {
        "d": "M550 426 V470",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M785 503 H690",
        "label": "同一列表",
        "x": 740,
        "y": 490,
        "negative": false
      },
      {
        "d": "M550 536 V580",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 646 V800",
        "label": "直接完结",
        "x": 595,
        "y": 735,
        "negative": false
      },
      {
        "d": "M410 613 H175 V690",
        "label": "需要移交",
        "x": 230,
        "y": 601,
        "negative": false
      },
      {
        "d": "M175 756 V773 H390 V613 H410",
        "label": "新处理人继续处理",
        "x": 210,
        "y": 795,
        "negative": false
      },
      {
        "d": "M550 866 V910",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 976 V1020",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M690 943 H785",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      }
    ],
    "notes": [
      "管理员配置单一默认处理人；表单校验或处理人不可用时保留输入并提示恢复，不创建未指派工单。",
      "用户提交及移交均直接处理中，无需接收；普通客服仅可处理当前指派工单。",
      "完结三项说明均必填；内部处理信息不对用户公开，未解决／转需求同样结束工单。",
      "H5仅展示当前用户主动提交的工单及公开结果；客服创建工单沿用原流程。"
    ]
  }
});

// FR-wenkf-003: admin only; initial status reflects delivery review.


window.DELIVERY_REQUIREMENTS.push({
  "id": "FR-wenkf-003",
  "name": "每日高频咨询与回复话术总结",
  "description": "按日归纳人工客服聊天Top 10及实际回复，查看昨日并回查已保存的历史单日。",
  "status": "待评审",
  "updated": "2026-11-25",
  "version": "V1.0",
  "business": "在线客服",
  "scope": "仅管理后台 · 当前组织 · 数据统计权限",
  "documents": [
    {
      "name": "需求单",
      "file": "../01-需求档案/FR-wenkf-003-每日高频咨询/01-需求单/需求单.md",
      "description": "已确认业务范围与日期边界"
    },
    {
      "name": "PRD",
      "file": "../01-需求档案/FR-wenkf-003-每日高频咨询/02-PRD/PRD.md",
      "description": "生成、保存、权限及异常方案（待评审）"
    },
    {
      "name": "UX设计需求表",
      "file": "../01-需求档案/FR-wenkf-003-每日高频咨询/03-UX设计/UX设计需求表.md",
      "description": "页面、单日导航与状态设计"
    }
  ],
  "clients": [
    {
      "id": "admin",
      "name": "管理后台",
      "icon": "▣",
      "viewport": "desktop",
      "rules": [
        {
          "title": "入口、权限与组织",
          "items": [
            "管理后台沿用数据统计权限，仅查看当前组织全部人工客服聊天的总结，不限本人接待；H5和用户端无新增入口。",
            "沿用现有「管理与运营 → 数据统计」，服务数据概览在前，昨日高频咨询在其下方；模块右上角进入独立历史页。",
            "切换组织或识别到权限撤销时立即撤下旧内容，旧请求不能覆盖当前组织结果。"
          ]
        },
        {
          "title": "总结范围与排名",
          "items": [
            "按北京时间消息发送时间截取前一自然日文本，含00:00起点、不含次日00:00；不按会话开始或结束日期归日。",
            "仅分析人工客服与用户的聊天文本，不纳入工单、图片、语音或知识库答案。",
            "同类问题合并，按涉及会话数排序取最多10类；同一会话同类问题当日只计1次，不足10类按实际展示。",
            "同一会话不同问题分别计数，转接不重复计数；同频保持固定顺序，页面不增加频次列。"
          ]
        },
        {
          "title": "回复话术",
          "items": [
            "每个问题仅归纳统计日内客服实际回复，保留适用条件及限制，不虚构承诺，不跨日补全。",
            "无对应回复时提示「暂无可归纳的客服回复」；不原样展示个人信息，长话术可展开阅读。",
            "生成后直接展示，无人工审核；不增加自动回复、快捷应用或知识库写入。"
          ]
        },
        {
          "title": "每日生成与保存",
          "items": [
            "每日凌晨自动生成，前一日总结应于次日02:00前可查看，任务不依赖打开页面。",
            "从上线日逐日保存；首份在上线次日生成，覆盖上线日完整自然日，包含上线时刻之前的当日文本；不补算上线日前历史。",
            "同组织同日期仅一份可见结果，查看与刷新只读取保存结果；失败和重复任务不能覆盖已成功或已完成无数据结果。"
          ]
        },
        {
          "title": "历史日期与恢复",
          "items": [
            "历史仅支持上线日至昨日的单日查看，禁止今日、未来和上线日前日期，不合并多日总结。",
            "日期列表倒序每页20日，选择日期立即查询并定位所在页；翻页选该页首日，刷新保留合法日期及页码，返回统计页重查昨日。",
            "待生成、生成中、无咨询、生成失败和查询失败分别展示；02:00后未成功标明未按计划完成，不拿前天结果冒充昨日。",
            "同日刷新失败可保留上次读取结果并明确标注；换日撤下旧详情，非法日期和翻页失败保留原有效选择。",
            "后台自动重试补齐原组织原日期；页面刷新只查询，无手动重生成、导出、个人排行或跨组织总榜。"
          ]
        }
      ],
      "scenes": [
        {
          "id": "success",
          "name": "昨日高频咨询",
          "description": "服务概览下方展示Top 10及长话术",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=success"
        },
        {
          "id": "history",
          "name": "历史高频咨询",
          "description": "单日查看、20日分页及返回昨日",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=history"
        },
        {
          "id": "history-page-two",
          "name": "历史指定日期",
          "description": "深链接直达第二页2026-11-04",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=success&view=history&date=2026-11-04"
        },
        {
          "id": "three",
          "name": "不足10类",
          "description": "按实际3类展示",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=three"
        },
        {
          "id": "tie",
          "name": "同频稳定排名",
          "description": "保存顺序固定，不展示频次",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=tie"
        },
        {
          "id": "crossday",
          "name": "跨日与缺失回复",
          "description": "不使用次日回复补全当日话术",
          "category": "主要场景",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=crossday"
        },
        {
          "id": "pending",
          "name": "待生成",
          "description": "01:20尚未生成",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=pending"
        },
        {
          "id": "generating",
          "name": "生成中",
          "description": "真实生成状态与查询加载分开",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=generating"
        },
        {
          "id": "empty",
          "name": "当日无咨询",
          "description": "完成但无有效咨询",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=empty"
        },
        {
          "id": "failed",
          "name": "生成失败",
          "description": "02:00后未按计划完成",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=failed"
        },
        {
          "id": "overdue",
          "name": "生成超时",
          "description": "超时保留真实生成中状态",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=overdue"
        },
        {
          "id": "first",
          "name": "上线当天",
          "description": "首份未到，日期控件禁用",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=first"
        },
        {
          "id": "firstNext",
          "name": "上线次日首份",
          "description": "覆盖上线日完整自然日",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=firstNext"
        },
        {
          "id": "loading",
          "name": "查询加载中",
          "description": "不显示其他日期结果",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=loading"
        },
        {
          "id": "readError",
          "name": "首次读取失败",
          "description": "重试恢复读取",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=readError"
        },
        {
          "id": "staleError",
          "name": "同日刷新失败",
          "description": "保留上次结果并标注",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=staleError"
        },
        {
          "id": "pageError",
          "name": "历史翻页失败",
          "description": "保留原页与日期，支持重试",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=pageError"
        },
        {
          "id": "permission",
          "name": "无数据统计权限",
          "description": "撤下受限内容",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=permission"
        },
        {
          "id": "orgRace",
          "name": "组织切换竞态",
          "description": "切组织后忽略过期响应",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=orgRace"
        },
        {
          "id": "midnight",
          "name": "跨北京时间零点",
          "description": "推进时钟后刷新重算昨日",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=midnight"
        },
        {
          "id": "recovered",
          "name": "后台自动补齐",
          "description": "所属日期不变，刷新只读结果",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=recovered"
        },
        {
          "id": "protected",
          "name": "成功结果保护",
          "description": "后续失败不能覆盖已完成结果",
          "category": "状态与异常",
          "url": "../01-需求档案/FR-wenkf-003-每日高频咨询/04-静态Demo/FR-wenkf-003-每日高频咨询Demo.html?scene=protected"
        }
      ]
    }
  ],
  "flow": {
    "title": "每日高频咨询生成与历史回查流程",
    "description": "系统自动归纳和保存，后台校验权限后读取昨日或历史单日；异常分开恢复。",
    "height": 900,
    "nodes": [
      {
        "id": "day",
        "x": 410,
        "y": 25,
        "w": 280,
        "h": 66,
        "label": "系统：北京时间自然日结束",
        "sub": "按组织及消息发送时间截取当日文本",
        "client": "admin",
        "scene": "",
        "kind": "system"
      },
      {
        "id": "ai",
        "x": 410,
        "y": 135,
        "w": 280,
        "h": 66,
        "label": "系统：归并问题与实际回复",
        "sub": "会话去重、固定排名、最多10类",
        "client": "admin",
        "scene": "",
        "kind": "system"
      },
      {
        "id": "decision",
        "x": 410,
        "y": 245,
        "w": 280,
        "h": 66,
        "label": "校验：是否完整生成",
        "sub": "不展示半成品，不用失败覆盖成功",
        "client": "admin",
        "scene": "",
        "kind": "decision"
      },
      {
        "id": "fail",
        "x": 35,
        "y": 245,
        "w": 280,
        "h": 66,
        "label": "生成失败／超时",
        "sub": "02:00后标明未按计划完成",
        "client": "admin",
        "scene": "failed",
        "kind": "blocked"
      },
      {
        "id": "save",
        "x": 410,
        "y": 355,
        "w": 280,
        "h": 66,
        "label": "系统：保存所属日期结果",
        "sub": "含成功及无咨询；同组织同日一份",
        "client": "admin",
        "scene": "empty",
        "kind": "system"
      },
      {
        "id": "retry",
        "x": 35,
        "y": 355,
        "w": 280,
        "h": 66,
        "label": "系统：自动重试补齐原日期",
        "sub": "不改变组织及所属日，刷新仅查询",
        "client": "admin",
        "scene": "recovered",
        "kind": "system"
      },
      {
        "id": "access",
        "x": 410,
        "y": 465,
        "w": 280,
        "h": 66,
        "label": "账号：校验数据统计权限",
        "sub": "仅当前组织，组织切换撤下旧内容",
        "client": "admin",
        "scene": "orgRace",
        "kind": "decision"
      },
      {
        "id": "denied",
        "x": 785,
        "y": 465,
        "w": 280,
        "h": 66,
        "label": "权限不足：撤下受限内容",
        "sub": "返回可访问页面，不保留旧内容",
        "client": "admin",
        "scene": "permission",
        "kind": "blocked"
      },
      {
        "id": "yesterday",
        "x": 410,
        "y": 575,
        "w": 280,
        "h": 66,
        "label": "运营：查看昨日高频咨询",
        "sub": "先服务概览，再阅读问题与对应话术",
        "client": "admin",
        "scene": "success",
        "kind": "action"
      },
      {
        "id": "history",
        "x": 410,
        "y": 685,
        "w": 280,
        "h": 66,
        "label": "运营：回查历史单日",
        "sub": "上线日至昨日，每页20个日期",
        "client": "admin",
        "scene": "history",
        "kind": "action"
      },
      {
        "id": "readFail",
        "x": 35,
        "y": 685,
        "w": 280,
        "h": 66,
        "label": "查询失败：保留有效选择",
        "sub": "同日保留结果并标注；可重试",
        "client": "admin",
        "scene": "staleError",
        "kind": "blocked"
      },
      {
        "id": "back",
        "x": 410,
        "y": 795,
        "w": 280,
        "h": 66,
        "label": "运营：选择日期／返回昨日",
        "sub": "读取保存结果，不调用AI重新生成",
        "client": "admin",
        "scene": "history-page-two",
        "kind": "action"
      }
    ],
    "edges": [
      {
        "d": "M550 91 V135",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 201 V245",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 421 V465",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 641 V685",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 751 V795",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M550 311 V355",
        "label": "完整",
        "x": 580,
        "y": 338,
        "negative": false
      },
      {
        "d": "M410 278 H315",
        "label": "失败",
        "x": 360,
        "y": 264,
        "negative": true
      },
      {
        "d": "M175 311 V355",
        "label": "",
        "x": 0,
        "y": 0,
        "negative": false
      },
      {
        "d": "M175 355 V168 H410",
        "label": "自动重试",
        "x": 210,
        "y": 190,
        "negative": false
      },
      {
        "d": "M690 498 H785",
        "label": "无权限",
        "x": 738,
        "y": 485,
        "negative": true
      },
      {
        "d": "M550 531 V575",
        "label": "通过",
        "x": 580,
        "y": 559,
        "negative": false
      },
      {
        "d": "M410 718 H315",
        "label": "读取失败",
        "x": 355,
        "y": 704,
        "negative": true
      },
      {
        "d": "M175 685 V608 H410",
        "label": "重试读取",
        "x": 220,
        "y": 594,
        "negative": false
      },
      {
        "d": "M690 828 H735 V608 H690",
        "label": "返回昨日",
        "x": 790,
        "y": 721,
        "negative": false
      }
    ],
    "notes": [
      "按北京时间消息时间归日，同会话同类问题每日去重；仅归纳当日实际回复。",
      "首份覆盖上线日完整自然日，次日02:00前提供；不补算上线日前历史。",
      "查看与刷新只读取保存结果，后台自动重试失败日期，成功结果受保护。",
      "待评审包含PRD与UX的方案设计；本Demo不实现真实AI、调度、数据库或权限服务。"
    ]
  }
});

window.DELIVERY_REQUIREMENTS.push({
 id:'FR-wenkf-004',name:'工单模板用户工单导出',description:'在工单类型配置的每个模板操作区新增导出，按状态与提交日期生成完整用户工单Excel。',
 status:'待评审',updated:'2026-11-26',version:'V1.0',business:'在线客服',scope:'仅当前组织 · 管理后台管理员 · 用户提交来源 · 单模板',
 documents:[
  {name:'需求单',file:'../01-需求档案/FR-wenkf-004-工单模板导出/01-需求单/需求单.md',description:'背景、范围、角色与业务口径'},
  {name:'PRD',file:'../01-需求档案/FR-wenkf-004-工单模板导出/02-PRD/PRD.md',description:'导出规则、数据快照、Excel与异常反馈'},
  {name:'UX设计需求表',file:'../01-需求档案/FR-wenkf-004-工单模板导出/03-UX设计/UX设计需求表.md',description:'页面、交互和状态要求'}
 ],
 clients:[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
  {title:'入口与权限',items:['路径为客服后台→工单处理→工单类型配置，每个可访问模板右侧操作提供「导出」。','仅当前组织管理员可导出；普通客服、模板处理人及H5不新增导出入口。模板按稳定标识绑定，模板重名或改名不串模板。']},
  {title:'筛选与范围',items:['处理中、已完结为或关系，默认全选且至少选择一项；状态按确认时当前状态判断。','提交日期默认全部；自定义时开始和结束均必填，按北京时间包含首尾日，开始不得晚于结束。模板、组织、用户提交来源、状态和日期共同筛选，跨页取全部符合记录。']},
  {title:'Excel内容',items:['一次导出一个模板，一条工单一行，按提交时间升序；固定列为提交用户ID、工单状态、当前负责人、提交日期。','随后输出当前字段，再输出历史已删除字段；按稳定字段身份区分改名、删除重建和同名字段，空值保持为空。','图片和视频以完整URL在同一单元格逐行保留，不嵌入媒体；用户ID、文本和公式样式输入按文本保存。']},
  {title:'生成与异常',items:['确认时冻结符合条件的记录、当前负责人、状态、答案和字段顺序；生成中锁定条件，成功后显示条数并由用户主动下载。','无匹配不生成文件并保留条件；生成失败可重试，下载重试使用同一结果；重新导出才获取新快照。数量上限按配置整次拦截，不截断。']},
  {title:'边界',items:['不支持多模板、跨组织、客服创建来源、H5导出、附件打包、定时任务或独立任务中心。','本静态Demo使用固定模拟数据与虚构附件URL，不验证真实权限、5000条上限或媒体生命周期。']}
 ],scenes:[
  {id:'list',name:'模板配置',description:'工单类型配置与模板操作入口',category:'主要场景',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=list'},
  {id:'export',name:'导出条件',description:'选择状态与提交日期并确认生成',category:'主要场景',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=export'},
  {id:'empty',name:'无匹配工单',description:'无结果反馈并保留筛选条件',category:'状态与异常',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=empty'},
  {id:'fail',name:'导出失败与重试',description:'失败提示、保留条件与重试成功',category:'状态与异常',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=fail'},
  {id:'permission',name:'普通客服无权限',description:'无导出入口的权限边界',category:'权限与加载',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=permission'},
  {id:'loading',name:'列表加载中',description:'模板列表加载状态',category:'权限与加载',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=loading'},
  {id:'list-error',name:'列表加载失败',description:'列表错误与重试恢复',category:'权限与加载',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=list-error'},
  {id:'no-templates',name:'无模板',description:'无可导出模板的空态',category:'权限与加载',url:'../01-需求档案/FR-wenkf-004-工单模板导出/04-静态Demo/FR-wenkf-004-工单模板导出Demo.html?scene=no-templates'}
 ]}],
 flow:{title:'工单模板用户工单导出流程',description:'管理员从模板操作进入导出条件，系统校验范围并生成可下载的Excel。',height:760,notes:['确认时按当前组织、稳定模板、用户提交来源、状态与提交日期取一致快照。','无结果、超出可配置上限或生成失败均不生成部分文件；保留条件或提供重试。','本Demo仅展示管理后台原型，不实现真实权限、数据服务及5000条上限。'],nodes:[
  {id:'enter',x:410,y:25,w:280,h:66,label:'管理员：打开模板配置',sub:'定位一个模板的右侧操作',client:'admin',scene:'list',kind:'action'},
  {id:'export',x:410,y:135,w:280,h:66,label:'管理员：点击导出',sub:'打开目标模板条件弹窗',client:'admin',scene:'export',kind:'action'},
  {id:'check',x:410,y:245,w:280,h:66,label:'系统：校验权限与筛选条件',sub:'管理员、组织、模板、状态、日期',client:'admin',scene:'export',kind:'system'},
  {id:'empty',x:35,y:355,w:280,h:66,label:'无匹配／超出上限',sub:'不生成文件，调整条件后重试',client:'admin',scene:'empty',kind:'blocked'},
  {id:'generate',x:410,y:355,w:280,h:66,label:'系统：冻结快照并生成Excel',sub:'锁定条件，按提交时间升序',client:'admin',scene:'export',kind:'system'},
  {id:'fail',x:35,y:465,w:280,h:66,label:'生成失败',sub:'保留条件，允许再次重试',client:'admin',scene:'fail',kind:'blocked'},
  {id:'success',x:410,y:465,w:280,h:66,label:'生成成功：显示条数与下载',sub:'下载同一结果，重新导出取新快照',client:'admin',scene:'export',kind:'action'},
  {id:'denied',x:785,y:245,w:280,h:66,label:'权限或模板失效',sub:'拒绝操作并返回可访问列表',client:'admin',scene:'permission',kind:'blocked'}
 ],edges:[
  {d:'M550 91 V135'},{d:'M550 201 V245'},{d:'M550 311 V355',label:'符合条件',x:580,y:338},{d:'M410 278 H315',label:'无结果／超量',x:350,y:264,negative:true},{d:'M690 278 H785',label:'无权限',x:735,y:264,negative:true},{d:'M175 421 V465',label:'生成失败',x:205,y:448,negative:true},{d:'M410 388 H315',label:'失败',x:350,y:375,negative:true},{d:'M550 421 V465',label:'成功',x:580,y:448},{d:'M175 531 V595 H550 V531',label:'重试',x:250,y:575}],
 }
});







// FR-wenkf-005: range-based agent workload, reviewed 2026-12-02.
window.DELIVERY_REQUIREMENTS.push({
 id:'FR-wenkf-005',name:'客服列表页面优化',description:'在客服列表按时间和客服条件查看接待、评价及工单工作量，汇总与各行统计同步更新，支持列表满意率、刷新和Excel导出。',
 status:'待评审',updated:'2026-12-02',version:'V1.1',business:'在线客服',scope:'仅当前组织 · 管理后台 · 沿用客服列表模块权限',
 documents:[
  {name:'需求单',file:'../01-需求档案/FR-wenkf-005-客服列表页面优化/01-需求单/需求单.md',description:'需求背景、范围与确认口径'},
  {name:'PRD',file:'../01-需求档案/FR-wenkf-005-客服列表页面优化/02-PRD/PRD.md',description:'筛选、汇总、统计规则及验收标准'},
  {name:'UX设计需求表',file:'../01-需求档案/FR-wenkf-005-客服列表页面优化/03-UX设计/UX设计需求表.md',description:'页面、交互、状态及摘要隐藏修订'}
 ],
 clients:[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
  {title:'入口与查看范围',items:['从管理与运营→客服列表进入，仅查看当前组织，沿用现有模块权限，不新增角色或权限。','前三列客服、当前状态、本组织占用/配额及其辅助信息保持；操作列保留调整容量、只读与详细数据。状态和容量仍为当前信息，不随历史日期回溯。']},
  {title:'日期与客服筛选',items:['默认全部，自2026-10-30起；可选今日、昨日、近7天、近一月或自定义，统一按北京时间包含首尾日。近一月为最近30天含今日，实际起点不早于历史起点。','自定义起止均必填，开始不晚于结束，结束不晚于今日，最多1个公历年；全部不受1年限制。草稿查询前不生效，取消恢复原条件。','姓名/编号与当前状态共同筛选；九项汇总覆盖全部匹配客服，不限当前页。日期卡片不再重复展示匹配数量及状态、姓名/编号摘要行，原筛选联动保留。']},
  {title:'汇总与列表字段',items:['原累计接待与今日接待人数合并为接待总数；评价、好评、中评、差评均按所选范围统计，新增创建、处理中、已完结工单三列，共13列。','顶部展示累计接待总数、评价总数、好评总数、中评总数、差评总数、满意率及三项工单数，全部随已生效日期与客服筛选变化。','数量按各客服工作量相加，转接会话及多人经手已完结工单不跨客服去重。满意率为汇总好评÷汇总评价，保留两位小数，无评价为—；不平均各客服百分比。列表在评价总数右侧增加满意率，按该客服好评数÷评价总数计算，保留两位小数，无评价显示—。']},
  {title:'接待、评价与工单口径',items:['接待按该客服首次开始接待日计算会话次数，同客服同会话只计1次，转回不重复；转接各实际接待客服分别计。评价按提交日归最后接待客服；好评4—5星、中评3星、差评1—2星。','三个工单指标均按工单创建日期筛选，状态为统计截至时间的当前状态，不是历史日末快照。创建只计本人创建；实际接取才计经手。','处理中仅计本人已接取、当前仍由本人处理的工单，不含待接取、转交、已完结。已完结计本人曾实际接取经手且当前已完结，同客服同工单同指标去重。创建与状态集合不同，不要求处理中加已完结等于创建数。']},
  {title:'刷新与列表导出',items:['日期区右侧隐藏当前组织说明，提供刷新数据、导出数据；移除列表标题右侧刷新按钮。刷新按已生效条件统一更新汇总、列表和截至时间。','导出当前组织、已生效日期、姓名/编号与状态筛选下全部匹配客服；Excel包含汇总信息和客服列表，包含满意率并标注演示数据。','日期草稿未提交、加载中、无权限或统计异常时不可导出；生成中锁定筛选与重复操作，成功自动下载并可再次下载，失败可重新导出。']},
  {title:'刷新、异常与返回',items:['汇总与各行统计使用同一条件和截至时间；快速切换以最后请求为准，失败或未知值不冒充0。实时状态改变匹配集合时，汇总和列表统一更新。','有客服无业务时保留行，数量0、满意率—；无匹配客服显示空态。失败可重试，结果失效需刷新；切换组织先清旧结果，新组织默认全部。','详情仍按原默认全部和独立日期工作，返回恢复列表生效条件及位置；容量修改不清空筛选。不新增排序、组织去重统计或其他端功能。']}
 ],scenes:[
  {id:'overview',name:'客服列表与汇总',description:'默认全部，九项汇总与13列表格',category:'主要场景'},
  {id:'export',name:'刷新与导出数据',description:'按生效筛选统一刷新，导出汇总及逐客服Excel',category:'主要场景'},
  {id:'date',name:'近一月查询',description:'最近30天含今日，列表与汇总联动',category:'主要场景'},
  {id:'custom',name:'自定义日期',description:'日期草稿、校验、查询与取消',category:'主要场景'},
  {id:'filter',name:'客服联合筛选',description:'当前接待中客服的近7天工作量',category:'主要场景'},
  {id:'statistics',name:'统计口径样本',description:'跨日转接、满意率10.00%、多人经手工单',category:'主要场景'},
  {id:'detail',name:'详情往返',description:'原详情默认全部，返回恢复列表条件',category:'主要场景'},
  {id:'capacity',name:'调整容量',description:'原容量弹窗与筛选保留',category:'主要场景'},
  {id:'zero',name:'有客服无业务',description:'保留客服行，数量0、满意率—',category:'状态与异常'},
  {id:'empty',name:'无匹配客服',description:'空列表及调整筛选入口',category:'状态与异常'},
  {id:'loading',name:'数据加载中',description:'统计占位，不以旧数冒充新结果',category:'状态与异常'},
  {id:'error',name:'查询失败与重试',description:'保留目标条件，可重试恢复',category:'状态与异常'},
  {id:'expired',name:'统计结果失效',description:'刷新后统一获取汇总与列表',category:'状态与异常'},
  {id:'access',name:'无查看权限',description:'受限内容清除，不展示统计',category:'权限与数据异常'},
  {id:'missing',name:'客服不可访问',description:'目标不可用，返回列表',category:'权限与数据异常'},
  {id:'data-error',name:'源数据异常',description:'统计暂不可用，未知值不补0',category:'权限与数据异常'}
 ].map(scene=>({...scene,url:'../01-需求档案/FR-wenkf-005-客服列表页面优化/04-静态Demo/FR-wenkf-005-客服列表页面优化Demo.html?scene='+scene.id}))}],
 flow:{title:'客服列表按时间汇总与查询流程',description:'具有权限的后台用户组合日期与客服条件，查看一致的范围统计，按需导出Excel、查看详情或调整容量。',height:820,notes:[
  '默认全部历史；时间、姓名/编号及当前状态共同作用于列表与顶部汇总，摘要行按评审要求隐藏。',
  '顶部数量按全部匹配客服相加；满意率按汇总好评和评价计算，不跨客服去重工单工作量。',
  '加载、失败、真实0与无匹配客服分别表达，汇总与列表同一统计截至时间。',
  '日期区统一刷新；列表Excel导出当前匹配客服及汇总，满意率保留两位小数，无评价显示—。',
  '详情局部日期不覆盖列表条件；返回恢复上下文，容量操作保留筛选，切组织清旧数据。'
 ],nodes:[
  {id:'enter',x:410,y:25,w:280,h:62,label:'后台用户：进入客服列表',sub:'当前组织，默认全部时间',kind:'action',client:'admin',scene:'overview'},
  {id:'permission',x:410,y:135,w:280,h:62,label:'系统：校验模块权限与组织',sub:'沿用现有客服列表访问资格',kind:'decision',client:'admin',scene:'overview'},
  {id:'denied',x:35,y:135,w:280,h:62,label:'权限失效：阻断访问',sub:'清受限数据，返回可访问页面',kind:'blocked',client:'admin',scene:'access'},
  {id:'conditions',x:410,y:245,w:280,h:62,label:'后台用户：选择日期与客服条件',sub:'快捷日期或自定义，姓名/编号及状态',kind:'action',client:'admin',scene:'custom'},
  {id:'invalid',x:785,y:245,w:280,h:62,label:'日期校验未通过',sub:'保留输入，修正或取消，不查询',kind:'blocked',client:'admin',scene:'custom'},
  {id:'query',x:410,y:355,w:280,h:62,label:'系统：统一查询汇总与列表',sub:'同一集合、范围及截至时间',kind:'system',client:'admin',scene:'filter'},
  {id:'failed',x:785,y:355,w:280,h:62,label:'查询失败或结果失效',sub:'保留条件，重试或统一刷新',kind:'blocked',client:'admin',scene:'error'},
  {id:'empty',x:35,y:465,w:280,h:62,label:'无匹配客服／无业务',sub:'空列表或保留行显示真实0',kind:'system',client:'admin',scene:'zero'},
  {id:'result',x:410,y:465,w:280,h:62,label:'后台用户：查看范围工作量',sub:'九项汇总与各客服九项统计',kind:'action',client:'admin',scene:'statistics'},
  {id:'export',x:785,y:465,w:280,h:62,label:'后台用户：导出列表数据',sub:'已生效筛选，汇总与全部匹配客服',kind:'action',client:'admin',scene:'export'},
  {id:'download',x:785,y:715,w:280,h:62,label:'生成并下载Excel',sub:'生成中锁定；失败重试，成功可再下载',kind:'system',client:'admin',scene:'export'},
  {id:'detail',x:215,y:595,w:280,h:62,label:'查看单客服详细数据',sub:'默认全部，独立日期与原有导出',kind:'action',client:'admin',scene:'detail'},
  {id:'capacity',x:605,y:595,w:280,h:62,label:'按原权限调整容量',sub:'保存或取消均保留列表条件',kind:'action',client:'admin',scene:'capacity'},
  {id:'back',x:410,y:715,w:280,h:62,label:'返回列表或继续筛选',sub:'恢复生效条件及位置；新条件重查',kind:'action',client:'admin',scene:'overview'}
 ],edges:[
  {d:'M550 87 V135'},
  {d:'M410 166 H315',label:'无权限',x:350,y:151,negative:true},
  {d:'M550 197 V245',label:'可访问',x:590,y:225},
  {d:'M690 276 H785',label:'非法日期',x:738,y:260,negative:true},
  {d:'M550 307 V355',label:'条件生效',x:590,y:337},
  {d:'M690 386 H785',label:'失败',x:738,y:370,negative:true},
  {d:'M925 417 V440 H720 V386 H690',label:'重试',x:808,y:436},
  {d:'M550 417 V465',label:'成功',x:580,y:445},
  {d:'M410 496 H315',label:'无数据',x:350,y:481},
  {d:'M690 496 H785',label:'导出',x:737,y:480},
  {d:'M1065 496 H1080 V746 H1065'},
  {d:'M785 746 H690',label:'继续查看',x:738,y:732},
  {d:'M550 527 V560 H355 V595'},
  {d:'M550 560 H745 V595'},
  {d:'M355 657 V685 H550 V715',label:'返回',x:395,y:680},
  {d:'M745 657 V685 H550',label:'完成',x:700,y:680},
  {d:'M410 746 H85 V276 H410',label:'修改筛选',x:130,y:728}
 ]}
});

// FR-wenkf-006 · AI 辅助回复与知识库
window.DELIVERY_REQUIREMENTS.push({
 id:'FR-wenkf-006',name:'AI辅助回复与知识库',description:'客服按需生成回复建议、优化草稿并确认发送。知识库汇集问答、业务文档和问题导航。',
 status:'待评审',updated:'2026-12-25',version:'V1.2',business:'在线客服',scope:'管理后台 · 按组织隔离',
 documents:[
  {name:'需求单',file:'../01-需求档案/FR-wenkf-006-AI辅助回复与知识库/01-需求单/需求单.md',description:'目标、角色与知识范围'},
  {name:'PRD',file:'../01-需求档案/FR-wenkf-006-AI辅助回复与知识库/02-PRD/PRD.md',description:'生成、优化、知识维护及验收标准'},
  {name:'UX设计需求表',file:'../01-需求档案/FR-wenkf-006-AI辅助回复与知识库/03-UX设计/UX设计需求表.md',description:'会话与知识库交互、状态和演示场景'}
 ],
 clients:[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
  {title:'接待与权限',items:[
   '客服只在本人有权回复的会话中使用 AI。建议、依据和未发送的草稿仅客服可见。',
   '接待权与知识维护权分开。仅授权人员可在「服务资料 → AI知识库」维护当前组织的资料，切换组织后隔离数据。'
  ]},
  {title:'按需生成回复建议',items:[
   '点击「生成回复建议」后才结合当前会话和本组织有效知识作答。收到新消息、切换会话或知识更新均不自动生成。',
   '多个问题可拆分时分别匹配。缺少有效依据或知识冲突时，只提示「未找到答案」。生成失败可手动重试，客服仍可自行回复。',
   '点击「重新生成」只改写该条建议，保留依据、条件和结论。失败保留原建议，不改动草稿、附件和其他建议。'
  ]},
  {title:'采纳、优化与发送',items:[
   '采纳只填入回复文字。已有草稿时先确认替换，保留附件。客服可以继续编辑，确认发送后用户才收到消息。',
   '有文字草稿时可点「优化话术」对照原文。保留金额、时间、处理状态与承诺边界。原意失真时不可使用，失败可保留原稿。',
   '问题或相关知识变化后旧建议失效，已采纳的文字提示核对。会话转接或结束时停止操作，迟到的结果不覆盖新草稿。'
  ]},
  {title:'问答与问题导航',items:[
   '在线问答保存成功后立即生效。问题、答案均需填写，同组织内问题不可重复。编辑冲突时先核对最新版本。',
   '「批量导入问答」使用 .xlsx 问答模板，单份最多 5 MB、1,000 条。整批校验通过后生效，失败可按行号修正重传。',
   '自动关联本组织全部问题导航节点，在知识库只读展示。仅自身与上级均已发布且有有效方案的内容可引用。编辑、停用或删除在问题导航中完成。'
  ]},
  {title:'文档上传、下载与删除',items:[
   'Word、PDF、TXT 和普通 Excel（.xls、.xlsx）单份不超过 100 MB。收益表按项目、适用条件和结算单位匹配，不套用问答模板。',
   '上传受理后等待解析，成功后生效。更新中或失败时仍使用原有效版本，失败可查看原因并修正重传。',
   '点击「下载查看」直接下载该行最近上传的原文件。解析中或失败时也可下载核对。',
   '已生效、解析中和解析失败的文档均可删除。确认后停止该文件的解析，清除所有版本的相关知识，其他来源不受影响。'
  ]}
 ],scenes:[
  {id:'DX02',name:'生成与重新生成',description:'点击生成，查看依据或改写当前建议',category:'会话接待'},
  {id:'DX01',name:'初始接待',description:'模拟用户提问，收到消息后等待客服操作',category:'会话接待'},
  {id:'DX03',name:'多问部分命中',description:'仅回答有依据的工单问题',category:'会话接待'},
  {id:'DX05',name:'采纳与替换草稿',description:'确认替换已有文字并保留附件',category:'会话接待'},
  {id:'DX07',name:'未命中与优化话术',description:'手写草稿，对照优化结果并选择用稿',category:'会话接待'},
  {id:'DX06',name:'人工发送与重试',description:'客服核对后发送，失败后保留草稿',category:'会话接待'},
  {id:'DX09',name:'AI知识库',description:'切换到「文档」查看类型、解析状态或删除文档',category:'知识维护'},
  {id:'DX11',name:'新增问答',description:'检查必填与重复问题，保存后生效',category:'知识维护'},
  {id:'DX21',name:'问题导航自动关联',description:'查看关联节点并模拟用户提问',category:'知识维护'},
  {id:'DX13',name:'上传文档',description:'支持 Word、PDF、TXT 和普通 Excel',category:'知识维护'},
  {id:'DX14',name:'更新与下载文档',description:'更新文件或关闭抽屉后点「下载查看」',category:'知识维护'},
  {id:'DX22',name:'Excel 项目收益表',description:'提交样例，解析后按项目模拟提问',category:'知识维护'},
  {id:'DX15',name:'批量导入问答',description:'下载两列模板，按批次导入问答',category:'知识维护'},
  {id:'DX10',name:'导入记录',description:'查看任务状态与成功批次的问答',category:'知识维护'},
  {id:'DX04',name:'生成失败与重试',description:'生成失败后重新尝试或手动回复',category:'状态与异常'},
  {id:'DX08',name:'原意与金额保护',description:'拦截改变退款状态的优化稿',category:'状态与异常'},
  {id:'DX12',name:'编辑冲突',description:'保存时核对其他维护人员的更新',category:'状态与异常'},
  {id:'DX16',name:'批量校验失败',description:'查看失败原因和需修正的行号',category:'状态与异常'},
  {id:'DX17',name:'无维护权限',description:'无权访问时隐藏知识库内容',category:'状态与异常'},
  {id:'DX18',name:'切换会话与版本',description:'切换会话，核对草稿及建议归属',category:'联动与适配'},
  {id:'DX19',name:'隐私与键盘操作',description:'核对用户可见正文与快捷键操作',category:'联动与适配'},
  {id:'DX20',name:'窄屏与长文本',description:'体验长草稿的编辑与优化',category:'联动与适配'}
 ].map(scene=>({...scene,url:'../01-需求档案/FR-wenkf-006-AI辅助回复与知识库/04-静态Demo/FR-wenkf-006-AI辅助回复与知识库Demo.html?scene='+scene.id+'&v=20261225-docs'}))}],
 flow:{title:'从知识维护到客服确认发送',description:'知识按组织生效。客服按需生成建议，也可直接撰写和优化回复。',height:738,notes:[
  '新消息仅更新待回复状态。客服主动点击后才生成，未命中时可直接手写。',
  '问题导航自动关联，文档与批量问答分别校验。更新失败时保留原有效知识。',
  '建议与优化稿只供客服核对。客服确认发送后，用户只收到最终回复。'
 ],nodes:[
  {id:'maintain',x:30,y:22,w:280,h:62,label:'授权人员维护知识',sub:'问答、文档与自动关联的问题导航',kind:'action',client:'admin',scene:'DX09'},
  {id:'validation',x:30,y:126,w:280,h:62,label:'校验内容与发布状态',sub:'问答保存、文档解析或导航发布',kind:'decision',client:'admin',scene:'DX21'},
  {id:'knowledge',x:30,y:230,w:280,h:62,label:'本组织有效知识',sub:'按项目、适用条件与单位引用',kind:'system',client:'admin',scene:'DX22'},
  {id:'fix',x:30,y:334,w:280,h:62,label:'维护人员核对并修正',sub:'下载查看原件，修正后重传',kind:'blocked',client:'admin',scene:'DX14'},
  {id:'incoming',x:410,y:22,w:280,h:62,label:'用户发来问题',sub:'会话待回复，等待客服操作',kind:'system',client:'admin',scene:'DX01'},
  {id:'generate',x:410,y:126,w:280,h:62,label:'客服点击生成回复建议',sub:'结合当前会话识别问题',kind:'action',client:'admin',scene:'DX02'},
  {id:'match',x:410,y:230,w:280,h:62,label:'是否有有效依据？',sub:'可拆分的问题逐项判断',kind:'decision',client:'admin',scene:'DX03'},
  {id:'adopt',x:410,y:334,w:280,h:62,label:'核对依据并采纳',sub:'可重新生成，只改写该条措辞',kind:'action',client:'admin',scene:'DX05'},
  {id:'draft',x:410,y:438,w:280,h:62,label:'客服编辑草稿',sub:'已有文字需确认替换，附件保留',kind:'action',client:'admin',scene:'DX18'},
  {id:'send',x:410,y:542,w:280,h:62,label:'客服确认发送',sub:'用户只收到最终正文与附件',kind:'action',client:'admin',scene:'DX06'},
  {id:'sent',x:410,y:646,w:280,h:62,label:'发送成功',sub:'当前会话记录最终消息',kind:'system',client:'admin',scene:'DX19'},
  {id:'failure',x:790,y:126,w:280,h:62,label:'生成失败',sub:'可重试或继续手动回复',kind:'blocked',client:'admin',scene:'DX04'},
  {id:'missing',x:790,y:230,w:280,h:62,label:'仅提示「未找到答案」',sub:'不提供无依据的建议',kind:'blocked',client:'admin',scene:'DX07'},
  {id:'manual',x:790,y:334,w:280,h:62,label:'客服手写回复',sub:'有文字草稿即可优化',kind:'action',client:'admin',scene:'DX07'},
  {id:'polish',x:790,y:438,w:280,h:62,label:'点击优化话术',sub:'对照原文，核对金额与承诺',kind:'action',client:'admin',scene:'DX07'},
  {id:'compare',x:790,y:542,w:280,h:62,label:'选择原稿或优化稿',sub:'失真时保留原文，仍需人工发送',kind:'decision',client:'admin',scene:'DX08'},
  {id:'retry',x:30,y:542,w:280,h:62,label:'发送失败，保留草稿',sub:'核对后重新发送',kind:'blocked',client:'admin',scene:'DX06'}
 ],edges:[
  {d:'M170 84 V126'},{d:'M170 188 V230',label:'通过',x:195,y:213},
  {d:'M310 261 H410',label:'供匹配',x:360,y:247},
  {d:'M30 157 H12 V365 H30',negative:true},
  {d:'M170 334 V292',label:'重传成功',x:216,y:317},
  {d:'M550 84 V126'},{d:'M550 188 V230'},
  {d:'M690 157 H790',label:'失败',x:740,y:145,negative:true},
  {d:'M930 126 V106 H655 V126',label:'重试',x:802,y:99},
  {d:'M690 261 H790',label:'无依据',x:740,y:248,negative:true},
  {d:'M930 292 V334'},{d:'M1070 157 H1088 V365 H1070'},
  {d:'M550 292 V334',label:'有依据',x:583,y:319},
  {d:'M550 396 V438'},{d:'M930 396 V416 H653 V438'},
  {d:'M690 469 H790',label:'可选',x:740,y:456},
  {d:'M930 500 V542'},{d:'M790 573 H690',label:'核对后',x:740,y:560},
  {d:'M550 500 V542',label:'直接发送',x:592,y:527},
  {d:'M410 573 H310',label:'失败',x:360,y:560,negative:true},
  {d:'M170 604 V625 H460 V604',label:'重试',x:318,y:619},
  {d:'M550 604 V646'}
 ]}
});

;(()=>{
const name='FR-wenkf-007-高频咨询频次与问题收录',base='../01-需求档案/'+name+'/'
window.DELIVERY_REQUIREMENTS.push({
 id:'FR-wenkf-007',name:'高频咨询频次与问题收录',description:'从每日高频问题回查关联会话，将常用话术收录到三个服务模块。',status:'待评审',updated:'2026-12-21',version:'V1.0',business:'在线客服',scope:'当前组织 · 数据统计权限查看 · 管理员收录',
 documents:[['需求单','01-需求单/需求单.md'],['PRD','02-PRD/PRD.md'],['UX设计需求表','03-UX设计/UX设计需求表.md']].map(([name,path])=>({name,file:base+path,description:name})),
 clients:[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
 {title:'咨询频次',items:['按北京时间消息发送日统计，同一会话同类提问只计一次。转接不重复，跨日再次提问按日计入。','昨日和历史问题都支持点击频次查看会话。回复默认展示一行，可展开全文。']},
 {title:'会话权限',items:['具有数据统计权限即可查看组织总频次，列表和详情仅展示有权访问的会话。','历史关联需回补，核准前不展示不完整列表。']},
 {title:'管理员收录',items:['任选快捷回复、AI问答知识库、问题导航中的一项或多项，无需审核。','共用标题与话术，可修改或补填。每列显示对应配置，选中问题导航时须选上级分类。']},
 {title:'提交与恢复',items:['任一所选目标同名则整次不写入。可改名或取消冲突目标。','执行阶段部分失败只重试失败项，原总结不变。']}
 ],scenes:[
 ['success','昨日高频咨询','展开话术或点击频次'],['history','历史高频咨询','按日期回查'],['list','关联会话','查看会话详情并返回'],['upload','收录上传','选择目标并配置分类'],['missing','补填话术','补充缺失的回复内容'],['limited','部分会话权限','保留组织总频次'],['viewer','非管理员','仅查看，不可收录'],['repair','历史回补','查看待核查与回补状态'],['conflict','同名拦截','选择分类后提交，查看冲突提示'],['partial','部分失败','选择分类后提交，重试知识库'],['empty','无数据','当日暂无有效咨询'],['permission','无统计权限','限制访问']
 ].map(([id,name7,description],i)=>({id,name:name7,description,category:i<5?'主要场景':'状态与异常',url:base+'04-静态Demo/'+name+'Demo.html?scene='+id}))}],
 flow:{title:'从高频问题回查会话与收录话术',description:'查看者按权限追溯原文，管理员可从同一问题发起收录。',height:430,notes:['历史来源核准后开放明细。','同名冲突需修正后重新提交，执行失败仅重试失败目标。'],nodes:[
 ['success',410,22,'查看高频问题','昨日或历史单日总结'],['list',60,130,'点击咨询频次','按会话权限过滤并打开详情'],['upload',410,130,'管理员选择收录目标','编辑话术，配置上级分类'],['missing',410,238,'校验内容与同名问题','缺少回复可手动补填'],['conflict',760,238,'存在同名问题','整次拦截，改名或取消目标'],['partial',410,346,'直接同步并查看结果','无需审核，失败项可重试']
 ].map(([scene,x,y,label,sub])=>({id:scene,x,y,w:280,h:62,label,sub,kind:scene==='missing'?'decision':'action',client:'admin',scene})),edges:[{d:'M410 53 H200 V130'},{d:'M550 84 V130'},{d:'M550 192 V238'},{d:'M690 269 H760',negative:true},{d:'M900 238 V161 H690'},{d:'M550 300 V346'}]}
})
})()

;(()=>{
 const folder='FR-wenkf-008-工单日期周期字段';
 const base='../01-需求档案/'+folder+'/';
 const scenes=(client,rows)=>rows.map(([id,name,description,category])=>({
   id,name,description,category,url:base+'04-静态Demo/'+folder+'Demo.html?client='+client+'&scene='+id
 }));
 window.DELIVERY_REQUIREMENTS.push({
  id:'FR-wenkf-008',name:'工单模板新增「日期-限定范围」填写类型',
  description:'管理员设置固定或灵活的日期范围，用户可在限定范围内选择一天或一段连续日期。',
  status:'待评审',updated:'2026-12-29',version:'V1.2',business:'在线客服',scope:'管理后台 · 移动端 H5',
  documents:[['需求单','01-需求单/需求单.md'],['PRD','02-PRD/PRD.md'],['UX设计需求表','03-UX设计/UX设计需求表.md']].map(([name,path])=>({name,file:base+path,description:name})),
  clients:[{
   id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',
   rules:[
    {title:'模板展示与链接',items:[
     '管理员在工单类型配置中创建模板。开启展示后可复制对应的 H5 填写链接，用户点开即可进入该表单。',
     '隐藏的模板不出现在反馈类型列表，直达链接也不能新建工单。历史记录保留。预览、编辑和删除仅展示操作名称。'
    ]},
    {title:'日期字段',items:[
     '各字段可分别配置说明和是否必填。即使允许用户留空，也须配齐周期。字段说明会展示给填写人。',
     '固定周期指定具体起止日，含首尾。起止相同只开放一天。填写范围不限制工单的提交时间。'
    ]},
    {title:'灵活周期怎么算',items:[
     '按自然周、月或年分别设置起止日。先找打开表单当天或之前最近的结束日，再从它所在的周期往前数指定期数。',
     '回溯 0 期表示同一周期，起点不能晚于终点。无指定日时取当月末日，下一期恢复原配置。',
     '例如周三到周三回溯 1 周，周五打开可选上周三至本周三共 8 天。'
    ]},
    {title:'详情和导出',items:[
     '普通客服仅能查看当前指派给自己的用户工单。管理员按组织权限查看及导出。',
     '导出仍按工单提交日期筛选。填写的日期随对应模板字段单独列出，空值留空，换期不改变原答案。'
    ]}
   ],
   scenes:scenes('admin',[
    ['DX01','模板列表与复制链接','查看展示状态，复制指定表单的 H5 链接','模板设置'],
    ['DX02','固定周期','指定起止日期，支持仅开放一天','模板设置'],
    ['DX03','自然周','周三至周三，预览 8 个可选日','灵活周期'],
    ['DX04','自然月','以 31 日为例核对短月和下期恢复','灵活周期'],
    ['DX05','自然年','按月日回溯，查看闰日规则','灵活周期'],
    ['DX06','多字段与保存','保存并试填单日和日期范围两种字段','模板设置'],
    ['DX13','用户工单详情','查看用户实际选择的日期','工单回查'],
    ['DX14','模板导出','按提交日期筛选并下载 Excel','工单回查']
   ])
  },{
   id:'h5',name:'移动端 H5',icon:'▯',viewport:'mobile',
   rules:[
    {title:'进入与填写',items:[
     '从提交工单反馈选择可用类型，或通过业务页面的链接直接进入指定表单。隐藏或不可用的模板不能提交。',
     '先阅读字段说明和可选日期。按字段设置单选日期或依次选择起止日，首尾均可选。点确定写入，取消保留原值，选填项可以清除。'
    ]},
    {title:'跨期填写',items:[
     '打开填写页时确定本次范围。同页重开日历、校验失败或跨期重试都保留原范围。离开后重新进入再计算。',
     '例如 12 月 29 日打开可选 16 日至 23 日。30 日继续填写仍能提交 16 日，30 日新开的表单只能选 23 日至 30 日。'
    ]},
    {title:'提交与回查',items:[
     '无法获取范围时请重试。必填为空、日期无效或越界时按提示修正，其他输入保留。未确认提交结果时先查询同次结果。',
     '提交成功后可在本人工单记录中查看所选日期。选填为空显示「未填写」，换期后原答案不变。'
    ]}
   ],
   scenes:scenes('h5',[
    ['DX07','选择反馈类型','进入已展示的表单','填写工单'],
    ['DX08','选择日期','日历仅开放周期内的日期','填写工单'],
    ['DX09','跨期对照','切换 A、B，比较新旧表单范围','填写工单'],
    ['DX10','范围获取失败','重试后选日并校验必填项','状态与恢复'],
    ['DX11','核实提交结果','提交后查询同一次申请的结果','状态与恢复'],
    ['DX12','本人工单记录','从记录进入详情查看原答案','工单回查']
   ])
  }],
  flow:{
   title:'从配置日期范围到提交工单',description:'管理员保存模板，用户打开表单时确定范围。已提交的日期随工单保留。',height:618,
   notes:['按字段独立设置周期。固定与灵活两种方式只应用当前配置。','同一张表单跨期保留原范围，重新进入按新日期计算。','模板隐藏后停止接收新工单，历史工单仍可回查。'],
   nodes:[
    ['DX06',410,18,'管理员配置工单模板','设置展示状态、说明和必填项','action'],
    ['DX02',40,118,'固定周期','指定具体起止日期','action'],
    ['DX03',780,118,'灵活周期','按周、月、年配置起止日与回溯期数','action'],
    ['DX01',410,218,'保存后是否展示？','展示的模板可复制 H5 填写链接','decision'],
    ['DX13',40,218,'隐藏模板','禁止新建，保留历史工单','blocked'],
    ['DX07',410,318,'用户进入表单','选择类型或使用直达链接','action'],
    ['DX09',780,318,'跨期仍使用原范围','重新进入才计算新范围','system'],
    ['DX08',410,418,'选择日期或范围并提交','校验必填项和本次可选范围','decision'],
    ['DX10',40,418,'校验失败或范围不可用','保留输入，修正或重试','blocked'],
    ['DX11',780,418,'提交结果未知','查询本次结果，避免重复创建','blocked'],
    ['DX12',410,528,'创建工单并指派','用户回查原始答案','action'],
    ['DX14',780,528,'后台查看与导出','按提交日期筛选，所选日单列','action']
   ].map(([scene,x,y,label,sub,kind])=>({id:scene,x,y,w:280,h:62,label,sub,kind,client:Number(scene.slice(2))>=7&&Number(scene.slice(2))<=12?'h5':'admin',scene})),
   edges:[
    {d:'M550 80 V98 H180 V118'},{d:'M550 80 V98 H920 V118'},
    {d:'M180 180 V198 H475 V218'},{d:'M920 180 V198 H625 V218'},
    {d:'M410 249 H320',label:'否',x:365,y:239,negative:true},
    {d:'M550 280 V318',label:'是',x:568,y:303},
    {d:'M550 380 V418'},{d:'M690 349 H780'},
    {d:'M410 449 H320',label:'失败',x:365,y:438,negative:true},
    {d:'M180 418 V394 H455 V418',label:'重试',x:294,y:387},
    {d:'M690 449 H780',label:'核实',x:735,y:438,negative:true},
    {d:'M550 480 V528',label:'成功',x:579,y:508},
    {d:'M920 480 V503 H635 V528',label:'已创建',x:768,y:495},
    {d:'M690 559 H780'}
   ]
  }
 });
})();
;(()=>{
 const folder='FR-wenkf-009-页面装修', base='../01-需求档案/'+folder+'/';
 const rows=[
 ['菜单与权限','选择首页或模拟无权限访问','首页装修'],
 ['首次加载','核对初始双卡及读取失败重试','首页装修'],
 ['独立换图','服务全部关闭时更换顶部形象','IP 形象'],
 ['重选与恢复','预览新图片或恢复默认小豹','IP 形象'],
 ['新增与取消','填写服务并确认或取消','服务模块'],
 ['字段边界','验证必填、字数和重名','服务模块'],
 ['模块图标','选择预设图标或上传图片','服务模块'],
 ['跳转目标','选择站内服务或 HTTPS 链接','服务模块'],
 ['移动与关闭','调整排序及展示开关','服务模块'],
 ['目标停用','改选目标或关闭入口','服务模块'],
 ['双端核对','保存换图与调序，切到 H5 核对','保存与恢复'],
 ['校验与保存失败','修正目标，保留修改并重试','保存与恢复'],
 ['结果未知与冲突','核对提交结果，处理并发修改','保存与恢复'],
 ['离开与重进','区分未提交与已提交的修改','保存与恢复'],
 ['默认首页','查看当前组织的顶部形象和服务','首页展示'],
 ['连续减项','从五项开始调整入口数量','首页展示'],
 ['多行与窄屏','检查奇偶排列和窄屏换行','首页展示'],
 ['图片和加载异常','重试配置并检查图片回退','首页展示'],
 ['站内访问','打开本人记录、复核或人工客服','服务访问'],
 ['自定义链接','模拟链接无法打开后继续使用首页','服务访问'],
 ['形象与复用位置','对比首页与问题导航、详情页的形象','服务访问']
 ];
 const clients=[{id:'admin',name:'管理后台',icon:'▣',viewport:'desktop',rules:[
 {title:'权限与装修范围',items:['有页面装修权限的人员可在「管理与运营 → 页面装修 → 首页」编辑当前组织。切换组织重新加载，失权后清除受限内容。','仅更换首页问候语右侧的 IP 图片。可预览或恢复默认，取消换图保留服务调整。']},
 {title:'维护服务模块',items:['名称与说明必填，分别最多 6 字、8 字。关闭的入口也参与同组织名称去重。','可选预设图标或上传图片。目标可选工单记录、自助复核中心、全部问题、人工客服或工单模板。选择工单模板后在右侧选择具体模板，用户点击入口直达填写页。也可填写自定义 HTTPS 链接。','上移、下移和开关更新预览。关闭保留顺序和内容，允许全部关闭。可逐项或全部删除，删空保存后首页隐藏服务区。停用目标可关闭保留，重开前需修复。']},
 {title:'保存与恢复',items:['模块确定只更新预览，整页保存后立即对当前组织生效。单独换图或改服务不重置另一项。','明确失败保留修改，结果未知先核对。遇到版本冲突，核对最新配置后再编辑。']}
 ]},{id:'h5',name:'移动端 H5',icon:'▯',viewport:'mobile',rules:[
 {title:'首页形象',items:['打开或刷新首页显示当前组织最新配置。顶部图片等比显示，加载失败临时使用默认小豹，其他页面保留原图。']},
 {title:'服务排列',items:['按后台顺序只显示开启项。零项隐藏整区，一项通栏，两项并排，三项起使用宫格。','偶数每行两个，大于一的奇数末行三个。全部直接展示，热门问题随内容下移，人工客服固定在底部。']},
 {title:'访问服务',items:['整卡点击进入配置目标。工单记录仅展示本人主动提交的工单，目标沿用原访问权限。留言直接进入人工客服发送消息。','服务无法加载可重试，单个图标缺失保留入口。链接打不开时留在首页。']}
 ]}];
 rows.forEach(([name,description,category],i)=>{
  const c=clients[Number(i>=14)],id='DX'+String(i+1).padStart(2,'0');
  (c.scenes??=[]).push({id,name,description,category,url:base+'04-静态Demo/'+folder+'Demo.html?client='+c.id+'&scene='+id});
 });
 window.DELIVERY_REQUIREMENTS.push({id:'FR-wenkf-009',name:'页面装修',description:'按组织更换 H5 首页顶部 IP 形象，配置服务入口、跳转目标及展示顺序。',status:'待评审',updated:'2026-12-31',version:'V1.1',business:'在线客服',scope:'管理后台 · 移动端 H5',clients,
 documents:[['需求单','01-需求单/需求单.md'],['PRD','02-PRD/PRD.md'],['UX设计需求表','03-UX设计/UX设计需求表.md']].map(([name,path])=>({name,file:base+path,description:name})),
 flow:{title:'从首页装修到用户访问',description:'运营人员配置当前组织首页，用户刷新后使用新入口。',height:610,
 notes:['图片和服务可单独调整，也可同时保存。','预览不会影响线上内容，保存成功才生效。','关闭服务不删除其配置，也不隐藏顶部形象。'],
 nodes:[
 [1,410,16,'后台人员进入页面装修','校验当前组织权限'],
 [3,40,116,'更换 IP 形象','上传图片并预览页头'],
 [5,780,116,'编辑服务入口','配置图文、目标、排序和开关'],
 [11,410,216,'核对预览并保存','仅提交当前组织的修改'],
 [12,40,316,'修正后重试','校验失败或保存失败','blocked'],
 [11,410,316,'保存结果是否明确？','确认成功后整页生效','decision'],
 [13,780,316,'核对保存结果','未生效再重试，冲突先重载'],
 [15,410,426,'用户打开或刷新首页','展示形象与已开启的服务'],
 [18,40,426,'配置读取失败','局部重试，其他区域可用','blocked'],
 [19,410,526,'点击服务入口','按目标权限访问，原路径返回'],
 [20,780,526,'目标不可访问','提示原因，返回首页','blocked']
 ].map(([i,x,y,label,sub,kind])=>({scene:'DX'+String(i).padStart(2,'0'),client:i>14?'h5':'admin',x,y,w:280,h:62,label,sub,kind})),
 edges:['M550 78 V96 H180 V116','M550 78 V96 H920 V116','M180 178 V197 H480 V216','M920 178 V197 H620 V216','M550 278 V316','M410 347 H320','M180 316 V247 H410','M690 347 H780','M550 378 V426','M920 378 V401 H620 V426','M410 457 H320','M550 488 V526','M690 557 H780'].map((d,i)=>({d,negative:[5,7,10,12].includes(i),label:({5:'失败',7:'未知',8:'成功',9:'已生效'})[i],x:({5:365,7:735,8:577,9:765})[i],y:i===8?407:i===9?395:337}))}
 });
})();
