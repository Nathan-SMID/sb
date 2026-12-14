import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","blacklist.json");
export default { name:"unbl", description:"Retirer de la blacklist", usage:"unbl <@user|id>", category:"mod", cooldown:3, async execute(client,message,args){ try { let d=JSON.parse(fs.readFileSync(FILE,"utf8")||"[]"); const id=args[0]?.replace(/[<@!>]/g,""); d=d.filter(x=>x!==id); fs.writeFileSync(FILE,JSON.stringify(d,null,2)); return message.channel.send("> ✅ Retiré de la blacklist."); } catch(e){ return message.channel.send("> ❌ "+e.message); } } };
