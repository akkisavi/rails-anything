# PortPilot tutorial: shot list

画风：真实 PortPilot 应用截图（浅色主题）放在白色浏览器卡片里，IBM 风格单色界面，统一一束柔和顶光阴影
色板：#F6F6F4、#FFFFFF、#1B1C1E、#63656B、#0E6B5C、#137A48
角色：代码画引导机器人（用户明确要求，仅作右下角讲解叠层，不进入镜头主体）

Deviation, written down on purpose: the huashu rules ban code-drawn robots. The user explicitly asked for an "animated bot explaining things", so lint rule ⑭ stays red for that reason only. The bot is a small presenter overlay. Every shot's subject is still a real PortPilot screen or the user's own code.

One example runs through the whole film: the Python function `textkit.parse_duration` from `samples/textkit_py`.

| 时间段 | 画面里的物 | 它在做什么 | 镜头 | 屏上字 | 做法 |
|---|---|---|---|---|---|
| 0–4 | the Python function parse_duration | cursor slides down its raise lines | 缓推 | | screen 04-unit |
| 4–8 | the unit's workflow strip | six steps tick from record to approved | 拉远 | Prove every change | screen 04-unit |
| 8–13 | the detected stack panel | language row lights up as supported | 缓推 | Read the repo first | screen 02-detect |
| 13–17 | the dependency mapping column | each dependency points to its Ruby match | 横移 | A Ruby match per dependency | screen 02-detect |
| 17–23 | the language counter | count climbs to 11, Python card stamps in | 切 | 11 detected, Python runs | screen 02-detect + in-page counter card |
| 23–27 | the units table | rows sort into waves | 停 | Small units | screen 03-units |
| 27–31 | the headline row | slides into wave 2 under its helpers | 缓推 | Helpers first | screen 03-units |
| 31–35 | the record button and seed | cursor presses Re-record | 停 | Sealed sandbox | screen 05-recording |
| 35–39 | the recorded case rows | real outputs and raises scroll past | 横移 | Each case runs twice | screen 05-recording |
| 39–43 | the agent task brief | markdown header and source appear | 缓推 | A brief for your agent | screen 06-agent-task |
| 43–46 | the JSON half of the brief | the cases array scrolls | 横移 | Markdown and JSON | screen 06-agent-task |
| 46–51 | the Ruby code box | cursor clicks into the code and saves | 缓推 | Paste, then replay | screen 07-implementation |
| 51–55 | the failing diff row | outcome cell flashes red | 快推 | Returns minus one | screen 08-replay-fail |
| 55–58 | the accept-known-diff form | stays untouched while the port is fixed | 拉远 | Fix the port | screen 08-replay-fail |
| 58–64 | the case grid | 11 squares turn green | 拉远 | 11 of 11 pass | screen 09-replay-pass |
| 64–70 | the migration gate card | each check ticks to PASS | 缓推 | Gate: PASS | screen 10-gate |
| 70–74 | the routing switch | switch sits on Shadow | 停 | You approve | screen 11-rollout |
| 74–77 | the rollback button | rollback button pulses | 横移 | One-click rollback | screen 11-rollout |
| 77–83 | the audit log entries | approval and routing entries stack up | 拉远 | Every step audited | screen 12-audit |
