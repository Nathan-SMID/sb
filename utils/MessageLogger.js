import fs from "fs";
import path from "path";

const LOGS_DIR = path.join(process.cwd(), "logs");

export function logMessageToFile(message) {
  try {
    if (!fs.existsSync(LOGS_DIR)) fs.mkdirSync(LOGS_DIR, { recursive: true });
    const date = new Date();
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const file = path.join(LOGS_DIR, `${yyyy}-${mm}-${dd}.txt`);
    const guild = message.guild?.name || "DM";
    const channel = message.channel.name || "DM";
    const line = `[${date.toISOString()}] [${guild}/#${channel}] ${message.author.tag}: ${message.content.replace(/\n/g, "\\n")}\n`;
    fs.appendFileSync(file, line, "utf8");
  } catch (e) {}
}
