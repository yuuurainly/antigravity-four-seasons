# Antigravity Four Seasons · 四季主题与微缩景观套件

> 为 **Google Antigravity Desktop** 打造的暗色护眼四季主题与永久常驻输入框微缩景观套件——春之伊犁杏花沟、夏之托斯卡纳仲夏夜、秋之牛津英伦暮色、冬之小樽雪夜蓝调。

![Antigravity Four Seasons Preview Banner](docs/previews/banner-four-seasons.jpg)

---

## 项目亮点

- **原生 `/theme` 暗色护眼主题 + 真实 DOM 微缩景观双层架构**
  - **主题层（`themes/`）**：4 套完整 Antigravity 原生暗色护眼主题，包含 Home 高清壁纸、Chat 无切边平滑暗角壁纸、高对比度代码语法高亮与精选强调色。
  - **微缩景观层（`src/` + `seasons/`）**：独立挂载于聊天输入框（`.surface-composer`）上沿，**永久脱离官方“1 月 1 日自动失效”的限时季节点缀限制**。
- **零 GPU 负担与克制动效规范**
  - 严禁 `filter: blur`、SVG `<filter>`、`feGaussianBlur`、`feDropShadow` 等重绘滤镜；
  - 全部光晕采用纯 CSS/SVG `radial-gradient`，全部飘落/浮游动效仅使用纯 CSS `@keyframes` 驱动 `transform: translate3d() rotateZ()` 与 `opacity`，并完整支持 `prefers-reduced-motion`。
- **防遮挡与零侵入交互设计**
  - 为挂载后的输入框自动注入真实文档流留白（`margin-top: 58px`，隐藏时平滑收回为 `0`），防止 Home 欢迎页推荐语或对话底部文字与角色重叠；
  - 装饰条固定低层级（`z-index: 5`，严格低于 `/` 命令菜单、`@` 提及浮窗与原生弹层）且全程 `pointer-events: none`，不阻挡滚动与点击；
  - 绑定 `ResizeObserver`，在窄屏窗口自动分级淡出中央微点缀，杜绝元素重叠拥挤；
  - 在客户端 **设置 → 外观** 中原生风格注入 **「微缩角色与点缀」** 独立开关，位于官方「季节性点缀」正下方。
- **全年四季自动联动 + 零第三方依赖**
  - 默认 `theme` 模式：实时检测当前启用的 `/theme` 预设并瞬时切换对应季节微缩景观；在非四季主题下自动按系统月份判定（**3–5 月春 / 6–8 月夏 / 9–11 月秋 / 12–2 月冬**）。
  - 纯 Node.js 内置模块零依赖构建，一键打包为单文件 `dist/seasonal-touches-bundle.js`。

---

## 四季视觉预览

### 春季 · 伊犁杏花沟（`yili-apricot-spring` · 3–5 月）

![Spring Preview — Yili Apricot Spring](docs/previews/spring-preview.jpg)

| 维度 | 配置说明 |
| :--- | :--- |
| **主题基调** | 深青暮色草坡 `#0E1F22` · 杏花粉强调色 `#F9A8D4` · 柔和暮色阅读遮罩 |
| **输入框底座** | 晨露野花草带（`grass-strip.webp`，圆角自然收尖贴合输入框） |
| **微缩角色与点缀** | 左：持杖牧羊少年（`50px`）+ 白毛小羊羔（`38px`）｜中偏左 `36%`：青苔木鸟屋与蓝山雀（`38px`，窄屏自动隐藏）｜右：棕马（`48px`）+ 粉白野杏花树（`58px`） |
| **专属动效** | `30` 片浅粉（`#FBCFE8`）与乳白（`#FFF1F2`）弯曲杏花瓣斜向翻飞飘落，三分区渐隐遮罩避免遮挡人物与树冠 |

---

### 夏季 · 托斯卡纳仲夏夜（`tuscany-summer-night` · 6–8 月）

![Summer Preview — Tuscany Summer Night](docs/previews/summer-preview.jpg)

| 维度 | 配置说明 |
| :--- | :--- |
| **主题基调** | 深靛绿夜空 `#0C1720` · 托斯卡纳薄荷绿 `#34D399` / `#6EE7B7` · 萤火暖黄 `#FEF08A` · 全域平滑椭圆暗角（`0.30 → 0.54`） |
| **输入框底座** | 金黄麦穗与薰衣草圆角草带（`meadow-strip.webp`）+ 输入框左上/右上内角深蓝夜雾弧线与针尖萤火微光 |
| **微缩角色与点缀** | 左：复古薄荷绿 Vespa 踏板车（`47px`）+ 赤陶向日葵花盆与小白猫（`38px`）｜中偏左 `36%`：黄铜玻璃萤火虫提灯（`31px` + 径向暖光晕，窄屏自动隐藏）｜右：石砌常春藤饮水泉（`47px`）+ 暖黄灯串丝柏树（`58px`） |
| **专属动效** | `22` 颗纯 CSS `radial-gradient` 暖黄绿萤火虫波浪浮游与错落呼吸明暗闪烁，顶部 `0% → 22%` 平滑淡入无硬切边 |

---

### 秋季 · 牛津英伦暮色（`oxford-autumn-dusk` · 9–11 月）

![Autumn Preview — Oxford Autumn Dusk](docs/previews/autumn-preview.jpg)

| 维度 | 配置说明 |
| :--- | :--- |
| **主题基调** | 深靛蓝黄昏 `#111626` · 暖琥珀金 `#F59E0B` / `#FBBF24` · 全域平滑椭圆暗角（`0.38 → 0.58`）+ 柔亮冷银灰状态字 `#C8D1E2` |
| **输入框底座** | 英伦圆角收尖落叶草带（`leaf-strip.webp`） |
| **微缩角色与点缀** | 左：正平视角英式木条铸铁公园长椅（`47px`）+ 柯基与英短蓝猫（`37px`）｜中偏左 `36%`：英国皇家红色邮筒（`42px`，窄屏自动隐藏）｜右：维多利亚暖光铸铁街灯（`50px` + `#FBBF24` 径向光晕）+ 经典红色电话亭（`58px`） |
| **专属动效** | `38` 片绯红/焦糖橙枫叶与金黄银杏叶双叶混飘，顶部 `0% → 22%` 垂直渐隐消除硬边裁切 |

---

### 冬季 · 小樽雪夜蓝调（`otaru-blue-hour` · 12–2 月）

![Winter Preview — Otaru Blue Hour](docs/previews/winter-preview.jpg)

| 维度 | 配置说明 |
| :--- | :--- |
| **主题基调** | 蓝调夜空深钴蓝 `#091629` · 冰晶蓝 `#38BDF8` · 暖灯光金 `#FBBF24` · 柔和羽化中栏遮罩 |
| **输入框底座** | 双层 12 峰有机凹凸积雪 SVG 轮廓（`11px` 锁定高度，圆角贴合收尖）+ 输入框左右顶角精细冰霜晶花 |
| **微缩角色与点缀** | 左：圣诞老人（`50px`）+ 驯鹿雪橇（`48px`）｜雪原微点缀：`36%` 复古雪灯、`62%` 覆雪木栅栏、`76%` 积雪枯草（随窗口宽度分两级依次淡出）｜右：蓝围巾雪人（`46px`）+ 圣诞树（`58px`） |
| **专属动效** | 三区渐隐六角雪花与柔雪点轻缓飘落，角色头顶渐隐不遮挡前景主体 |

---

## 快速安装与使用

### 环境要求

- **Node.js >= 18**（零第三方 npm 依赖，无需 `npm install`）
- **Google Antigravity Desktop**（已在 Windows `v2.43.1` 实测验证）

### 方式一：仅安装 4 套原生 `/theme` 四季壁纸主题（零侵入，无需修改客户端）

```powershell
git clone https://github.com/yuuurainly/antigravity-four-seasons.git
cd antigravity-four-seasons
npm run build:all
```

执行完成后，4 套主题与全部壁纸会自动同步至：
`~/.gemini/config/plugins/otaru-blue-hour/`

随后打开 Antigravity → **设置（Settings）→ 外观（Appearance）→ 主题预设（Preset）**，直接切换以下任意主题即可热生效：
- `Yili Apricot Spring（伊犁杏花沟）`
- `Tuscany Summer Night（托斯卡纳仲夏夜）`
- `Oxford Autumn Dusk（牛津英伦暮色）`
- `Otaru Blue Hour（小樽雪夜蓝调）`

### 方式二：完整安装（原生主题 + 永久输入框四季微缩景观）

1. 先执行 `npm run build:all`，生成单文件渲染包 `dist/seasonal-touches-bundle.js` 并同步原生主题插件。
2. 将 `dist/seasonal-touches-bundle.js` 挂载到你的 Antigravity 渲染层补丁管线中（例如配合 `antigravity-context-viewer`）：
   - 将本仓库与 `antigravity-context-viewer` 放在同一父目录下；
   - 在 `antigravity-context-viewer/scripts/build-renderer.js` 中读取 `../antigravity-four-seasons/dist/seasonal-touches-bundle.js` 并拼入渲染层；
   - 运行：
     ```powershell
     cd ../antigravity-context-viewer
     node scripts/build-renderer.js
     node cli.js install
     ```
3. 从 Windows 右下角**系统托盘完全退出并重启 Antigravity** 即可生效。
4. 建议在 **设置 → 外观** 中关闭客户端自带的限时「季节性点缀」，改用本套件注入在其正下方的 **「微缩角色与点缀」** 永久开关。

---

## 运行时模式与 API

套件挂载后会暴露 `window.AntigravityFourSeasons`，可在渲染器控制台或自定义脚本中实时控制（状态自动持久化到 `localStorage`）：

```js
// 默认模式：实时联动当前选中的四季 /theme 预设；非四季主题下按系统月份自动判定（3-5春 / 6-8夏 / 9-11秋 / 12-2冬）
window.AntigravityFourSeasons.setMode('theme');

// 强制仅按系统月份自动判定（忽略当前 /theme 预设）
window.AntigravityFourSeasons.setMode('auto');

// 手动锁定某一季节用于预览或长期常驻
window.AntigravityFourSeasons.setMode('spring'); // 'spring' | 'summer' | 'autumn' | 'winter'

// 临时隐藏 / 恢复显示（等价于 设置 → 外观 → 「微缩角色与点缀」开关）
window.AntigravityFourSeasons.hide();
window.AntigravityFourSeasons.show();

// 查看当前模式与生效季节
window.AntigravityFourSeasons.getMode();
window.AntigravityFourSeasons.getActiveSeason();

// 完全卸载 DOM 节点、样式与监听器
window.AntigravityFourSeasons.dispose();
```

---

## 目录结构

```text
antigravity-four-seasons/
├── docs/
│   └── previews/                  # 四季完整预览图与 2×2 封面横幅
├── dist/
│   └── seasonal-touches-bundle.js # 零依赖单文件构建产物（内联 CSS 与 Base64 素材）
├── scripts/
│   └── build.js                   # 纯 Node.js 构建与原生主题插件同步脚本
├── seasons/
│   ├── spring/                    # 春季配置与 6 组透明 WebP 素材
│   ├── summer/                    # 夏季配置与 6 组透明 WebP 素材
│   ├── autumn/                    # 秋季配置与 6 组透明 WebP 素材
│   └── winter/                    # 冬季配置与 7 组透明 PNG 素材
├── src/
│   ├── seasonal-touches.css       # 零滤镜纯 CSS 动画、布局、响应式与可读性样式
│   └── seasonal-touches.runtime.js# 主题/月份识别、DOM 挂载与设置页开关注入
├── themes/
│   ├── plugin.json                # Antigravity 原生插件清单 (v1.3.0)
│   ├── yili-apricot-spring.json   # 春季主题配置
│   ├── tuscany-summer-night.json  # 夏季主题配置
│   ├── oxford-autumn-dusk.json    # 秋季主题配置
│   ├── otaru-blue-hour.json       # 冬季主题配置
│   └── assets/                    # Home / Chat 壁纸与遮罩 SVG
├── package.json
├── LICENSE
└── README.md
```

---

## 二次定制与开发

- **替换素材**：直接替换 `seasons/<season>/assets/` 下的透明 WebP/PNG 或 `themes/assets/` 下的壁纸，执行 `npm run build:all` 与 `npm run check` 即可完成重新打包与插件同步。
- **调整尺寸与站位**：所有角色高度、间距、微点缀百分比站位及窄屏隐藏阈值集中维护在 `src/seasonal-touches.css`；粒子数量、配色与季节判定逻辑集中维护在 `src/seasonal-touches.runtime.js`。

---

## License

[MIT](LICENSE) © 2026 yuuurainly
