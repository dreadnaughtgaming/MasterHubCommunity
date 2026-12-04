'use strict';
exports.activate=api=>{
 let disposed=false,busy=false;
 async function step(direction){if(busy||disposed)return;busy=true;try{const data=await api.obsCall('GetSceneList',{});if(disposed)return;const scenes=(data.scenes||[]).slice().sort((a,b)=>a.sceneIndex-b.sceneIndex);const index=scenes.findIndex(s=>s.sceneName===data.currentProgramSceneName);if(index<0||scenes.length<2){api.notify('OBS needs at least two scenes and a current scene.');return;}const scene=scenes[(index+direction+scenes.length)%scenes.length];await api.obsCall('SetCurrentProgramScene',{sceneName:scene.sceneName});if(!disposed)api.notify('OBS scene: '+scene.sceneName);}finally{busy=false;}}
 api.registerAction('next','Next OBS scene',()=>step(1));
 api.registerAction('previous','Previous OBS scene',()=>step(-1));
 api.registerAction('current','Show current OBS scene',async()=>{const data=await api.obsCall('GetSceneList',{});if(!disposed)api.notify('OBS scene: '+(data.currentProgramSceneName||'No scene selected'));});
 return()=>{disposed=true;};
};
