'use strict';
const fs=require('fs'),path=require('path');const {floatingPanel}=require('../panels.cjs');const {readJson,atomicWriteSync}=require('../storage.cjs');
let panel=null;
function open(state){if(panel){panel.scrollIntoView();return;}const p=floatingPanel('addon-manager','Add-on Manager');panel=p;let tab='installed',catalog=null,query='',busy=false,snapshot={plugins:[],instances:[]};
 const el=(tag,text,parent=p)=>{const x=document.createElement(tag);x.textContent=text;parent.appendChild(x);return x;};
 const button=(label,fn,parent=p)=>{const b=el('button',label,parent);b.onclick=()=>task(fn);return b;};
 el('h2','Add-ons');const nav=el('div',''),status=el('p','');status.setAttribute('aria-live','polite');
 button('Installed',()=>{tab='installed';return refresh();},nav);button('Browse',async()=>{tab='browse';await browse();},nav);button('Close',()=>p.remove(),nav);
 const search=el('input');search.placeholder='Search add-ons';search.setAttribute('aria-label','Search add-ons');search.oninput=()=>{query=search.value.toLowerCase();render();};const body=el('div','');
 async function task(fn){if(busy)return;busy=true;p.setAttribute('aria-busy','true');status.textContent='Working…';try{await fn();if(panel===p)status.textContent='';}catch(e){if(panel===p)status.textContent=e.message;}finally{busy=false;p.setAttribute('aria-busy','false');}}
 async function sd(cmd){const r=await state.ipc.invoke('dng-sd-command',cmd);if(!r.ok)throw Error(r.error);snapshot=r.snapshot||snapshot;return r;}
 async function refresh(){state.reloadAddons();await sd({type:'list'});render();}
 async function browse(){const r=await state.ipc.invoke('mhc-catalog',{type:'list'});if(!r.ok)throw Error(r.error);catalog=r.catalog;await sd({type:'list'});render();}
 const matches=x=>(x.name+' '+(x.description||'')+' '+(x.kind||'')).toLowerCase().includes(query);
 function nativeConfig(id,enabled){const f=path.join(state.root,'addons.json'),c=readJson(f,{disabled:[]});c.disabled=enabled?(c.disabled||[]).filter(x=>x!==id):[...new Set([...(c.disabled||[]),id])];atomicWriteSync(f,JSON.stringify(c));state.reloadAddons();}
 function settings(a){const win=floatingPanel('settings-'+a.id,a.name+' settings');el('p','Advanced settings as JSON. Saving reloads native add-ons.',win);const text=el('textarea','',win);text.style.cssText='width:95%;height:220px';const file=path.join(state.root,'settings-'+a.id+'.json');text.value=JSON.stringify(readJson(file,{}),null,2);const error=el('p','',win);const save=el('button','Save',win);save.onclick=()=>{try{const value=JSON.parse(text.value);if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Use a JSON object');atomicWriteSync(file,JSON.stringify(value,null,2));state.reloadAddons();win.remove();render();}catch(e){error.textContent=e.message;}};const close=el('button','Close',win);close.onclick=()=>win.remove();}
 function render(){if(panel!==p)return;body.replaceChildren();
  if(tab==='installed'){
   button('Refresh status',refresh,body);button('Import Stream Deck folder',async()=>{await sd({type:'import'});await refresh();},body);
   button('Native actions / settings',()=>state.openNativeAddons(),body);button('Stream Deck actions / settings',()=>state.openStreamDeck(),body);
   el('p','Disabling keeps settings. Uninstall requires disabling first and moves plugin files to an uninstalled folder; settings and button instances stay available for reinstall.',body);
   for(const a of state.addons.filter(matches)){const row=el('div','',body);row.style.cssText='padding:12px 0;border-top:1px solid #456';el('strong',a.name,row);el('p',`Native · ${a.version} · ${a.error|| (a.enabled?'Enabled':'Disabled')}`,row);
    button(a.enabled?'Disable':'Enable',()=>{nativeConfig(a.id,!a.enabled);render();},row);
    button('Actions',()=>state.openNativeAddons(),row);button('Settings',()=>settings(a),row);
    if(!a.enabled)button('Uninstall',async()=>{if(!confirm('Uninstall '+a.name+'? Settings will be kept.'))return;const f=path.join(state.root,'addons.json'),c=readJson(f,{disabled:[]});c.removed=[...new Set([...(c.removed||[]),a.id])];atomicWriteSync(f,JSON.stringify(c));const trash=path.join(state.root,'uninstalled');fs.mkdirSync(trash,{recursive:true});fs.renameSync(path.join(state.addonRoot,a.id),path.join(trash,a.id+'-'+Date.now()));await refresh();},row);
   }
   for(const a of snapshot.plugins.filter(matches)){const row=el('div','',body);row.style.cssText='padding:12px 0;border-top:1px solid #456';el('strong',a.name,row);el('p',`Stream Deck · ${a.version} · ${a.status}${a.node?' · Node.js '+a.node:''}`,row);
    button(a.enabled?'Disable':'Enable',async()=>{await sd({type:a.enabled?'disable':'enable',uuid:a.uuid});render();},row);
    button('Actions / settings',()=>state.openStreamDeck(),row);
    if(a.enabled)button('Restart',async()=>{await sd({type:'restart',uuid:a.uuid});render();},row);
    else button('Uninstall',async()=>{if(!confirm('Uninstall '+a.name+'? Settings and instances will be kept.'))return;await sd({type:'uninstall',uuid:a.uuid});render();},row);
   }
   if(!state.addons.length&&!snapshot.plugins.length)el('p','No add-ons installed. Open Browse to get started.',body);
  }else{
   button('Refresh catalog',browse,body);el('p','Packages install disabled. Enable them from Installed when you are ready. Compatibility labels describe our verification, not a guarantee.',body);
   for(const entry of (catalog?.entries||[]).filter(matches)){const row=el('div','',body);row.style.cssText='padding:12px 0;border-top:1px solid #456';el('strong',entry.name,row);el('p',`${entry.kind==='native'?'Native':'Stream Deck'} · ${entry.version} · ${entry.compatibility}`,row);el('p',entry.description,row);if(entry.notes)el('p',entry.notes,row);
    const installed=entry.kind==='native'?state.addons.some(a=>a.id===entry.id):snapshot.plugins.some(a=>a.uuid===entry.id);
    if(installed)el('p','Installed',row);else if(entry.package)button('Install',async()=>{const r=await state.ipc.invoke('mhc-catalog',{type:'install',id:entry.id,kind:entry.kind});if(!r.ok)throw Error(r.error);tab='installed';await refresh();},row);
    if(entry.source)button('Official source',()=>require('electron').shell.openExternal(entry.source),row);
   }
  }
 }
 const listener=(_event,next)=>{const changed=JSON.stringify(snapshot.plugins)!==JSON.stringify(next.plugins);snapshot=next;if(changed&&!busy&&tab==='installed')render();};state.ipc.on('dng-sd-update',listener);
 const remove=p.remove.bind(p);p.remove=()=>{state.ipc.removeListener('dng-sd-update',listener);panel=null;remove();};task(refresh);
}
module.exports={open};
