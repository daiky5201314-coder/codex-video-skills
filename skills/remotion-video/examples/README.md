# examples — 一份能直接跑通的最小样例

这三个文件是给第一次装完的人验证环境用的,不是模板库。跑通了说明 Node、Remotion、
无头 Chrome、中文字体这条链路都没问题,再去按 `SKILL.md` 的流程做自己的片子。

| 文件 | 是什么 |
|---|---|
| `sample.srt` | 一份 46 秒、10 条 cue 的中文字幕,用来试 `scripts/parse-srt.mjs` |
| `deck.example.json` | 由这份字幕做出来的完整 deck,7 屏,覆盖 title / statement / countup / compare / steps / bullets |
| `theme.example.json` | 单独一份主题文件,内容跟 `deck.example.json` 里 `meta.theme` 那段一样 |

## 跑一遍

**1. 解析字幕**(在仓库根目录):

```bash
node scripts/parse-srt.mjs examples/sample.srt
```

输出 `{ totalSec: 46, count: 10, cues: [...] }`。`deck.example.json` 里每个场景的
`startSec`/`endSec` 和子元素的 `atSec`,抄的就是这里的 `startSec`。

**2. 出一帧静态图**(在 `engine/` 目录下,`--props` 是相对 cwd 解析的):

```bash
cd engine
npx remotion still Deck out/hello.png --frame=480 --props="../examples/deck.example.json" --gl=angle
```

第 480 帧 = 16 秒 = `compare` 那一屏。几秒就出图。

**3. 渲整条片子**:

```bash
npx remotion render Deck out/hello.mp4 --props="../examples/deck.example.json" --gl=angle
```

出来的 mp4 是 46.0 秒,和 `sample.srt` 的总时长严格一致——这就是这个引擎存在的理由。

**4. 想边改边看**:`npm run dev` 打开 Remotion Studio,选 `Deck` composition。
Studio 里用的是 `engine/src/Root.tsx` 里内置的那份 `sample`,不是这里的 example;
要在 Studio 里看这份 example,把 `deck.example.json` 的内容贴进 Root.tsx 的 `sample` 即可。

## 这份 example 里值得看的两处

- **`atSec` 怎么用**:`steps` 的三步分别在 23.5 / 27.8 / 32.1 秒出现,正好对上
  `sample.srt` 第 6、7、8 条 cue 的开始时间。抽第 830 帧和第 850 帧对比一下
  (27.8s × 30fps ≈ 834 帧,一前一后):830 帧只有第一张卡,850 帧第二张才落下来。
  这就是"讲到了才出现",不是一进场景三张卡全亮。
- **浅底主题**:`meta.theme` 是一套 `isDark: false` + `flat: true` 的浅色配色。
  引擎默认是深色,这份 example 顺便验证了换色卡这条路是通的。
  正式做片子时从 `references/palettes/` 挑一套,别抄这份——它是演示用的,没进色卡库。
