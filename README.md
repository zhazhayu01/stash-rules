# Stash 远程规则集

自用、可独立维护的 Stash 分流规则覆写，覆盖 OpenAI / ChatGPT / Codex、Claude、Google（含 Gemini、Antigravity、Flow 等全部 Google AI 服务）和 X（Twitter / Grok / xAI）。规则集动态绑定 [Hawaiine/mihomo-rules](https://github.com/Hawaiine/mihomo-rules)（每日自动聚合 v2fly、Loyalsoldier 与 blackmatrix7 三大上游），并配合 `GEOSITE` 兜底；本仓库仅维护策略结构与自定义直连例外。配合已有的机场订阅使用，不包含节点、订阅地址或密钥。

Windows 的 Clash Verge Rev 用户可使用 [Verge 适配脚本与同步工具](verge/README.md)，复用相同的动态规则集、美国 / 新加坡策略组与 Oasisic 图标。

## 导入 Stash

1. 保留并启用已有的主机场节点订阅配置，使用规则模式。
2. 在 Stash 的「覆写」中添加下方远程地址，并启用。也可点击[一键安装覆写](https://link.stash.ws/install-override/raw.githubusercontent.com/zhazhayu01/stash-rules/main/stash.stoverride)。
3. 启用时填写 Stash 覆写参数：`翻墙机场订阅地址`（`airport_url`，填副机场订阅地址）与 `主机场策略组名称`（`primary_group`，默认 `🔰 选择节点`）。
4. `RS-选择节点` 默认走 `🔰 选择节点`；主机场异常时可在 `RS-选择节点` 一键切到 `RS-翻墙机场`，并在 `RS-翻墙机场` 中选择副机场节点。
5. 在 `RS-美国`、`RS-新加坡` 中分别选择对应地区节点；然后在各服务策略组中选择美国或新加坡。所有新增策略组均配置了图标。
6. 打开相应服务，在 Stash「最近请求」中检查命中的规则和实际出口。

```text
https://raw.githubusercontent.com/zhazhayu01/stash-rules/main/stash.stoverride
```

### 纯规则版（免参数、不带附加机场）

仅提供 `RS-美国`、`RS-新加坡`、`RS-AI服务` 策略组与前 12 条分流规则，不附带副机场订阅、不填参数，也不会接管原配置默认策略组与 `MATCH` 规则。也可点击[一键安装纯规则版](https://link.stash.ws/install-override/raw.githubusercontent.com/zhazhayu01/stash-rules/main/stash-rules-only.stoverride)。

```text
https://raw.githubusercontent.com/zhazhayu01/stash-rules/main/stash-rules-only.stoverride
```

覆写依赖原配置提供节点；原配置没有节点时，请先添加订阅。本文件不是独立的完整代理配置。

`GEOSITE` 数据不随 Stash 分发，首次使用会从 GitHub 按需加载，请确保原配置能正常访问 GitHub。`GEOSITE` 数据的加载由 Stash 管理，与下面自定义规则集的 24 小时更新间隔无关。

## 地区策略组与图标

| 策略组 | 可选出口 |
| --- | --- |
| `RS-选择节点` | 主机场策略组（默认 `🔰 选择节点`）/ `RS-翻墙机场` / `DIRECT` |
| `RS-翻墙机场` | 参数 `airport_url` 副机场订阅中的所有节点 |
| `RS-美国` | 原订阅及副机场中名称匹配美国的节点 |
| `RS-新加坡` | 原订阅及副机场中名称匹配新加坡的节点 |
| `RS-AI服务`（OpenAI、Claude、Google 与 X / Grok） | `RS-美国` / `RS-新加坡`，默认美国 |

`RS-翻墙机场` 仅引用参数订阅 `翻墙机场`，与主机场节点分开展示，方便主备切换；地区组使用 `include-all` 配合 `filter` 筛选原配置及远程代理集中的节点，服务组仅引用两个地区组，不直接列出全部节点。地区组使用手动选择，方便保持稳定出口。更新前已经保存的策略选择，请在重新加载后检查一次。

- 美国匹配中文名称、国旗、`US` / `USA`、`United States` 、常见城市名称以及 `California`（可带数字后缀，例如 `California1`）。
- 新加坡匹配中文名称、国旗、`SG` / `SGP`、`Singapore`、狮城；英文大小写均可。
- 筛选依据是节点名称，不会检测服务器实际位置。命名不符合这些规则时，请调整覆写中的 `filter`；启用前确认地区组有匹配节点，Stash 会将空组按 `DIRECT` 处理。
- 图标统一使用 [Oasisic-Icons 图标目录](https://raw.githubusercontent.com/Hawaiine/Oasisic-Icons/main/config/surge-icon.json) 中的公开 PNG 地址；`RS-选择节点` 与 `RS-翻墙机场` 使用 `System/Proxy/Proxy.png`，`RS-AI服务` 与覆写封面均对应 `GeneralAI`。

## 社区基础分类

| 服务 | 分类 | 出口策略组 | 社区域名列表 |
| --- | --- | --- | --- |
| OpenAI / ChatGPT / Codex | `GEOSITE,openai` | `RS-AI服务` | [openai](https://github.com/v2fly/domain-list-community/blob/master/data/openai) |
| Claude / Claude Code | `GEOSITE,anthropic` | `RS-AI服务` | [anthropic](https://github.com/v2fly/domain-list-community/blob/master/data/anthropic) |
| Google AI（Gemini / Antigravity / Flow 等） | `GEOSITE,google-deepmind` | `RS-AI服务` | [google-deepmind](https://github.com/v2fly/domain-list-community/blob/master/data/google-deepmind) |
| Google 常规服务 | `GEOSITE,google` | `RS-AI服务` | [google](https://github.com/v2fly/domain-list-community/blob/master/data/google) |
| Grok / xAI | `GEOSITE,xai` | `RS-AI服务` | [xai](https://github.com/v2fly/domain-list-community/blob/master/data/xai) |
| X / Twitter | `GEOSITE,twitter` | `RS-AI服务` | [twitter](https://github.com/v2fly/domain-list-community/blob/master/data/twitter) |

分类由 v2fly 社区维护，不需要在本仓库重复列出全部域名。分类名称按上表填写，例如 Claude 对应的是 `anthropic`。

`RS-AI服务` 统一覆盖 OpenAI、Claude、Google（常规服务及全部 Google AI，包括 Gemini、AI Studio、NotebookLM、Jules、Antigravity、Flow / Labs 等）与 X（Twitter / Grok / xAI），确保实际使用时共用同一个稳定出口节点与 Google 账号登录环境。

## 动态规则集与自定义直连

| 规则集 (`rule-providers`) | 用途 | 远程地址 |
| --- | --- | --- |
| `rs-openai` | OpenAI / ChatGPT / Codex 日更规则集 | [Hawaiine/mihomo-rules (`OpenAI.yaml`)](https://raw.githubusercontent.com/Hawaiine/mihomo-rules/main/ruleset/OpenAI/OpenAI.yaml) |
| `rs-claude` | Claude / Anthropic 日更规则集 | [Hawaiine/mihomo-rules (`Anthropic.yaml`)](https://raw.githubusercontent.com/Hawaiine/mihomo-rules/main/ruleset/Anthropic/Anthropic.yaml) |
| `rs-x` | X（Twitter）与 Grok（xAI）日更规则集 | [Hawaiine/mihomo-rules (`X.yaml`)](https://raw.githubusercontent.com/Hawaiine/mihomo-rules/main/ruleset/X/X.yaml) |
| `rs-google-ai` | Google AI（Gemini / Antigravity / Flow 等）日更规则集 | [Hawaiine/mihomo-rules (`GoogleAI.yaml`)](https://raw.githubusercontent.com/Hawaiine/mihomo-rules/main/ruleset/GoogleAI/GoogleAI.yaml) |
| `rs-google` | Google 常规服务日更规则集 | [Hawaiine/mihomo-rules (`Google.yaml`)](https://raw.githubusercontent.com/Hawaiine/mihomo-rules/main/ruleset/Google/Google.yaml) |
| `rs-extra-direct` | 本仓库维护的自定义直连规则，初始为空 | [extra-direct.yaml](rules/extra-direct.yaml) |

所有规则集使用 `classical` + YAML 格式，每 24 小时自动检查更新。`rs-openai`、`rs-claude`、`rs-x`、`rs-google-ai` 与 `rs-google` 统一归入 `RS-AI服务` 出口。

## 日常维护

直接在 GitHub 打开对应文件，点击编辑并提交到 `main`；本地修改也可正常提交推送。已导入的规则集每 24 小时检查更新，急用时在 Stash 手动更新规则集。修改 `stash.stoverride` 后需要更新远程覆写并重新加载配置。

服务漏分流时，将确认过的域名加到对应服务补充文件，继续使用该服务的出口。需要强制直连的目标加到 `extra-direct.yaml`。如果社区后来已覆盖该域名，可以删掉重复补充。

自定义规则示例（将空文件中的 `payload: []` 改为以下形式，替换示例域名）：

```yaml
payload:
  - DOMAIN,api.example.com
  - DOMAIN-SUFFIX,example.org
  - IP-CIDR,192.0.2.0/24,no-resolve
```

- `DOMAIN` 只匹配该域名；`DOMAIN-SUFFIX` 匹配域名本身及其子域名。规则内不要写 `https://`、路径或策略组名称。
- 匹配顺序（Stash 覆写）：额外直连 → 各服务日更规则集 → 服务 `GEOSITE` 分类 → 私有与国内直连（`GEOSITE private/cn`、`GEOIP LAN/CN`）→ 兜底 `RS-选择节点`。Stash 覆写自带局域网与国内直连以及 `MATCH` 兜底，以便在不与原配置 `🔰 选择节点` 重名冲突的前提下完成主副机场一键切换（Verge 扩展脚本仍只插入前 12 条共用规则）。
- 覆写将规则插入原配置前面。若存在其他覆写，请检查合并后的顺序，并注意 Stash 覆写末尾的 `MATCH,RS-选择节点` 会接管剩余默认流量，原配置 `MATCH` 之前的自定义规则不再触发。
- 社区分类和本仓库都未覆盖的验证码、支付、登录组件及第三方工具请求由原配置继续处理。遇到遗漏，请从「最近请求」确认域名后按需补充，避免把整个公共 CDN 分给某个服务。
- 规则决定流量出口，节点本身仍需满足相应服务的地区与网络要求。建议为同一服务保持稳定出口。
- 仓库公开，请勿提交订阅链接、节点密码、Token 或含有凭据的日志。

## 验证与资料

从旧版迁移时，在 Stash 更新远程覆写、重新加载配置，再更新自定义规则集，确保新增的 `GEOSITE` 规则已经生效。

修改后检查 YAML 语法、规则集名称与策略组引用，再更新 Stash，实测网页登录、对话、附件及 X 媒体加载，并查看实际命中结果。基础域名应命中对应 `GEOSITE`，补充域名应命中对应 `RULE-SET`。仓库静态检查不能替代设备上的网络验证。

- [Stash：规则集合](https://stash.wiki/rules/rule-set)
- [Stash：GEOSITE 规则](https://stash.wiki/rules/rule-types#geosite)
- [Stash：覆写配置](https://stash.wiki/configuration/override)
- [Stash：策略组](https://stash.wiki/proxy-protocols/proxy-groups)
- [OpenAI：官方网络域名说明](https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps)
- [Claude：官方网络访问要求](https://code.claude.com/docs/en/network-config)

初始整理日期：2026-11-01。域名会随服务更新，按实际请求持续维护。
