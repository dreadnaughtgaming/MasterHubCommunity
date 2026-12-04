'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{EventEmitter}=require('node:events');
const {install,validExe,values,target}=require('../src/slider-audio.cjs');
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(t,run){
 const g={flagFirstLoad:false,flagImportingConfig:false,currentProfile:1,currentBase64SerialNumber:'base',sliderAlive:[{serialNumber:'unit',parentSerialNumber:'base'}],sliders5List:{unit:{}},volumeControlList:[{name:'System',processId:0,volume:50},{name:'Discord.exe',processId:123,volume:50},{name:'Game.exe',processId:456,volume:50}]};
 for(let i=0;i<5;i++)g.sliders5List.unit[i]={btnFunc:'volume-control',volumeControlProcessId:123};
 const sent=[],legacy=[],mixins=[];let saves=0;const ipc=new EventEmitter();ipc.sendSync=()=>Buffer.from([30,40,50,60,70]);
 const store={getters:g,dispatch:async(name,p)=>{if(name==='getResourcePath')return 'nircmd.exe';if(name==='adjustVolume')legacy.push(p);}};
 const state={store,ipc,app:{mixin:x=>mixins.push(x)},saveProfile:()=>saves++,log:()=>{}};
 const service=install(state,{audio:{list:async()=>g.volumeControlList,set:run|| (async(app,value)=>{sent.push([app,value]);return{matched:1};})},interval:()=>({unref(){}}),clear:()=>{}});t.after(()=>service.dispose());
 ipc.on('replyM005SIoStatus',()=>store.dispatch('adjustVolume',{processId:123,volume:50}));
 function report(v=[30,40,50,60,70]){ipc.emit('replyM005SIoStatus',{}, {result:0,serialNumber:'unit',data:[0,0,...v]});}
 return{g,service,report,sent,legacy,mixins,saves:()=>saves,store,ipc};
}
test('only executable identities and bounded positions are accepted',()=>{
 assert(validExe('Discord.exe'));assert.equal(validExe('system'),false);
 for(const name of ['/123','focused','../foo.exe','C:\\foo.exe','evil\n.exe'])assert.equal(validExe(name),false);
 assert.equal(values(-1),null);assert.equal(values([1,2,3,4,255]),null);assert.equal(values([1,2]),null);
});
test('selection persists name and reboot PID reuse cannot redirect volume',async t=>{
 const f=fixture(t),row=f.g.sliders5List.unit[0];f.service.choose(row,123);assert.equal(f.saves(),1);const saved=JSON.parse(JSON.stringify(row));assert.equal(target(saved),'Discord.exe');
 f.g.volumeControlList=[{name:'Other.exe',processId:123,volume:80},{name:'Discord.exe',processId:999,volume:50}];f.g.sliders5List.unit[0]=saved;f.report();await tick();
 assert.deepEqual(f.sent,[['Discord.exe',30]]);assert.equal(f.legacy.length,0);
});
test('missing app is retained and receives live position when its audio session appears',async t=>{
 const f=fixture(t);f.service.choose(f.g.sliders5List.unit[0],123);f.g.volumeControlList=[];f.report();await tick();assert.equal(f.sent.length,0);
 f.g.volumeControlList=[{name:'Discord.exe',processId:900,volume:50}];await f.service.poll();await tick();assert.deepEqual(f.sent,[['Discord.exe',30]]);
 await f.service.poll();await tick();assert.equal(f.sent.length,1);
 f.g.volumeControlList=[{name:'Discord.exe',processId:901,volume:50}];await f.service.poll();await tick();assert.equal(f.sent.length,2);
});
test('all five live positions synchronize without vendor single-debounce dropping targets',async t=>{
 const f=fixture(t);for(let i=0;i<5;i++){f.g.volumeControlList.push({name:`App${i}.exe`,processId:1000+i,volume:50});f.service.choose(f.g.sliders5List.unit[i],1000+i);}
 f.report();await tick();assert.equal(f.sent.length,5);assert.deepEqual(f.sent.map(x=>x[1]),[30,40,50,60,70]);
});
test('unverified startup reads never modify volume; legacy PID requires explicit selection',async t=>{
 const f=fixture(t);f.service.choose(f.g.sliders5List.unit[0],123);f.service.readPositions();await f.service.poll();await tick();assert.equal(f.sent.length,0);assert.equal(f.service.positions.get('unit').live,false);
 delete f.g.sliders5List.unit[0].communityAudioTarget;f.report();await tick();assert.equal(f.sent.length,0);assert.equal(f.legacy.length,0);
});
test('profile switch before queued command executes cancels old job',async t=>{
 let finish;const f=fixture(t);f.service.choose(f.g.sliders5List.unit[0],123);
 // Change context before the queued job continues.
 f.report();f.g.currentProfile=2;await tick();assert.equal(f.sent.length,0);
});
test('slider settings retain offline target and do not reset to System',t=>{
 const f=fixture(t);const row=f.g.sliders5List.unit[0];f.service.choose(row,123);f.g.volumeControlList=[];
 const component={$options:{computed:{volumeControlProcessId:{get(){return this.currentSlider.volumeControlProcessId||0;},set(v){this.currentSlider.volumeControlProcessId=v;}}},watch:{volumeControlProcessId:{handler(){throw Error('vendor reset');}}}},currentSlider:row};
 f.mixins[0].beforeCreate.call(component);assert.equal(component.$options.computed.volumeControlProcessId.get.call(component),-1);component.$options.watch.volumeControlProcessId.handler();assert.equal(target(row),'Discord.exe');
 assert.match(component.$options.computed.volumeControlList.call(component).at(-1).name,/waiting/);
 component.$options.computed.volumeControlProcessId.set.call(component,0);assert.equal(target(row),'system');
});
test('unrelated volume controls retain original dispatch',async t=>{const f=fixture(t);await f.store.dispatch('adjustVolume',{processId:456,volume:10});assert.equal(f.legacy.length,1);});
test('disconnect discards live positions and malformed driver packets cannot change audio',async t=>{
 const f=fixture(t);f.service.choose(f.g.sliders5List.unit[0],123);f.report();await tick();assert.equal(f.sent.length,1);
 f.ipc.emit('deviceNotFoundHandler',{}, {sn:'unit'});assert.equal(f.service.positions.has('unit'),false);
 f.ipc.emit('replyM005SIoStatus',{}, {serialNumber:'unit',result:0,data:[0,0,255,1,2,3,4]});await tick();assert.equal(f.sent.length,1);assert.equal(f.legacy.length,0);
});
test('new audio session on the same PID and another endpoint is detected',async t=>{const f=fixture(t);f.service.choose(f.g.sliders5List.unit[0],123);f.g.volumeControlList[1].session='first';f.g.volumeControlList[1].device='headset';f.report();await tick();assert.equal(f.sent.length,1);f.g.volumeControlList[1].session='second';await f.service.poll();await tick();assert.equal(f.sent.length,2);});
test('rapid hardware reports coalesce while a volume request is in flight',async t=>{const calls=[];let release;const f=fixture(t,async(app,value)=>{calls.push(value);if(calls.length===1)await new Promise(r=>release=r);return{matched:1};});f.service.choose(f.g.sliders5List.unit[0],123);f.report();await tick();for(let value=31;value<=90;value++)f.report([value,40,50,60,70]);release();await tick();assert.deepEqual(calls,[30,90]);});
test('no matched session does not mark the volume as successfully applied',async t=>{let calls=0;const f=fixture(t,async()=>({matched:++calls===1?0:1}));f.service.choose(f.g.sliders5List.unit[0],123);f.report();await tick();await f.service.poll();await tick();assert.equal(calls,2);});
