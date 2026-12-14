# 金中百年 · 潮州市金山中学

东山路校园的三维艺术重构，纪念 1926 至 2026 年。可在浏览器里步行、飞行和观看 14 段自动导览，也能从同一套参数生成 Blender 工程和横竖两版短片。

![图书馆与中心广场](assets/cover.jpg)

选取了图书馆、校名塔、中心广场、教学楼与连廊、湖畔、体育馆、田径场和宿舍区等场景。建筑比例、地形、植被、看台颜色、室内和照明经过艺术处理。图书馆设有可进入的示意阅览室，其余主要为外景。作品不用于实地导航。

## 最快打开

使用支持 WebGL 2 的桌面浏览器，建议 Chrome 或 Edge。字体、渲染器、配乐和场景都已内嵌。

拿到源码后，在本目录用 Node.js 运行以下命令。生成网页本身无需联网，也无需安装 npm 依赖。

```sh
node build.cjs
```

打开 `release/02 双击漫游 · 潮州市金山中学.html`。这个文件可以单独拷贝到其他电脑，离线打开。

## 操作

| 操作 | 方法 |
|---|---|
| 步行 | W A S D 或方向键，按住 Shift 加速，鼠标拖动环顾 |
| 飞行 | F 切换步行与飞行，E 升高，Q 降低，滚轮沿视线前后移动 |
| 选点 | M 打开地图，单击 12 个地点之一。R 回到中心广场 |
| 光线与拍照 | L 循环切换，拍照按钮保存无界面 JPG，H 隐藏或显示界面 |
| 自动漫游 | 空格暂停或继续，拖动进度条跳转，Esc 接管镜头 |
| 触屏 | 左侧摇杆移动，右侧滑动环顾，飞行时点按升降键 |

步行有简化碰撞。飞行是自由摄影模式，允许穿过场景。迷路时按 R 或从地图选点。配乐在自动漫游开始时播放，右上角音符可关闭。

## 编辑与重建

所有命令均从本目录执行。构建工具会更新本目录中的 `checks/` 和 `release/`。手工修改过的工程请先另存。

| 文件 | 负责内容 |
|---|---|
| `src/geometry.js` | 局部坐标、材质编号、碰撞体、随机种子和基础几何 |
| `src/architecture.js` | 图书馆、阅览室、体育馆、连廊和生活区 |
| `src/landscape.js`、`src/sports.js` | 校名塔、广场、水面、树木、操场与球场 |
| `src/render.js`、`src/life.js` | 实时光照、阴影、水面反射、飞鸟和跑步者 |
| `src/index.html`、`src/app.js` | 网页界面、碰撞、地点、导览、移动操作 |
| `src/tour.js` | 14 个横版机位与起止构图，坐标为米，向东为 +X、向南为 +Z、向上为 +Y |
| `src/film.js`、`src/portrait.js` | 横版片头、字幕与专门的竖屏镜位 |
| `music.py` | 合成钢琴、泛音、铺底和混响，输出原始立体声、网页配乐和短版配乐 |
| `src/glyphs.py` | 从文楷字体提取用到的题字轮廓，已预生成 `glyphs.js` |
| `blender.py` | 按分区和材质生成 Blender 网格、摄影机和关键帧灯光 |

例如，修改 `src/architecture.js` 中的 `library()`，再运行 `node build.cjs --mesh`，会同步更新网页和几何交换数据。新增题字时，将缺字加入 `src/glyphs.py`，执行 `python3 src/glyphs.py` 后再构建。

### Blender

在 Blender 5.2.5 LTS 验证。将下方的 blender 换成本机可执行文件路径。如果使用 macOS，常见路径是 `/Applications/Blender.app/Contents/MacOS/Blender`。

```sh
node build.cjs --mesh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 "release/03 金中百年 · 可编辑校园.blend" -P check_blend.py -- --proof
```

工程中 01 到 14 为场景分区，15 为灯光，16 为相机。网格使用 Campus 顶点色。选中某组网格后进入编辑模式，光标放在部件上按 L 可选择相连几何。时间线为 1 至 2520 帧，每 180 帧切换一次相机。第 452、1170、2070 帧可预览中心广场、湖畔和田径场。工程内没有外部贴图依赖。

Blender 工程便于继续建模。成片使用浏览器实时渲染，水波、校旗动态、跑步者、飞鸟、片头、配乐和字幕由网页与影片脚本生成。Blender 采用独立的 Cycles 材质与灯光。手工改动 .blend 不会反向同步到网页。

### 影片和交互验收

视频导出使用本机 Google Chrome、Node.js、Python 和 FFmpeg。npm 依赖仅供浏览器控制使用。合成配乐与导出影片均无需第三方媒体服务。推荐使用 Python 虚拟环境。Windows 可用 py 替换 python3，在系统路径中安装 FFmpeg 或设置 FFMPEG 可执行路径。系统中没有 FFmpeg 时，脚本会尝试通过 Python 的 imageio-ffmpeg 定位可执行文件。

```sh
npm install
python3 -m pip install -r requirements.txt
python3 music.py
node build.cjs --mesh
node check.cjs
node film.cjs --proof
node film.cjs --portrait --proof
node film.cjs
node film.cjs --portrait
```

- 横版为 1920 × 1080，30 帧每秒，84 秒。竖版为 1080 × 1920，30 帧每秒，48 秒。两版均为 H.264 与 AAC。
- `--proof` 只生成检查图。完整导出按时间逐帧渲染并交由 FFmpeg 编码，结果在 release 目录。
- `check.cjs` 用独立的离线浏览器验证站点跳转、前进、转向、升降、落地、拍照、音轨、暂停与切换光线等操作，记录写入 checks/web。
- 源码包含已生成的网页配乐。修改配乐脚本后，构建器优先采用 `checks/score.mp3`。GPU、系统字体与编码器差异可能使重新导出的影片字形或像素略有变化。

## 许可

项目按 [MIT](LICENSE) 提供。字体、Three.js 和参考来源详见 [NOTICE.md](NOTICE.md)。这是独立作品，没有附带他人的原片或游戏存档。
