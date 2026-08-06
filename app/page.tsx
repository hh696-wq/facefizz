"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";

type EffectId = "clean" | "bighead" | "squish" | "wave" | "mirror" | "pixel" | "noir" | "neon";

type Effect = {
  id: EffectId;
  name: string;
  emoji: string;
  label: string;
  color: string;
};

const effects: Effect[] = [
  { id: "clean", name: "原相机", emoji: "✦", label: "自然", color: "#d8ff66" },
  { id: "bighead", name: "宇宙大头", emoji: "🤯", label: "鬼脸", color: "#ff8fb3" },
  { id: "squish", name: "窄脸怪", emoji: "😵", label: "鬼脸", color: "#a796ff" },
  { id: "wave", name: "果冻脸", emoji: "〰", label: "动态", color: "#65e6ff" },
  { id: "mirror", name: "对称星人", emoji: "◐", label: "镜像", color: "#ffbf5e" },
  { id: "pixel", name: "像素玩家", emoji: "▦", label: "复古", color: "#69f0ae" },
  { id: "noir", name: "黑白漫画", emoji: "◑", label: "滤镜", color: "#e8e8ec" },
  { id: "neon", name: "霓虹夜游", emoji: "⚡", label: "滤镜", color: "#ff75ed" },
];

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
) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.filter = effect === "noir"
    ? "grayscale(1) contrast(1.35) brightness(1.05)"
    : effect === "neon"
      ? "saturate(2.2) contrast(1.22) hue-rotate(18deg)"
      : "none";

  if (effect === "wave") {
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
  } else if (effect === "mirror") {
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    if (bufferContext) {
      drawCover(bufferContext, source, sourceWidth, sourceHeight, width, height);
      ctx.drawImage(buffer, 0, 0, width / 2, height, 0, 0, width / 2, height);
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(buffer, 0, 0, width / 2, height, 0, 0, width / 2, height);
    }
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
  ctx.restore();
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const activeEffectRef = useRef<EffectId>("bighead");
  const [activeEffect, setActiveEffect] = useState<EffectId>("bighead");
  const [cameraState, setCameraState] = useState<"idle" | "loading" | "live" | "denied" | "upload">("idle");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    activeEffectRef.current = activeEffect;
  }, [activeEffect]);

  const drawFrame = useCallback((tick = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const video = videoRef.current;
    const image = imageRef.current;
    const source = cameraState === "upload" ? image : video;
    const sourceWidth = cameraState === "upload" ? image?.naturalWidth : video?.videoWidth;
    const sourceHeight = cameraState === "upload" ? image?.naturalHeight : video?.videoHeight;

    if (source && sourceWidth && sourceHeight) {
      renderEffect(ctx, source, sourceWidth, sourceHeight, canvas.width, canvas.height, activeEffectRef.current, tick);
    }

  }, [cameraState]);

  useEffect(() => {
    if (cameraState === "upload") drawFrame(performance.now());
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
  }, [activeEffect, cameraState, drawFrame]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const startCamera = async (mode = facingMode) => {
    setCameraState("loading");
    setResult(null);
    imageRef.current = null;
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
    if (cameraState !== "live" && cameraState !== "upload") return;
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
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    stopCamera();
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setCameraState("upload");
      setResult(null);
    };
    image.src = URL.createObjectURL(file);
  };

  const current = effects.find((effect) => effect.id === activeEffect) ?? effects[0];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Fun Camera Studio 首页">
          <span className="brand-mark">FC</span>
          <span>FUN CAMERA</span>
        </a>
        <div className="privacy-pill"><span />画面仅在本机处理</div>
        <button className="about-button" type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>怎么玩？</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">NO PERFECT FACE REQUIRED</p>
          <h1>认真生活，<br /><em>偶尔变形。</em></h1>
          <p className="lede">打开摄像头，挑一个奇怪模板。三秒以后，你可能会认识一个全新的自己。</p>
          <div className="hero-actions">
            <button className="primary-cta" type="button" onClick={() => startCamera()}>
              <span>开启相机</span><b>↗</b>
            </button>
            <button className="secondary-cta" type="button" onClick={() => uploadRef.current?.click()}>上传一张照片</button>
          </div>
          <div className="tiny-note"><span>✦</span> 无需注册 · 不上传原图 · 免费玩</div>
        </div>

        <div className="studio-card">
          <div className="studio-meta">
            <div><span className="live-dot" />{cameraState === "live" ? "LIVE" : cameraState === "upload" ? "PHOTO" : "READY"}</div>
            <span>01 / FUN MODE</span>
          </div>

          <div className={`camera-stage effect-${activeEffect}`} style={{ "--effect-color": current.color } as React.CSSProperties}>
            <video ref={videoRef} playsInline muted className="source-video" />
            <canvas ref={canvasRef} width={720} height={720} aria-label="趣味相机实时预览" />
            {cameraState === "idle" && (
              <div className="camera-empty">
                <div className="face-orbit"><span>◉</span></div>
                <strong>准备好变形了吗？</strong>
                <p>点击下方按钮开启摄像头</p>
                <button type="button" onClick={() => startCamera()}>允许相机访问</button>
              </div>
            )}
            {cameraState === "loading" && <div className="camera-message"><span className="loader" />正在唤醒镜头…</div>}
            {cameraState === "denied" && (
              <div className="camera-empty denied">
                <div className="face-orbit"><span>×</span></div>
                <strong>没有拿到相机权限</strong>
                <p>可以检查浏览器权限，或先上传照片体验。</p>
                <button type="button" onClick={() => uploadRef.current?.click()}>上传照片</button>
              </div>
            )}
            {countdown !== null && <div className="countdown" aria-live="assertive">{countdown}</div>}
            {flash && <div className="flash" />}
            {(cameraState === "live" || cameraState === "upload") && <div className="effect-tag"><span style={{ background: current.color }} />{current.name}</div>}
          </div>

          <div className="studio-controls">
            <button className="icon-control" type="button" onClick={randomize} aria-label="随机选择效果"><span>✣</span>随机</button>
            <button className="shutter" type="button" onClick={capture} disabled={cameraState !== "live" && cameraState !== "upload"} aria-label="倒计时拍照"><span /></button>
            <button className="icon-control" type="button" onClick={switchCamera} disabled={cameraState !== "live"} aria-label="切换前后摄像头"><span>↻</span>翻转</button>
          </div>
        </div>
      </section>

      <section className="effects-section" aria-labelledby="effects-title">
        <div className="section-heading">
          <div><p className="eyebrow">CHOOSE YOUR CHAOS</p><h2 id="effects-title">今天想变成谁？</h2></div>
          <p>效果实时发生。放心试，照片只在你按下快门时生成。</p>
        </div>
        <div className="effect-grid">
          {effects.map((effect, index) => (
            <button
              key={effect.id}
              type="button"
              className={`effect-card ${activeEffect === effect.id ? "active" : ""}`}
              onClick={() => setActiveEffect(effect.id)}
              style={{ "--card-color": effect.color } as React.CSSProperties}
            >
              <span className="effect-index">0{index + 1}</span>
              <span className="effect-emoji">{effect.emoji}</span>
              <strong>{effect.name}</strong>
              <small>{effect.label}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="how-section" id="about">
        <p className="eyebrow">THREE STEPS. ZERO PRESSURE.</p>
        <div className="how-grid">
          <article><span>01</span><h3>开镜头</h3><p>授权只用于当前页面。关闭页面，相机随即停止。</p></article>
          <article><span>02</span><h3>挑一个怪样子</h3><p>大头、果冻、像素或霓虹，实时预览，不满意就继续换。</p></article>
          <article><span>03</span><h3>留下这一秒</h3><p>倒计时拍照，下载到设备。你决定它要不要被分享。</p></article>
        </div>
      </section>

      <footer><span>FUN CAMERA STUDIO</span><p>你的脸，你的设备，你的快乐。</p><span>© 2026</span></footer>

      <input ref={uploadRef} className="sr-only" type="file" accept="image/*" onChange={handleUpload} />

      {result && (
        <div className="result-modal" role="dialog" aria-modal="true" aria-label="拍照结果">
          <div className="result-panel">
            <div className="result-top"><span>LOOK AT YOU!</span><button type="button" onClick={() => setResult(null)} aria-label="关闭结果">×</button></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result} alt={`使用${current.name}效果拍摄的照片`} />
            <div className="result-copy"><h2>这一张，有点意思。</h2><p>{current.name} · 图片只生成在当前设备</p></div>
            <div className="result-actions">
              <button type="button" onClick={() => setResult(null)}>重新拍</button>
              <a href={result} download={`fun-camera-${activeEffect}.jpg`}>保存照片 ↓</a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
