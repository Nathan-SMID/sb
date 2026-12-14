import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","warn.json");
export default { name:"unwarn", description:"Retirer un avertissement", usage:"unwarn <@user>", category:"mod", cooldown:3, async execute(client,message,args){ try { const d=JSON.parse(fs.readFileSync(FILE,"utf8")||"{}"); const id=args[0]?.replace(/[<@!>]/g,""); if(!d[id]) return message.channel.send("> Aucun warn."); if(d[id]<=1) delete d[id]; else d[id]--; fs.writeFileSync(FILE,JSON.stringify(d,null,2)); return message.channel.send("> ✅ Warn retiré."); } catch(e){ return message.channel.send("> ❌ "+e.message); } } };
