# dsh-agenda

Agenda, calendar and work-order workspace for **DeepSeek Harness (DSH)**. It adds an
**Agenda** row to the left sidebar with a full-page calendar, Chinese lunar dates,
per-entry colours, countdowns, a recurring daily checklist, an iCalendar feed, and six
agent tools that read and write the same JSON document.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![test](https://github.com/alorsss/dsh-agenda/actions/workflows/test.yml/badge.svg)](https://github.com/alorsss/dsh-agenda/actions/workflows/test.yml)

![Calendar](docs/agenda-calendar.png)

## 功能 · Features

- **左侧栏入口** — `sidebar.panellist` + `main` 面板，图标与文案跟随 DSH 语言（zh / en / fr）。
- **周日起始的月历** — 每格显示公历、农历与事件色块；滚轮切换上/下月；双击日期新建。
- **农历** — 通过系统 ICU 中文历法计算（含闰月），月首显示月份名，日期标题下显示完整农历。
- **事件颜色** — 8 个预设色 + 自定义取色器；用于日历色块、列表色条、工作单卡片顶边，并写入 ICS `COLOR`。
- **倒计时** — 当前显示月份的剩余天数与未完成数；可选择「最近未完成」或指定事件，显示天/小时、当天时间或逾期天数，每 30 秒刷新。
- **每日清单** — 右侧固定卡片，按选中日期记录完成状态，支持添加、勾选、删除与进度 `1/3`。
- **议程 / 工作单** — 搜索、类型/状态筛选、按日分组、一键完成、编辑、删除、优先级、分类、备注、提醒；工作单含工单号、项目、客户、负责人、截止日、进度与 ±10%。
- **日历接入** — 本机 iCalendar 订阅地址、导入 `.ics` 文件或 URL、导出 `.ics`。
- **智能体工具** — 与面板共用同一份数据，可被自动化任务调用。

| Agenda list | Work orders | Colour picker |
|---|---|---|
| ![List](docs/agenda-list.png) | ![Orders](docs/agenda-orders.png) | ![Dialog](docs/agenda-dialog.png) |

## 安装 · Install

要求：DSH **0.2.x**（Desktop 或 Web 均可）。没有构建步骤，`lib/client.js` 是已打包好的
浏览器 bundle。

### 方式 A：DSH 插件管理器 / CLI（推荐）

```bash
dsh plugin --profile desktop install https://github.com/alorsss/dsh-agenda
```

如果 GitHub 直连不稳定，使用已打包的 release tarball：

```bash
dsh plugin --profile desktop install https://github.com/alorsss/dsh-agenda/releases/download/v1.1.0/dsh-agenda-1.1.0.tgz
```

或在 DSH 的 **Plugins** 页面选择从 GitHub / URL 安装，地址填：

```
https://github.com/alorsss/dsh-agenda
```

安装完成后打开左侧栏 **Agenda**；若页面已打开，刷新一次即可。

### 方式 B：手动安装（没有 CLI 时）

1. 克隆仓库到任意目录：

   ```bash
   git clone https://github.com/alorsss/dsh-agenda.git
   ```

2. 让 profile 能解析这个包（Windows 可用 Junction，macOS/Linux 用 `ln -s`）：

   ```powershell
   # Windows
   New-Item -ItemType Junction `
     -Path "$env:USERPROFILE\.dsh\profiles\desktop\node_modules\dsh-agenda" `
     -Target "D:\path\to\dsh-agenda"
   ```

   ```bash
   # macOS / Linux
   ln -s /path/to/dsh-agenda ~/.dsh/profiles/desktop/node_modules/dsh-agenda
   ```

3. 编辑 `~/.dsh/profiles/desktop/package.json`，加入依赖与 bundle：

   ```json
   {
     "dependencies": {
       "dsh-agenda": "link:/path/to/dsh-agenda"
     },
     "dsh": {
       "profile": {
         "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-agenda"]
       }
     }
   }
   ```

4. 重启 DSH。`dsh-agenda/cordis.patch.yml` 会自动插入宿主行，无需再改其他配置。

> 不要复制 `node_modules`；包本身没有运行时依赖。宿主安装时只需 `lib/`、`package.json` 与
> `cordis.patch.yml`，`test/` 与 `docs/` 仅用于开发。

## 使用 · Usage

- 点击左侧 **Agenda** 打开面板；顶部四个页签：**日历 / 议程 / 工作单 / 订阅**。
- **新建**：右上角「新建议程」「新建工作单」，或在日历中双击某天。
- **颜色**：编辑框的「颜色」行选择预设或自定义。
- **倒计时**：右侧日期下方，默认选最近的未完成事件；下拉可指定任意未完成事件。
- **每日清单**：右侧卡片中直接添加；勾选只影响当前选中的日期。
- **月份切换**：鼠标滚轮在日历区域上下滚动，或使用左右箭头 / 今天按钮。

## 日历订阅 · Calendar feed

面板「订阅」页会显示类似下面的地址：

```
http://127.0.0.1:<DSH端口>/dsh-agenda/calendar.ics
```

- Google 日历：其他日历 → 通过网址添加
- Outlook：添加日历 → 从 Internet 订阅
- Apple 日历：文件 → 新建日历订阅

该地址只在本机可达；跨设备请用「导出 .ics」再导入。服务端支持
`GET /dsh-agenda/api/state`、`POST /dsh-agenda/api/op`、`POST /dsh-agenda/api/import`，
仅供同源面板使用。

## 智能体工具 · Agent tools

| Tool | 作用 |
|---|---|
| `agenda_list` | 按类型、状态、日期范围、关键字列出议程/工作单 |
| `agenda_add` | 新建议程或工作单（支持颜色、提醒、工单字段） |
| `agenda_update` | 按 id 更新字段 |
| `agenda_remove` | 按 id 删除 |
| `agenda_daily` | 每日清单的 `list / add / toggle / remove` |
| `agenda_brief` | 生成当日简报：今日、每日清单、逾期、未完成工作单 |

数据文件：`~/.dsh/agenda/agenda.json`（可用 `DSH_AGENDA_HOME` 覆盖目录），原子写入。
数据结构示例见下方，旧版本文件会自动补齐 `color`、`daily`、`dailyDone`。

```json
{
  "version": 1,
  "items": [
    {
      "id": "ag_...",
      "kind": "agenda | workorder",
      "title": "产品周会",
      "start": "2026-11-16T09:30",
      "allDay": false,
      "status": "todo | doing | done",
      "priority": "low | normal | high | urgent",
      "category": "会议",
      "color": "#16a34a",
      "remindMinutes": 15,
      "workOrder": { "code": "WO-2026-001", "assignee": "我", "project": "门户", "customer": "示例客户", "progress": 40 }
    }
  ],
  "daily": [{ "id": "dy_...", "title": "晨间复盘" }],
  "dailyDone": { "2026-11-17": ["dy_..."] }
}
```

## 从源码开发 · Development

```
lib/
  index.js   宿主半：JSON 存储、HTTP 桥、iCalendar、6 个工具
  client.js  浏览器半：sidebar.panellist + main 面板（手写 ModuleLoader bundle）
  store.js   文档模型与 op（增删改、每日清单、校验）
  ics.js     RFC 5545 读写（含 COLOR）
test/
  smoke.mjs  存储 / ICS / 工具 schema（可选）
  render.mjs zh/en/fr SSR
  ui.mjs     jsdom 交互
```

```bash
npm install       # 仅开发依赖：react、react-dom、jsdom
npm test
```

`lib/client.js` 直接以 `window.__ModuleLoader__.load({ id, factory })` 形式发布，修改后无需
构建；宿主与浏览器都会热加载。若要额外校验工具 schema，可把 `DSH_TOOLS_SHARED` 指向本机
`@deepseek-ai/dsh-tools` 的 shared chunk 后运行 `npm run test:smoke`。

## 隐私 · Privacy

所有数据保存在本机，不发起任何第三方请求；iCalendar 由本机 DSH 服务提供。插件只读取
`~/.dsh/agenda/agenda.json`。卸载插件不会删除该文件，删除它即可清空数据。

## License

MIT © [alorsss](https://github.com/alorsss)
