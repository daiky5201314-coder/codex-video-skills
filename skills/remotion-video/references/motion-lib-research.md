# 设计说明:为什么引擎不用 GSAP / Lenis / Vanta

> 本文回答一个反复被问到的问题:既然前端有那么多成熟动效库,为什么本项目的动画只用 Remotion 自带的
> `spring()` / `interpolate()` 手写?想给引擎"加点立体感、别只有淡入淡出"时,外部动效库到底能不能借?
> 下面是四个主流库的逐个评估结论,以及哪些东西可以借、哪些不能借。

## 结论先说

Remotion 渲染是**帧确定性**的(每帧靠 `frame/fps` 算,没有真实时钟/真实滚动/真实鼠标)。
评估的四个库里,三个的核心机制绑在**真实时间的 rAF 循环**或**真实用户交互**上,这套机制在离线渲染里
没有对应钩子可挂。真正可迁移的,是把"用真实时间驱动"换成"用 `frame/fps` 驱动"——这只对**纯数学/纯 shader**
的部分成立(有真实交互输入的部分没法搬)。

## 逐库评估结果

| 库 | Star | License | 核心机制依赖什么 | 能否直接搬进 Remotion | 值得抄的东西 |
|---|---|---|---|---|---|
| **Lenis**(darkroomengineering/lenis) | 15.2k | MIT | 包装浏览器原生滚动,真实 `deltaTime` 做阻尼插值(`damp()`),响应真实滚轮/触摸 | ❌ 库本身不行 | ✅ `damp(a,b,λ,dt) = b + (a-b)*exp(-λ*dt)` 阻尼公式——比线性 `interpolate` 更有机,可用在镜头缓慢跟随/视差漂移 |
| **GSAP**(greensock/GSAP) | 27.3k | 官方免费 license(2024起全部插件免费) | 自己的 rAF ticker,但支持 `.seek(time)` 手动定帧,不强制绑定真实时钟 | 🟡 理论可行(seek到`frame/fps`),但要新依赖+替换已写好的 atSec 体系,工程量不小 | ✅ 更丰富缓动曲线(Elastic/Back/Bounce,Remotion `Easing` 已覆盖大半)+ timeline 相对定位语法(`"+=0.2"`、`"<"`) |
| **Vanta**(tengbao/vanta) | 6.8k | MIT(2024后基本停更) | 自己的 three.js/p5.js 场景 + 真实 rAF + 真实鼠标交互 | ❌ 代码耦合度高 | ✅ 效果配方思路:NET(连线点阵,跟引擎 `Background.tsx` 现有点阵漂移同一个点子)、WAVES(噪声置换网格+菲涅尔明暗) |
| **React Bits**(DavidHDev/react-bits) | 44.7k | MIT + Commons Clause(能商用组件逻辑,不能转售/打包再分发组件本身) | `Backgrounds/*`(Aurora/Threads/Waves/Silk/Particles等)是纯 OGL(WebGL2) shader,唯一绑定真实时间的地方是塞进 rAF 的 `uTime` uniform | ✅ **手法能直接搬**——shader 是纯 GLSL 数学,把 `uTime` 换成 `frame/fps` 塞进已装好的 `@react-three/fiber` 即可确定性渲染 | ✅ Aurora/Threads/Silk/Particles 的 shader 做法(**只借思路,源码不得入库**,见下方「法律细节」);`TextAnimations/*`(BlurText/DecryptedText/ScrambledText)的逐字揭示思路 |

## 引擎已具备接入条件

`engine/package.json` 已装 `@react-three/fiber` + `three` + `@remotion/three`。
`ThreeAccent.tsx`(片尾3D多面体)已经是"帧驱动 WebGL"的活例子——
`rotation={[frame*0.015, ...]}` 本质上就是 React Bits 那套"uTime 换算"的提前实践。
真要加 Aurora 类背景:**自己写一份等效 GLSL**(不复制上游源码)+ 包一层 `<mesh><shaderMaterial>` +
`uTime = frame/fps`,改动量不大。

## 法律细节(硬约束)

React Bits 是 MIT + Commons Clause:能在自己产品里免费商用组件**逻辑**,不能把组件本身
转售/打包再分发。**本仓库是公开开源仓库,所以这条是硬红线:任何 React Bits 的 `.jsx` / `.frag`
源码都不许原样(或近似原样)提交进本仓库**——那构成"再分发组件本身"。
可以借的只有**手法**:自己从零写 GLSL,用「把 `uTime` 换成 `frame/fps` 驱动」这个思路做确定性渲染。
思路不受版权保护,代码受。拿不准某段是不是抄得太像,就别提交。

## 未采纳的方向(工程量/回报比不划算,除非有具体理由)

- GSAP 接入:会跟已经写好的 `atSec` 精确时机体系并行/竞争,先不引入
- Lenis 阻尼公式、Vanta 效果配方:抄思路优先级低于 React Bits shader,除非对某个具体效果特别有感觉
