# ClinicalTennis · 把这球再看一遍

**明明追上了，为什么还是没过网？** 从比赛里挑两球，看看差别。下次上场，只改一件事。

## 先看这两球

打开[这段 37 秒的比赛视频](examples/rallies.mp4)，盯着离镜头近的球员。先别看比分。

| 拖到这里 | 看哪里 | 发生了什么 |
| --- | --- | --- |
| 约 6 秒 | 挥拍时，身体还在往前冲吗？ | 人追到了，球却碰了网，掉回自己这边。 |
| 约 33 秒 | 往右前方救球后，脚往哪走？ | 这次他把球往上托。对手举拍时，他已经往回走了。 |

再看 **第 23 秒**。他刚追到右边，又掉头跑去左边。球虽然救回来了，对手在网前还是够得到。打高一点能争取时间，也要看对手站在哪里。

这三球来自真实比赛。为了保护球员隐私，视频只保留了人的轮廓，球有时会消失。结果来自原录像和球员确认。两次追球的难度也不一样，单看这两球还说不准问题全出在哪儿。

![侧面示意。球已经比球网低时，平着打容易碰网，先试着把球往前上方托。](assets/low-ball.svg)

**下次就练这个。** 请球友站在网前，往左右两边轮流送低球。快追到时把步子迈小一点。球比网顶低，就让拍子从球下面往前上方走。试 10 球，看看有没有 6 球打进场内，还让球友后退或弯到网顶以下去接。这是练习目标，每个人都可以调整。

## 换成自己的录像

在能读 GitHub、处理录像和搭私人网站的 ChatGPT Work 或 Codex 对话里，复制这段话。

> 请按 https://github.com/heyJohnnyBuild/ClinicalTennis 的 AGENTS.md 和 SKILL.md 给我搭一个只有我能看的空白网球日志。先检查代码，单独存放我的录像和比赛记录，不要上传到 GitHub，也不要混入示例。搭好后给我链接。以后我发录像就更新同一个日志，保留历史和我的修改。把我当第一次打网球的人，一次只讲一个问题，配上我自己的照片和能点开的视频。做不到的部分请直接告诉我。

然后发一段自己有权使用的录像，或能打开的 SwingVision 单打链接。补一句「开场靠镜头、穿白衣服的是我」就能开始。有比分也可以一起发。**不用发密码。** 以后继续在同一段聊天里发录像，等更新好再打开日志。网页不会自己去找新比赛。

## 打开日志看什么

- **看这场**　先看一件最值得练的事。点照片看原来的这一球，按「慢看这一拍」从动作前一秒慢放。只留了照片或时间的球会单独说明。
- **好球回放**　救得很漂亮，最后也可能丢分。谁打得好、谁拿到分，会分开写。可以选球、连播、下载，或看最多八球的合集。
- **有变化吗**　找两次相似的球，先看动作哪里不同。遇到不同对手、只看了几段，都会说明。
- **看对手**　同一位球友用同一个昵称，就能翻到上次交手。把对手做过的事和下次想试的办法分开看。
- **怎么练**　看一遍示范，照着做，再数一数成功了几次。

有时间、有空间挥拍，仍把能打好的球打丢，才算「能打却丢了」。被对手逼到只能伸手救球，算「很难接回来」。两次发球都没进，单独算。知道谁赢也可能看不清最后怎么结束，这种球放在「还说不准」里。

## 谁能看到我的录像？

真实比赛要放在自己的私人目录，只有获准访问的人才能打开。能打开网站的人也可能看到里面的全部录像。不要把网站、个人链接、密码或选球记录贴到公开仓库和讨论区。

自己改过的得分人、昵称和选好的球先存在当前浏览器。换设备前点「复制我的修改」，发回原来的聊天，等更新完成。看不清的球可以保留疑问。软件的记录只用来对照，真正判断还要有人或能看视频的助手看过画面。

<details>
<summary>想自己在电脑上试跑，点这里</summary>

需要 Python 3.10 以上、FFmpeg（含 libx264）和 ffprobe。网页使用浏览器自带的功能。Node.js 仅用来测试。

```sh
python3 -B scripts/build.py demo examples/review.json examples/rallies.mp4
python3 -m http.server 8000 --bind 127.0.0.1 --directory demo
```

打开 <http://127.0.0.1:8000/>。第一次正式使用请另建空白私人目录。样片日期、比赛编号和昵称只是示例。项目不包含模型、账号或付费接口，能否读取录像、费用、网站功能取决于你的环境。

[搭建和更新](AGENTS.md) · [复盘流程](SKILL.md) · [示例记录](examples/review.json) · [视频使用范围](examples/MEDIA.md)

</details>

## English

Watch the near player at 6 and 33 seconds in the [sample clip](examples/rallies.mp4). What happens to their feet after the shot? ClinicalTennis pairs a freeze-frame and a replay with one thing to try on court. See [setup](AGENTS.md) and [review instructions](SKILL.md) to build a private Chinese dashboard. Never publish a player's build directory.

## License

[Apache-2.0](LICENSE) applies to the code, instructions, docs and example JSON. See [NOTICE](NOTICE) and the separate [media terms](examples/MEDIA.md) for the sample video. No affiliation with SwingVision or OpenAI.
