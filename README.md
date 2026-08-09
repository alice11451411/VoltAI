# VoltAI（Qudra / قدرة）

⚡ **AI 驱动的海外新能源充电站运营平台**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![DeepSeek AI](https://img.shields.io/badge/AI-DeepSeek-6366F1)](https://deepseek.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

| 在线演示 | 地址 |
|---|---|
| Cloudflare Pages | **[voltail.pages.dev](https://voltail.pages.dev)** |
| Vercel（需梯子） | [voltail.vercel.app](https://voltail.vercel.app) |

> **OPC 2026 · 赛道四：AI + 出海**

---

## 项目简介

VoltAI（品牌名 **Qudra / قدرة**，阿拉伯语"力量"）是一个面向中东市场的 AI 驱动新能源充电站运营 SaaS 平台。

**核心叙事**：将中国全球最大的新能源汽车市场的成熟充电运营经验，通过 AI 技术系统化输出到中东，帮助充电运营商实现智能管理、动态定价优化和碳积分变现。

### 我们解决什么问题

中东正在疯狂建充电桩——沙特 Vision 2030 规划 5 万根，阿联酋 2030 年前要建 3 万根。但一个尴尬的事实是：**桩建好了，谁来管？**

- 中东本土几乎没有充电站运营软件服务商
- 欧美巨头（ChargePoint、EVBox）不做中东本地化和阿拉伯语
- 中国桩企大量出海卖硬件，但没人提供软件

**硬件在铺，软件真空。这就是 VoltAI 的位置。**

### 我们做什么

一个 AI 驱动的充电站运营 SaaS 平台，三件事：

| 能力 | 说明 | 价值 |
|---|---|---|
| **智能运营** | AI 负载预测、动态定价、实时站级监控、告警中心 | 帮运营商把利用率从 40% 提到 70% |
| **碳积分变现** | 自动核算碳排放量，对接四大国际碳标准，卖碳积分 | 每度电额外赚 $0.05-0.15，竞品没有的增量收入 |
| **多语言 AI 助手** | 阿/英/中三语运营顾问，一键生成数据报表 | 中东运营商技术团队薄弱，AI 就是他们的运营总监 |

---

## 核心功能

### 运营仪表盘
实时监控 12 站 48+ 桩网络状态，今日营收、碳减排量、AI 动态定价（峰 $0.42 / 平 $0.35 / 谷 $0.28）、站点表现排行、7 天负载预测曲线、营收趋势图。

### 数据分析中心
三标签页——**数据总览**（12 站全量对比、利用率分布、高峰时段、站点健康度矩阵）、**充电记录**（50 条完整会话日志，支持搜索筛选）、**桩企分析**（ABB / Tritium / StarCharge / Wallbox / Siemens 部署量、利用率、故障率对比 + 品牌矩阵）。

### 电站地图
基于 Leaflet 的中东交互地图，12 站圆圈标记（颜色区分在线/离线/维护），点击弹窗查看详情，AI 选址智能推荐（最佳扩展地点 + 评分），4 国覆盖统计。支持从 Dashboard 一键跳转并自动飞抵目标站。

### 碳积分中心
kWh → CO₂ 计算器（含树/车/家庭三维体感换算），四大碳标准收益对比（EU-ETS $78/t、VCS $8.2/t、Gold Standard $12.5/t、Saudi GEM $15/t），五步变现流程图，AI 碳顾问 Q&A。

### AI 运营助手（Qudra AI）
基于 DeepSeek 大语言模型，三种角色模式——**车主**（找站比价）、**运营商**（定价/维护/利用率分析）、**投资者**（ROI/碳市场/扩展分析），一键生成充电网络汇总报告，中英双语对话。

### 充电订单管理
50 条充电订单，筛选标签（全部/充电中/已完成/异常/已退款），排序表格（10 列），点击展开详情，异常订单处理面板 + 手动修正按钮，15 条/页分页。

### 告警中心
30 条真实运维告警——温度过高、漏电流、心跳超时、电压异常、4G 信号降级、数据库备份失败。三级严重度（严重/警告/信息），确认/解决操作，10 秒自动刷新。

### 财务管理
8 月营收概览、五方结算分配（平台/资源/业主/运营/资金方）、40 条交易明细，月度汇总。

### 充电桩监控 & 投资管理
每根枪独立状态卡片（品牌、型号、功率、温度、利用率、今日营收），五方共建权益比例可拖拽调整、自动维持 100%、一键重置。

---

## 设计系统

**晨光绿谷（Morning Green Valley）**

| 元素 | 值 |
|---|---|
| 背景色 | `#FFFDF5` 淡黄白 |
| 强调色 | `#F5A623` 日光橙 |
| 生态绿 | `#4CAF50` / `#81C784` |
| 字体 | Geist（Vercel 字体），支持阿拉伯语 |
| 基调 | 温暖、明亮、国际 SaaS 气质 |

全站中英双语，中东地名/站名全量中文化，含阿拉伯语品牌名展示。字体大小三档可调（S/M/L），偏好自动记住。

---

## 技术栈

| 类别 | 技术 |
|---|---|
| 框架 | Next.js 16（App Router） |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS v4 + 自定义主题 |
| 图表 | Recharts 3.x |
| 地图 | Leaflet + react-leaflet |
| AI 引擎 | Vercel AI SDK + DeepSeek（流式对话） |
| 图标 | Lucide React |
| 国际化 | 自研 i18n 方案（中英双语，localStorage 持久化） |
| 部署 | Cloudflare Pages + Vercel 双平台 |

---

## 快速开始

### 环境要求

- Node.js 18+
- npm

### 安装运行

```bash
git clone https://github.com/alice11451411/VoltAI.git
cd VoltAI
npm install
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

### 构建

```bash
npm run build
```

### AI 助手配置

在项目根目录创建 `.env.local`：

```env
DEEPSEEK_API_KEY=sk-你的key
```

不配置也能用——AI 助手会自动回退到 Demo 模式。

---

## 项目结构

```
voltail/
├── app/                    # Next.js App Router 页面
│   ├── page.tsx            # 首页 Landing
│   ├── layout.tsx          # 根布局（含 Navbar）
│   ├── dashboard/          # 运营仪表盘
│   ├── analytics/          # 数据分析中心
│   ├── map/                # 电站地图
│   ├── carbon/             # 碳积分中心
│   ├── assistant/          # AI 运营助手
│   ├── orders/             # 充电订单管理
│   ├── alerts/             # 告警中心
│   ├── finance/            # 财务管理
│   ├── stations/[id]/      # 站点详情（12 站静态预渲染）
│   └── api/chat/           # AI 对话 API 端点
├── components/
│   ├── layout/             # 导航栏、通知铃
│   └── dashboard/          # 实时数据组件
├── lib/
│   ├── data/mock.ts        # 12 站完整 mock 数据生成器
│   ├── i18n/               # 中英双语翻译系统
│   └── utils/              # 碳积分计算、货币格式化
└── .claude/                # AI Agent 开发配置
    ├── instructions/       # 多 Agent 调度规则
    └── skills/             # Cloudflare + 异步协作工作流
```

---

## 页面路由（全 12 条）

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | 首页 | 项目门面，特性卡片 + 动态统计 |
| `/dashboard` | 运营仪表盘 | 实时数据、定价、排行、图表 |
| `/analytics` | 数据分析 | 三标签：总览/记录/桩企 |
| `/map` | 电站地图 | 中东交互地图 + AI 选址 |
| `/carbon` | 碳积分中心 | 计算器 + 多标准收益 + 变现流程 |
| `/assistant` | AI 助手 | 多语言对话 + 报告生成 |
| `/orders` | 充电订单 | 50 条订单 + 异常处理面板 |
| `/alerts` | 告警中心 | 30 条运维告警 + 确认/解决操作 |
| `/finance` | 财务管理 | 营收概览 + 五方结算 + 交易明细 |
| `/stations/ST-001~012` | 站点详情 | 桩监控 + 权益比例 + 营收构成 |
| `/api/chat` | AI API | DeepSeek 流式对话（静态部署时回退 Demo） |
| 404 | 自定义 404 | VoltAI 品牌化 404 页面 |

---

## 许可

[MIT](./LICENSE) © 2026 VoltAI
