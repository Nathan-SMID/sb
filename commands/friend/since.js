import { api, sleep, TYPES, relations, byType, cleanId, validId, resolveUser } from "../../utils/FriendKit.js";
import fs from "fs"; import path from "path";
const FILE=path.join(process.cwd(),"data","friendsince.json");
function load(){try{return JSON.parse(fs.readFileSync(FILE,"utf8")||"{}");}catch(e){return {};}}
export default { name:"since", description:"Durée d'amitié", usage:"since <@user|id|pseudo>", category:"friend", cooldown:3, async execute(client,message,args){ const q=cleanId(args[0]); const id=validId(q)?q:null; const d=load(); const ts=id&&d[id]; if(!ts){ d[id||q]=Date.now(); fs.mkdirSync(path.dirname(FILE),{recursive:true}); fs.writeFileSync(FILE,JSON.stringify(d,null,2)); return message.channel.send("> Amitié enregistrée à partir de maintenant (aucune date historique)."); } const days=Math.floor((Date.now()-ts)/86400000); return message.channel.send("> Amis depuis **"+days+" jour(s)**."); } };
