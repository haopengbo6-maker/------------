# 热评人格测试

一个纯前端 H5 小游戏，模拟抖音刷热点和评论区互动。用户在 38 个热点事件中选择自己最想发出的评论，系统根据评论风格计算「热评人格」，并生成可分享的特征码，用于好友关系比对。

## 项目特点

- 纯静态项目，无后端、无构建工具、无接口请求。
- 抖音风格的手机壳界面，支持上下滑切换热点。
- 评论区答题机制：每个热点提供 5 条评论选项，对应 5 种人格。
- 答满 10 条后解锁结果，可继续答题到完整题库结束。
- 第 10-37 题保留「立刻查看结果」，第 38 题显示「没有下一题了，快去查看结果」。
- 支持复制个人特征码，并粘贴好友特征码生成双人关系报告。
- 当前特征码生成格式为 `HCP2.` 压缩码，同时兼容旧版 `HCP1.`。

## 运行方式

直接用浏览器打开 `index.html` 即可运行。

```text
index.html
```

如果需要在本地服务器中访问，也可以在项目目录启动任意静态服务器，例如：

```bash
python3 -m http.server 8000
```

然后访问：

```text
http://localhost:8000
```

## 目录结构

```text
.
├── index.html              # 页面结构和主要 DOM 节点
├── css/
│   └── style.css           # 手机壳、视频流、评论区、结果页样式
├── js/
│   ├── data.js             # 热点题库和人格定义
│   ├── game.js             # 游戏状态机、计分和结果判定
│   └── ui.js               # UI 渲染、交互事件、特征码和好友比对
└── assets/
    ├── icons/              # favicon、应用图标
    ├── news/               # 热点配图和事件素材
    └── personas/           # 五类人格结果图
```

## 加载顺序

`index.html` 中的脚本加载顺序不能随意调整：

```html
<script src="js/data.js"></script>
<script src="js/game.js"></script>
<script src="js/ui.js"></script>
```

原因：

- `data.js` 定义 `questions` 和 `personas`。
- `game.js` 依赖题库数据，定义 `GameState`、抽题、计分、结果判定。
- `ui.js` 依赖前两者，负责页面渲染和用户交互。

## 玩法流程

1. 页面初始化时调用 `resetGame()` 和 `loadNextQuestion()`。
2. 用户上下滑动 `.dz-screen` 切换热点。
3. 点击右侧评论按钮打开评论区。
4. 用户选择一条评论，系统记录对应人格并插入「我」的热评。
5. 点击「继续答题」后进入下一题。
6. 答满 10 条后结果会进入消息页，同时出现「立刻查看结果」。
7. 完成第 38 题后，不再继续循环题库，按钮显示「没有下一题了，快去查看结果」。
8. 结果页可复制个人特征码，也可输入好友特征码进行关系比对。

## 五类人格

人格 key 固定，不建议改名：

```text
teacher      情感共鸣型
writer       野生脑洞编剧
detective    显微镜列文虎克
meme         无情造梗机器
philosopher  深夜赛博哲学家
```

每道题的 5 个选项分别绑定一个人格 key。用户界面只展示评论文本，不展示人格 key。

## 计分规则

计分逻辑位于 `js/game.js`。

基础规则：

- 每次选择评论，该人格基础分 `+1`。
- 如果在 `FAST_ANSWER_SECS` 秒内选择，获得首评加成 `+1`。
- 如果处于热评时刻，获得热评时刻加成 `+1`。
- 连续快答达到 `COMBO_TRIGGER` 次会触发热评时刻。
- 热评时刻持续 `HOT_MOMENT_DURATION` 秒。

默认参数：

```js
const GAME_DURATION       = 60;
const FAST_ANSWER_SECS    = 3;
const COMBO_TRIGGER       = 3;
const HOT_MOMENT_DURATION = 8;
```

结果判定：

1. 取最高分人格。
2. 如果并列，优先使用最后一次选择的人格。
3. 如果仍并列，优先使用最高连击人格。
4. 仍无法区分时，返回并列列表中的第一个人格。

## 特征码机制

特征码逻辑位于 `js/ui.js`。

当前生成格式：

```text
HCP2.<base64url>
```

`HCP2.` 是压缩格式，会把完整答题 payload 转成短数组再编码，减少复制长度。解码后会还原成原有 payload，因此好友比对逻辑不变。

兼容格式：

```text
HCP1.<base64url>
```

旧版 `HCP1.` 是完整 JSON 的 base64url 编码。当前 `decodeFeatureCode()` 同时支持 `HCP2.` 和 `HCP1.`。

特征码包含的信息包括：

- 最终人格
- 答题数
- 快答数
- 平均答题时间
- 五类人格分数
- 每道题的选择记录、权重、快答标记、热评时刻标记、耗时

好友关系比对会使用：

- 双方最终人格
- 五类人格分数向量相似度
- 同题选择情况
- 平均答题时间差
- 快答数量差

## 常见修改点

### 修改题库

编辑 `js/data.js` 中的 `questions` 数组。

每题结构：

```js
{
  title: "热点标题",
  summary: "短摘要",
  summaryFull: "完整摘要",
  image: "assets/news/event-01.jpeg",
  options: [
    { persona: "teacher", text: "评论文案" },
    { persona: "writer", text: "评论文案" },
    { persona: "detective", text: "评论文案" },
    { persona: "meme", text: "评论文案" },
    { persona: "philosopher", text: "评论文案" },
  ],
}
```

### 修改人格文案

编辑 `js/data.js` 中的 `personas` 对象。

可以调整：

- `name`
- `color`
- `def`
- `friend`
- `quote`
- `bars`
- `share`

### 修改答满几题后解锁结果

编辑 `js/ui.js`：

```js
const RESULT_UNLOCK_FEED = 10;
```

### 修改首评和热评时刻规则

编辑 `js/game.js` 顶部参数：

```js
const FAST_ANSWER_SECS    = 3;
const COMBO_TRIGGER       = 3;
const HOT_MOMENT_DURATION = 8;
```

### 修改视觉样式

主要编辑 `css/style.css`：

- `.dz-phone` 控制手机壳尺寸。
- `.dz-screen` 控制主屏高度和裁切。
- `.dz-sheet.open` 控制评论区展开高度。
- `.dz-result` 和 `.dz-msg-page` 控制结果私信页。
- `.dz-answer-actions` 和 `.dz-answer-btn` 控制答题按钮。

## 注意事项

- 项目当前是纯前端，刷新页面会丢失本轮答题状态。
- 特征码自包含完整比对所需数据，不依赖服务器保存。
- 如果在手机浏览器中出现页面滚动和刷题滑动冲突，优先检查 `body` 外层滚动、`.dz-screen` 固定高度和触摸事件边界。
- `assets/news/events-extracted.json` 当前没有被运行时代码引用。
- 部分源码注释存在编码乱码，不影响页面运行和主要中文展示。
