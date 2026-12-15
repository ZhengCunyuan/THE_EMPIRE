from pathlib import Path
import subprocess
root=Path(__file__).resolve().parent
out=root/'dist'
src=sorted(p for p in (root/'src').rglob('*.c') if p.name!='main.c')
exports=['malloc','empire_train','empire_create','empire_reset','empire_step','empire_export_json','empire_debug_grant_skill','empire_debug_set_alliance']
subprocess.run(['zig','cc','-target','wasm32-wasi','-mexec-model=reactor','-O3','-std=gnu11','-Iinclude',*map(str,src),*['-Wl,--export='+e for e in exports],'-Wl,--strip-all','-o',str(out/'core.wasm')],cwd=root,check=True)

