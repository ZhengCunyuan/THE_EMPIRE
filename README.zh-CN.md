# 帝国余烬 · 暗林法则

**[在线试玩](https://empire-embers-v40-ay3c5x.storage.googleapis.com/index.html)** · [备用入口](https://storage.googleapis.com/empire-embers-v40-ay3c5x/index.html) · [English](README.md)

你和另外五支舰队争夺同一片星域。结盟后，你们可以共享视野和技能。一旦只剩下盟友，同盟就会自动解散。击毁最后一艘敌舰前，先想好自己和盟友之间的距离。

![星门前的舰队](docs/01-menu.png)

## 第一次登舰

用支持 WebGL 2 和 WebAssembly 的桌面浏览器打开游戏。选择「新手教程」可逐步练习驾驶、侦察、射击、结盟和全部 20 种技能与补给。想直接体验同盟解散机制，可以从左上角跳到第 27 课「最后的幸存者」。

| 结业演习 | 正式战局 |
|---|---|
| ![脉冲震荡命中预备舰](docs/02-tutorial.png) | ![行星上空的激光交战](docs/03-battle.png) |

用 **WASD** 移动，鼠标瞄准，按住左键持续开火。按 **1–8** 施放主动技能，按 **G** 向最近的可见敌舰发出结盟请求。阵亡后自动开启全图观战，可以拖动视野、滚轮缩放或点击星图定位。

## 技术实现

- [C 语言模拟](src/bridge_api.c)负责战斗、技能、视野和同盟判定。[浏览器内核](dist/browser-core.js)通过 WebAssembly 以每秒 60 步推进模拟。页面载入后，对局在玩家电脑上运行。
- [客户端](dist/game_client.js)对舰船位置进行插值，伤害事件和迷雾状态取自最新一帧。瞄准与镜头共享空间坐标。
- [Three.js 渲染器](dist/renderer.js)将绘制缓冲区限制在约 256 万像素。开场启用辉光，进入战斗后关闭全屏辉光，用[局部特效](dist/battle_effects.js)表现激光与命中。
- [训练系统](dist/training.js)读取实际对局的位移、拾取、伤害和胜负结果，判断玩家是否完成练习。

## 本地运行与验证

克隆仓库后，使用 Python 3.10 或更新版本运行 `python prepare.py`。请确保命令行能调用 curl。首次运行会下载并校验 25 个资源文件，随后访问 [本机游戏](http://127.0.0.1:8090/)。

- 用 Node.js 22.12 或更新版本运行 `node verify-local.cjs`，验证 27 节教程和阵亡观战。
- 在提供 GNU Make、GCC 和 POSIX shell 的环境中执行 `make test`，运行 67 项 C 自检。
- 使用 Zig 0.13.0 和 `python build_wasm.py` 重新编译内核。重新编译只影响本地副本。

本作品集由小组 C 语言实训项目发展而来。仓库展示 V40 游戏逻辑和浏览器实现。模型、音效、字体、贴图和第三方库通过资源清单单独获取，权利归各自权利人所有。
