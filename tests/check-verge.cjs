// 使用 Node 内置模块验证脚本，不安装依赖；不接触真实订阅与凭据。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const code = fs.readFileSync(path.join(root, "verge/clash-verge.js"), "utf8");
assert.ok(!code.includes("\r"), "verge/clash-verge.js 必须使用 LF 换行以匹配 GitHub 校验和");
const context = vm.createContext({});
vm.runInContext(code, context, { timeout: 1000 });
const input = {
  proxies: [{ name: "美国 01", type: "socks5", server: "127.0.0.1", port: 1080 }],
  "proxy-groups": [{ name: "机场原分组", type: "select", proxies: ["DIRECT"] }],
  "rule-providers": { original: { type: "inline", behavior: "classical", payload: [] } },
  rules: ["DOMAIN,example.org,DIRECT", "MATCH,机场原分组"],
  dns: { enable: true }, tun: { enable: false }, "mixed-port": 7890,
};
const run = (value) => JSON.parse(JSON.stringify(context.main(JSON.parse(JSON.stringify(value)))));
const result = run(input);
assert.deepEqual(result.proxies, input.proxies);
assert.deepEqual(result.dns, input.dns);
assert.deepEqual(result.tun, input.tun);
assert.equal(result["mixed-port"], 7890);
assert.deepEqual(result["proxy-groups"].at(-1), input["proxy-groups"][0]);
assert.deepEqual(result["rule-providers"].original, input["rule-providers"].original);
assert.deepEqual(result.rules.slice(-2), input.rules);
assert.deepEqual(run(result), result, "重复应用必须保持一致");
const groups = result["proxy-groups"].slice(0, -1);
assert.equal(groups.length, 3);
assert.deepEqual(groups.filter(g => g["include-all"]).map(g => g.name), ["RS-美国", "RS-新加坡"]);
for (const group of groups) {
  assert.match(group.icon, /^https:\/\/raw\.githubusercontent\.com\/Hawaiine\/Oasisic-Icons\//);
  if (group["include-all"]) assert.equal(group["empty-fallback"], "REJECT");
  else assert.deepEqual(group.proxies, ["RS-美国", "RS-新加坡"]);
}
const stash = fs.readFileSync(path.join(root, "stash.stoverride"), "utf8");
const stashRules = [...stash.matchAll(/^  - ((?:RULE-SET|GEOSITE|GEOIP|MATCH),.+)$/gm)].map(m => m[1].trim());
assert.equal(stashRules.length, 17);
assert.deepEqual(result.rules.slice(0, 12), stashRules.slice(0, 12), "与 Stash 的前 12 条规则顺序保持一致");
assert.deepEqual(stashRules.slice(12), [
  "GEOSITE,private,DIRECT",
  "GEOSITE,cn,DIRECT",
  "GEOIP,LAN,DIRECT",
  "GEOIP,CN,DIRECT",
  "MATCH,RS-选择节点",
], "Stash 直连与主机场/副机场兜底规则必须完整");
for (const token of [
  "arguments-version: 1",
  "airport_url:",
  "primary_group:",
  "default: '🔰 选择节点'",
  "url: '${args.airport_url}'",
  "System/Proxy/Proxy.png",
]) {
  assert.ok(stash.includes(token), "Stash 覆写缺少预期配置: " + token);
}
const providerSection = stash.match(/proxy-providers:[\s\S]*?(?=\r?\n(?:#[^\r\n]*\r?\n|\r?\n)*proxy-groups:)/);
assert.ok(providerSection, "Stash 覆写缺少 proxy-providers 段");
assert.doesNotMatch(providerSection[0], /https?:\/\//i, "公开的 stash.stoverride 不得包含明文订阅地址");
assert.match(
  stash,
  /- name: RS-选择节点\r?\n    type: select\r?\n    icon: https:\/\/raw\.githubusercontent\.com\/Hawaiine\/Oasisic-Icons\/main\/icons\/System\/Proxy\/Proxy\.png\r?\n    proxies:\r?\n      - '\$\{args\.primary_group\}'\r?\n      - RS-翻墙机场\r?\n      - DIRECT/,
  "Stash 覆写缺少或错误配置了 RS-选择节点",
);
assert.match(
  stash,
  /- name: RS-翻墙机场\r?\n    type: select\r?\n    icon: https:\/\/raw\.githubusercontent\.com\/Hawaiine\/Oasisic-Icons\/main\/icons\/System\/Proxy\/Proxy\.png\r?\n    use:\r?\n      - 翻墙机场/,
  "Stash 覆写缺少或错误配置了 RS-翻墙机场",
);
assert.ok(stash.includes("name: RS-AI服务"), "Stash 覆写缺少 RS-AI服务");
for (const retired of ["RS-OpenAI", "RS-Claude", "RS-Google", "RS-X"]) {
  assert.ok(!stash.includes(retired), "Stash 覆写不应再包含已合并组: " + retired);
}
for (const group of groups) {
  assert.ok(stash.includes("name: " + group.name));
  assert.ok(stash.includes(group.icon));
  if (group.filter) assert.ok(stash.includes("filter: '" + group.filter + "'"));
}
for (const [name, provider] of Object.entries(result["rule-providers"])) {
  if (name === "original") continue;
  assert.equal(provider.type, "http");
  assert.ok(stash.includes(provider.url));
}

const rulesOnly = fs.readFileSync(path.join(root, "stash-rules-only.stoverride"), "utf8");
const rulesOnlyRules = [...rulesOnly.matchAll(/^  - ((?:RULE-SET|GEOSITE|GEOIP|MATCH),.+)$/gm)].map(m => m[1].trim());
assert.equal(rulesOnlyRules.length, 12, "纯规则版必须仅包含 12 条共用规则");
assert.deepEqual(rulesOnlyRules, result.rules.slice(0, 12), "纯规则版规则顺序必须与共用规则一致");
for (const forbidden of [
  "proxy-providers:",
  "arguments-version:",
  "RS-选择节点",
  "RS-翻墙机场",
  "RS-WocCloud",
  "dns:",
  "zhazhayu.bond",
  "token=",
  "MATCH,",
]) {
  assert.ok(!rulesOnly.includes(forbidden), "纯规则版不应包含: " + forbidden);
}
assert.doesNotMatch(rulesOnly, /\b\d{1,3}(?:\.\d{1,3}){3}\b/, "纯规则版不得包含明文 IP");
for (const group of groups) {
  assert.ok(rulesOnly.includes("name: " + group.name));
  assert.ok(rulesOnly.includes(group.icon));
  if (group.filter) assert.ok(rulesOnly.includes("filter: '" + group.filter + "'"));
}
for (const [name, provider] of Object.entries(result["rule-providers"])) {
  if (name === "original") continue;
  assert.ok(rulesOnly.includes(provider.url), "纯规则版缺少规则集地址: " + provider.url);
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, "verge/manifest.json"), "utf8"));
assert.equal(manifest.sha256, crypto.createHash("sha256").update(code).digest("hex"));
assert.throws(() => context.main(null));
assert.equal(run({})["proxy-groups"].length, 3);
const legacy = JSON.parse(JSON.stringify(result));
legacy["proxy-groups"].push(
  { name: "RS-额外代理", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-Gemini", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-Grok", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-DeepSeek", type: "select", proxies: ["DIRECT", "RS-美国", "RS-新加坡"] },
  { name: "RS-OpenAI", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-Claude", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-Google", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
  { name: "RS-X", type: "select", proxies: ["RS-美国", "RS-新加坡"] },
);
legacy["rule-providers"]["rs-extra-proxy"] = { type: "http", behavior: "classical", url: "https://example.org/extra-proxy.yaml" };
legacy["rule-providers"]["rs-gemini"] = { type: "http", behavior: "classical", url: "https://example.org/gemini.yaml" };
legacy["rule-providers"]["rs-grok"] = { type: "http", behavior: "classical", url: "https://example.org/grok.yaml" };
legacy["rule-providers"]["rs-deepseek"] = { type: "http", behavior: "classical", url: "https://example.org/deepseek.yaml" };
legacy.rules.unshift(
  "RULE-SET,rs-extra-proxy,RS-额外代理",
  "RULE-SET,rs-gemini,RS-Gemini",
  "GEOSITE,google-deepmind,RS-Gemini",
  "RULE-SET,rs-grok,RS-Grok",
  "GEOSITE,xai,RS-Grok",
  "RULE-SET,rs-deepseek,RS-DeepSeek",
  "GEOSITE,deepseek,RS-DeepSeek",
  "RULE-SET,rs-openai,RS-OpenAI",
  "RULE-SET,rs-claude,RS-Claude",
  "RULE-SET,rs-google-ai,RS-Google",
  "RULE-SET,rs-google,RS-Google",
  "GEOSITE,openai,RS-OpenAI",
  "GEOSITE,anthropic,RS-Claude",
  "GEOSITE,google-deepmind,RS-Google",
  "GEOSITE,google,RS-Google",
  "RULE-SET,rs-x,RS-X",
  "GEOSITE,xai,RS-X",
  "GEOSITE,twitter,RS-X",
);
assert.deepEqual(run(legacy), result, "升级时应清理旧版策略组、规则集与规则");
assert.equal(Object.keys(result["rule-providers"]).length - 1, 6);
const nasOverride = fs.readFileSync(path.join(root, "nas-frp.stoverride"), "utf8");
for (const token of [
  "arguments-version: 1",
  "nas_lan_ip:",
  "nas_frp_ip:",
  "home_ssid:",
  "external_group:",
  "default: 'RS-选择节点'",
  "nas.fnos: '${args.nas_lan_ip}'",
  "nas.fnos: '${args.nas_frp_ip}'",
  "event: network-changed",
  "argument: '{\"home_ssid\":${args.home_ssid|json},\"external_group\":${args.external_group|json}}'",
  "https://raw.githubusercontent.com/zhazhayu01/stash-rules/main/scripts/nas-ssid-switch.js",
  "- DOMAIN,nas.fnos,RS-NAS",
]) {
  assert.ok(nasOverride.includes(token), "NAS 覆写缺少预期配置: " + token);
}
for (const [label, yaml] of [["stash.stoverride", stash], ["nas-frp.stoverride", nasOverride]]) {
  assert.doesNotMatch(
    yaml,
    /^\s*['"]?[^:\r\n#]*\$\{args\.[^:\r\n]*:/m,
    label + " 的 YAML 键名不得包含 ${args.*} 参数引用",
  );
  assert.doesNotMatch(
    yaml,
    /^(?:name|desc|category|icon):.*\$\{args\./m,
    label + " 的元信息字段不得包含 ${args.*} 参数引用",
  );
}
assert.doesNotMatch(nasOverride, /\b\d{1,3}(?:\.\d{1,3}){3}\b/, "公开的 nas-frp.stoverride 不得包含明文 IP");

const nasScript = fs.readFileSync(path.join(root, "scripts/nas-ssid-switch.js"), "utf8");
assert.ok(!nasScript.includes("\r"), "scripts/nas-ssid-switch.js 必须使用 LF 换行");

async function runNasScript(argumentObj, eventData) {
  const calls = [];
  const logs = [];
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("nas-ssid-switch.js 未调用 $done()")), 1000);
    const scriptCtx = vm.createContext({
      $argument: JSON.stringify(argumentObj),
      $event: { name: "network-changed", data: eventData },
      console: { log: (msg) => logs.push(String(msg)) },
      $httpAPI: async (method, apiPath, body) => {
        calls.push(JSON.parse(JSON.stringify({ method, apiPath, body })));
        return {};
      },
      $done: () => {
        clearTimeout(timer);
        resolve();
      },
    });
    try {
      vm.runInContext(nasScript, scriptCtx, { timeout: 1000 });
    } catch (err) {
      clearTimeout(timer);
      reject(err);
    }
  });
  assert.equal(logs.some((line) => line.includes("error:")), false, "脚本执行不应报错: " + logs.join("; "));
  assert.equal(calls.length, 1);
  return calls[0];
}

(async () => {
  const cases = [
    [{ home_ssid: "HomeWiFi", external_group: "RS-选择节点" }, { interface: "wifi", ssid: "HomeWiFi" }, "DIRECT"],
    [{ home_ssid: "HomeWiFi, HomeWiFi_5G", external_group: "RS-选择节点" }, { interface: "wifi", ssid: "HomeWiFi_5G" }, "DIRECT"],
    [{ home_ssid: "HomeWiFi", external_group: "RS-选择节点" }, { interface: "wifi", ssid: "OfficeWiFi" }, "RS-选择节点"],
    [{ home_ssid: "HomeWiFi", external_group: "RS-选择节点" }, { interface: "cellular", ssid: "" }, "RS-选择节点"],
  ];
  for (const [argObj, evData, expectedTarget] of cases) {
    const call = await runNasScript(argObj, evData);
    assert.equal(call.method, "PUT");
    assert.equal(call.apiPath, "/proxies/" + encodeURIComponent("RS-NAS"));
    assert.deepEqual(call.body, { name: expectedTarget });
  }
  console.log("PASS：原配置保留、重复应用、旧版清理、地区限制、图标、12 条共用规则、6 份远程规则集、Stash 参数与 NAS 事件脚本校验和");
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
