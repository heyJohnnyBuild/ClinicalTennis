---
name: rally-review
description: "Create a private, mobile-first Chinese tennis dashboard from scratch for the current user and update it with evidence-based point reviews, highlights, tactics and progress. Use for 搭建我的网球看板, 网球复盘助手, or a SwingVision match, tennis video upload or accessible recording for this dashboard. If a separate owner-specific workflow already manages that user's match links, leave those links to it unless this workflow is explicitly requested."
---

# 私人网球复盘助手

用当前使用者的语言沟通。首次说「搭建我的网球看板」就先搭建，未收到录像也交付可打开的空白看板。用户只发视频时同步建站与复盘。后续直接发录像或链接，沿用同一个看板。无需使用者本机装依赖或提供密钥。不得导入作者、其他账户或测试人员数据。此包是 Agent 的操作方法和固定程序，不是持续监听的后台服务。

## 首次建站

1. 在当前用户的 Sites 中找名为「网球日志 · 我的单打复盘」且属于本人、仅本人可见、源码包含 dist/rally-v1.txt 的站点。优先使用用户明确指定且验证过标记的项目。不要改同名的其他站点。多个匹配才询问。不存在时按 Sites 当前工作流新建私人静态网站，网站名用上述名称。禁止扩大可见性。无 Sites 时用可用的私有交互预览或在对话显示五栏结果，清楚说明未持久建站。
2. 令 K 为本技能绝对目录。使用提供的固定资产，不能每场让模型重写界面。在目标网站的源目录中运行 `python3 -B "$K/scripts/build.py" dist`。只打包 dist，保留平台配置和源文件。首次不注入任何示例数据。若工作区只提供云端资源，使用同包文件逐项还原到执行环境，确保脚本与 assets 相对布局不变。不要要求用户下载。
3. 检查 mobile/desktop，确认五栏能切换、空态可解释、历史和导入说明可用。按 Sites 流程发布私人版，核验完成状态、网址和访问范围。没有视频就返回网址，邀请在同一对话发送视频并说明开场位置或衣服颜色。不要把导入按钮描述成网站自行调用 GPT。
4. 后续在同一站点最新源码上增量更新。先读 dist/matches.json，只取当前场次、同对手和相关旧样本。保留用户改判、手选、昵称、已剪媒体和已确认比分。相同视频无需从头重做。用户另有专用私人站点时，不迁移也不覆盖它。

## 有录像时

先读 references/analysis.md 和 references/record.md。用本人上传或有权访问的录像。核对球员身份只依据使用者指定位置、衣着、开场发接及换边；不假设上传者是主方、右手或近端。身份不明先做不依赖身份的切分再询问。双打与训练片按能观察的内容复盘，不强行计算比赛胜负。

1. 选私有临时目录 W，原片、缓存、签名地址及中间文件留在发布目录之外。公开 SwingVision 单打或本地视频运行 `python3 -B "$K/scripts/prepare.py" "$SOURCE" "$W"`。普通分享页通过正常访问获取授权原片后传本地路径。无法取得则说明并请直接上传，不能绕过限制。环境缺少 FFmpeg、Python、网络或文件访问时优先用可用视频工具，说明未覆盖部分。不能仅凭网页标题、计分或截图声称看过录像。
2. 输出含 match 短 ID。SwingVision 原片位于 W/短ID/original.mp4，shots.json 只供时间定位，compare-only.json 留到独立判断后。普通录像用原文件。检查 overview 下按顺序每页 4×4 拼图，每格约半秒，按发球、有效击球、结束动作与空闲区间重新划分，包括未自动发现的分。对长片分段做检查点，衔接处按时间去重。概览能定位，不能定性。对每拍准备、触球、恢复和争议落点，运行 `python3 -B "$K/scripts/prepare.py" "$VIDEO" "$W/窗口唯一编号" 起始秒 结束秒` 输出连续帧，窗口不超过30秒。复用原片及相同窗口，实际查看关键连续画面。记录全片实看范围、采样和缺口。切勿把解码完成当作人工看过每一帧。
3. 单次建立统一逐分记录。先独立判得分与原因，再对照平台截图、compare-only.json、本人确认和特殊赛制。连续计分按每局四分、平分胜两分、盘与抢七的实际规则，限时或突然死亡按用户说明；有缺口时不要强行补分。每个本人 UE、双方制胜、起冲突的分都另看末拍及上一拍，冲突标待核。对已有场次只补空缺或分析新增问题。同一份记录派生所有统计、讲解、趋势和剪辑。不要将完整历史或整场图片反复送入上下文。
4. 在 W 生成 review.json。运行 `python3 -B "$K/scripts/report.py" "$W/review.json" "$W/summary.json"`。按 summary 的实际分母核对线路和拍数差异，防止小样本强推结论。检查第一优先事项有具体回合支撑。在站点源目录运行 `python3 -B "$K/scripts/build.py" dist "$W/review.json" "$VIDEO"`。纯文字修订可省略末尾视频参数，先合并完整旧记录。不得覆盖其他场次。回合引用必须指向本场真实已看的画面。
5. 模板自动生成证据封面、重点球原分辨率 H.264 剪辑、全部候选和精选合集。默认仅保留已获许可的现场音，遇无关音乐或需静音先处理为无声片源，不配乐。精确剪切会重编码，勿称无损；条件允许另行保留原码流片段。检查头尾、音画、下载及资源大小，不能发布的媒体改用当前用户私人存储并修正引用，不公开媒体。无工具则保留时间点和未完成项。选中回合需要合并时用同样的剪辑顺序生成单独文件，不替换原精选。
6. 按 references/qa.md 验收再更新同一私有地址。回复只列入口、实际覆盖、最值得练的一件事和待核数。不要创建自评打分或训练计划，不承诺未运行的后台任务。
