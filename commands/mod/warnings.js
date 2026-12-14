import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","warn.json");
export default { name:"warnings", description:"Voir les avertissements", usage:"warnings <@user>", category:"mod", cooldown:3, async execute(client,message,args){ try { const d=JSON.parse(fs.readFileSync(FILE,"utf8")||"{}"); const id=args[0]?.replace(/[<@!>]/g,"")||message.author.id; return message.channel.send("> <@"+id+"> : **"+(d[id]||0)+"** warn(s)."); } catch(e){ return message.channel.send("> ❌ "+e.message); } } };
