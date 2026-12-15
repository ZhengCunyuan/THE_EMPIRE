// Run from this directory with node verify-local.cjs.
const {pathToFileURL}=require('url');
const path=require('path');
process.chdir(path.join(__dirname, 'dist'));
const fs=require('fs');
const api=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('core.wasm')),{wasi_snapshot_preview1:{fd_prestat_get:()=>8,fd_prestat_dir_name:()=>8,proc_exit:()=>{throw Error()},random_get:()=>0}}).exports;
api._initialize();const game=api.empire_create(40),out=api.malloc(131072);
const get=()=>{let n=api.empire_export_json(game,0,0,out,131072);return JSON.parse(Buffer.from(api.memory.buffer,out,n).toString())};
(async()=>{
let nodes={};
global.document={getElementById:id=>nodes[id]??={classList:{add(){},remove(){ }},options:[],add(group){this.options.push(...group.list)}},createElement:()=>({list:[],append(o){this.list.push(o)}})};
global.Option=class {};
const {Training}=await import(pathToFileURL(path.resolve('training.js')));
const t=new Training(i=>api.empire_train(game,i),()=>{});t.catalog(get().skills);
for(let i=1;i<=27;i++){
t.go(i); let st=get(),p=st.fleets[0];
for(let j=0;j<650&&!t.done;j++){
let x=(i<21&&[5,6,10,15,16,17,19,20].includes(i)||i===21||i===23)&&j<50?1:0;
let fire=i===24||i===27&&st.phase===0||i===25&&!t.hot;
api.empire_step(game,x,0,2570,1800,+fire,j===1||i===27&&st.phase===1?0:-1,2570,1800,-1,i===26?1:-1,1/60);
st=get();p=st.fleets[0]; t.update(st,p,i===22?.8:1);
}
if(!t.done) process.exitCode=1;
console.log(i,t.done?'PASS':'FAIL '+JSON.stringify([p.x,p.ally,p.energy,st.phase,p.slots[0],st.events,st.skills,st.fleets.map(f=>[f.id,f.hp,f.x,f.y])]).slice(0,350),st.frame);
}

api.empire_reset(game,40);
if(get().lesson)throw Error('Training not cleared');
for(let n=0;n<12000;n++){
  api.empire_step(game,0,0,2700,1800,0,-1,2700,1800,-1,-1,1/60);
  if(n%60)continue;
  const st=get();
  if(st.fleets[0].alive)continue;
  if(st.fleets.length!==6)throw Error('Observer cannot see all fleets');
  console.log('PASS: spectator at frame '+st.frame);
  return;
}
throw Error('Death not reached');
})();

