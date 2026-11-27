# NOTICE — 第三方内容归属与许可

本目录(`references/community-templates/reactvideoeditor/`)下的 81 个 `.tsx` 模板文件
**不是本项目原创**,来自第三方仓库,随本项目一并分发。

## 来源

- 仓库:https://github.com/reactvideoeditor/remotion-templates
- 在线演示:https://www.reactvideoeditor.com/remotion-templates
- 本目录的 `README.md` 为上游原文;`CATALOG.md` 是本项目为便于检索另行编写的分类索引(原创)。

## 许可依据

上游仓库**没有 LICENSE 文件**(GitHub API 的 `license` 字段为 `null`),许可授予体现在其
`README.md` 的 License 一节。原文逐字引用如下:

> All templates in this repository are available under the MIT License. You can use them in
> personal and commercial projects, but attribution is appreciated where applicable.

即:著作权人以 README 声明的形式授予 MIT 许可,允许个人与商业用途,并表示希望在适当处署名。
本文件即为该署名。

由于上游未提供 LICENSE 文件,此处无法转录一份"上游原文的许可文本"。上述声明所援引的
MIT 许可标准条文为(仅作为该声明所指条款的参照,著作权归上游作者所有):

```
MIT License

Copyright (c) reactvideoeditor/remotion-templates authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

如果你对授权状态有更严格的要求(例如企业合规审查要求上游必须有 LICENSE 文件),
建议自行向上游作者确认,或直接移除本目录——本项目只有
`engine/src/demo/GridShowcase.tsx`(模板缩略图墙 demo)引用了这些文件,
移除后删掉该 demo 与 `Root.tsx` 里对应的三个 `DemoGridPage*` composition 即可,
生产管线(`Deck`)不依赖本目录。

## 另一个曾被收录、现已移除的来源

`ali-abassi/remotion-templates`(https://github.com/ali-abassi/remotion-templates)
曾被拷入本目录同级的 `ali-abassi/`,现已**移除**:该仓库同样没有 LICENSE 文件,
且 README 中亦无明确的许可授予声明(仅说明设计目的是供 AI coding agent 复制使用),
默认属于"保留所有权利",不适合随本项目再分发。

本项目从该仓库借鉴过两处**手法**(逐字模糊揭示的文字入场、场景转场思路),
但代码为自行实现;手法与思路不受著作权保护,文件本身受保护,故只保留出处说明:
见本项目根目录 `README.md`「来源与许可」一节。
