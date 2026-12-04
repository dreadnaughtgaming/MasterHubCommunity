'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{EventEmitter}=require('node:events');
const {createMonitor,installMain}=require('../src/update-notifications.cjs');
test('pending updates notify once per version and clear when cancelled',async()=>{
 let pending=null;const notified=[],shown=[];let hidden=0;const m=createMonitor({status:async()=>({current:'0.3.3',pending}),show:v=>shown.push(v),hide:()=>hidden++,notify:async v=>notified.push(v)});
 await m.check();pending='0.3.4';await m.check();await m.check();assert.deepEqual(notified,['0.3.4']);pending=null;await m.check();assert.equal(hidden,2);pending='0.3.5';await m.check();assert.deepEqual(notified,['0.3.4','0.3.5']);m.stop();
});
test('errors do not break monitor and stopped requests never display',async()=>{
 let resolve;const shown=[];const m=createMonitor({status:()=>new Promise(r=>resolve=r),show:v=>shown.push(v),hide:()=>{},notify:async()=>{}});const request=m.check();await m.check();m.stop();resolve({pending:'0.3.4'});await request;assert.equal(shown.length,0);
 const failing=createMonitor({status:async()=>{throw Error('offline');},show:()=>assert.fail(),hide:()=>{},notify:()=>assert.fail()});await failing.check();
});
test('native notification validates sender, deduplicates, and opens Updates on click',()=>{
 let handle,note,focused=0;class Notification extends EventEmitter{static isSupported(){return true;}constructor(o){super();note=this;this.options=o;}show(){this.shown=true;}}
 const win={isDestroyed:()=>false,isMinimized:()=>false,show:()=>{},focus:()=>focused++};installMain({ipcMain:{handle:(_,fn)=>handle=fn},Notification,BrowserWindow:{fromWebContents:()=>win}});
 const sent=[],event={sender:{getURL:()=> 'app://./index.html',isDestroyed:()=>false,send:x=>sent.push(x)}};
 assert.equal(handle({sender:{getURL:()=> 'file:///plugin.html'}},'0.3.4'),false);assert.equal(handle(event,'malformed'),false);assert.equal(handle(event,'0.3.4'),true);assert.equal(handle(event,'0.3.4'),false);note.emit('click');assert.equal(focused,1);assert.deepEqual(sent,['mhc-open-updates']);
});
test('unsupported Windows notifications leave the in-app notification path available',()=>{
 let handle;installMain({ipcMain:{handle:(_,fn)=>handle=fn},Notification:{isSupported:()=>false}});assert.equal(handle({sender:{getURL:()=> 'app://./index.html'}},'0.3.4'),false);
});
