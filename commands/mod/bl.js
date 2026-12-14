import { confirmMass, bulk, resolveMember, resolveRole, resolveChannel } from "../../utils/ModKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","blacklist.json");
function load(){try{return JSON.parse(fs.readFileSync(FILE,"utf8")||"[]");}catch(e){return [];}}
function save(d){fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE,JSON.stringify(d,null,2));}
export default { name:"bl", description:"Blacklister et bannir partout", usage:"bl <id>", category:"mod", cooldown:10, async execute(client,message,args){ const id=args[0]?.replace(/[<@!>]/g,""); if(!id||!/^\d{15,20}$/.test(id)) return message.channel.send("> Usage: bl <id>"); const d=load(); if(!d.includes(id)) d.push(id); save(d); let n=0; for(const g of client.guilds.cache.values()){ try{ await g.members.ban(id,{reason:"blacklist"}); n++; }catch(e){} } return message.channel.send("> ✅ Blacklisté, banni de "+n+" serveurs."); } };
