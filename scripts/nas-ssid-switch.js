// 根据当前 Wi-Fi SSID 自动切换 RS-NAS 策略组出口：
// 连接家里 Wi-Fi 时切到 DIRECT（走 hosts 内网 IP），否则切到外网策略组（走 proxy-hosts 的 FRP 公网 IP）。
(async () => {
  try {
    const rawArg = typeof $argument === "string" ? $argument.trim() : "";
    const cfg = rawArg ? JSON.parse(rawArg) : {};
    const group = String(cfg.group || "RS-NAS");
    const externalGroup = String(cfg.external_group || "RS-选择节点");
    const homeSsids = String(cfg.home_ssid || "")
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const data = ($event && $event.data) || {};
    const iface = String(data.interface || "");
    const ssid = typeof data.ssid === "string" ? data.ssid.trim() : "";
    const isHome = iface === "wifi" && ssid !== "" && homeSsids.includes(ssid);
    const target = isHome ? "DIRECT" : externalGroup;

    await $httpAPI("PUT", "/proxies/" + encodeURIComponent(group), { name: target });
    console.log(`[nas-ssid-switch] interface=${iface} ssid=${ssid || "(none)"} -> ${group}=${target}`);
  } catch (err) {
    console.log(`[nas-ssid-switch] error: ${err && err.message ? err.message : String(err)}`);
  } finally {
    $done();
  }
})();
