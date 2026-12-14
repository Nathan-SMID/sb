import { api, sleep, TYPES, relations, byType, cleanId, validId, resolveUser } from "../../utils/FriendKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","notes.json");
export default { name:"delnote", description:"Supprimer une note", usage:"delnote <ID>", category:"friend", cooldown:2, async execute(client,message,args){ try { const d=JSON.parse(fs.readFileSync(FILE,"utf8")||"{}"); const id=cleanId(args[0]); if(!d[id]) return message.channel.send("> Note introuvable."); delete d[id]; fs.writeFileSync(FILE,JSON.stringify(d,null,2)); return message.channel.send("> ✅ Note supprimée."); } catch(e){ return message.channel.send("> ❌ "+e.message); } } };
