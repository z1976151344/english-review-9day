# English Review — 9 Day Sprint（V2.0）

考前英语复习单机网页：听力、选词填空、汉译英。无需账号、无需联网、无外部依赖。

## 使用
1. 解压 ZIP。
2. 手机或电脑浏览器打开 `index.html`（保持 css/js 文件夹与 index.html 在一起，不要只拷单个文件）。
3. 首页可选：开始完整练习、听力/选词填空/汉译英专项（可按 Unit 1–6 筛选）、每日轮数设置、历史成绩。

## 功能
- **听力**（6 Unit × 4 大题，共 84 题）：大题整体随机，组内小题顺序不变，每题选项随机且答案随选项映射；提交显示正误与正确选项。原图无题干/音频，不虚构。
- **选词填空**（6 篇，每篇 15 词、10 空）：整篇随机，词库随机；点词→点空格填入，每词用一次，可替换/清空；提交批改并显示正确答案与中文翻译。
- **汉译英**（36 题）：完整卡片随机，中文+提示词常显，点「查看正确答案」自检，不评分。
- **完整练习**：听力→选词→汉译英一轮，结束显示各模块成绩、正确率、汉译英已查看数与总耗时。
- **每日轮数**：1/2/3/5 轮快捷设置或自定义，不强制。
- **保存**：设置、历史成绩、未完成进度存浏览器 localStorage，刷新不丢失，可继续练习；历史可清空（二次确认）。换浏览器或清缓存会清除记录。

## 目录
```
english-review/
├── index.html
├── css/style.css
├── js/data.js        题库（依18张原图）
├── js/listening.js / cloze.js / translation.js
├── js/app.js         轮次、成绩、存储
├── REPORT.md         V1检查与V2验收报告
├── README.md
└── CHANGELOG.md
```

## GitHub 仓库 / 在线使用 / 下载
- GitHub 仓库：`english-review-9day`（地址待部署后填入：<待填>）
- GitHub Pages 在线练习：<待部署后填入真实地址>
- Download ZIP：打开仓库 → 绿色「Code」按钮 →「Download ZIP」，解压后浏览器打开 `index.html` 即可本地运行（css/js 文件夹保持与 index.html 在一起）。
- Release：正式版 v1.0.0 的 ZIP 在仓库 Releases 页面下载（<待发布后填入链接>）。
- 在线版与下载版功能一致，练习记录存浏览器 localStorage，无需注册登录。

## 报告
- 题库完整性：`reports/question-bank-check.md`
- 功能测试：`reports/test-report.md`
