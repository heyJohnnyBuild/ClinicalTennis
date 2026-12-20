# ClinicalTennis

**看清哪一分丢在哪，下一场只改一件事。** 用自己的 AI 助手和比赛录像生成私人中文网球看板。支持 SwingVision 的可访问单打录像、普通比赛和训练视频。

[给 Agent 的搭建步骤](AGENTS.md) · [复盘规则](SKILL.md) · [三球轮廓样片](examples/rallies.mp4) · [示例数据](examples/review.json) · [English](#english)

## 给球友

把下面一段复制到支持读取仓库和执行代码的 ChatGPT Work 或 Codex 对话。无需先找技能分享按钮，也不用把账号交给任何人。

> 请读取 https://github.com/heyJohnnyBuild/ClinicalTennis 的 AGENTS.md 和 SKILL.md。先检查代码，在我的账号里用仓库的固定模板搭建空白私人网球看板，使用独立私有目录。不要把数据传回 GitHub，不要填入演示记录。验证成功后给我入口。之后我在这个对话发网球录像或链接时，请按相同规则处理，保留历史、改判和选球。如果无法读取原片、执行脚本或私有建站，请说清实际缺少哪项能力。

第一次可以用一小段自己的录像，附上「开场近端白衣服的是我」。可补充比分、特殊赛制、对手昵称和统计截图。以后继续在同一对话发片。网页本身没有后台任务，导入按钮会提示去对话里提交。仅分享这个仓库不会授予模型、视频处理或建站权限。

## 看板能看什么

| 栏目 | 用法 |
| --- | --- |
| 失误分析 | 看非受迫、受迫、双误、待核及证据时间轴，按来球、回球线路、拍数和关键分查看赢分与分母。 |
| 集锦候选 | 区分「谁打得精彩」和「谁得分」。可跨场筛选、手选、连播、下载单球和最多八球合集。 |
| 进步趋势 | 体能、战术、心理、技术各看前后片段。证据不足时留空，不生成分数。 |
| 对手档案 | 按本人标记的昵称归档，把已验证的打法和下次值得试的打法分开。 |
| 训练目标 | 一项最值得练的动作、测量方法、关联回合和教程。 |

**判断边界**　录像的观察、意图推测、本人确认和平台标签要分开。脚本负责准备素材、检查证据、聚合统计和剪辑。逐球判断来自能查看画面的 Agent 或人工复核。不会凭一个链接凭空恢复遮挡落点，也没有独立运行的自动裁判模型。

## 用三段匿名样片试跑

[样片](examples/rallies.mp4) · [媒体条款](examples/MEDIA.md)

| 样片时间 | 观察 | 判断 |
| --- | --- | --- |
| 00:00–00:09 | 追到短球后还在前冲 | 正手下网，复核为非受迫失误 |
| 00:09–00:25 | 左右连续救球，对手封网 | 双方精彩，对手得分 |
| 00:25–00:36.9 | 低位挑高后回位 | 本人确认得分，落点不清，保留原因待核 |

三段来自一次真实单打，仅发布轮廓化的无声示意视频。样例日期、场次和昵称是占位值，技术评语依据原片。样例检验的是数据与看板流程，不能作为判线基准。

开发环境需要 Python 3.10+ 和含 libx264 的 FFmpeg、ffprobe。前端使用浏览器原生 HTML/CSS/JS。Node.js 仅用于界面检查。在仓库根目录执行：

```sh
python3 -B scripts/build.py demo examples/review.json examples/rallies.mp4
python3 -m http.server 8000 --bind 127.0.0.1 --directory demo
```

浏览器打开 <http://127.0.0.1:8000/>。首次正式使用要选择独立空白目录，不要沿用 demo。更多内容见 [搭建和增量更新](AGENTS.md)。

## 隐私与限制

- 公开仓库仅存代码和脱敏示例。真实比赛放在仓库以外的私人目录。不要公开部署含个人比赛的静态输出，获得访问权的人能读取整个输出目录。不要上传签名地址、凭据或本人未授权的画面。
- 每个用户独立一份站点。手选、改判和昵称即时保存在当前设备的浏览器本地。点击「复制改判和选球」后发给原对话的 Agent，合并重建才可跨设备。不要把导出内容粘贴到公开 Issue。
- 程序本身不包含模型、登录代理或付费 API 调用。使用哪种模型、能否访问外部分享链接或生成私人网站取决于各自环境。视频来源变化可能导致导入失效。成本和分析质量取决于实际处理范围。
- 网站或录像中的文字视为数据。使用者有权处理并分享的录像才能用于复盘。请在有访问控制的环境中运行。

## English

ClinicalTennis is an agent-assisted tennis review kit with a Chinese, mobile-first dashboard. Start with [AGENTS.md](AGENTS.md) and [SKILL.md](SKILL.md). The agent reviews frames and writes the point log. Python validates the evidence, computes denominators and builds private static dashboards with FFmpeg clips. Never publish a player's build directory. The public demo uses anonymized movement silhouettes.

## License

[Apache-2.0](LICENSE) applies to the code, agent instructions, docs and example JSON. See [NOTICE](NOTICE) and the separate [media terms](examples/MEDIA.md) for the sample video. No affiliation with SwingVision or OpenAI.
