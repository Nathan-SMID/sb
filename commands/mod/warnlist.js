import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","warn.json");
export default { name:"warnlist", description:"Liste des avertissements", usage:"warnlist", category:"mod", cooldown:5, async execute(client,message){ try { const d=JSON.parse(fs.readFileSync(FILE,"utf8")||"{}"); const keys=Object.keys(d); return message.channel.send(keys.length?"> "+keys.map(k=>"<@"+k+"> : "+d[k]).join("\n"):"> Aucun warn."); } catch(e){ return message.channel.send("> ❌ "+e.message); } } };
