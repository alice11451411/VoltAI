export type Locale = "en" | "zh";

export type TranslationKey = keyof typeof translations.en;

export const translations = {
  en: {
    // Navbar
    "nav.dashboard": "Dashboard",
    "nav.map": "Map",
    "nav.carbon": "Carbon",
    "nav.assistant": "AI Assistant",
    "nav.systemOnline": "System Online",

    // Notifications
    "notifications.title": "Notifications",
    "notifications.markAllRead": "Mark all as read",

    // Landing
    "landing.hero.line1": "Powering the Middle East's",
    "landing.hero.line2": "EV Future with AI",
    "landing.hero.subtitle":
      "Smart station management, dynamic pricing, and carbon credit monetization — all powered by artificial intelligence.",
    "landing.hero.cta": "Enter Dashboard",
    "landing.hero.trust":
      "Trusted by 12+ charging operators across Saudi Arabia, UAE, Qatar & beyond",

    "landing.features.ops.title": "Smart Operations",
    "landing.features.ops.desc":
      "AI-driven load prediction, dynamic pricing, and real-time station monitoring across your entire network.",
    "landing.features.carbon.title": "Carbon Monetization",
    "landing.features.carbon.desc":
      "Automatically calculate, verify, and monetize carbon credits across EU-ETS, VCS, Gold Standard, and emerging Middle East frameworks.",
    "landing.features.cross.title": "Cross-Border Intelligence",
    "landing.features.cross.desc":
      "Multi-language AI operations assistant. Arabic, English, Chinese — one platform, zero language barriers.",

    "landing.stats.stations": "Stations",
    "landing.stats.chargers": "Active Chargers",
    "landing.stats.co2": "CO₂ Offset Today",

    "landing.footer": "Built for OPC 2026 · Track 4: AI + Going Global · VoltAI (Qudra)",

    // Dashboard
    "dashboard.title": "Operations Dashboard",
    "dashboard.badge": "Riyadh Cluster · Live",
    "dashboard.stats.stations": "Total Stations",
    "dashboard.stats.chargers": "Active Chargers",
    "dashboard.stats.revenue": "Daily Revenue",
    "dashboard.stats.co2": "CO₂ Offset",
    "dashboard.stats.online": "online",
    "dashboard.stats.today": "Today",
    "dashboard.chart.load": "AI Load Prediction — 7-Day Forecast",
    "dashboard.chart.revenue": "Revenue Trend",
    "dashboard.table.station": "Station Name",
    "dashboard.table.location": "Location",
    "dashboard.table.status": "Status",
    "dashboard.table.utilization": "Utilization",
    "dashboard.table.revenue": "Daily Revenue",
    "dashboard.status.online": "Online",
    "dashboard.status.offline": "Offline",
    "dashboard.chart.predicted": "Predicted (kW)",
    "dashboard.chart.actual": "Actual (kW)",
    "dashboard.chart.revenueLabel": "Revenue",
    "dashboard.table.title": "Station Overview",

    // Map
    "map.title": "Station Network Map",
    "map.subtitle": "Middle East Operations",
    "map.panel.title": "AI Location Intelligence",
    "map.panel.subtitle": "Optimal expansion sites identified by AI",
    "map.panel.stats": "Coverage Statistics",
    "map.panel.stations": "Stations",
    "map.panel.countries": "Countries",
    "map.panel.uptime": "Uptime",
    "map.recommendation.demand": "est. charges/day",
    "map.recommendation.reason1": "High EV adoption rate, no nearby stations within 15km",
    "map.recommendation.reason2": "Growing residential area with 3 new compounds under construction",
    "map.recommendation.reason3": "Key transit corridor connecting port to industrial zone",
    "map.recommendation.city1": "Al Khobar",
    "map.recommendation.city2": "Fujairah",
    "map.recommendation.city3": "Salalah",
    "map.recommendation.country1": "Saudi Arabia",
    "map.recommendation.country2": "UAE",
    "map.recommendation.country3": "Oman",
    "map.popup.activeChargers": "Active Chargers",
    "map.popup.dailyRevenue": "Daily Revenue",
    "map.loading": "Loading map...",

    // Carbon
    "carbon.title": "Carbon Credit Center",
    "carbon.subtitle":
      "Turn every kilowatt-hour into a tradeable carbon asset. AI-powered calculation, multi-standard comparison, and monetization strategy.",
    "carbon.stats.offset": "CO₂ Offset This Month",
    "carbon.stats.revenue": "Potential Carbon Revenue",
    "carbon.stats.standards": "Active Carbon Standards",
    "carbon.calculator.title": "Carbon Calculator",
    "carbon.calculator.kwh": "Monthly Charging Volume (kWh)",
    "carbon.calculator.country": "Country",
    "carbon.calculator.offset": "CO₂ Offset",
    "carbon.calculator.trees": "Equivalent to planting {trees} trees per year",
    "carbon.calculator.revenue": "Estimated Revenue by Standard",
    "carbon.calculator.bestValue": "Best Value",
    "carbon.calculator.eligible": "Eligible",
    "carbon.calculator.notEligible": "Not Eligible",
    "carbon.whatif.title": "Market Simulator",
    "carbon.whatif.toggle": "Compare Markets",
    "carbon.whatif.country": "Country",
    "carbon.whatif.factor": "Emission Factor",
    "carbon.whatif.co2": "CO₂ / 10,000 kWh",
    "carbon.whatif.revenue": "Est. VCS Revenue",
    "carbon.whatif.highest": "Highest Factor",
    "carbon.advisor.title": "AI Carbon Advisor",
    "carbon.advisor.q1": "Which carbon standard should I choose?",
    "carbon.advisor.q1a":
      "For Middle East operators, we recommend a dual-track strategy: register with Saudi GEM for immediate domestic benefits ($15/ton, aligned with Vision 2030), and simultaneously prepare VCS documentation to access the global voluntary market ($8.2/ton). Gold Standard ($12.5/ton) is worth pursuing if your stations have strong SDG co-benefits — for example, if they serve underserved communities or are powered by renewable energy. EU-ETS ($78/ton) is currently not accessible for non-EU operators, but prices there signal where global carbon markets are heading.",
    "carbon.advisor.q1Choice": "recommends a dual-track: Saudi GEM now, VCS for global reach.",
    "carbon.advisor.q2": "How do I register my charging stations for carbon credits?",
    "carbon.advisor.q2a":
      "Step 1: Choose a standard (Saudi GEM for domestic, VCS for global). Step 2: Prepare project documentation — station locations, charger specs, historical charging data. Step 3: Engage a validation/verification body (VVB). Step 4: Submit for registration. Step 5: Implement monitoring — VoltAI automates this. Step 6: Annual third-party verification. Step 7: Credits issued and ready for sale. VoltAI streamlines steps 2, 4-7 through AI-powered monitoring and reporting.",
    "carbon.advisor.q2Choice": "The process takes 3-6 months. VoltAI automates the monitoring and reporting.",
    "carbon.advisor.q3": "What's the carbon market outlook for 2026-2027?",
    "carbon.advisor.q3a":
      "Three major trends: (1) Article 6 of the Paris Agreement has unlocked cross-border carbon trading, allowing Middle East credits to be sold globally. (2) Saudi Arabia's GEM is scaling rapidly — the Kingdom aims to be a regional carbon trading hub. (3) Voluntary carbon prices are projected to rise 30-50% by 2027 as corporate net-zero commitments mature. For EV charging operators, this means carbon revenue could offset 15-25% of operational costs within 2 years.",
    "carbon.advisor.q3Choice": "Carbon revenue could offset 15-25% of your operational costs by 2027.",
    "carbon.whatif.close": "Hide Comparison",
    "carbon.cta": "Ready to monetize your charging network's carbon impact?",
    "carbon.disclaimer": "Calculations assume VCS pricing at $8.20/ton for comparison purposes. Actual revenue depends on the specific standard and vintage.",
    "carbon.infoHint": "Saudi GEM offers the best eligible price for Middle East operators. EU-ETS prices are higher but not yet available for voluntary EV credits.",
    "carbon.goToDashboard": "Go to Dashboard",

    // Assistant
    "assistant.title": "AI Operations Assistant",
    "assistant.subtitle": "Qudra AI · Multi-language · 24/7",
    "assistant.persona.driver": "Driver",
    "assistant.persona.operator": "Operator",
    "assistant.persona.investor": "Investor",
    "assistant.input.placeholder": "Ask Qudra AI anything...",
    "assistant.quick.findStation": "Find charging station",
    "assistant.quick.pricing": "Today's pricing",
    "assistant.quick.carbon": "Carbon report",
    "assistant.quick.maintenance": "Maintenance status",
    "assistant.welcome":
      "Hello! I'm Qudra AI, your VoltAI operations assistant. How can I help you today?",
    "assistant.typing": "Qudra AI is thinking...",
    "assistant.settings.title": "API Key Settings",
    "assistant.settings.save": "Save",
    "assistant.settings.clear": "Clear",
    "assistant.settings.heading": "DeepSeek API Key",
    "assistant.settings.placeholder": "sk-...",
    "assistant.settings.saved": "API Key saved",
    "assistant.settings.footer": "Your key is stored locally and never sent to our servers.",

    // Language names
    "lang.en": "EN",
    "lang.zh": "中文",
    "lang.switchTo": "Switch language",
  },

  zh: {
    // Navbar
    "nav.dashboard": "运营仪表盘",
    "nav.map": "充电站地图",
    "nav.carbon": "碳积分中心",
    "nav.assistant": "AI 助手",
    "nav.systemOnline": "系统运行中",

    // Notifications
    "notifications.title": "通知",
    "notifications.markAllRead": "全部已读",

    // Landing
    "landing.hero.line1": "用 AI 驱动",
    "landing.hero.line2": "中东新能源充电网络",
    "landing.hero.subtitle": "智能场站管理、动态定价、碳积分变现——由人工智能全栈驱动。",
    "landing.hero.cta": "进入仪表盘",
    "landing.hero.trust": "已获得沙特、阿联酋、卡塔尔等 12+ 充电运营商信赖",

    "landing.features.ops.title": "智能运营",
    "landing.features.ops.desc":
      "AI 驱动的负载预测、动态定价和实时场站监控，覆盖您的整个充电网络。",
    "landing.features.carbon.title": "碳积分变现",
    "landing.features.carbon.desc":
      "自动计算、核证和变现碳积分，覆盖 EU-ETS、VCS、Gold Standard 及新兴中东碳市场标准。",
    "landing.features.cross.title": "跨境智能",
    "landing.features.cross.desc":
      "多语言 AI 运营助手。阿拉伯语、英语、中文——一个平台，零语言壁垒。",

    "landing.stats.stations": "充电站",
    "landing.stats.chargers": "活跃充电桩",
    "landing.stats.co2": "今日碳减排",

    "landing.footer": "为 OPC 2026 打造 · 赛道四：AI + 出海 · VoltAI (Qudra)",

    // Dashboard
    "dashboard.title": "运营仪表盘",
    "dashboard.badge": "利雅得集群 · 实时",
    "dashboard.stats.stations": "充电站总数",
    "dashboard.stats.chargers": "活跃充电桩",
    "dashboard.stats.revenue": "今日营收",
    "dashboard.stats.co2": "碳减排量",
    "dashboard.stats.online": "在线",
    "dashboard.stats.today": "今日",
    "dashboard.chart.load": "AI 负载预测 — 7 天预测",
    "dashboard.chart.revenue": "营收趋势",
    "dashboard.table.station": "充电站名称",
    "dashboard.table.location": "位置",
    "dashboard.table.status": "状态",
    "dashboard.table.utilization": "利用率",
    "dashboard.table.revenue": "今日营收",
    "dashboard.status.online": "在线",
    "dashboard.status.offline": "离线",
    "dashboard.chart.predicted": "预测值 (kW)",
    "dashboard.chart.actual": "实际值 (kW)",
    "dashboard.chart.revenueLabel": "营收",
    "dashboard.table.title": "充电站总览",

    // Map
    "map.title": "充电站网络地图",
    "map.subtitle": "中东运营总览",
    "map.panel.title": "AI 选址智能",
    "map.panel.subtitle": "AI 识别的最佳扩展选址",
    "map.panel.stats": "覆盖统计",
    "map.panel.stations": "充电站",
    "map.panel.countries": "覆盖国家",
    "map.panel.uptime": "正常运行率",
    "map.recommendation.demand": "预估充电量/天",
    "map.recommendation.reason1": "电动车普及率高，15 公里内无竞争充电站",
    "map.recommendation.reason2": "新兴住宅区，3 个大型社区在建",
    "map.recommendation.reason3": "连接港口与工业区的关键交通走廊",
    "map.recommendation.city1": "阿尔科巴尔",
    "map.recommendation.city2": "富查伊拉",
    "map.recommendation.city3": "塞拉莱",
    "map.recommendation.country1": "沙特阿拉伯",
    "map.recommendation.country2": "阿联酋",
    "map.recommendation.country3": "阿曼",
    "map.popup.activeChargers": "活跃充电桩",
    "map.popup.dailyRevenue": "今日营收",
    "map.loading": "地图加载中...",

    // Carbon
    "carbon.title": "碳积分中心",
    "carbon.subtitle": "将每一度电转化为可交易的碳资产。AI 驱动计算、多标准对比、变现策略推荐。",
    "carbon.stats.offset": "本月碳减排量",
    "carbon.stats.revenue": "潜在碳收益",
    "carbon.stats.standards": "活跃碳标准",
    "carbon.calculator.title": "碳积分计算器",
    "carbon.calculator.kwh": "月度充电量 (kWh)",
    "carbon.calculator.country": "国家",
    "carbon.calculator.offset": "CO₂ 减排量",
    "carbon.calculator.trees": "相当于每年种植 {trees} 棵树",
    "carbon.calculator.revenue": "各标准预估收益",
    "carbon.calculator.bestValue": "最佳选择",
    "carbon.calculator.eligible": "可用",
    "carbon.calculator.notEligible": "不可用",
    "carbon.whatif.title": "市场模拟器",
    "carbon.whatif.toggle": "对比不同市场",
    "carbon.whatif.country": "国家",
    "carbon.whatif.factor": "排放因子",
    "carbon.whatif.co2": "CO₂ / 10,000 kWh",
    "carbon.whatif.revenue": "预估 VCS 收益",
    "carbon.whatif.highest": "最高因子",
    "carbon.advisor.title": "AI 碳顾问",
    "carbon.advisor.q1": "我应该选哪个碳标准？",
    "carbon.advisor.q1a":
      "对于中东运营商，我们建议双轨策略：立即注册沙特 GEM 获取国内即时收益（$15/吨，与 Vision 2030 对齐），同时准备 VCS 文件以进入全球自愿碳市场（$8.2/吨）。如果您的充电站有较强的可持续发展协同效益（如服务偏远社区或使用可再生能源），可额外申请 Gold Standard（$12.5/吨）。EU-ETS（$78/吨）目前不对非欧盟运营商开放，但其高价格为全球碳市场指明了方向。",
    "carbon.advisor.q1Choice": "推荐双轨策略：先沙特 GEM，再 VCS 拓展全球。",
    "carbon.advisor.q2": "如何为充电站注册碳积分？",
    "carbon.advisor.q2a":
      "步骤一：选择碳标准（国内选沙特 GEM，全球选 VCS）。步骤二：准备项目文件——场站位置、充电桩规格、历史充电数据。步骤三：委托第三方审核机构（VVB）。步骤四：提交注册申请。步骤五：实施持续监测——VoltAI 自动化完成。步骤六：年度第三方核查。步骤七：碳积分签发，即可出售。VoltAI 通过 AI 监测和报告简化步骤二至七。",
    "carbon.advisor.q2Choice": "整个流程约 3-6 个月。VoltAI 自动化监测与报告环节。",
    "carbon.advisor.q3": "2026-2027 碳市场前景如何？",
    "carbon.advisor.q3a":
      "三大趋势：(1) 巴黎协定第六条已解锁跨境碳交易，中东碳积分可面向全球出售。(2) 沙特 GEM 体系快速扩张——沙特目标成为区域碳交易枢纽。(3) 随着企业净零承诺深化，自愿碳价格预计到 2027 年上涨 30-50%。对充电运营商而言，碳收益有望在 2 年内覆盖 15-25% 的运营成本。",
    "carbon.advisor.q3Choice": "到 2027 年，碳收益有望覆盖您运营成本的 15-25%。",
    "carbon.whatif.close": "隐藏对比",
    "carbon.cta": "准备好将您的充电网络碳减排变现了吗？",
    "carbon.disclaimer": "以上计算基于 VCS 定价 $8.20/吨作为对比参考。实际收益取决于具体标准和年份。",
    "carbon.infoHint": "沙特 GEM 为中东运营商提供最优价格。EU-ETS 价格更高但暂不对自愿碳信用开放。",
    "carbon.goToDashboard": "前往仪表盘",

    // Assistant
    "assistant.title": "AI 运营助手",
    "assistant.subtitle": "Qudra AI · 多语言 · 全天候",
    "assistant.persona.driver": "车主",
    "assistant.persona.operator": "运营商",
    "assistant.persona.investor": "投资者",
    "assistant.input.placeholder": "向 Qudra AI 提问...",
    "assistant.quick.findStation": "查找附近充电站",
    "assistant.quick.pricing": "今日定价建议",
    "assistant.quick.carbon": "碳积分报告",
    "assistant.quick.maintenance": "维护状态",
    "assistant.welcome": "您好！我是 Qudra AI，您的 VoltAI 运营助手。有什么可以帮您的？",
    "assistant.typing": "Qudra AI 正在思考...",
    "assistant.settings.title": "API Key 设置",
    "assistant.settings.save": "保存",
    "assistant.settings.clear": "清除",
    "assistant.settings.heading": "DeepSeek API Key",
    "assistant.settings.placeholder": "sk-...",
    "assistant.settings.saved": "API Key 已保存",
    "assistant.settings.footer": "Key 仅存储在本地浏览器，不会发送到我们的服务器。",

    // Language names
    "lang.en": "EN",
    "lang.zh": "中文",
    "lang.switchTo": "切换语言",
  },
} as const;
