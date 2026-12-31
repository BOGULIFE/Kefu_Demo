# 在线客服-右豹 · 产品需求交付档案

双击根目录 `index.html` 打开需求交付中心，也可通过本地HTTP服务打开。各需求按用户确定的编号归档，不自行编定新编号。

## Demo 汇总入口

- [在线查看需求交付中心](https://bogulife.github.io/Kefu_Demo/portal/)
- FR-wenkf-009 · 页面装修　[管理后台](https://bogulife.github.io/Kefu_Demo/portal/#req/FR-wenkf-009/admin/DX01) · [移动端 H5](https://bogulife.github.io/Kefu_Demo/portal/#req/FR-wenkf-009/h5/DX15) · [使用说明](./01-需求档案/FR-wenkf-009-页面装修/04-静态Demo/使用说明.md)
- FR-wenkf-008 · 工单日期周期字段　[模板与复制链接](https://bogulife.github.io/Kefu_Demo/portal/#req/FR-wenkf-008/admin/DX01) · [周期配置](https://bogulife.github.io/Kefu_Demo/portal/#req/FR-wenkf-008/admin/DX03) · [H5 选日](https://bogulife.github.io/Kefu_Demo/portal/#req/FR-wenkf-008/h5/DX08) · [使用说明](./01-需求档案/FR-wenkf-008-工单日期周期字段/04-静态Demo/使用说明.md)
- [交付中心 HTML 源文件](./portal/index.html)

点击在线交付中心即可查看 Demo 汇总、场景导航及业务流程，无需下载。也可下载完整交付包并解压后，双击根目录 `index.html` 离线查看。

交付中心通过 GitHub Pages 从 `main` 分支根目录发布；后续更新发布分支后，页面会自动重新部署。

## 目录结构

```text
在线客服-右豹/
├─ index.html                         交付中心快捷入口
├─ README.md                          目录与归档约定
├─ portal/                       共用交付页面、导航和需求目录配置
│  ├─ index.html
│  ├─ delivery.css
│  ├─ delivery.js
│  ├─ requirements.js
│  └─ 交付门户说明.md
├─ 01-需求档案/
│  ├─ FR-wenkf-008-工单日期周期字段/  需求单、PRD、UX、双端 Demo、源文件及预览图
│  ├─ FR-wenkf-007-高频咨询频次与问题收录/  需求单、PRD、UX、后台 Demo 及预览图
│  ├─ FR-wenkf-006-AI辅助回复与知识库/ 需求单、PRD、UX、后台Demo及样例文档
│  ├─ FR-wenkf-005-客服列表页面优化/   需求单、PRD、UX、后台Demo及预览图
│  ├─ FR-wenkf-004-工单模板导出/       需求单、PRD、UX、后台Demo及预览图
│  ├─ FR-wenkf-003-每日高频咨询/       需求单、PRD、UX、后台Demo及预览图
│  ├─ FR-wenkf-002-用户工单/          需求单、PRD、UX、双端Demo及预览图
│  └─ FR-wenkf-001-客服详细数据/
│     ├─ 01-需求单/需求单.md
│     ├─ 02-PRD/PRD.md
│     ├─ 03-UX设计/UX设计需求表.md
│     ├─ 04-静态Demo/                  HTML、CSS、JS与Demo使用说明
│     └─ 05-预览图/                    该需求的页面截图
├─ 02-交付预览/                       共用交付门户的概览、场景和流程截图
└─ 03-交付打包/                       可分发ZIP与示例导出文件
   └─ 导出样例/                       本次原型生成的示例Excel
```

## 后续新增需求

1. 先向需求方询问编号，在 `01-需求档案` 中建立「需求编号-需求简称」目录。
2. 按本次相同结构建立各阶段文件夹，每次只产出被授权的阶段，未进入阶段可暂不创建文件夹。
3. 在 `portal/requirements.js` 中登记需求，文档及Demo路径相对于门户文件夹配置。
4. 需求自己的页面预览放在该需求的 `05-预览图`；交付门户通用截图放在根目录 `02-交付预览`。
5. ZIP与导出样例放到 `03-交付打包`，不要混在源文件目录；发布包排除打包目录本身以避免递归打包。

当前已接入FR-wenkf-001「客服累计接待与详细数据」、FR-wenkf-002「用户提交工单与统一工单处理」（管理后台、移动端H5）、FR-wenkf-003「每日高频咨询与回复话术总结」（仅管理后台，22个场景）、FR-wenkf-004「工单模板用户工单导出」（仅管理后台，8个场景）、FR-wenkf-005「客服列表页面优化」（仅管理后台，16个场景）及FR-wenkf-006「AI辅助回复与知识库」（仅管理后台，22个场景）。FR-wenkf-005于2026-12-02接入，包含时间与客服联合筛选、九项汇总、13列表格、独立业务流程及需求规则，并保留评审要求的客服条件摘要隐藏。本次不重新生成ZIP；已有下载包可能未包含本次更新，请以交付中心与需求档案为准。状态变更仅在浏览器本地保存，不代表实际研发进度；所有原型数据与导出样例均为模拟数据。

2026-12-02评审更新（FR-wenkf-005 V1.1）：日期区隐藏组织说明并提供刷新数据、导出数据，移除列表标题刷新；评价总数右侧新增满意率。列表Excel导出生效条件下全部匹配客服及汇总。需求规则、流程与文档修订同步更新。

2026-12-18 接入 FR-wenkf-006 V1.1。管理后台支持手动生成、重新生成、优化草稿、知识库维护、问题导航关联和文档下载查看。详见[演示说明](./01-需求档案/FR-wenkf-006-AI辅助回复与知识库/04-静态Demo/使用说明.md)。
