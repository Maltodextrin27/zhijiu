# 知啾

三分钟认识身边的鸟。一个杭州常见鸟类的答题练习和图鉴，共 119 种。

线上页面：<https://maltodextrin27.github.io/zhijiu/>

## 关于

每局随机 10 题。答对的鸟会在「我的图鉴」里点亮。入门答对 5 题解锁进阶，进阶答对 5 题解锁大师。进度写在浏览器本地，不上传。

图鉴按栖息地分成四类：城市林地、水边湿地、林地山野、猛禽夜行。卡片可以在手绘图和实拍图之间切换；部分鸟还有雌雄或幼鸟等形态。

## 本地运行

```bash
npm install
npm run dev
```

构建 GitHub Pages 版本：

```bash
npm run build:github
```

推送到 `main` 后，GitHub Actions 会把构建结果发布到 GitHub Pages。站点路径前缀是 `/zhijiu/`。

## 目录

- `src/App.jsx`：页面、答题和图鉴
- `src/data.js`：鸟种、题库和图片路径
- `public/images`：手绘与实拍，WebP，文件名用拼音

## 版权声明

本项目代码仅用于课程练习。项目内包含的图片（来自 eBird）和音频（来自 Xeno-canto）版权归原作者所有，本仓库不主张对上述媒体资源的版权。
