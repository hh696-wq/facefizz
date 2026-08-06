"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { FilesetResolver, ImageSegmenter } from "@mediapipe/tasks-vision";

type CategoryId = "featured" | "warp" | "mirror" | "art" | "retro" | "color" | "festival" | "background";
type EffectId = "clean" | "bighead" | "squish" | "wave" | "stretch" | "fisheye" | "mirror" | "quad" | "kaleido" | "flip" | "pixel" | "vhs" | "sepia" | "thermal" | "noir" | "comic" | "poster" | "sketch" | "neon" | "ice" | "sunset" | "candy" | "dream" | "xray" | "newyear" | "valentine" | "christmas" | "halloween" | "birthday" | "bg-custom" | "bg-beach" | "bg-space" | "bg-city" | "bg-sakura";
type Locale = "zh" | "en";

type Effect = {
  id: EffectId;
  name: string;
  emoji: string;
  label: string;
  color: string;
  category: CategoryId;
};

const categories: { id: CategoryId; name: string; icon: string }[] = [
  { id: "featured", name: "推荐", icon: "✦" },
  { id: "warp", name: "鬼脸变形", icon: "◉" },
  { id: "mirror", name: "镜像分身", icon: "◫" },
  { id: "art", name: "艺术滤镜", icon: "✎" },
  { id: "retro", name: "复古像素", icon: "▦" },
  { id: "color", name: "色彩氛围", icon: "◒" },
  { id: "festival", name: "节日装扮", icon: "🎉" },
  { id: "background", name: "背景场景", icon: "▣" },
];

const categoryEnglish: Record<CategoryId, string> = {
  featured: "Featured", warp: "Face Warp", mirror: "Mirror & Clone", art: "Art Filters", retro: "Retro & Pixel", color: "Color Moods",
  festival: "Festivals", background: "Backgrounds",
};

const effectEnglish: Record<EffectId, { name: string; label: string }> = {
  clean: { name: "Original", label: "Natural" }, bighead: { name: "Cosmic Big Head", label: "Popular" }, squish: { name: "Tiny Face", label: "Squeeze" },
  wave: { name: "Jelly Face", label: "Motion" }, stretch: { name: "Wide Stretch", label: "Stretch" }, fisheye: { name: "Fisheye Bubble", label: "Bulge" },
  mirror: { name: "Symmetry Alien", label: "Mirror" }, quad: { name: "Four Clones", label: "4-up" }, kaleido: { name: "Kaleidoscope", label: "Classic" },
  flip: { name: "Upside Down", label: "Flip" }, xray: { name: "X-Ray", label: "Invert" }, noir: { name: "Film Noir", label: "Contrast" },
  comic: { name: "Pop Comic", label: "Popular" }, poster: { name: "Poster Blocks", label: "Bold Color" }, sketch: { name: "Pencil Sketch", label: "Drawing" },
  dream: { name: "Soft Dream", label: "Glow" }, pixel: { name: "Pixel Player", label: "8-bit" }, vhs: { name: "Video Tape", label: "VHS" },
  sepia: { name: "Old Photo", label: "Sepia" }, thermal: { name: "Thermal View", label: "Experimental" }, neon: { name: "Neon Night", label: "Saturated" },
  ice: { name: "Glacier Blue", label: "Cool" }, sunset: { name: "Sunset Orange", label: "Warm" }, candy: { name: "Candy Space", label: "Sweet" },
  newyear: { name: "Lunar New Year", label: "Good Fortune" }, valentine: { name: "Valentine Hearts", label: "Love" }, christmas: { name: "Merry Christmas", label: "Snow" },
  halloween: { name: "Halloween Night", label: "Spooky" }, birthday: { name: "Birthday Party", label: "Celebrate" },
  "bg-custom": { name: "My Background", label: "Choose Photo" }, "bg-beach": { name: "Summer Beach", label: "Vacation" }, "bg-space": { name: "Deep Space", label: "Cosmic" },
  "bg-city": { name: "Neon City", label: "Night" }, "bg-sakura": { name: "Sakura Garden", label: "Spring" },
};

const copy = {
  zh: {
    home: "Fun Camera Studio 首页", privacy: "画面仅在本机处理", howLink: "怎么玩？", headlineA: "认真生活，", headlineB: "偶尔变形。",
    lede: "打开摄像头，挑一个奇怪模板。三秒以后，你可能会认识一个全新的自己。", start: "开启相机", browse: "浏览效果",
    note: "无需注册 · 不上传原图 · 免费玩", readyTitle: "准备好变形了吗？", readyText: "点击下方按钮开启摄像头", allow: "允许相机访问",
    loading: "正在唤醒镜头…", deniedTitle: "没有拿到相机权限", deniedText: "请在浏览器设置中允许相机访问，然后重试。", retry: "重新开启相机", effects: "效果", flip: "翻转",
    effectsAria: "选择指定效果", pickerTitle: "选择一个效果", pickerHint: "分类浏览并点击使用", surprise: "随机来一个", closePicker: "关闭效果选择器", flipAria: "切换前后摄像头", captureAria: "倒计时拍照", canvasAria: "趣味相机实时预览",
    effectsTitle: "今天想变成谁？", effectsText: "从经典变形、镜像分身到节日装扮与自定义背景。效果实时发生，照片只在按下快门时生成。",
    categoriesAria: "效果分类", liveEffects: "个实时效果", step1: "开镜头", step1Text: "授权只用于当前页面。关闭页面，相机随即停止。",
    step2: "挑一个怪样子", step2Text: "大头、果冻、像素或霓虹，实时预览，不满意就继续换。", step3: "留下这一秒", step3Text: "倒计时拍照，下载到设备。你决定它要不要被分享。",
    footer: "你的脸，你的设备，你的快乐。", resultAria: "拍照结果", close: "关闭结果", resultTitle: "这一张，有点意思。", localOnly: "图片只生成在当前设备",
    retake: "重新拍", save: "保存照片 ↓", photoAlt: "使用效果拍摄的照片", customBackground: "选择自己的背景图片", backgroundLoading: "AI 正在识别人像…",
  },
  en: {
    home: "Fun Camera Studio home", privacy: "Processed only on this device", howLink: "How it works", headlineA: "Take life seriously.", headlineB: "Not your face.",
    lede: "Open the camera, pick something strange, and meet a completely different version of yourself in three seconds.", start: "Open camera", browse: "Browse effects",
    note: "No account · No original upload · Free to play", readyTitle: "Ready to get weird?", readyText: "Tap below to enable your camera", allow: "Allow camera",
    loading: "Waking up the camera…", deniedTitle: "Camera access unavailable", deniedText: "Allow camera access in your browser settings, then try again.", retry: "Try camera again", effects: "Effects", flip: "Flip",
    effectsAria: "Choose a specific effect", pickerTitle: "Choose an effect", pickerHint: "Browse a category and tap to apply", surprise: "Surprise me", closePicker: "Close effect picker", flipAria: "Switch front or rear camera", captureAria: "Take a timed photo", canvasAria: "Live funny camera preview",
    effectsTitle: "Who are you today?", effectsText: "From classic warps and mirror clones to festival looks and custom backgrounds. Everything happens live; a photo exists only when you press the shutter.",
    categoriesAria: "Effect categories", liveEffects: "live effects", step1: "Open the camera", step1Text: "Permission is used only on this page. Close it and the camera stops.",
    step2: "Pick something weird", step2Text: "Big head, jelly, pixel or neon—preview it live and keep switching.", step3: "Keep the moment", step3Text: "Take a timed photo and save it. You decide whether it gets shared.",
    footer: "Your face. Your device. Your fun.", resultAria: "Photo result", close: "Close result", resultTitle: "Okay, this one is fun.", localOnly: "Created only on this device",
    retake: "Retake", save: "Save photo ↓", photoAlt: "Photo captured with an effect", customBackground: "Choose your own background image", backgroundLoading: "AI is finding you…",
  },
} as const;

const effects: Effect[] = [
  { id: "clean", name: "原相机", emoji: "✦", label: "自然", color: "#d8ff66", category: "featured" },
  { id: "bighead", name: "宇宙大头", emoji: "🤯", label: "热门", color: "#ff8fb3", category: "warp" },
  { id: "kaleido", name: "万花筒", emoji: "✣", label: "经典", color: "#a796ff", category: "mirror" },
  { id: "comic", name: "波普漫画", emoji: "💥", label: "热门", color: "#ffd65e", category: "art" },

  { id: "squish", name: "窄脸怪", emoji: "😵", label: "压缩", color: "#a796ff", category: "warp" },
  { id: "wave", name: "果冻脸", emoji: "〰", label: "动态", color: "#65e6ff", category: "warp" },
  { id: "stretch", name: "横向拉伸", emoji: "↔", label: "拉伸", color: "#ffbf5e", category: "warp" },
  { id: "fisheye", name: "鱼眼泡泡", emoji: "◉", label: "膨胀", color: "#ff8fb3", category: "warp" },

  { id: "mirror", name: "对称星人", emoji: "◐", label: "左右镜像", color: "#ffbf5e", category: "mirror" },
  { id: "quad", name: "四格分身", emoji: "▦", label: "四画面", color: "#69f0ae", category: "mirror" },
  { id: "flip", name: "上下颠倒", emoji: "↕", label: "翻转", color: "#65e6ff", category: "mirror" },
  { id: "xray", name: "X 光片", emoji: "🩻", label: "反相", color: "#b7fff1", category: "mirror" },

  { id: "noir", name: "黑白电影", emoji: "◑", label: "高反差", color: "#e8e8ec", category: "art" },
  { id: "poster", name: "海报色块", emoji: "▰", label: "强色彩", color: "#ff7f71", category: "art" },
  { id: "sketch", name: "铅笔速写", emoji: "✎", label: "素描", color: "#ddd6cc", category: "art" },
  { id: "dream", name: "柔焦梦境", emoji: "☁", label: "柔光", color: "#c6b9ff", category: "art" },

  { id: "pixel", name: "像素玩家", emoji: "▦", label: "8-bit", color: "#69f0ae", category: "retro" },
  { id: "vhs", name: "录像带", emoji: "▤", label: "VHS", color: "#ff75ed", category: "retro" },
  { id: "sepia", name: "旧日相纸", emoji: "◌", label: "棕褐", color: "#d4a56f", category: "retro" },
  { id: "thermal", name: "热成像", emoji: "♨", label: "实验", color: "#ff705d", category: "retro" },

  { id: "neon", name: "霓虹夜游", emoji: "⚡", label: "高饱和", color: "#ff75ed", category: "color" },
  { id: "ice", name: "冰川蓝调", emoji: "❄", label: "冷色", color: "#72dcff", category: "color" },
  { id: "sunset", name: "落日橘光", emoji: "☀", label: "暖色", color: "#ff9c61", category: "color" },
  { id: "candy", name: "糖果宇宙", emoji: "✺", label: "甜酷", color: "#ff91d7", category: "color" },

  { id: "newyear", name: "新年纳福", emoji: "🧧", label: "好运", color: "#ff5349", category: "festival" },
  { id: "valentine", name: "情人节心动", emoji: "💘", label: "浪漫", color: "#ff7fab", category: "festival" },
  { id: "christmas", name: "圣诞快乐", emoji: "🎄", label: "飘雪", color: "#63d39a", category: "festival" },
  { id: "halloween", name: "万圣夜", emoji: "🎃", label: "搞怪", color: "#ff9b42", category: "festival" },
  { id: "birthday", name: "生日派对", emoji: "🎂", label: "庆祝", color: "#a98cff", category: "festival" },

  { id: "bg-custom", name: "我的背景", emoji: "＋", label: "选择图片", color: "#d8ff66", category: "background" },
  { id: "bg-beach", name: "夏日海滩", emoji: "🏖️", label: "度假", color: "#65dfff", category: "background" },
  { id: "bg-space", name: "深空漫游", emoji: "🪐", label: "宇宙", color: "#9c87ff", category: "background" },
  { id: "bg-city", name: "霓虹都市", emoji: "🌃", label: "夜景", color: "#ff75ed", category: "background" },
  { id: "bg-sakura", name: "樱花庭院", emoji: "🌸", label: "春日", color: "#ff9fc4", category: "background" },
];

const featuredEffectIds: EffectId[] = ["clean", "bighead", "kaleido", "comic"];

function effectsForCategory(category: CategoryId) {
  return category === "featured"
    ? featuredEffectIds.map((id) => effects.find((effect) => effect.id === id)).filter((effect): effect is Effect => Boolean(effect))
    : effects.filter((effect) => effect.category === category);
}

const effectFilters: Partial<Record<EffectId, string>> = {
  noir: "grayscale(1) contrast(1.45) brightness(1.05)",
  comic: "saturate(2.4) contrast(1.65) brightness(1.05)",
  poster: "saturate(2.8) contrast(1.8)",
  sketch: "grayscale(1) contrast(2.4) brightness(1.35)",
  dream: "saturate(.78) contrast(.84) brightness(1.18) blur(1.2px)",
  sepia: "sepia(.82) saturate(.85) contrast(1.06)",
  thermal: "saturate(4) contrast(1.75) hue-rotate(118deg)",
  neon: "saturate(2.2) contrast(1.22) hue-rotate(18deg)",
  ice: "saturate(.9) contrast(1.12) hue-rotate(162deg)",
  sunset: "sepia(.35) saturate(1.65) hue-rotate(338deg) contrast(1.08)",
  candy: "saturate(2.3) hue-rotate(292deg) contrast(1.08)",
  xray: "grayscale(1) invert(1) contrast(1.7) brightness(1.12)",
  vhs: "saturate(1.45) contrast(1.18) hue-rotate(350deg)",
};

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
) {
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = sourceWidth;
  let sh = sourceHeight;

  if (sourceRatio > targetRatio) {
    sw = sourceHeight * targetRatio;
    sx = (sourceWidth - sw) / 2;
  } else {
    sh = sourceWidth / targetRatio;
    sy = (sourceHeight - sh) / 2;
  }

  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, width, height);
}

function renderEffect(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
  effect: EffectId,
  tick: number,
  customBackground?: HTMLImageElement | null,
  personMask?: HTMLCanvasElement | null,
) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.filter = effectFilters[effect] ?? "none";

  if (effect.startsWith("bg-")) {
    ctx.filter = "none";
    if (effect === "bg-custom" && customBackground) {
      drawCover(ctx, customBackground, customBackground.naturalWidth, customBackground.naturalHeight, width, height);
    } else {
      const palettes: Record<string, [string, string]> = {
        "bg-custom": ["#6651a8", "#191522"], "bg-beach": ["#66d9f2", "#ffd889"], "bg-space": ["#09051f", "#6843aa"],
        "bg-city": ["#071225", "#e044b2"], "bg-sakura": ["#ffd7e6", "#91d6cb"],
      };
      const [top, bottom] = palettes[effect] ?? palettes["bg-custom"];
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, top); gradient.addColorStop(1, bottom);
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center"; ctx.font = `${Math.round(width * .17)}px sans-serif`;
      const icons: Record<string, string> = { "bg-custom": "＋", "bg-beach": "☀️  〰️", "bg-space": "✦  🪐  ·", "bg-city": "▥  ▦  ▥", "bg-sakura": "🌸  〰  🌸" };
      ctx.fillText(icons[effect], width / 2, height * .25);
    }
    const person = document.createElement("canvas");
    person.width = width; person.height = height;
    const personContext = person.getContext("2d");
    if (personContext) {
      drawCover(personContext, source, sourceWidth, sourceHeight, width, height);
      if (personMask) {
        personContext.globalCompositeOperation = "destination-in";
        personContext.filter = "blur(2px)";
        personContext.drawImage(personMask, 0, 0, width, height);
        personContext.filter = "none";
      }
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.22)"; ctx.shadowBlur = 18;
      ctx.globalAlpha = personMask ? 1 : .18;
      ctx.drawImage(person, 0, 0); ctx.restore();
    }
  } else if (effect === "wave") {
    const sliceHeight = 8;
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    if (bufferContext) {
      drawCover(bufferContext, source, sourceWidth, sourceHeight, width, height);
      for (let y = 0; y < height; y += sliceHeight) {
        const offset = Math.sin(y / 34 + tick / 220) * 18;
        ctx.drawImage(buffer, 0, y, width, sliceHeight, offset, y, width, sliceHeight);
      }
    }
  } else if (effect === "mirror" || effect === "kaleido") {
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    if (bufferContext) {
      drawCover(bufferContext, source, sourceWidth, sourceHeight, width, height);
      if (effect === "mirror") {
        ctx.drawImage(buffer, 0, 0, width / 2, height, 0, 0, width / 2, height);
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(buffer, 0, 0, width / 2, height, 0, 0, width / 2, height);
      } else {
        const halfW = width / 2;
        const halfH = height / 2;
        for (let row = 0; row < 2; row += 1) {
          for (let col = 0; col < 2; col += 1) {
            ctx.save();
            ctx.translate(col ? width : 0, row ? height : 0);
            ctx.scale(col ? -1 : 1, row ? -1 : 1);
            ctx.drawImage(buffer, width * .18, height * .18, width * .64, height * .64, 0, 0, halfW, halfH);
            ctx.restore();
          }
        }
      }
    }
  } else if (effect === "quad") {
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    if (bufferContext) {
      drawCover(bufferContext, source, sourceWidth, sourceHeight, width, height);
      for (let row = 0; row < 2; row += 1) for (let col = 0; col < 2; col += 1) ctx.drawImage(buffer, 0, 0, width, height, col * width / 2, row * height / 2, width / 2, height / 2);
    }
  } else if (effect === "flip") {
    ctx.translate(0, height);
    ctx.scale(1, -1);
    drawCover(ctx, source, sourceWidth, sourceHeight, width, height);
  } else if (effect === "pixel") {
    const small = document.createElement("canvas");
    small.width = 54;
    small.height = Math.round((54 * height) / width);
    const smallContext = small.getContext("2d");
    if (smallContext) {
      drawCover(smallContext, source, sourceWidth, sourceHeight, small.width, small.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, width, height);
      ctx.imageSmoothingEnabled = true;
    }
  } else {
    drawCover(ctx, source, sourceWidth, sourceHeight, width, height);
    if (effect === "bighead") {
      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 0.39, width * 0.38, height * 0.37, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(snapshot, width * 0.21, height * 0.06, width * 0.58, height * 0.66, width * 0.08, -height * 0.01, width * 0.84, height * 0.79);
      ctx.restore();
    } else if (effect === "squish") {
      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.fillStyle = "#121018";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(snapshot, 0, 0, width, height, width * 0.17, 0, width * 0.66, height);
    } else if (effect === "stretch") {
      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.drawImage(snapshot, width * .2, 0, width * .6, height, 0, 0, width, height);
    } else if (effect === "fisheye") {
      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, width * .43, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(snapshot, width * .2, height * .2, width * .6, height * .6, width * .04, height * .04, width * .92, height * .92);
      ctx.restore();
    }
  }

  if (effect === "neon") {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "rgba(86, 229, 255, .18)");
    gradient.addColorStop(0.5, "rgba(255, 54, 172, .08)");
    gradient.addColorStop(1, "rgba(183, 255, 71, .16)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  if (effect === "vhs") {
    ctx.globalAlpha = .12;
    ctx.fillStyle = "#fff";
    for (let y = 0; y < height; y += 7) ctx.fillRect(0, y, width, 1);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255, 50, 120, .08)";
    ctx.fillRect(Math.sin(tick / 180) * 8, 0, width, height);
  }
  if (effect === "comic" || effect === "poster") {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = effect === "comic" ? "rgba(255, 225, 50, .08)" : "rgba(255, 70, 90, .08)";
    ctx.fillRect(0, 0, width, height);
  }
  const festivalIcons: Partial<Record<EffectId, string[]>> = {
    newyear: ["🧧", "✨", "福", "🏮"], valentine: ["💗", "💘", "♡", "✨"], christmas: ["❄️", "🎄", "❄️", "🎁"],
    halloween: ["🎃", "🦇", "👻", "🌙"], birthday: ["🎈", "🎉", "🎂", "✨"],
  };
  const decorations = festivalIcons[effect];
  if (decorations) {
    ctx.filter = "none"; ctx.textAlign = "center"; ctx.font = `${Math.round(width * .105)}px sans-serif`;
    const positions = [[.12, .16], [.84, .2], [.14, .82], [.84, .78]];
    decorations.forEach((icon, index) => {
      const [x, y] = positions[index];
      ctx.save(); ctx.translate(width * x, height * y + Math.sin(tick / 350 + index) * 8); ctx.rotate(index % 2 ? .12 : -.12); ctx.fillText(icon, 0, 0); ctx.restore();
    });
    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = `700 ${Math.round(width * .045)}px sans-serif`;
    const titles: Partial<Record<EffectId, string>> = { newyear: "HAPPY NEW YEAR", valentine: "LOVE IS IN THE AIR", christmas: "MERRY CHRISTMAS", halloween: "TRICK OR TREAT", birthday: "HAPPY BIRTHDAY" };
    ctx.fillText(titles[effect] ?? "", width / 2, height * .94);
  }
  ctx.restore();
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const customBackgroundRef = useRef<HTMLImageElement | null>(null);
  const segmenterRef = useRef<ImageSegmenter | null>(null);
  const segmenterLoadingRef = useRef<Promise<void> | null>(null);
  const personMaskRef = useRef<HTMLCanvasElement | null>(null);
  const segmentationSourceRef = useRef<HTMLCanvasElement | null>(null);
  const lastSegmentationRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const activeEffectRef = useRef<EffectId>("bighead");
  const [locale, setLocale] = useState<Locale>("zh");
  const [activeEffect, setActiveEffect] = useState<EffectId>("bighead");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("featured");
  const [cameraState, setCameraState] = useState<"idle" | "loading" | "live" | "denied">("idle");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [backgroundRevision, setBackgroundRevision] = useState(0);
  const [segmenterReady, setSegmenterReady] = useState(false);

  const initializeSegmenter = useCallback(() => {
    if (segmenterRef.current || segmenterLoadingRef.current) return segmenterLoadingRef.current;
    segmenterLoadingRef.current = (async () => {
      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      const options = { runningMode: "VIDEO" as const, outputConfidenceMasks: true, outputCategoryMask: false };
      try {
        segmenterRef.current = await ImageSegmenter.createFromOptions(vision, {
          ...options, baseOptions: { modelAssetPath: "/mediapipe/selfie_segmenter_landscape.tflite", delegate: "GPU" },
        });
      } catch {
        segmenterRef.current = await ImageSegmenter.createFromOptions(vision, {
          ...options, baseOptions: { modelAssetPath: "/mediapipe/selfie_segmenter_landscape.tflite", delegate: "CPU" },
        });
      }
      setSegmenterReady(true);
    })().catch(() => {
      segmenterLoadingRef.current = null;
      setSegmenterReady(false);
    });
    return segmenterLoadingRef.current;
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("fun-camera-locale");
    if (saved === "zh" || saved === "en") window.setTimeout(() => setLocale(saved), 0);
  }, []);

  useEffect(() => {
    activeEffectRef.current = activeEffect;
  }, [activeEffect]);

  const drawFrame = useCallback((tick = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const video = videoRef.current;
    const source = video;
    const sourceWidth = video?.videoWidth;
    const sourceHeight = video?.videoHeight;

    if (source && sourceWidth && sourceHeight) {
      if (activeEffectRef.current.startsWith("bg-") && segmenterRef.current && tick - lastSegmentationRef.current > 80) {
        lastSegmentationRef.current = tick;
        const segmentationSource = segmentationSourceRef.current ?? document.createElement("canvas");
        segmentationSource.width = canvas.width; segmentationSource.height = canvas.height;
        segmentationSourceRef.current = segmentationSource;
        const segmentationContext = segmentationSource.getContext("2d");
        if (segmentationContext) {
          segmentationContext.clearRect(0, 0, canvas.width, canvas.height);
          drawCover(segmentationContext, source, sourceWidth, sourceHeight, canvas.width, canvas.height);
          const result = segmenterRef.current.segmentForVideo(segmentationSource, tick);
          const mask = result.confidenceMasks?.[0];
          if (mask) {
            const values = mask.getAsFloat32Array();
            const imageData = new ImageData(mask.width, mask.height);
            for (let index = 0; index < values.length; index += 1) {
              const alpha = Math.max(0, Math.min(255, Math.round((values[index] - .15) * 340)));
              const offset = index * 4;
              imageData.data[offset] = 255; imageData.data[offset + 1] = 255; imageData.data[offset + 2] = 255; imageData.data[offset + 3] = alpha;
            }
            const maskCanvas = personMaskRef.current ?? document.createElement("canvas");
            maskCanvas.width = mask.width; maskCanvas.height = mask.height;
            maskCanvas.getContext("2d")?.putImageData(imageData, 0, 0);
            personMaskRef.current = maskCanvas;
          }
        }
      }
      renderEffect(ctx, source, sourceWidth, sourceHeight, canvas.width, canvas.height, activeEffectRef.current, tick, customBackgroundRef.current, personMaskRef.current);
    }

  }, []);

  useEffect(() => {
    if (cameraState === "live") {
      const loop = (tick: number) => {
        drawFrame(tick);
        frameRef.current = requestAnimationFrame(loop);
      };
      frameRef.current = requestAnimationFrame(loop);
    }
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [activeEffect, backgroundRevision, cameraState, drawFrame]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  useEffect(() => () => {
    stopCamera();
    segmenterRef.current?.close();
  }, [stopCamera]);

  const startCamera = async (mode = facingMode) => {
    setCameraState("loading");
    setResult(null);
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState("live");
    } catch {
      setCameraState("denied");
    }
  };

  const switchCamera = async () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextMode);
    await startCamera(nextMode);
  };

  const capture = () => {
    if (cameraState !== "live") return;
    setCountdown(3);
    let remaining = 3;
    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining === 0) {
        window.clearInterval(timer);
        setCountdown(null);
        drawFrame(performance.now());
        const data = canvasRef.current?.toDataURL("image/jpeg", 0.92);
        if (data) setResult(data);
        setFlash(true);
        window.setTimeout(() => setFlash(false), 220);
      } else {
        setCountdown(remaining);
      }
    }, 760);
  };

  const randomize = () => {
    const playful = effects.filter((effect) => effect.id !== "clean");
    let next = playful[Math.floor(Math.random() * playful.length)].id;
    if (next === activeEffect && playful.length > 1) next = playful[(playful.findIndex((effect) => effect.id === next) + 1) % playful.length].id;
    setActiveEffect(next);
    const nextEffect = effects.find((effect) => effect.id === next);
    if (nextEffect) setActiveCategory(nextEffect.category);
    setPickerOpen(false);
  };

  const handleBackgroundUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      customBackgroundRef.current = image;
      setBackgroundRevision((value) => value + 1);
      setActiveEffect("bg-custom");
      setActiveCategory("background");
      initializeSegmenter();
      setPickerOpen(false);
      URL.revokeObjectURL(objectUrl);
    };
    image.src = objectUrl;
    event.target.value = "";
  };

  const current = effects.find((effect) => effect.id === activeEffect) ?? effects[0];
  const t = copy[locale];
  const categoryName = (category: CategoryId) => locale === "zh" ? categories.find((item) => item.id === category)?.name ?? "推荐" : categoryEnglish[category];
  const effectName = (effect: Effect) => locale === "zh" ? effect.name : effectEnglish[effect.id].name;
  const effectLabel = (effect: Effect) => locale === "zh" ? effect.label : effectEnglish[effect.id].label;
  const currentCategoryName = categoryName(current.category);
  const displayedEffects = effectsForCategory(activeCategory);

  const changeLocale = (next: Locale) => {
    setLocale(next);
    window.localStorage.setItem("fun-camera-locale", next);
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
  };

  const chooseCategory = (category: CategoryId) => {
    setActiveCategory(category);
    const first = effectsForCategory(category)[0];
    if (first) setActiveEffect(first.id);
    if (category === "background") initializeSegmenter();
  };

  const chooseEffect = (effect: Effect) => {
    if (effect.id === "bg-custom") {
      backgroundInputRef.current?.click();
      return;
    }
    setActiveEffect(effect.id);
    setActiveCategory(effect.category);
    if (effect.category === "background") initializeSegmenter();
    setPickerOpen(false);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label={t.home}>
          <span className="brand-mark">FC</span>
          <span>FUN CAMERA</span>
        </a>
        <div className="privacy-pill"><span />{t.privacy}</div>
        <div className="header-actions">
          <div className="language-switch" aria-label="Language">
            <button type="button" className={locale === "zh" ? "active" : ""} onClick={() => changeLocale("zh")}>中</button>
            <button type="button" className={locale === "en" ? "active" : ""} onClick={() => changeLocale("en")}>EN</button>
          </div>
          <button className="about-button" type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>{t.howLink}</button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">NO PERFECT FACE REQUIRED</p>
          <h1>{t.headlineA}<br /><em>{t.headlineB}</em></h1>
          <p className="lede">{t.lede}</p>
          <div className="hero-actions">
            <button className="primary-cta" type="button" onClick={() => startCamera()}>
              <span>{t.start}</span><b>↗</b>
            </button>
            <button className="secondary-cta" type="button" onClick={() => document.getElementById("effects")?.scrollIntoView({ behavior: "smooth" })}>{t.browse}</button>
          </div>
          <div className="tiny-note"><span>✦</span> {t.note}</div>
        </div>

        <div className="studio-card">
          <div className="studio-meta">
            <div><span className="live-dot" />{cameraState === "live" ? "LIVE" : "READY"}</div>
            <span>01 / FUN MODE</span>
          </div>

          <div className={`camera-stage effect-${activeEffect}`} style={{ "--effect-color": current.color } as React.CSSProperties}>
            <video ref={videoRef} playsInline muted className="source-video" />
            <canvas ref={canvasRef} width={720} height={720} aria-label={t.canvasAria} />
            {cameraState === "idle" && (
              <div className="camera-empty">
                <div className="face-orbit"><span>◉</span></div>
                <strong>{t.readyTitle}</strong>
                <p>{t.readyText}</p>
                <button type="button" onClick={() => startCamera()}>{t.allow}</button>
              </div>
            )}
            {cameraState === "loading" && <div className="camera-message"><span className="loader" />{t.loading}</div>}
            {cameraState === "denied" && (
              <div className="camera-empty denied">
                <div className="face-orbit"><span>×</span></div>
                <strong>{t.deniedTitle}</strong>
                <p>{t.deniedText}</p>
                <button type="button" onClick={() => startCamera()}>{t.retry}</button>
              </div>
            )}
            {countdown !== null && <div className="countdown" aria-live="assertive">{countdown}</div>}
            {flash && <div className="flash" />}
            {cameraState === "live" && <div className="effect-tag"><span style={{ background: current.color }} />{currentCategoryName} - {effectName(current)}</div>}
            {cameraState === "live" && current.category === "background" && !segmenterReady && <div className="segmenter-status"><span className="loader" />{t.backgroundLoading}</div>}
          </div>

          <div className="studio-controls">
            <button className="icon-control" type="button" onClick={() => setPickerOpen(true)} aria-label={t.effectsAria}><span>◫</span>{t.effects}</button>
            <button className="shutter" type="button" onClick={capture} disabled={cameraState !== "live"} aria-label={t.captureAria}><span /></button>
            <button className="icon-control" type="button" onClick={switchCamera} disabled={cameraState !== "live"} aria-label={t.flipAria}><span>↻</span>{t.flip}</button>
          </div>

          {pickerOpen && (
            <div className="effect-picker" role="dialog" aria-modal="true" aria-label={t.pickerTitle}>
              <div className="picker-header">
                <div><strong>{t.pickerTitle}</strong><span>{t.pickerHint}</span></div>
                <button type="button" onClick={() => setPickerOpen(false)} aria-label={t.closePicker}>×</button>
              </div>
              <div className="picker-categories" role="tablist" aria-label={t.categoriesAria}>
                {categories.map((category) => (
                  <button key={category.id} type="button" role="tab" aria-selected={activeCategory === category.id} className={activeCategory === category.id ? "active" : ""} onClick={() => setActiveCategory(category.id)}>
                    {categoryName(category.id)}
                  </button>
                ))}
              </div>
              <div className="picker-effects">
                {effectsForCategory(activeCategory).map((effect) => (
                  <button key={effect.id} type="button" className={activeEffect === effect.id ? "active" : ""} onClick={() => chooseEffect(effect)}>
                    <span style={{ "--picker-color": effect.color } as React.CSSProperties}>{effect.emoji}</span>
                    <strong>{effectName(effect)}</strong>
                    <small>{effectLabel(effect)}</small>
                  </button>
                ))}
              </div>
              <button className="surprise-button" type="button" onClick={randomize}><span>✣</span>{t.surprise}</button>
            </div>
          )}
        </div>
      </section>

      <section className="effects-section" id="effects" aria-labelledby="effects-title">
        <div className="section-heading">
          <div><p className="eyebrow">CHOOSE YOUR CHAOS</p><h2 id="effects-title">{t.effectsTitle}</h2></div>
          <p>{t.effectsText}</p>
        </div>
        <div className="category-tabs" role="tablist" aria-label={t.categoriesAria}>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              className={activeCategory === category.id ? "active" : ""}
              onClick={() => chooseCategory(category.id)}
            >
              <span>{category.icon}</span>{categoryName(category.id)}<small>{effectsForCategory(category.id).length}</small>
            </button>
          ))}
        </div>
        <div className="category-summary"><span>{categoryName(activeCategory)}</span><p>{displayedEffects.length} {t.liveEffects}</p></div>
        <div className="effect-grid">
          {displayedEffects.map((effect, index) => (
            <button
              key={effect.id}
              type="button"
              className={`effect-card ${activeEffect === effect.id ? "active" : ""}`}
              onClick={() => chooseEffect(effect)}
              style={{ "--card-color": effect.color } as React.CSSProperties}
            >
              <span className="effect-index">0{index + 1}</span>
              <span className="effect-emoji">{effect.emoji}</span>
              <strong>{effectName(effect)}</strong>
              <small>{effectLabel(effect)}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="how-section" id="about">
        <p className="eyebrow">THREE STEPS. ZERO PRESSURE.</p>
        <div className="how-grid">
          <article><span>01</span><h3>{t.step1}</h3><p>{t.step1Text}</p></article>
          <article><span>02</span><h3>{t.step2}</h3><p>{t.step2Text}</p></article>
          <article><span>03</span><h3>{t.step3}</h3><p>{t.step3Text}</p></article>
        </div>
      </section>

      <footer><span>FUN CAMERA STUDIO</span><p>{t.footer}</p><span>© 2026</span></footer>

      <input ref={backgroundInputRef} className="sr-only" type="file" accept="image/*" onChange={handleBackgroundUpload} aria-label={t.customBackground} />

      {result && (
        <div className="result-modal" role="dialog" aria-modal="true" aria-label={t.resultAria}>
          <div className="result-panel">
            <div className="result-top"><span>LOOK AT YOU!</span><button type="button" onClick={() => setResult(null)} aria-label={t.close}>×</button></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result} alt={`${t.photoAlt}: ${effectName(current)}`} />
            <div className="result-copy"><h2>{t.resultTitle}</h2><p>{currentCategoryName} - {effectName(current)} · {t.localOnly}</p></div>
            <div className="result-actions">
              <button type="button" onClick={() => setResult(null)}>{t.retake}</button>
              <a href={result} download={`fun-camera-${activeEffect}.jpg`}>{t.save}</a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
