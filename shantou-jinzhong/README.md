# 汕头市金山中学 · 山海金中

沿着棕榈大道走上石阶，在守素亭听风，再从山顶望向海湾。

本项目为个人创作的三维校园漫游，非学校官网。以礐石本部及小礐石校园公开景观为灵感。大门、题字石、第三教学楼、图书馆、守素亭、天象厅和看台按公开照片提取轮廓。饶园的人像雕塑用石质书卷意象代替。山坡、路线、海湾距离及建筑尺度均有艺术调整。题字石沿用传统右起的读法。模型仅用于欣赏、学习和再创作，不可作为实地导航、建筑测量或校务依据。

![校园漫游画面](assets/cover.jpg)

## 运行和修改

电脑安装 Node.js 20 或更高版本。浏览器需要支持 WebGL 2。已包含 Three.js、字体、字形数据和原创配乐，离线漫游的构建无需联网。

1. 解压并进入本目录，执行 `node build.cjs`，双击 release 内的 HTML。WASD 或方向键移动，拖动转身，F 切换飞行，Q 和 E 调高度，M 打开地图，L 换光线，R 回到起点。
2. `src/geometry.js` 包含校园配置、地图、图元和坐标。模型单位按米设计，向东为 X 正方向，向上为 Y 正方向，向南为 Z 正方向。建筑构件在 `src/architecture.js`，本校布局在 `src/landscape.js`，三个文件由构建器顺序拼接。修改后重新构建。
3. 题字的路径来自随附文楷字库。如加入新的汉字，请扩充 `src/glyphs.py` 的字表，再运行 `python3 src/glyphs.py`。此步需安装 fonttools。界面、镜头、光影和飞鸟分别在 app.js、tour.js、render.js、life.js。
4. 执行 `node build.cjs --mesh`，再用 Blender 5.2 的命令行运行 `blender -b --factory-startup --python-exit-code 1 -P blender.py`。模型将写入 release。Blender 以材质、建筑及位置分组，保留 14 台相机和光线变化，实时网页使用独立着色器。
5. 渲染影片需桌面版 Chrome 和 FFmpeg。先执行 `npm install`、`node build.cjs`，然后执行 `node film.cjs --film` 或 `node film.cjs --film --portrait`。默认分别输出 36 秒的 1080p 横版与竖版。加 `--full` 可渲染 84 秒全部镜头。FFmpeg 也可用环境变量 FFMPEG 指定。配乐合成脚本 music.py 用到 Python、numpy、scipy 和 ffmpeg，运行后写入 checks。
6. 本项目的可编辑三维场景、合成配乐与渲染程序按 MIT 许可发布。Three.js、霞鹜文楷的独立许可在 src/lib 中。学校名称、历史题字和参考资料不随本程序授权。作品未附学校原图、学生影像或个人资料。

## 参考资料

- [汕头市人民政府 · 汕头市金山中学学校概况](https://www.shantou.gov.cn/cnst/ztzl/ggqsydw/jiaoyu/stsjszx/content/post_2146257.html)
- [汕头市金山中学 · 文明校园风采展](https://www.stjszx.net/a/qgwmxy/index.html)
- 场景构图还参考了 [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) 的校园周边影像。未包含底图。
