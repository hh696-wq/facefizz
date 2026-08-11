# FaceFizz.fun

一款隐私优先的在线趣味相机。打开浏览器即可实时体验鬼脸变形、贴纸、相框、节日装扮和背景场景；摄像头画面默认只在本机处理，照片只在按下快门时生成。

[在线体验](https://facefizz.fun/) · [English](#english)

## 页面预览

### 桌面端

![FaceFizz 桌面端首页](docs/screenshots/facefizz-home-desktop.png)

### 移动端

<p align="center">
  <img src="docs/screenshots/facefizz-home-mobile.png" width="390" alt="FaceFizz 移动端首页" />
</p>

## 功能

- 8 个精选实时特效，覆盖鬼脸变形、贴纸装扮、趣味相框、节日装扮与背景场景
- 摄像头实时预览、前后镜头切换、镜像控制、倒计时拍照与本地下载
- MediaPipe 浏览器端人像分割，原始画面默认不上传服务器
- 支持简体中文、繁体中文、English、日本語、한국어、ไทย 和 Bahasa Melayu
- 响应式桌面与移动端界面
- 完整 SEO、结构化数据、Sitemap、`robots.txt`、`llms.txt` 与 `llms-full.txt`

## 技术栈

- React 19 + TypeScript
- Vinext + Vite
- MediaPipe Tasks Vision
- Canvas 2D 实时渲染
- Tailwind CSS 4

## 本地运行

要求 Node.js `>= 22.13.0`。

```bash
npm install
npm run dev
```

开发服务启动后，根据终端输出访问本地地址。

## 检查与构建

```bash
npm run lint
npm test
npm run build
```

## 隐私说明

FaceFizz 使用浏览器提供的摄像头 API。实时画面、Canvas 特效和人像分割默认在用户设备上运行；关闭拍照窗口或页面时，摄像头媒体流会被停止。项目不会自动上传摄像头原始画面或生成的照片。

## English

FaceFizz is a privacy-first browser photo booth with eight curated live effects across face warps, stickers, frames, festival looks, and background scenes. Camera frames are processed locally by default, and photos are created only when the shutter is pressed.

### Highlights

- Live camera preview, mirror control, countdown capture, and local download
- Browser-side person segmentation powered by MediaPipe
- Seven interface languages
- Responsive desktop and mobile experience
- SEO, structured data, sitemap, robots, and LLM discovery files

## License

Copyright © 2026 FaceFizz.fun. All rights reserved.
