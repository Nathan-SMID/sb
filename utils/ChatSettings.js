import fs from "fs";
import path from "path";

const STATE_PATH = path.join(process.cwd(), "data", "chat.json");

const DEFAULTS = {
  antisnipe: { enabled: false, text: "Message supprimé." },
  autocorrect: false,
  autotrad: "off",
  autodeletemsg: { enabled: false, duration: 60, scope: "server" },
  autosend: [],
  flood: [],
  afk_log: false,
};

export function loadChat() {
  try {
    if (!fs.existsSync(STATE_PATH)) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(STATE_PATH, "utf8") || "{}") };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function saveChat(data) {
  const dir = path.dirname(STATE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(data, null, 2), "utf8");
}
