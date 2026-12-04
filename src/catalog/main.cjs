'use strict';
const https=require('https'),fs=require('fs'),path=require('path');
const {BASE,validateIndex,publish}=require('./core.cjs');const {readJson,atomicWriteSync}=require('../storage.cjs');
function download(url,limit){return new Promise((resolve,reject)=>{if(!url.startsWith(BASE))return reject(Error('Unexpected catalog source'));const req=https.get(url,{headers:{'User-Agent':'MasterHubCommunity'}},res=>{if(res.statusCode!==200){res.resume();return reject(Error('Catalog unavailable (HTTP '+res.statusCode+')'));}let size=0;const parts=[];res.on('data',b=>{size+=b.length;if(size>limit)res.destroy(Error('Catalog download too large'));else parts.push(b);});res.on('error',reject);res.on('end',()=>resolve(Buffer.concat(parts)));});const deadline=setTimeout(()=>req.destroy(Error('Catalog download timed out')),30000);req.on('close',()=>clearTimeout(deadline));req.on('error',reject);});}
function install({app,ipcMain}){const root=path.join(app.getPath('appData'),'MasterHub','community');let catalog=null,checked=0,busy=false;
 ipcMain.handle('mhc-catalog',async(event,cmd={})=>{if(!event.sender.getURL().startsWith('app://'))return{ok:false,error:'Open the manager in MasterHUB'};try{
 if(cmd.type==='list'){if(!catalog||Date.now()-checked>60000){catalog=validateIndex(JSON.parse(await download(BASE+'index.json',2*1024*1024)));checked=Date.now();}return{ok:true,catalog};}
 if(cmd.type!=='install'||!catalog)throw Error('Refresh the catalog first');if(busy)throw Error('Another installation is in progress');const entry=catalog.entries.find(e=>e.id===cmd.id&&e.kind===cmd.kind);if(!entry?.package)throw Error('This entry requires an official download');busy=true;try{
 const bytes=await download(BASE+entry.package,entry.bytes);const dir=path.join(root,entry.kind==='native'?'addons':'streamdeck/plugins');
 // Native add-ons otherwise enable automatically when discovered. Persist disabled state first.
 if(entry.kind==='native'){const f=path.join(root,'addons.json'),config=readJson(f,{disabled:[]});config.disabled=[...new Set([...(config.disabled||[]),entry.id])];atomicWriteSync(f,JSON.stringify(config));}
 publish({entry,bytes,root:dir});return{ok:true,id:entry.id,kind:entry.kind};
 }finally{busy=false;}
 }catch(e){return{ok:false,error:e.message};}});
}
module.exports={download,install};
