'use strict';
const validVersion=v=>typeof v==='string'&&/^\d+\.\d+\.\d+(?:-test\.\d+)?$/.test(v)&&v.length<80;
function installMain({ipcMain,Notification,BrowserWindow}){
 if(!Notification||!ipcMain.handle)return;
 const seen=new Set(),active=new Set();
 ipcMain.handle('mhc-update-notify',(event,version)=>{
  if(!event.sender.getURL().startsWith('app://')||!validVersion(version)||seen.has(version))return false;
  if(!Notification.isSupported())return false;
  try{const notification=new Notification({title:'MasterHUB Community update ready',body:`Version ${version} has downloaded. Fully exit and reopen MasterHUB to install it.`,silent:true});
   notification.on('click',()=>{const win=BrowserWindow?.fromWebContents(event.sender);if(win&&!win.isDestroyed()){if(win.isMinimized())win.restore();win.show();win.focus();}if(!event.sender.isDestroyed())event.sender.send('mhc-open-updates');});
   notification.on('close',()=>active.delete(notification));notification.on('failed',()=>active.delete(notification));active.add(notification);notification.show();seen.add(version);return true;
  }catch{return false;}
 });
}
function createMonitor({status,show,hide,notify}){const seen=new Set();let busy=false,closed=false;
 return {async check(){if(busy||closed)return;busy=true;try{const s=await status();if(closed)return;if(!validVersion(s.pending)||s.pending===s.current){hide();return;}show(s.pending);if(!seen.has(s.pending)){seen.add(s.pending);await notify(s.pending);}}catch{/* Keep the application usable when the update service is unavailable. */}finally{busy=false;}},stop(){closed=true;hide();}};
}
function installRenderer(state){
 if(typeof document==='undefined'||typeof state.ipc.invoke!=='function')return;
 const ui=require('./community-ui.cjs'),{ipc}=state;let banner=null,version=null,dismissed=null;
 const hide=()=>{banner?.remove();banner=null;version=null;};
 const show=v=>{if(dismissed===v||version===v)return;hide();version=v;
  banner=document.createElement('div');banner.setAttribute('role','status');banner.style.cssText='position:fixed;bottom:64px;left:18px;max-width:340px;z-index:2147483644;padding:14px;background:#1e364c;color:white;border:1px solid #79b4dd;border-radius:10px;font:14px/1.5 Arial;box-shadow:0 6px 24px #0007';
  const message=document.createElement('div');message.textContent=`Update ${v} is ready. Fully exit and reopen MasterHUB to install it.`;banner.appendChild(message);
  for(const [text,click] of [['View update',()=>ui.openUpdates(ipc)],['Dismiss',()=>{dismissed=v;hide();}]]){const b=document.createElement('button');b.textContent=text;b.style.cssText='margin:10px 8px 0 0;padding:6px 10px;cursor:pointer';b.onclick=click;banner.appendChild(b);}document.body.appendChild(banner);
 };
 const monitor=createMonitor({status:()=>ipc.invoke('mhc-update-status'),show,hide:()=>{hide();dismissed=null;},notify:v=>ipc.invoke('mhc-update-notify',v)});
 const open=()=>ui.openUpdates(ipc);ipc.on('mhc-open-updates',open);
 const timer=setInterval(()=>monitor.check(),15000);timer.unref?.();monitor.check();
 const dispose=()=>{clearInterval(timer);monitor.stop();ipc.removeListener('mhc-open-updates',open);window.removeEventListener('beforeunload',dispose);};window.addEventListener('beforeunload',dispose);return dispose;
}
module.exports={validVersion,installMain,createMonitor,installRenderer};
