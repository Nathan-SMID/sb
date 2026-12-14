import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","lockname.json");
function load(){try{return JSON.parse(fs.readFileSync(FILE,"utf8")||"{}");}catch(e){return {};}}
function save(d){fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE,JSON.stringify(d,null,2));}
export default { name:"lockname", description:"Verrouiller un pseudo", usage:"lockname <@user> [pseudo] | off <@user> | list", category:"mod", cooldown:3, async execute(client,message,args){ const d=load(); const sub=args[0]; if(sub==="list") return message.channel.send(Object.keys(d).length?"> "+Object.keys(d).map(k=>"<@"+k+"> → "+d[k]).join("\n"):"> Aucun."); const id=(args[1]||"").replace(/[<@!>]/g,""); if(!id) return message.channel.send("> Mentionne un membre."); if(sub==="off"){delete d[id];save(d);return message.channel.send("> ✅ Déverrouillé.");} const name=args.slice(2).join(" ")||"<locked>"; d[id]=name; save(d); try{const m=await message.guild.members.fetch(id);await m.setNickname(name);}catch(e){} return message.channel.send("> ✅ Verrouillé: "+name); } };
