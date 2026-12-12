# 骑行西湖 · 千年杭州

白鹈鹕 Pelican 载着一位旅人，沿西湖骑过九个时代，最后来到钱塘江北岸。

![骑行西湖 · 千年杭州](08_Final/WestLake_Cover.png)

[轻量全片](08_Final/Edition2/WestLake_720p24.mp4) · [九段画面](08_Final/Edition2/九段画面.jpg) · [发式与冠帽](08_Final/旅人发式与冠帽.jpg) · [完整混音](08_Final/Edition2/WestLake_Mix.wav) · [全片交付与验证](10_Documentation/钱塘向晚第二版.md)

[当代段六景](07_Renders/Edition2/杭州六景.jpg) · [第二版拍摄与考据说明](10_Documentation/钱塘向晚第二版.md)

## 如何观看

1. [Releases](https://github.com/XIAOLOU2004/Pelican_test_GPT6.3Astra/releases) 提供含高清全片的完整工程包。解压后，打开 `08_Final/Edition2/Pelican_WestLake_Through_History_1080p24.mp4` 即可看高清全片。1920 × 1080，24 帧/秒，共 81 秒，其中当代 21 秒。横版封面为单独的 PNG。
2. 在 Windows 双击 `Start.cmd`，或在项目根目录运行 `node 09_Scripts/serve.mjs`，在 Chrome 或 Edge 中打开终端列出的网址，默认端口 47316。保留终端窗口，退出时按 Ctrl+C。本项目已带 Three.js、GLTFLoader 和 mp4-muxer，运行无需 npm 安装和外部 API。直接双击 index.html 可以播放本地视频，3D 模块需要本地服务器和 WebGL 2。
3. 网页上点时代名可跳转。右侧选择清晰度，点「本段 3D 预览」进入对应的实时场景。预览使用 720p。点播放键或画面可暂停，点回转箭头重播，拖动时间轴或用方向键逐帧查看。
4. 「渲染本段」用 WebCodecs 逐帧编码，轻薄本推荐使用。若选择「导出本段」，优先使用浏览器 MediaRecorder，按支持情况输出 H.264/AAC 或 WebM，实时录制可能受显卡与后台节流影响。导出时请保持页面可见。完成后点「下载视频」另存。

## 放映版九段

| 起点 | 章节 | 1080p 独立视频 | 资料 |
| --- | --- | --- | --- |
| 0.0 秒 | 唐朝 · 钱塘湖畔 | [第 1 段](07_Renders/Continuity/01_tang_1080p.mp4) | [资产](10_Documentation/资产清单.md) · [考据](10_Documentation/唐段考据.md) |
| 7.5 秒 | 宋朝 · 临安茶市 | [第 2 段](07_Renders/Continuity/02_song_1080p.mp4) | [资产](10_Documentation/宋段资产清单.md) · [考据](10_Documentation/宋段考据.md) |
| 15.0 秒 | 元朝 · 湖滨锦市 | [第 3 段](07_Renders/Continuity/03_yuan_1080p.mp4) | [资产](10_Documentation/元段资产清单.md) · [考据](10_Documentation/元段考据.md) |
| 22.5 秒 | 明朝 · 荷塘听雨 | [第 4 段](07_Renders/Continuity/04_ming_1080p.mp4) | [资产](10_Documentation/明段资产清单.md) · [考据](10_Documentation/明段考据.md) |
| 30.0 秒 | 清朝 · 三潭印月 | [第 5 段](07_Renders/Continuity/05_qing_1080p.mp4) | [资产](10_Documentation/清段资产清单.md) · [考据](10_Documentation/清段考据.md) |
| 37.5 秒 | 近代革命时期 · 湖滨晨曲 | [第 6 段](07_Renders/Continuity/06_republic_1080p.mp4) | [资产](10_Documentation/近代段资产清单.md) · [考据](10_Documentation/近代段考据.md) |
| 45.0 秒 | 农村合作社时期 · 稻香渔歌 | [第 7 段](07_Renders/Edition2/07_coop_1080p.mp4) | [资产](10_Documentation/合作社段资产清单.md) · [考据](10_Documentation/合作社段考据.md) |
| 52.5 秒 | 改革开放时期 · 湖滨新色 | [第 8 段](07_Renders/Edition2/08_reform_1080p.mp4) | [资产](10_Documentation/改革段资产清单.md) · [考据](10_Documentation/改革段考据.md) |
| 60.0 秒 | 当代中国 · 钱塘向晚 | [第 9 段](07_Renders/Edition2/09_modern_1080p.mp4) | [资产](10_Documentation/钱塘向晚第二版.md) · [考据](10_Documentation/钱塘向晚第二版.md) |

从首页或 `modern.html` 可进入 21 秒的当代杭州篇。

以上九段以完整混音为基础，单独播放时首尾各留约 10 毫秒渐变。整部电影用原始连续混音重新封装，避免九次淡入和重复编码填充。

## 复现和修改

- `edition.html` 用浏览器 import map 装入全片的发式、衣帽交接和音乐。`06_Scenes/filmRiders.js` 在原动作上附加当段和前段头部。`06_Scenes/path.js` 定义九段统一路线、踏频和车轮角度。`09_Scripts/build.mjs` 将程序化网格导出为 GLB。首次运行无需重建。
- 若要调整模型，请使用工程副本。头部构建命令为 `node 09_Scripts/build.mjs songHead yuanHead mingHead qingHead coopHead`。当代场景及着色命令见[第二版说明](10_Documentation/钱塘向晚第二版.md)。配乐和环境声源代码位于 `06_Scenes/score81.js` 和 `06_Scenes/mix81.js`。
- 在全片页面点「全片合成」，可重新生成混音或输出完整视频。修改单段后，把新视频按原文件名放入工程副本。前六段使用 `07_Renders/Continuity/`，后三段使用 `07_Renders/Edition2/`，混音放在 `08_Final/Edition2/WestLake_Mix.wav`。九个源片均应为逐帧渲染的 1080p 版本，使用相同的编码配置。合成程序校验参数，拒绝时间轴或编码配置不一致的视频。浏览器下载不会自动改写已有文件。
- 用 `node 09_Scripts/check81.mjs` 核验交付文件。源码仓库保留 720p 全片及九段 1080p 视频。高清合片可在浏览器中用九段源片和混音重建。
- `progress.json` 的 `final` 字段包含九段的实际顺序、路径、哈希值和检测结果。独立阶段记录保留在 `approvals` 和 `currentStage`。

## GitHub Pages

静态站点可从 main 分支根目录发布。保留 .nojekyll、vendor 和第三方许可证。网页默认播放 720p 全片，支持各章节 3D 预览与独立导出。
