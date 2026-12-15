// In-page transport for the C reactor. No network session or shared state.
export class BrowserCore {
  constructor() {
    this.readyState = 0;
    this.paused = true;
    this.input = {};
    this.decoder = new TextDecoder();
    this.start().catch(error => {
      console.error(error);
      const notice = document.createElement('div');
      notice.style.cssText = 'position:fixed;bottom:3%;left:5%;background:#131d24;color:#ffe4b3;padding:12px;z-index:99999';
      notice.textContent = '游戏内核加载失败。请使用支持 WebAssembly 的桌面浏览器，检查网络并刷新。';
      document.body.append(notice);
    });
  }
  async start() {
    const response = await fetch(new URL('./core.wasm',import.meta.url));
    if (!response.ok) throw Error('core.wasm '+response.status);
    const {instance} = await WebAssembly.instantiate(await response.arrayBuffer(),{
      wasi_snapshot_preview1:{
        fd_prestat_get:()=>8, fd_prestat_dir_name:()=>8,
        proc_exit:code=>{throw Error('Core exit '+code);},
        random_get:(ptr,len)=>{
          crypto.getRandomValues(new Uint8Array(this.api.memory.buffer,ptr,len));
          return 0;
        }
      }
    });
    const api = this.api = instance.exports;
    api._initialize();
    this.out = api.malloc(131072);
    this.game = api.empire_create(Date.now() & 0x7fffffff);
    if (!this.game || !this.out) throw Error('Core allocation failed');
    this.readyState = 1;
    this.onopen();
    this.snapshot();
    let last = performance.now(), elapsed = 0;
    document.addEventListener('visibilitychange',()=>{last=performance.now();elapsed=0;});
    const frame = now => {
      if (this.paused || document.hidden) elapsed = 0;
      else elapsed += Math.min(.15, Math.max(0,now-last)/1000);
      last = now;
      const i = this.input;
      let changed = false;
      while (elapsed >= 1/60) {
        api.empire_step(this.game,i.moveX,i.moveY,i.aimX,i.aimY,i.firing,
          i.castSlot ?? -1,i.skillX,i.skillY,i.skillTargetId ?? -1,i.allyTargetId ?? -1,1/60);
        i.castSlot = i.allyTargetId = -1;
        elapsed -= 1/60;
        changed = true;
      }
      if (changed) this.snapshot();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  snapshot() {
    const size = this.api.empire_export_json(this.game,0,this.input.godView || 0,this.out,131072);
    this.onmessage({data:this.decoder.decode(new Uint8Array(this.api.memory.buffer,this.out,size))});
  }
  send(data) {
    const m = JSON.parse(data);
    switch(m.type) {
      case 'input':
        if (m.castSlot<0) m.castSlot = this.input.castSlot ?? -1;
        if (m.allyTargetId<0) m.allyTargetId = this.input.allyTargetId ?? -1;
        this.input = m;
        this.paused = m.paused;
        return;
      case 'reset':
      case 'train':
        this.input = {};
        if (m.type==='reset') this.api.empire_reset(this.game,m.seed);
        else this.api.empire_train(this.game,m.lesson);
        break;
      case 'grantSkill': this.api.empire_debug_grant_skill(this.game,m.fleetId,m.skillType); break;
      case 'debugAlly': this.api.empire_debug_set_alliance(this.game,m.fleetA,m.fleetB); break;
      default: return;
    }
    this.snapshot();
  }
}
