const SCRIPT_URL = "https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh";

const PROTOCOL_GROUPS = {
  xray: [
    { key: "vlpt", label: "Vless-tcp-reality-vision", tag: "vlpt", placeholder: "留空则随机端口" },
    { key: "xhpt", label: "Vless-xhttp-reality-enc", tag: "xhpt", placeholder: "留空则随机端口", checked: true },
    { key: "vxpt", label: "Vless-xhttp-enc", tag: "vxpt", placeholder: "留空则随机端口 (支持CDN优选)" },
    { key: "vwpt", label: "Vless-ws-enc", tag: "vwpt", placeholder: "留空则随机端口 (支持CDN优选，固定隧道必填URL端口)" },
  ],
  singbox: [
    { key: "hypt", label: "Hysteria2", tag: "hypt", placeholder: "留空则随机端口" },
    { key: "tupt", label: "Tuic", tag: "tupt", placeholder: "留空则随机端口" },
    { key: "anpt", label: "AnyTLS", tag: "anpt", placeholder: "留空则随机端口" },
    { key: "arpt", label: "Any-reality", tag: "arpt", placeholder: "留空则随机端口" },
    { key: "sspt", label: "Shadowsocks-2022", tag: "sspt", placeholder: "留空则随机端口" },
  ],
  auto: [
    { key: "sopt", label: "Socks5", tag: "sopt", placeholder: "留空则随机端口" },
    { key: "vmpt", label: "Vmess-ws", tag: "vmpt", placeholder: "留空则随机端口 (支持CDN优选，固定隧道必填URL端口)" },
  ],
};

const BLOCK_OPTIONS = [
  { value: "yt", label: "YouTube" },
  { value: "x", label: "X/Twitter" },
  { value: "fb", label: "Facebook" },
  { value: "tg", label: "Telegram" },
];

const commandForm = document.querySelector("#commandForm");
const commandOutput = document.querySelector("#commandOutput");
const copyStatus = document.querySelector("#copyStatus");

function shellQuote(value) {
  if (value === "") return '""';
  if (/^[A-Za-z0-9_.,:@/%+=-]+$/.test(value)) return value;
  return `'${value.replace(/'/g, "'\"'\"'")}'`;
}

function envAssign(name, value) {
  return `${name}=${shellQuote(value)}`;
}

function createProtocolRow(protocol) {
  const row = document.createElement("label");
  row.className = "protocol-row";
  row.innerHTML = `
    <span class="protocol-name">
      <input type="checkbox" data-protocol="${protocol.key}" ${protocol.checked ? "checked" : ""} />
      <span>${protocol.label}</span>
      <em>${protocol.tag}</em>
    </span>
    <input data-port="${protocol.key}" inputmode="numeric" autocomplete="off" placeholder="${protocol.placeholder}" />
  `;
  return row;
}

function createBlockPill(option) {
  const label = document.createElement("label");
  label.className = "pill-check";
  label.innerHTML = `
    <input type="checkbox" data-block="${option.value}" />
    <span>${option.label}</span>
  `;
  return label;
}

function renderControls() {
  Object.entries(PROTOCOL_GROUPS).forEach(([group, protocols]) => {
    const target = document.querySelector(`#${group}Protocols`);
    protocols.forEach((protocol) => target.appendChild(createProtocolRow(protocol)));
  });
  BLOCK_OPTIONS.forEach((option) => {
    document.querySelector("#blockOptions").appendChild(createBlockPill(option));
  });
}

function readProtocols() {
  return Object.values(PROTOCOL_GROUPS)
    .flat()
    .flatMap((protocol) => {
      const enabled = document.querySelector(`[data-protocol="${protocol.key}"]`).checked;
      if (!enabled) return [];
      const port = document.querySelector(`[data-port="${protocol.key}"]`).value.trim();
      return [envAssign(protocol.key, port)];
    });
}

function readBlocks() {
  const selected = BLOCK_OPTIONS
    .filter((option) => document.querySelector(`[data-block="${option.value}"]`).checked)
    .map((option) => option.value);
  return selected.length ? [envAssign("block", selected.join(","))] : [];
}

function readNamedFields() {
  const fieldIds = [
    "uuid",
    "reym",
    "hyjpt",
    "cdnym",
    "warp",
    "ippz",
    "oap",
    "name",
    "sub",
    "subid",
    "subpt",
    "argo",
    "agn",
    "agk",
    "cfip",
  ];

  return fieldIds.flatMap((id) => {
    const element = document.querySelector(`#${id}`);
    const value = element.value.trim();
    return value ? [envAssign(id, value)] : [];
  });
}

function buildFetcher() {
  const mode = document.querySelector('input[name="fetchMode"]:checked').value;
  if (mode === "wget") {
    return `bash <(wget -qO- ${SCRIPT_URL})`;
  }
  return `bash <(curl -Ls ${SCRIPT_URL})`;
}

function buildCommand() {
  const envParts = [...readBlocks(), ...readProtocols(), ...readNamedFields()];
  return `${envParts.join(" ")} ${buildFetcher()}`.trim();
}

function updateCommand() {
  commandOutput.textContent = buildCommand();
  copyStatus.textContent = "";
}

function resetForm() {
  commandForm.reset();
  Object.values(PROTOCOL_GROUPS)
    .flat()
    .forEach((protocol) => {
      document.querySelector(`[data-protocol="${protocol.key}"]`).checked = Boolean(protocol.checked);
      document.querySelector(`[data-port="${protocol.key}"]`).value = "";
    });
  updateCommand();
}

function generateUuid() {
  const uuidField = document.querySelector("#uuid");
  if (crypto.randomUUID) {
    uuidField.value = crypto.randomUUID();
  } else {
    uuidField.value = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
      const random = (Math.random() * 16) | 0;
      const value = char === "x" ? random : (random & 0x3) | 0x8;
      return value.toString(16);
    });
  }
  updateCommand();
}

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(commandOutput.textContent);
    copyStatus.textContent = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(commandOutput);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "已选中，请手动复制";
  }
}

renderControls();
updateCommand();

document.addEventListener("input", updateCommand);
document.addEventListener("change", updateCommand);
document.querySelector("#copyCommand").addEventListener("click", copyCommand);
document.querySelector("#resetForm").addEventListener("click", resetForm);
document.querySelector("#generateUuid").addEventListener("click", generateUuid);
