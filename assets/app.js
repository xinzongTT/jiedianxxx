const SCRIPT_URL = "https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh";

const PROTOCOLS = [
  { key: "xhpt", label: "VLESS XHTTP Reality", hint: "直播主推", port: "30250", stable: true },
  { key: "vlpt", label: "VLESS TCP Reality", hint: "低封装", port: "443", stable: true },
  { key: "hypt", label: "Hysteria2", hint: "丢包备用", port: "", stable: true },
  { key: "tupt", label: "TUIC v5", hint: "UDP 备用", port: "" },
  { key: "vxpt", label: "VLESS XHTTP", hint: "无 Reality", port: "" },
  { key: "vwpt", label: "VLESS WS", hint: "WebSocket", port: "" },
  { key: "vmpt", label: "VMess WS", hint: "兼容旧端", port: "" },
  { key: "sspt", label: "Shadowsocks 2022", hint: "轻量", port: "" },
  { key: "sopt", label: "SOCKS5", hint: "内网转发", port: "" },
  { key: "anpt", label: "AnyTLS", hint: "sing-box", port: "" },
  { key: "arpt", label: "AnyTLS Reality", hint: "sing-box", port: "" },
];

const BLOCK_OPTIONS = [
  { value: "yt", label: "YouTube", domains: "youtube.com, googlevideo.com" },
  { value: "x", label: "X / Twitter", domains: "x.com, twitter.com, t.co" },
  { value: "fb", label: "Facebook", domains: "facebook.com, messenger.com" },
  { value: "tg", label: "Telegram", domains: "telegram.org, t.me" },
];

const protocolGrid = document.querySelector("#protocolGrid");
const blockGrid = document.querySelector("#blockGrid");
const commandOutput = document.querySelector("#commandOutput");
const copyStatus = document.querySelector("#copyStatus");
const commandForm = document.querySelector("#commandForm");

function createProtocolControl(protocol) {
  const item = document.createElement("label");
  item.className = "protocol-option";
  item.innerHTML = `
    <span class="option-title">
      <input type="checkbox" data-protocol="${protocol.key}" ${protocol.stable ? "checked" : ""} />
      <span>${protocol.label}</span>
    </span>
    <span class="hint">${protocol.hint}</span>
    <input class="port-input" data-port="${protocol.key}" inputmode="numeric" placeholder="${protocol.port || "随机端口"}" value="${protocol.port}" />
  `;
  return item;
}

function createBlockControl(option) {
  const item = document.createElement("label");
  item.className = "block-option";
  item.innerHTML = `
    <span class="option-title">
      <input type="checkbox" data-block="${option.value}" />
      <span>${option.label}</span>
    </span>
    <span class="hint">${option.domains}</span>
  `;
  return item;
}

function shellQuote(value) {
  if (!value) return "";
  if (/^[A-Za-z0-9_.,:@/%+=-]+$/.test(value)) return value;
  return `'${value.replace(/'/g, "'\"'\"'")}'`;
}

function readProtocols() {
  return PROTOCOLS.flatMap((protocol) => {
    const enabled = document.querySelector(`[data-protocol="${protocol.key}"]`).checked;
    if (!enabled) return [];
    const port = document.querySelector(`[data-port="${protocol.key}"]`).value.trim();
    return [`${protocol.key}=${shellQuote(port || "yes")}`];
  });
}

function readBlocks() {
  const selected = BLOCK_OPTIONS
    .filter((option) => document.querySelector(`[data-block="${option.value}"]`).checked)
    .map((option) => option.value);
  return selected.length ? [`block=${selected.join(",")}`] : [];
}

function readBaseVariables() {
  const fields = ["uuid", "reym", "name", "warp", "subid", "subpt"];
  const values = fields.flatMap((id) => {
    const value = document.querySelector(`#${id}`).value.trim();
    return value ? [`${id}=${shellQuote(value)}`] : [];
  });
  if (document.querySelector("#sub").checked) values.push("sub=yes");
  return values;
}

function buildFetcher() {
  const mode = document.querySelector('input[name="fetchMode"]:checked').value;
  if (mode === "wget") {
    return `bash <(wget -qO- ${SCRIPT_URL})`;
  }
  return `bash <(curl -Ls ${SCRIPT_URL})`;
}

function updateCommand() {
  const envParts = [...readBlocks(), ...readProtocols(), ...readBaseVariables()];
  const command = `${envParts.join(" ")} ${buildFetcher()}`.trim();
  commandOutput.textContent = command;
  copyStatus.textContent = "";
}

async function copyCommand() {
  const command = commandOutput.textContent;
  try {
    await navigator.clipboard.writeText(command);
    copyStatus.textContent = "已复制。";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(commandOutput);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "已选中命令，请手动复制。";
  }
}

function resetForm() {
  commandForm.reset();
  PROTOCOLS.forEach((protocol) => {
    document.querySelector(`[data-protocol="${protocol.key}"]`).checked = Boolean(protocol.stable);
    document.querySelector(`[data-port="${protocol.key}"]`).value = protocol.port;
  });
  updateCommand();
}

function selectStable() {
  PROTOCOLS.forEach((protocol) => {
    document.querySelector(`[data-protocol="${protocol.key}"]`).checked = Boolean(protocol.stable);
  });
  updateCommand();
}

function selectBlockAll() {
  const shouldSelect = BLOCK_OPTIONS.some((option) => !document.querySelector(`[data-block="${option.value}"]`).checked);
  BLOCK_OPTIONS.forEach((option) => {
    document.querySelector(`[data-block="${option.value}"]`).checked = shouldSelect;
  });
  updateCommand();
}

PROTOCOLS.forEach((protocol) => protocolGrid.appendChild(createProtocolControl(protocol)));
BLOCK_OPTIONS.forEach((option) => blockGrid.appendChild(createBlockControl(option)));

document.querySelector("#copyCommand").addEventListener("click", copyCommand);
document.querySelector("#resetForm").addEventListener("click", resetForm);
document.querySelector("#selectStable").addEventListener("click", selectStable);
document.querySelector("#selectBlockAll").addEventListener("click", selectBlockAll);
document.addEventListener("input", updateCommand);
document.addEventListener("change", updateCommand);

updateCommand();
