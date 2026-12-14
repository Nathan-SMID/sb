import { api, sleep, TYPES, relations, byType, cleanId, validId, resolveUser } from "../../utils/FriendKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","notes.json");
export default { name:"allnotes", description:"Lister les notes", usage:"allnotes", category:"friend", cooldown:2, async execute(client,message){ try { const d=JSON.parse(fs.readFileSync(FILE,"utf8")||"{}"); const k=Object.keys(d); return message.channel.send(k.length?"> "+k.map(id=>id+" : "+d[id]).join("\n"):"> Aucune note."); } catch(e){ return message.channel.send("> Aucune note."); } } };
