import { api, sleep, TYPES, relations, byType, cleanId, validId, resolveUser } from "../../utils/FriendKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","notes.json");
function load(){try{return JSON.parse(fs.readFileSync(FILE,"utf8")||"{}");}catch(e){return {};}}
function save(d){fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE,JSON.stringify(d,null,2));}
export default { name:"addnote", description:"Ajouter une note", usage:"addnote <ID> <note>", category:"friend", cooldown:2, async execute(client,message,args){ const id=cleanId(args[0]); const note=args.slice(1).join(" "); if(!validId(id)||!note) return message.channel.send("> Usage: addnote <ID> <note>"); const d=load(); d[id]=note; save(d); return message.channel.send("> ✅ Note enregistrée pour "+id); } };
