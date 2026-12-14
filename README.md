# 潮汕校园漫游 · chaoshan-school

沿东山路走进图书馆，穿过礐石的棕榈大道，或从老校区的榕荫山门登上青云阶。三个独立的三维校园共用一个离线入口，每所学校都可以步行、飞行，也可以跟着 14 段镜头漫游 84 秒。

| [潮州市金山中学](jinzhong/) | [汕头市金山中学](shantou-jinzhong/) | [潮州市金山实验学校](jinshi/) |
| :---: | :---: | :---: |
| [![东山路校园](jinzhong/assets/cover.jpg)](jinzhong/) | [![礐石本部与小礐石](shantou-jinzhong/assets/cover.jpg)](shantou-jinzhong/) | [![金山老校区](jinshi/assets/cover.jpg)](jinshi/) |
| 金中百年 · `jinzhong` | 山海金中 · `shantou-jinzhong` | 青云金实 · `jinshi` |
| 图书馆、中心广场、湖畔 | 棕榈大道、守素亭、天象厅 | 青云阶、金山书院、选堂书廊 |

这是个人创作的非官方校园艺术重构。场景中的距离、坡度、建筑细节和植被都有艺术调整，请勿用于实地导航或测量。

## 打开漫游

下载并解压[源码 ZIP](https://github.com/fliex923-stack/chaoshan-school/archive/refs/heads/main.zip)，或克隆仓库。安装 Node.js 20 或以上版本后，在项目根目录运行构建命令。

```sh
node build.cjs
```

双击 **`dist/index.html`**，选择学校，再点「走进校园」或「自动漫游」。建议使用支持 WebGL 2 的 Chrome 或 Edge，并开启图形加速。构建和漫游均可离线完成，无需安装 npm 依赖或启动服务器。

可以把整个 `dist/` 文件夹复制到 U 盘。只想带走一所学校时，单独拷贝 `dist/jinzhong.html`、`dist/shantou-jinzhong.html` 或 `dist/jinshi.html` 即可。每个页面都已内嵌三维场景、字体与配乐。

| 操作 | 方法 |
| --- | --- |
| 步行、转身 | WASD 或方向键移动，拖动鼠标环顾，按住 Shift 加速 |
| 切换飞行 | F 起飞或降落，E 上升，Q 下降 |
| 选点、换光线 | M 打开地图，R 回到起点，L 切换光线 |
| 自动漫游 | 空格暂停或继续，Esc 接管镜头 |
| 触屏操作 | 左侧摇杆移动，右侧滑动转向 |
| 换学校 | 从合集进入后，使用浏览器的返回键 |

## 改一所学校

三个目录都能独立构建。以汕头金中为例，修改 `shantou-jinzhong/src/landscape.js` 中的校园布局后，在仓库根目录执行下列命令。

```sh
node shantou-jinzhong/build.cjs
```

打开 `shantou-jinzhong/release/` 中的 HTML 即可预览。重新执行根目录的 `node build.cjs` 可同步更新合集。

- `src/geometry.js`、`src/architecture.js`、`src/landscape.js` 管理几何、建筑和景观。
- `src/tour.js` 定义导览镜头，`src/render.js` 处理光照，`src/app.js` 处理交互。
- `music.py` 合成配乐，`film.cjs` 导出横竖影片。各校的导出参数和参考来源见上方学校链接。

### 生成 Blender 模型

先在根目录运行 `node build.cjs --mesh`，再进入任一学校目录启动 Blender。以下命令以金实为例，假设 Blender 已加入系统路径。

```sh
cd jinshi
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender.py
```

在 Blender 5.2.5 LTS 验证过三个工程。生成的 `.blend` 写入该校的 `release/`。如需手工修改，请先另存。网页与 Blender 从同一份几何数据生成，编辑 `.blend` 不会同步改动网页。

### 检查离线交互

在已安装 Google Chrome 的电脑上，进入仓库根目录运行测试。

```sh
npm install
npm test
```

测试依次从合集进入三所学校，在断网的浏览器环境中检查 WebGL、步行、地图选点、自动导览、暂停和切换飞行。使用 Playwright 自带的 Chromium 时，将环境变量 `BROWSER_CHANNEL` 设为 `chromium`。

## 许可与来源

本项目的原创程序、几何场景、分镜和合成配乐采用 [MIT 许可](LICENSE)，保留原项目署名。学校名称、历史题字、既有标志及外部参考资料不在授权范围内。仓库不包含校方照片、地图底图或成片。

- Three.js r160 沿用 [MIT 许可](jinzhong/src/lib/THREE_LICENSE.txt)。
- 霞鹜文楷、首页字体子集 `campus.woff` 及题字轮廓沿用 [SIL OFL 1.1](jinzhong/src/lib/OFL.txt)，见[字体署名](jinzhong/src/lib/LICENSES.md)。汕头金中的补充字形见 [文楷 TC 许可](shantou-jinzhong/src/lib/OFL-TC.txt)。
- 各校创作说明与参考资料见[潮州金中](jinzhong/NOTICE.md)、[汕头金中](shantou-jinzhong/README.md#参考资料)和[潮州金实](jinshi/README.md#参考资料)。
