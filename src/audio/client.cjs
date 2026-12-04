'use strict';
const path=require('path'),{spawn}=require('child_process');
class AudioClient{
 constructor({launch=spawn,now=Date.now,timeout=15000}={}){this.launch=launch;this.now=now;this.timeout=timeout;this.pending=new Map();this.sequence=0;this.child=null;this.retryAt=0;this.closed=false;}
 start(){if(this.closed)throw Error('Audio service is closed');if(this.child)return;if(this.now()<this.retryAt)throw Error('Windows audio service is restarting; try again shortly');
 const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
 const child=this.launch(exe,['-NoLogo','-NoProfile','-NonInteractive','-Mta','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'worker.ps1')],{windowsHide:true,stdio:['pipe','pipe','pipe']});this.child=child;let buffer='',error='';
 child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stderr.on('data',s=>{error=(error+s).slice(-2000);});
 const failed=e=>{if(this.child!==child)return;this.child=null;this.retryAt=this.now()+5000;for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(e);}this.pending.clear();child.kill();};
 child.stdout.on('data',s=>{buffer+=s;if(buffer.length>2*1024*1024)return failed(Error('Invalid Windows audio response'));let i;while((i=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,i).trim();buffer=buffer.slice(i+1);if(!line)continue;let msg;try{msg=JSON.parse(line);}catch{return failed(Error('Invalid Windows audio response'));}const p=this.pending.get(msg.id);if(!p)continue;this.pending.delete(msg.id);clearTimeout(p.timer);if(msg.ok)p.resolve(msg.result);else p.reject(Error(msg.error||'Windows audio operation failed'));}});
 child.on('error',e=>failed(e));child.on('exit',()=>failed(Error(error.trim()||'Windows audio service stopped')));child.stdin.on('error',e=>failed(e));this.fail=failed;
 }
 request(command){return new Promise((resolve,reject)=>{try{this.start();const id=++this.sequence,timer=setTimeout(()=>this.fail(Error('Windows audio service timed out')),this.timeout);this.pending.set(id,{resolve,reject,timer});this.child.stdin.write(JSON.stringify({...command,id})+'\n');}catch(e){reject(e);}});}
 list(){return this.request({type:'list'}).then(r=>r.sessions||[]);}
 set(target,value){if(!Number.isFinite(value)||value<0||value>100)return Promise.reject(Error('Invalid volume'));return this.request({type:'set',target,value});}
 dispose(){this.closed=true;if(this.child)this.fail(Error('Audio service closed'));}
}
module.exports={AudioClient};
