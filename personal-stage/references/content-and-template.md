# 输入与模板

工具命令中的 `<skill>` 为当前 skill 目录，路径含空格时按当前 shell 正确引用。Node.js 18+，不需要安装 npm 包。

```text
node <skill>/scripts/create-site.mjs --profile /absolute/profile.json --resume /absolute/resume.md --out /absolute/new-site
```

输出目录必须为空或不存在，脚本拒绝覆盖已有网站。照片、截图与 HTML 路径相对 profile.json 所在目录解析，也支持本地绝对路径。创建后进入输出目录运行 `npm start`；默认 5184 端口，冲突时 `node server.mjs --port 5185`。服务仅监听 127.0.0.1。

## 内容 JSON

以下是字段示例，事实字段必须换成用户提供的内容。`name`、`role` 必填；`projects` 可为空；其余可省略。自由介绍写在 `about`，完整内容保存在 resume.md。

```json
{
  "name": "林宁",
  "role": "产品设计师",
  "wordmark": "LIN NING",
  "monogram": "LN",
  "eyebrow": "PRODUCT DESIGNER",
  "tagline": "让复杂的事，变得清楚。",
  "signature": "Made with intention.",
  "focus": ["信息架构", "交互设计"],
  "method": "研究与原型验证",
  "about": ["从原始材料提炼的介绍。"],
  "portrait": "portrait.png",
  "portraitAlt": "个人网站主视觉",
  "portraitMode": "photo",
  "sourceNote": "",
  "projects": [
    {
      "title": "让预约流程更清楚",
      "organization": "原材料中的公司",
      "role": "产品设计师",
      "period": "原材料中的时间",
      "summary": "从原材料提炼的项目摘要。",
      "context": "业务背景和负责范围。",
      "actions": ["来自原材料的具体行动", "另一项行动"],
      "outcome": "来自原材料的结果，没有数字也可以。",
      "metric": {"label": "原材料中的指标", "before": "61%", "after": "68%", "context": "原材料中的口径与周期"},
      "tags": ["交互设计", "预约流程"],
      "visualMode": "process",
      "visualNote": "根据项目描述制作的概念示意",
      "screen": "project-booking.html"
    }
  ]
}
```

省略 portrait 时自动复制内置默认人物；`portraitMode` 默认 `scene`，为宽幅透明场景。提供普通肖像时使用 `photo`，模板采用肖像版式；检查裁切，必要时编辑 CSS。身份卡使用同一人物资源，避免仍留着默认头像。

`metric` 可省略，不添加用于装饰的假数字。提供 before 和 after 时必须有 label；只有定性成果时使用 outcome。长标题会缩小并换行，仍需视觉检查。wordmark 可以直接用用户原姓名，不能擅自起英文名；signature 是可选设计文案，不能引入业绩或学历。

`sourceNote` 用于演示数据说明，真实网站可留空。默认人物的素材说明由模板独立处理，不把“虚构履历”添加到真实简历。

## 项目素材优先级

- `screenshot`：真实或已生成的本地图片。配合 `visualNote` 描述来源，保留宽高比例。
- `screen`：你根据内容制作的本地 HTML 片段；以 1060×550 为设计尺寸，根节点可用 `<div class="app-screen">...</div>`。适合复杂产品概念界面。片段中的图片由你复制进输出 assets，不自动抓取远程图片。
- `image`：项目相关的本地摄影/插画，作为自动内容型画面的配图。
- 全部省略：自动按真实摘要、行动和成果生成一张内容型概念画面。`visualMode` 支持 `process`、`editorial`、`report`，按项目性质选择；这是可编辑起点，完成后仍要检查项目是否具备足够的视觉细节。

同一项目同时给 screen 和 screenshot 时，screen 优先。项目切换读取 projects 数组，不需要复制整个舞台。用户没有项目时，项目导航和滚动推进自动隐藏，保留关于我、完整简历与个人首屏。

## 修改与交付

输出 `profile.json` 保存网站使用的数据，`content.js` 负责填充 DOM 与项目画面；`motion.js` 负责桌面镜头和对话框；`responsive.css` 提供手机和长文适配。修改数据后刷新即可。保留 `resume.md` 原文，不依赖模型重新拼回完整版。

需要更新原始输入文件时重新生成到新的目录，或直接修改已有输出数据。脚本没有隐式覆盖模式。默认母版的源图留在 skill 内，网站副本独立可运行。
