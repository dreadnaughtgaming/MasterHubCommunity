'use strict';
// Bootstrap 2 creates a fallback updater tray before loading the runtime. Capture
// both menus as their async initialization completes; retain the vendor tray.
function install({Tray,Menu},defer=setImmediate){
 if(!Tray?.prototype||!Menu?.buildFromTemplate)return;
 const proto=Tray.prototype;if(proto.__mhcUnifiedTray)return;proto.__mhcUnifiedTray=true;
 const tooltip=proto.setToolTip,context=proto.setContextMenu,destroy=proto.destroy;
 if(!tooltip||!context||!destroy)return;
 const records=new Map();let vendor=null,community=null,scheduled=false,closing=false;
 const alive=t=>t&&(!t.isDestroyed||!t.isDestroyed());
 function record(t){if(!records.has(t))records.set(t,{});return records.get(t);}
 function template(item){const result={};for(const key of ['type','label','sublabel','toolTip','role','accelerator','enabled','visible','checked','icon','id','registerAccelerator','acceleratorWorksWhenHidden'])if(item[key]!==undefined)result[key]=item[key];if(item.submenu)result.submenu=item.submenu;if(typeof item.click==='function')result.click=(...args)=>item.click(...args);return result;}
 function merge(){scheduled=false;if(closing||!alive(vendor)||!community)return;const main=record(vendor).menu,updates=record(community).menu;if(!main||!updates)return;
  try{const merged=Menu.buildFromTemplate([...main.items.map(template),{type:'separator'},{label:'Community updates',submenu:updates}]);context.call(vendor,merged);if(alive(community))destroy.call(community);}catch(e){console.error('Community tray integration:',e.message);}
 }
 function schedule(){if(!scheduled){scheduled=true;defer(merge);}}
 proto.setToolTip=function(text){const r=record(this);r.tooltip=text;
  if(text==='MasterHUB'){closing=false;vendor=this;if(!r.listening){r.listening=true;this.on('right-click',()=>{if(!closing&&community){community.emit('right-click');merge();}});}}
  else if(text==='MasterHUB Community updates')community=this;
  if(alive(this))tooltip.call(this,text);schedule();
 };
 proto.setContextMenu=function(menu){record(this).menu=menu;if(this!==community||alive(this))context.call(this,menu);schedule();};
 proto.destroy=function(){if(this===vendor){closing=true;vendor=null;}if(alive(this))return destroy.call(this);};
 return{merge};
}
module.exports={install};
