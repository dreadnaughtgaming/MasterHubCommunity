'use strict';
const {execFile}=require('child_process');
const {floatingPanel}=require('./panels.cjs');
const REPORT='replyM005SIoStatus';
const validExe=name=>typeof name==='string'&&name.length<=260&&/^[^\\/:*?"<>|\x00-\x1f]+\.exe$/i.test(name);
function target(row){if(row?.communityAudioTarget==='system')return 'system';if(validExe(row?.communityAudioTarget))return row.communityAudioTarget;return null;}
function values(data){if(!data)return null;const a=Array.from({length:5},(_,i)=>data[i]);return a.every(x=>Number.isInteger(x)&&x>=0&&x<=100)?a:null;}
function command(app,value){if(!Number.isFinite(value)||value<0||value>100)throw Error('Invalid slider value');if(app==='system')return ['setsysvolume',String(Math.round(value/100*65535))];if(!validExe(app))throw Error('Choose an application again');return ['setappvolume',app,String(value/100)];}
const runDefault=(exe,args)=>new Promise((resolve,reject)=>execFile(exe,args,{windowsHide:true,timeout:5000},error=>error?reject(error):resolve()));
function install(state,{run=runDefault,interval=setInterval,clear=clearInterval}={}){
 const {store,ipc,app}=state;if(!app?.mixin||!store?.dispatch||!ipc?.emit)return null;
 const positions=new Map(),pending=new Map(),lastApplied=new Map();let draining=false,depth=0,stopped=false,panel=null,polling=false;
 const dispatch=store.dispatch,emit=ipc.emit;
 const ready=()=>!store.getters.flagFirstLoad&&!store.getters.flagImportingConfig&&!!store.getters.currentProfile;
 const context=()=>JSON.stringify([store.getters.currentBase64SerialNumber,store.getters.currentProfile]);
 const active=serial=>(store.getters.sliderAlive||[]).some(d=>d.serialNumber===serial&&(!d.parentSerialNumber||d.parentSerialNumber===store.getters.currentBase64SerialNumber));
 const rowAt=(serial,index)=>store.getters.sliders5List?.[serial]?.[index];
 const sessions=()=>store.getters.volumeControlList||[];
 const matching=t=>sessions().filter(x=>validExe(x.name)&&x.name.toLowerCase()===t.toLowerCase());
 function save(){try{Promise.resolve(state.saveProfile()).catch(()=>state.log('Slider assignment could not be saved.'));}catch{state.log('Slider assignment could not be saved.');}}
 function choose(row,pid){
  if(!row||!ready())return;
  const found=sessions().find(x=>x.processId===pid);
  if(pid===0){row.communityAudioTarget='system';row.volumeControlProcessId=0;}
  else if(found&&validExe(found.name)){row.communityAudioTarget=found.name;row.volumeControlProcessId=pid;}
  else return;
  save();lastApplied.clear();
 }
 // Vue options are adjusted before its computed properties and watchers are installed.
 // Only the slider settings component is changed; knobs and keypad controls retain their behavior.
 app.mixin({beforeCreate(){const opts=this.$options,c=opts.computed?.volumeControlProcessId;
  if(!c||typeof c.get!=='function'||!c.get.toString().includes('this.currentSlider.volumeControlProcessId'))return;
  opts.computed={...opts.computed,volumeControlList(){const list=sessions(),r=this.currentSlider,t=target(r);if(t==='system'||t&&matching(t).length)return list;return [...list,{processId:-1,name:t?`${t} (waiting for audio)`:'Reselect application — old PID binding',volume:0,mute:0}];},volumeControlProcessId:{get(){const r=this.currentSlider,t=target(r);return t==='system'?0:t?(matching(t)[0]?.processId??-1):-1;},set(pid){choose(this.currentSlider,pid);}}};
  opts.watch={...opts.watch,volumeControlProcessId:{handler(){}}};
 }});
 function enqueue(serial,index,value){
  const row=rowAt(serial,index),t=target(row);if(!ready()||!active(serial)||row?.btnFunc!=='volume-control'||!t)return;
  const ids=t==='system'?'system':matching(t).map(x=>x.processId).sort().join(',');if(!ids)return;
  const key=serial+':'+index,stamp=JSON.stringify([context(),t,value,ids]);if(lastApplied.get(key)===stamp)return;
  pending.set(key,{serial,index,value,t,ctx:context(),stamp,row});drain();
 }
 function valid(job){return !stopped&&ready()&&context()===job.ctx&&active(job.serial)&&rowAt(job.serial,job.index)===job.row&&job.row.btnFunc==='volume-control'&&target(job.row)===job.t;}
 async function drain(){if(draining)return;draining=true;try{while(pending.size&&!stopped){const [key,job]=pending.entries().next().value;pending.delete(key);try{
   const exe=await dispatch.call(store,'getResourcePath','nircmd.exe');if(!valid(job))continue;
   await run(exe,command(job.t,job.value));if(valid(job))lastApplied.set(key,job.stamp);
  }catch{state.log('Slider audio command failed; the target was preserved.');}}}finally{draining=false;}}
 function dispatchWrapped(type,payload,...args){const name=typeof type==='object'?type.type:type;if(depth&&name==='adjustVolume')return Promise.resolve();return dispatch.call(this,type,payload,...args);}
 store.dispatch=dispatchWrapped;
 function hardware(channel,...args){if(channel==='deviceNotFoundHandler'){positions.delete(args[1]?.sn);for(const key of lastApplied.keys())if(key.startsWith(args[1]?.sn+':'))lastApplied.delete(key);}if(channel!==REPORT)return emit.call(this,channel,...args);
  const packet=args[1],v=packet?.result===0&&packet.data?.length>=7?values(Array.from(packet.data).slice(2,7)):null;
  // Suppress the vendor PID command even for a malformed report. It must never fall back to System.
  depth++;try{return emit.call(this,channel,...args);}finally{depth--;if(v&&active(packet.serialNumber)){
   positions.set(packet.serialNumber,{values:v,live:true,time:Date.now(),ctx:context()});
   v.forEach((value,index)=>enqueue(packet.serialNumber,index,value));
  }}
 }
 ipc.emit=hardware;
 async function poll(){if(polling||stopped||!ready())return;polling=true;try{
  await dispatch.call(store,'getVolume');
  readPositions();
  for(const [serial,p]of positions){if(!active(serial)||p.ctx!==context()){positions.delete(serial);continue;}if(p.live)p.values.forEach((v,i)=>enqueue(serial,i,v));}
 }catch{state.log('Audio applications could not be refreshed. Assignments are retained.');}finally{polling=false;}}
 // Driver reads are displayed only: the vendor IPC drops the native return code,
 // so a zero-filled response cannot safely authorize setting all audio to zero.
 function readPositions(){for(const device of store.getters.sliderAlive||[]){const serial=device.serialNumber;if(!active(serial))continue;try{const v=values(ipc.sendSync('Get_Slider_Value_CM_M0',serial));if(v&&!positions.get(serial)?.live)positions.set(serial,{values:v,live:false,time:Date.now(),ctx:context()});}catch{state.log('Slider position read unavailable. Move a slider to request a live report.');}}}
 function open(){if(panel){panel.scrollIntoView();return;}panel=floatingPanel('slider-audio','Slider audio');const p=panel;
  const add=(tag,text,parent=p)=>{const e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e;};
  add('h2','Persistent application targets');add('p','Choose each application once here or in the normal slider settings. Targets use executable names and survive restarts. Multiple instances with the same executable share this control.');
  add('p','Driver readings may be cached. A live hardware report confirms all five positions and synchronizes their assigned audio targets. Until then, saved Windows volume is left alone.');
  const refresh=add('button','Refresh apps and read positions'),body=add('div',''),close=add('button','Close');
  function render(){body.replaceChildren();if(!ready()){add('p','Waiting for the profile to load…',body);return;}
   for(const device of store.getters.sliderAlive||[]){const serial=device.serialNumber;if(!active(serial))continue;add('h3','Slider module '+serial.slice(-8),body);
    for(let i=0;i<5;i++){const row=rowAt(serial,i);if(!row)continue;const line=add('div','',body);line.style.cssText='padding:10px 0;border-top:1px solid #42536a';add('strong','Slider '+(i+1),line);
     if(row.btnFunc!=='volume-control'){add('p','Assign the Windows volume-control function to this slider first.',line);continue;}
     const t=target(row),select=add('select','',line);select.setAttribute('aria-label','Application for slider '+(i+1));
     const options=[['','Choose application…'],['system','System volume']];for(const s of sessions())if(validExe(s.name)&&!options.some(([v])=>v.toLowerCase()===s.name.toLowerCase()))options.push([s.name,s.name]);if(t&&t!=='system'&&!options.some(([v])=>v.toLowerCase()===t.toLowerCase()))options.push([t,t+' (waiting for audio)']);
     for(const [value,name]of options){const o=add('option',name,select);o.value=value;}select.value=t||'';
     select.onchange=()=>{if(!ready()||rowAt(serial,i)!==row)return;if(select.value==='system')choose(row,0);else{const s=matching(select.value)[0];if(s)choose(row,s.processId);}render();};
     const pos=positions.get(serial),known=pos?.ctx===context()&&Date.now()-pos.time<300000;
     add('p',known?`${pos.live?'Last live position':'Driver reading (unverified)'}: ${pos.values[i]}%`:'Position unknown — move a slider or read positions.',line);
     const audio=t==='system'?sessions().find(s=>s.processId===0):t?matching(t)[0]:null;
     add('p',audio?`Windows volume: ${audio.volume}%${audio.mute?' (muted)':''}`:t?'Waiting for the application to create an audio session.':'Old PID assignments need selecting once again.',line);
    }
   }
  }
  refresh.onclick=async()=>{refresh.disabled=true;await poll();readPositions();render();refresh.disabled=false;};
  const uiTimer=interval(()=>{if(!p.contains(document.activeElement)||document.activeElement?.tagName!=='SELECT')render();},2000);
  const remove=p.remove.bind(p);p.remove=()=>{clear(uiTimer);panel=null;remove();};close.onclick=()=>p.remove();readPositions();render();poll();
 }
 const timer=interval(poll,5000);timer?.unref?.();
 require('./community-ui.cjs').register('Slider audio',open);
 return{choose,readPositions,poll,positions,dispose(){stopped=true;clear(timer);pending.clear();panel?.remove();if(ipc.emit===hardware)ipc.emit=emit;if(store.dispatch===dispatchWrapped)store.dispatch=dispatch;}};
}
module.exports={install,validExe,target,values,command};
