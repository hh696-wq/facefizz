"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { FilesetResolver, ImageSegmenter } from "@mediapipe/tasks-vision";
import Image from "next/image";

type CategoryId = "featured" | "warp" | "mirror" | "stickers" | "frames" | "art" | "retro" | "color" | "festival" | "background";
type EffectId = "clean" | "bighead" | "squish" | "wave" | "stretch" | "fisheye" | "tallhead" | "tinyhead" | "mirror" | "quad" | "kaleido" | "flip" | "triptych" | "pixel" | "vhs" | "sepia" | "thermal" | "gameboy" | "crt" | "noir" | "comic" | "poster" | "sketch" | "duotone" | "glitch" | "neon" | "ice" | "sunset" | "candy" | "dream" | "xray" | "mint" | "fire" | "cat" | "bunny" | "crown" | "glasses" | "mustache" | "angel" | "devil" | "magazine" | "wanted" | "filmstrip" | "heartframe" | "starframe" | "newyear" | "valentine" | "christmas" | "halloween" | "birthday" | "midautumn" | "songkran" | "bg-custom" | "bg-beach" | "bg-space" | "bg-city" | "bg-sakura" | "bg-forest" | "bg-cafe" | "bg-snow";
type Locale = "zh" | "zh-Hant" | "en" | "ja" | "ko" | "th" | "ms";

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
  { id: "stickers", name: "贴纸装扮", icon: "◇" },
  { id: "frames", name: "趣味相框", icon: "▱" },
  { id: "art", name: "艺术滤镜", icon: "✎" },
  { id: "retro", name: "复古像素", icon: "▦" },
  { id: "color", name: "色彩氛围", icon: "◒" },
  { id: "festival", name: "节日装扮", icon: "✺" },
  { id: "background", name: "背景场景", icon: "▣" },
];

const categoryEnglish: Record<CategoryId, string> = {
  featured: "Featured", warp: "Face Warp", mirror: "Mirror & Clone", stickers: "Stickers", frames: "Fun Frames", art: "Art Filters", retro: "Retro & Pixel", color: "Color Moods",
  festival: "Festivals", background: "Backgrounds",
};

const categoryLocalized: Record<Exclude<Locale, "zh" | "en">, Record<CategoryId, string>> = {
  "zh-Hant": { featured: "推薦", warp: "鬼臉變形", mirror: "鏡像分身", stickers: "貼紙裝扮", frames: "趣味相框", art: "藝術濾鏡", retro: "復古像素", color: "色彩氛圍", festival: "節日裝扮", background: "背景場景" },
  ja: { featured: "おすすめ", warp: "顔変形", mirror: "ミラー", stickers: "ステッカー", frames: "フレーム", art: "アート", retro: "レトロ", color: "カラームード", festival: "季節イベント", background: "背景" },
  ko: { featured: "추천", warp: "얼굴 변형", mirror: "미러 분신", stickers: "스티커", frames: "재미있는 프레임", art: "아트 필터", retro: "레트로 픽셀", color: "컬러 무드", festival: "시즌 테마", background: "배경" },
  th: { featured: "แนะนำ", warp: "บิดใบหน้า", mirror: "กระจกและโคลน", stickers: "สติกเกอร์", frames: "กรอบสนุก", art: "ฟิลเตอร์ศิลป์", retro: "เรโทรพิกเซล", color: "โทนสี", festival: "เทศกาล", background: "พื้นหลัง" },
  ms: { featured: "Pilihan", warp: "Ubah Wajah", mirror: "Cermin & Klon", stickers: "Pelekat", frames: "Bingkai", art: "Penapis Seni", retro: "Retro & Piksel", color: "Suasana Warna", festival: "Perayaan", background: "Latar Belakang" },
};

const effectEnglish: Record<EffectId, { name: string; label: string }> = {
  clean: { name: "Original", label: "Natural" }, bighead: { name: "Cosmic Big Head", label: "Popular" }, squish: { name: "Tiny Face", label: "Squeeze" },
  wave: { name: "Jelly Face", label: "Motion" }, stretch: { name: "Wide Stretch", label: "Stretch" }, fisheye: { name: "Fisheye Bubble", label: "Bulge" }, tallhead: { name: "Tall Head", label: "Stretch" }, tinyhead: { name: "Tiny Head", label: "Funny" },
  mirror: { name: "Symmetry Alien", label: "Mirror" }, quad: { name: "Four Clones", label: "4-up" }, kaleido: { name: "Kaleidoscope", label: "Classic" },
  flip: { name: "Upside Down", label: "Flip" }, triptych: { name: "Triple Clone", label: "3-up" }, xray: { name: "X-Ray", label: "Invert" }, noir: { name: "Film Noir", label: "Contrast" },
  comic: { name: "Pop Comic", label: "Popular" }, poster: { name: "Poster Blocks", label: "Bold Color" }, sketch: { name: "Pencil Sketch", label: "Drawing" },
  dream: { name: "Soft Dream", label: "Glow" }, duotone: { name: "Duotone Pop", label: "Graphic" }, glitch: { name: "Digital Glitch", label: "Motion" }, pixel: { name: "Pixel Player", label: "8-bit" }, vhs: { name: "Video Tape", label: "VHS" },
  sepia: { name: "Old Photo", label: "Sepia" }, thermal: { name: "Thermal View", label: "Experimental" }, gameboy: { name: "Pocket Console", label: "4-color" }, crt: { name: "CRT Screen", label: "Scanlines" }, neon: { name: "Neon Night", label: "Saturated" },
  ice: { name: "Glacier Blue", label: "Cool" }, sunset: { name: "Sunset Orange", label: "Warm" }, candy: { name: "Candy Space", label: "Sweet" }, mint: { name: "Mint Soda", label: "Fresh" }, fire: { name: "Fire Glow", label: "Hot" },
  cat: { name: "Cat Ears", label: "Cute" }, bunny: { name: "Bunny Ears", label: "Cute" }, crown: { name: "Royal Crown", label: "Royal" }, glasses: { name: "Cool Shades", label: "Cool" }, mustache: { name: "Big Mustache", label: "Classic" }, angel: { name: "Little Angel", label: "Halo" }, devil: { name: "Little Devil", label: "Mischief" },
  magazine: { name: "Cover Star", label: "Editorial" }, wanted: { name: "Wanted Poster", label: "Western" }, filmstrip: { name: "Film Strip", label: "Cinema" }, heartframe: { name: "Heart Frame", label: "Love" }, starframe: { name: "Star Frame", label: "Sparkle" },
  newyear: { name: "Lunar New Year", label: "Good Fortune" }, valentine: { name: "Valentine Hearts", label: "Love" }, christmas: { name: "Merry Christmas", label: "Snow" },
  halloween: { name: "Halloween Night", label: "Spooky" }, birthday: { name: "Birthday Party", label: "Celebrate" }, midautumn: { name: "Moon Festival", label: "Moonlight" }, songkran: { name: "Songkran Splash", label: "Water" },
  "bg-custom": { name: "My Background", label: "Choose Photo" }, "bg-beach": { name: "Summer Beach", label: "Vacation" }, "bg-space": { name: "Deep Space", label: "Cosmic" },
  "bg-city": { name: "Neon City", label: "Night" }, "bg-sakura": { name: "Sakura Garden", label: "Spring" }, "bg-forest": { name: "Magic Forest", label: "Nature" }, "bg-cafe": { name: "Cozy Café", label: "Lifestyle" }, "bg-snow": { name: "Snow World", label: "Winter" },
};

const localizedEffectNames: Record<Exclude<Locale, "zh" | "en">, Partial<Record<EffectId, string>>> = {
  "zh-Hant": { clean: "原相機", bighead: "宇宙大頭", squish: "窄臉怪", wave: "果凍臉", stretch: "橫向拉伸", fisheye: "魚眼泡泡", mirror: "對稱星人", quad: "四格分身", kaleido: "萬花筒", flip: "上下顛倒", pixel: "像素玩家", vhs: "錄影帶", sepia: "舊日相紙", thermal: "熱成像", noir: "黑白電影", comic: "普普漫畫", poster: "海報色塊", sketch: "鉛筆速寫", neon: "霓虹夜遊", ice: "冰川藍調", sunset: "落日橘光", candy: "糖果宇宙", dream: "柔焦夢境", xray: "X 光片", newyear: "新年納福", valentine: "情人節心動", christmas: "聖誕快樂", halloween: "萬聖夜", birthday: "生日派對", "bg-custom": "我的背景", "bg-beach": "夏日海灘", "bg-space": "深空漫遊", "bg-city": "霓虹都市", "bg-sakura": "櫻花庭院" },
  ja: { clean: "オリジナル", bighead: "宇宙ビッグヘッド", squish: "ミニフェイス", wave: "ゼリーフェイス", stretch: "ワイドストレッチ", fisheye: "魚眼バブル", mirror: "左右対称", quad: "4分身", kaleido: "万華鏡", flip: "上下反転", pixel: "ピクセル", vhs: "ビデオテープ", sepia: "古い写真", thermal: "サーマル", noir: "白黒映画", comic: "ポップコミック", poster: "ポスター", sketch: "鉛筆スケッチ", neon: "ネオンナイト", ice: "アイスブルー", sunset: "夕焼け", candy: "キャンディ", dream: "ソフトドリーム", xray: "X線", newyear: "お正月", valentine: "バレンタイン", christmas: "クリスマス", halloween: "ハロウィン", birthday: "誕生日パーティー", "bg-custom": "マイ背景", "bg-beach": "夏のビーチ", "bg-space": "宇宙旅行", "bg-city": "ネオンシティ", "bg-sakura": "桜の庭" },
  ko: { clean: "원본 카메라", bighead: "우주 대두", squish: "작은 얼굴", wave: "젤리 얼굴", stretch: "가로 늘이기", fisheye: "어안 버블", mirror: "대칭 외계인", quad: "네쌍둥이", kaleido: "만화경", flip: "상하 반전", pixel: "픽셀 플레이어", vhs: "비디오테이프", sepia: "옛날 사진", thermal: "열화상", noir: "흑백 영화", comic: "팝 코믹", poster: "포스터 컬러", sketch: "연필 스케치", neon: "네온 나이트", ice: "빙하 블루", sunset: "선셋 오렌지", candy: "캔디 우주", dream: "소프트 드림", xray: "엑스레이", newyear: "새해 복", valentine: "밸런타인", christmas: "메리 크리스마스", halloween: "핼러윈", birthday: "생일 파티", "bg-custom": "내 배경", "bg-beach": "여름 해변", "bg-space": "우주 여행", "bg-city": "네온 도시", "bg-sakura": "벚꽃 정원" },
  th: { clean: "กล้องปกติ", bighead: "หัวโตอวกาศ", squish: "หน้าเล็ก", wave: "หน้าเยลลี่", stretch: "หน้ายืด", fisheye: "เลนส์ตาปลา", mirror: "หน้าสมมาตร", quad: "สี่ร่าง", kaleido: "ภาพลานตา", flip: "กลับหัว", pixel: "พิกเซล", vhs: "วิดีโอเทป", sepia: "ภาพเก่า", thermal: "ภาพความร้อน", noir: "หนังขาวดำ", comic: "ป๊อปคอมิก", poster: "สีโปสเตอร์", sketch: "ภาพดินสอ", neon: "นีออนไนท์", ice: "ฟ้าน้ำแข็ง", sunset: "แสงอาทิตย์ตก", candy: "จักรวาลลูกกวาด", dream: "ฝันนุ่มนวล", xray: "เอ็กซเรย์", newyear: "ตรุษจีน", valentine: "วาเลนไทน์", christmas: "คริสต์มาส", halloween: "ฮาโลวีน", birthday: "ปาร์ตี้วันเกิด", "bg-custom": "พื้นหลังของฉัน", "bg-beach": "ชายหาดฤดูร้อน", "bg-space": "ท่องอวกาศ", "bg-city": "เมืองนีออน", "bg-sakura": "สวนซากุระ" },
  ms: { clean: "Kamera Asal", bighead: "Kepala Besar Kosmik", squish: "Wajah Kecil", wave: "Wajah Jeli", stretch: "Regang Lebar", fisheye: "Gelembung Mata Ikan", mirror: "Wajah Simetri", quad: "Empat Klon", kaleido: "Kaleidoskop", flip: "Terbalik", pixel: "Pemain Piksel", vhs: "Pita Video", sepia: "Foto Lama", thermal: "Pandangan Haba", noir: "Filem Hitam Putih", comic: "Komik Pop", poster: "Warna Poster", sketch: "Lakaran Pensel", neon: "Malam Neon", ice: "Biru Glasier", sunset: "Cahaya Senja", candy: "Alam Gula-gula", dream: "Mimpi Lembut", xray: "Sinar-X", newyear: "Tahun Baharu", valentine: "Hari Valentine", christmas: "Hari Krismas", halloween: "Halloween", birthday: "Pesta Hari Jadi", "bg-custom": "Latar Saya", "bg-beach": "Pantai Musim Panas", "bg-space": "Angkasa Lepas", "bg-city": "Bandar Neon", "bg-sakura": "Taman Sakura" },
};

const localeOptions: { id: Locale; label: string; lang: string }[] = [
  { id: "zh", label: "简", lang: "zh-CN" }, { id: "zh-Hant", label: "繁", lang: "zh-TW" }, { id: "en", label: "EN", lang: "en" },
  { id: "ja", label: "日本語", lang: "ja" }, { id: "ko", label: "한국어", lang: "ko" }, { id: "th", label: "ไทย", lang: "th" }, { id: "ms", label: "BM", lang: "ms" },
];

const baseCopy = {
  zh: {
    home: "FaceFizz.fun 首页", privacy: "画面仅在本机处理", howLink: "怎么玩？", headlineA: "认真生活，", headlineB: "偶尔变形。",
    lede: "打开摄像头，挑一个奇怪模板。三秒以后，你可能会认识一个全新的自己。", start: "开启相机", browse: "浏览效果",
    note: "无需注册 · 不上传原图 · 免费玩", readyTitle: "准备好变形了吗？", readyText: "点击下方按钮开启摄像头", allow: "允许相机访问",
    loading: "正在唤醒镜头…", deniedTitle: "没有拿到相机权限", deniedText: "请在浏览器设置中允许相机访问，然后重试。", retry: "重新开启相机", effects: "效果", flip: "翻转",
    effectsAria: "选择指定效果", pickerTitle: "选择一个效果", pickerHint: "分类浏览并点击使用", surprise: "随机来一个", closePicker: "关闭效果选择器", flipAria: "切换左右镜像", captureAria: "倒计时拍照", canvasAria: "趣味相机实时预览",
    effectsTitle: "今天想变成谁？", effectsText: "从经典变形、镜像分身到节日装扮与自定义背景。效果实时发生，照片只在按下快门时生成。",
    categoriesAria: "效果分类", liveEffects: "个实时效果", step1: "开镜头", step1Text: "授权只用于当前页面。关闭页面，相机随即停止。",
    step2: "挑一个怪样子", step2Text: "大头、果冻、像素或霓虹，实时预览，不满意就继续换。", step3: "留下这一秒", step3Text: "倒计时拍照，下载到设备。你决定它要不要被分享。",
    footer: "你的脸，你的设备，你的快乐。", resultAria: "拍照结果", close: "关闭结果", resultTitle: "这一张，有点意思。", localOnly: "图片只生成在当前设备",
    retake: "重新拍", save: "保存照片 ↓", photoAlt: "使用效果拍摄的照片", customBackground: "选择自己的背景图片", backgroundLoading: "AI 正在识别人像…",
  },
  en: {
    home: "FaceFizz.fun home", privacy: "Processed only on this device", howLink: "How it works", headlineA: "Take life seriously.", headlineB: "Not your face.",
    lede: "Open the camera, pick something strange, and meet a completely different version of yourself in three seconds.", start: "Open camera", browse: "Browse effects",
    note: "No account · No original upload · Free to play", readyTitle: "Ready to get weird?", readyText: "Tap below to enable your camera", allow: "Allow camera",
    loading: "Waking up the camera…", deniedTitle: "Camera access unavailable", deniedText: "Allow camera access in your browser settings, then try again.", retry: "Try camera again", effects: "Effects", flip: "Flip",
    effectsAria: "Choose a specific effect", pickerTitle: "Choose an effect", pickerHint: "Browse a category and tap to apply", surprise: "Surprise me", closePicker: "Close effect picker", flipAria: "Toggle horizontal mirror", captureAria: "Take a timed photo", canvasAria: "Live funny camera preview",
    effectsTitle: "Who are you today?", effectsText: "From classic warps and mirror clones to festival looks and custom backgrounds. Everything happens live; a photo exists only when you press the shutter.",
    categoriesAria: "Effect categories", liveEffects: "live effects", step1: "Open the camera", step1Text: "Permission is used only on this page. Close it and the camera stops.",
    step2: "Pick something weird", step2Text: "Big head, jelly, pixel or neon—preview it live and keep switching.", step3: "Keep the moment", step3Text: "Take a timed photo and save it. You decide whether it gets shared.",
    footer: "Your face. Your device. Your fun.", resultAria: "Photo result", close: "Close result", resultTitle: "Okay, this one is fun.", localOnly: "Created only on this device",
    retake: "Retake", save: "Save photo ↓", photoAlt: "Photo captured with an effect", customBackground: "Choose your own background image", backgroundLoading: "AI is finding you…",
  },
} as const;

const copy = {
  ...baseCopy,
  "zh-Hant": { ...baseCopy.zh, home: "Fun Camera Studio 首頁", privacy: "畫面僅在本機處理", howLink: "怎麼玩？", headlineA: "認真生活，", headlineB: "偶爾變形。", lede: "打開相機，挑一個奇怪模板。三秒以後，你可能會認識一個全新的自己。", start: "開啟相機", browse: "瀏覽效果", note: "無需註冊 · 不上傳原圖 · 免費玩", readyTitle: "準備好變形了嗎？", readyText: "點擊下方按鈕開啟相機", allow: "允許相機存取", loading: "正在喚醒鏡頭…", deniedTitle: "無法使用相機", deniedText: "請在瀏覽器設定中允許相機存取，然後重試。", retry: "重新開啟相機", effects: "效果", flip: "翻轉", pickerTitle: "選擇一個效果", pickerHint: "依分類瀏覽並點擊使用", surprise: "隨機來一個", effectsTitle: "今天想變成誰？", effectsText: "從經典變形、鏡像分身到節日裝扮與自訂背景。所有效果都即時產生。", liveEffects: "個即時效果", step1: "開鏡頭", step1Text: "授權只用於目前頁面，關閉頁面後相機隨即停止。", step2: "挑一個怪樣子", step2Text: "大頭、果凍、像素或霓虹，即時預覽並自由切換。", step3: "留下這一秒", step3Text: "倒數拍照並儲存到裝置，由你決定是否分享。", footer: "你的臉，你的裝置，你的快樂。", resultTitle: "這一張，有點意思。", localOnly: "圖片只在目前裝置產生", retake: "重新拍", save: "儲存照片 ↓", customBackground: "選擇自己的背景圖片", backgroundLoading: "AI 正在辨識人像…" },
  ja: { ...baseCopy.en, home: "Fun Camera Studio ホーム", privacy: "端末内のみで処理", howLink: "遊び方", headlineA: "人生は真剣に。", headlineB: "顔は自由に。", lede: "カメラを開いて、気になるエフェクトを選択。3秒で新しい自分に出会えます。", start: "カメラを開く", browse: "エフェクトを見る", note: "登録不要 · 原画アップロードなし · 無料", readyTitle: "変身する準備はいい？", readyText: "下のボタンでカメラを有効にします", allow: "カメラを許可", loading: "カメラを起動中…", deniedTitle: "カメラを利用できません", deniedText: "ブラウザ設定でカメラを許可して再試行してください。", retry: "もう一度試す", effects: "エフェクト", flip: "反転", pickerTitle: "エフェクトを選ぶ", pickerHint: "カテゴリから選んでタップ", surprise: "おまかせ", effectsTitle: "今日は誰になる？", effectsText: "顔変形、ミラー、季節テーマ、カスタム背景まで。すべてリアルタイムです。", liveEffects: "種類", step1: "カメラを開く", step1Text: "権限はこのページだけで使用されます。", step2: "スタイルを選ぶ", step2Text: "リアルタイムで確認しながら自由に切り替え。", step3: "瞬間を残す", step3Text: "カウントダウン撮影して端末に保存。", footer: "あなたの顔。あなたの端末。あなたの楽しみ。", resultTitle: "これは、いい一枚。", localOnly: "この端末内でのみ生成", retake: "撮り直す", save: "写真を保存 ↓", customBackground: "背景画像を選択", backgroundLoading: "AIが人物を認識中…" },
  ko: { ...baseCopy.en, home: "Fun Camera Studio 홈", privacy: "기기에서만 처리", howLink: "사용법", headlineA: "삶은 진지하게,", headlineB: "얼굴은 자유롭게.", lede: "카메라를 열고 재미있는 효과를 골라 보세요. 3초 후 새로운 나를 만납니다.", start: "카메라 열기", browse: "효과 둘러보기", note: "가입 없음 · 원본 업로드 없음 · 무료", readyTitle: "변신할 준비됐나요?", readyText: "아래 버튼을 눌러 카메라를 켜세요", allow: "카메라 허용", loading: "카메라를 깨우는 중…", deniedTitle: "카메라를 사용할 수 없습니다", deniedText: "브라우저 설정에서 카메라를 허용한 뒤 다시 시도하세요.", retry: "다시 시도", effects: "효과", flip: "전환", pickerTitle: "효과 선택", pickerHint: "카테고리를 보고 탭하여 적용", surprise: "랜덤 효과", effectsTitle: "오늘은 누구로 변할까요?", effectsText: "얼굴 변형과 미러부터 시즌 테마, 사용자 배경까지 모두 실시간으로 즐기세요.", liveEffects: "개 효과", step1: "카메라 열기", step1Text: "권한은 현재 페이지에서만 사용됩니다.", step2: "스타일 고르기", step2Text: "실시간 미리보기로 마음껏 바꿔 보세요.", step3: "순간 남기기", step3Text: "카운트다운 촬영 후 기기에 저장하세요.", footer: "내 얼굴. 내 기기. 내 즐거움.", resultTitle: "이 사진, 꽤 재미있네요.", localOnly: "현재 기기에서만 생성됨", retake: "다시 찍기", save: "사진 저장 ↓", customBackground: "내 배경 이미지 선택", backgroundLoading: "AI가 인물을 찾는 중…" },
  th: { ...baseCopy.en, home: "หน้าแรก Fun Camera Studio", privacy: "ประมวลผลบนอุปกรณ์เท่านั้น", howLink: "วิธีเล่น", headlineA: "จริงจังกับชีวิต", headlineB: "สนุกกับใบหน้า", lede: "เปิดกล้อง เลือกเอฟเฟกต์แปลกใหม่ แล้วพบตัวคุณในเวอร์ชันใหม่ภายในสามวินาที", start: "เปิดกล้อง", browse: "ดูเอฟเฟกต์", note: "ไม่ต้องสมัคร · ไม่อัปโหลดภาพต้นฉบับ · เล่นฟรี", readyTitle: "พร้อมแปลงโฉมหรือยัง?", readyText: "แตะปุ่มด้านล่างเพื่อเปิดกล้อง", allow: "อนุญาตกล้อง", loading: "กำลังเปิดกล้อง…", deniedTitle: "ไม่สามารถใช้กล้องได้", deniedText: "โปรดอนุญาตกล้องในการตั้งค่าเบราว์เซอร์แล้วลองอีกครั้ง", retry: "ลองเปิดกล้องอีกครั้ง", effects: "เอฟเฟกต์", flip: "สลับกล้อง", pickerTitle: "เลือกเอฟเฟกต์", pickerHint: "เลือกหมวดหมู่แล้วแตะเพื่อใช้", surprise: "สุ่มให้ฉัน", effectsTitle: "วันนี้อยากเป็นใคร?", effectsText: "ตั้งแต่การบิดหน้าและกระจก ไปจนถึงเทศกาลและพื้นหลังของคุณ ทุกอย่างเกิดขึ้นแบบเรียลไทม์", liveEffects: "เอฟเฟกต์", step1: "เปิดกล้อง", step1Text: "สิทธิ์ใช้เฉพาะในหน้านี้เท่านั้น", step2: "เลือกสไตล์", step2Text: "ดูตัวอย่างสดและเปลี่ยนได้ตามใจ", step3: "เก็บช่วงเวลานี้", step3Text: "ถ่ายด้วยตัวนับถอยหลังและบันทึกลงอุปกรณ์", footer: "ใบหน้าของคุณ อุปกรณ์ของคุณ ความสนุกของคุณ", resultTitle: "รูปนี้สนุกดีนะ", localOnly: "สร้างบนอุปกรณ์นี้เท่านั้น", retake: "ถ่ายใหม่", save: "บันทึกรูป ↓", customBackground: "เลือกภาพพื้นหลังของคุณ", backgroundLoading: "AI กำลังค้นหาบุคคล…" },
  ms: { ...baseCopy.en, home: "Laman utama Fun Camera Studio", privacy: "Diproses pada peranti sahaja", howLink: "Cara bermain", headlineA: "Hidup dengan serius.", headlineB: "Wajah biar ceria.", lede: "Buka kamera, pilih kesan yang pelik dan temui versi baharu diri anda dalam tiga saat.", start: "Buka kamera", browse: "Lihat kesan", note: "Tanpa akaun · Tiada muat naik asal · Percuma", readyTitle: "Sedia untuk berubah?", readyText: "Tekan butang di bawah untuk mengaktifkan kamera", allow: "Benarkan kamera", loading: "Menghidupkan kamera…", deniedTitle: "Kamera tidak tersedia", deniedText: "Benarkan akses kamera dalam tetapan pelayar, kemudian cuba lagi.", retry: "Cuba kamera lagi", effects: "Kesan", flip: "Tukar", pickerTitle: "Pilih kesan", pickerHint: "Lihat kategori dan tekan untuk guna", surprise: "Pilih secara rawak", effectsTitle: "Siapa anda hari ini?", effectsText: "Daripada ubah bentuk dan cermin hingga tema perayaan dan latar sendiri—semuanya secara langsung.", liveEffects: "kesan langsung", step1: "Buka kamera", step1Text: "Kebenaran hanya digunakan pada halaman ini.", step2: "Pilih gaya", step2Text: "Pratonton langsung dan tukar sesuka hati.", step3: "Simpan detik ini", step3Text: "Ambil foto kira detik dan simpan pada peranti.", footer: "Wajah anda. Peranti anda. Keseronokan anda.", resultTitle: "Foto ini memang menarik.", localOnly: "Dihasilkan pada peranti ini sahaja", retake: "Ambil semula", save: "Simpan foto ↓", customBackground: "Pilih imej latar anda", backgroundLoading: "AI sedang mengesan anda…" },
} as const;

const discoveryCopy: Record<Locale, { eyebrow: string; title: string; intro: string; items: { title: string; text: string }[]; faqTitle: string; faqs: { q: string; a: string }[] }> = {
  zh: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "不只是滤镜，是一间随时打开的趣味照相馆", intro: "FaceFizz 提供 8 个精选实时自拍特效，从鬼脸变形、贴纸和趣味相框，到节日装扮与 AI 背景替换。无需下载 App，也无需注册账号。", items: [{ title: "8 个精选实时玩法", text: "大头、果冻脸、镜像分身、漫画、像素、猫耳、杂志封面与更多效果，选择后立即预览。" }, { title: "节日与背景", text: "新年、情人节、圣诞节、生日和宋干节主题，以及海滩、太空、都市和自定义背景。" }, { title: "隐私优先", text: "摄像头画面和人像分割默认在浏览器本地处理，只有按下快门时才生成照片。" }], faqTitle: "常见问题", faqs: [{ q: "FaceFizz 免费吗？", a: "是。FaceFizz 无需注册、无需安装，可以免费使用全部相机效果。" }, { q: "照片会上传到服务器吗？", a: "默认不会。实时画面和生成的照片在你的浏览器与设备上处理。" }, { q: "手机可以使用吗？", a: "可以。FaceFizz 支持现代手机、平板和电脑浏览器，需要允许当前页面访问摄像头。" }] },
  "zh-Hant": { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "不只是濾鏡，是一間隨時打開的趣味照相館", intro: "FaceFizz 提供 8 個精選即時自拍特效，無需下載 App，也無需註冊帳號。", items: [{ title: "8 個精選即時玩法", text: "鬼臉、鏡像、貼紙、相框、藝術濾鏡與更多效果。" }, { title: "節日與背景", text: "多種節日主題、場景背景和自訂背景。" }, { title: "隱私優先", text: "相機畫面預設只在瀏覽器本機處理。" }], faqTitle: "常見問題", faqs: [{ q: "FaceFizz 免費嗎？", a: "是，無需註冊或安裝。" }, { q: "照片會上傳嗎？", a: "預設不會，照片在目前裝置產生。" }, { q: "手機可以使用嗎？", a: "可以，請使用現代瀏覽器並允許相機存取。" }] },
  en: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "More than filters—your instant browser photo booth", intro: "FaceFizz offers 8 curated live selfie effects, from face warps, stickers and frames to festival looks and AI background replacement. No app download or account required.", items: [{ title: "8 curated live effects", text: "Big head, jelly face, clones, comics, pixels, stickers, magazine covers and more—previewed instantly." }, { title: "Festivals and backgrounds", text: "Seasonal themes plus beach, space, city and custom AI-composited backgrounds." }, { title: "Privacy first", text: "Camera frames and person segmentation are processed locally in your browser by default." }], faqTitle: "Frequently asked questions", faqs: [{ q: "Is FaceFizz free?", a: "Yes. All camera effects are free with no account or installation required." }, { q: "Are my photos uploaded?", a: "Not by default. Live frames and generated photos are processed on your device." }, { q: "Does it work on mobile?", a: "Yes. Use a modern mobile browser and allow camera access for this page." }] },
  ja: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "フィルター以上。ブラウザですぐ遊べる写真館", intro: "FaceFizzには、顔変形、ステッカー、フレーム、季節テーマ、AI背景など厳選8種類のライブ効果があります。", items: [{ title: "厳選8種類の効果", text: "選んだ効果をリアルタイムで確認できます。" }, { title: "季節と背景", text: "イベントテーマやカスタム背景を楽しめます。" }, { title: "プライバシー優先", text: "映像は端末のブラウザ内で処理されます。" }], faqTitle: "よくある質問", faqs: [{ q: "無料ですか？", a: "はい。登録やインストールは不要です。" }, { q: "写真はアップロードされますか？", a: "通常はされません。端末内で処理されます。" }, { q: "スマートフォンで使えますか？", a: "はい。最新のブラウザでカメラを許可してください。" }] },
  ko: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "필터 그 이상, 브라우저에서 바로 여는 포토 부스", intro: "FaceFizz는 얼굴 변형, 스티커, 프레임, 시즌 테마와 AI 배경 등 엄선된 8가지 실시간 효과를 제공합니다.", items: [{ title: "엄선된 8가지 실시간 효과", text: "원하는 스타일을 즉시 미리 볼 수 있습니다." }, { title: "시즌과 배경", text: "축제 테마와 사용자 배경을 즐겨 보세요." }, { title: "개인정보 우선", text: "카메라 화면은 기기의 브라우저에서 처리됩니다." }], faqTitle: "자주 묻는 질문", faqs: [{ q: "무료인가요?", a: "네. 가입이나 설치가 필요 없습니다." }, { q: "사진이 업로드되나요?", a: "기본적으로 업로드되지 않고 기기에서 처리됩니다." }, { q: "모바일에서도 되나요?", a: "네. 최신 브라우저에서 카메라를 허용하세요." }] },
  th: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "มากกว่าฟิลเตอร์—สตูดิโอถ่ายภาพในเบราว์เซอร์", intro: "FaceFizz มีเอฟเฟกต์สดที่คัดสรร 8 แบบ ทั้งการบิดหน้า สติกเกอร์ กรอบ ธีมเทศกาล และพื้นหลัง", items: [{ title: "เอฟเฟกต์สด 8 แบบ", text: "เลือกและดูตัวอย่างได้ทันที" }, { title: "เทศกาลและพื้นหลัง", text: "สนุกกับธีมตามฤดูกาลและพื้นหลังของคุณ" }, { title: "ความเป็นส่วนตัว", text: "ภาพจากกล้องประมวลผลในเบราว์เซอร์บนอุปกรณ์" }], faqTitle: "คำถามที่พบบ่อย", faqs: [{ q: "FaceFizz ฟรีไหม?", a: "ฟรี ไม่ต้องสมัครหรือติดตั้ง" }, { q: "รูปถูกอัปโหลดไหม?", a: "โดยปกติไม่อัปโหลดและประมวลผลบนอุปกรณ์" }, { q: "ใช้บนมือถือได้ไหม?", a: "ได้ โปรดอนุญาตกล้องในเบราว์เซอร์" }] },
  ms: { eyebrow: "FREE ONLINE FUNNY CAMERA", title: "Lebih daripada penapis—studio foto dalam pelayar", intro: "FaceFizz menawarkan 8 kesan terpilih langsung termasuk ubah wajah, pelekat, bingkai, tema perayaan dan latar AI.", items: [{ title: "8 kesan terpilih langsung", text: "Pilih dan pratonton setiap gaya serta-merta." }, { title: "Perayaan dan latar", text: "Nikmati tema bermusim dan latar anda sendiri." }, { title: "Privasi diutamakan", text: "Bingkai kamera diproses dalam pelayar pada peranti." }], faqTitle: "Soalan lazim", faqs: [{ q: "Adakah FaceFizz percuma?", a: "Ya. Tiada akaun atau pemasangan diperlukan." }, { q: "Adakah foto dimuat naik?", a: "Tidak secara lalai; ia diproses pada peranti." }, { q: "Boleh digunakan pada telefon?", a: "Ya. Benarkan akses kamera dalam pelayar moden." }] },
};

const effects: Effect[] = [
  { id: "clean", name: "原相机", emoji: "✦", label: "自然", color: "#d8ff66", category: "featured" },
  { id: "bighead", name: "宇宙大头", emoji: "🤯", label: "热门", color: "#ff8fb3", category: "warp" },
  { id: "kaleido", name: "万花筒", emoji: "✣", label: "经典", color: "#a796ff", category: "mirror" },
  { id: "comic", name: "波普漫画", emoji: "💥", label: "热门", color: "#ffd65e", category: "art" },

  { id: "squish", name: "窄脸怪", emoji: "😵", label: "压缩", color: "#a796ff", category: "warp" },
  { id: "wave", name: "果冻脸", emoji: "〰", label: "动态", color: "#65e6ff", category: "warp" },
  { id: "stretch", name: "横向拉伸", emoji: "↔", label: "拉伸", color: "#ffbf5e", category: "warp" },
  { id: "fisheye", name: "鱼眼泡泡", emoji: "◉", label: "膨胀", color: "#ff8fb3", category: "warp" },
  { id: "tallhead", name: "长脑袋", emoji: "↥", label: "纵向拉伸", color: "#6ee7c7", category: "warp" },
  { id: "tinyhead", name: "迷你脑袋", emoji: "·", label: "反差萌", color: "#ffc66d", category: "warp" },

  { id: "mirror", name: "对称星人", emoji: "◐", label: "左右镜像", color: "#ffbf5e", category: "mirror" },
  { id: "quad", name: "四格分身", emoji: "▦", label: "四画面", color: "#69f0ae", category: "mirror" },
  { id: "flip", name: "上下颠倒", emoji: "↕", label: "翻转", color: "#65e6ff", category: "mirror" },
  { id: "xray", name: "X 光片", emoji: "🩻", label: "反相", color: "#b7fff1", category: "mirror" },
  { id: "triptych", name: "三连分身", emoji: "▥", label: "三画面", color: "#b8a3ff", category: "mirror" },

  { id: "cat", name: "猫耳朵", emoji: "🐱", label: "可爱", color: "#ff9fbd", category: "stickers" },
  { id: "bunny", name: "兔耳朵", emoji: "🐰", label: "软萌", color: "#f1b9ff", category: "stickers" },
  { id: "crown", name: "今日王冠", emoji: "👑", label: "尊贵", color: "#ffd35e", category: "stickers" },
  { id: "glasses", name: "酷酷墨镜", emoji: "🕶️", label: "耍酷", color: "#65e6ff", category: "stickers" },
  { id: "mustache", name: "夸张胡子", emoji: "🥸", label: "经典", color: "#d6aa7d", category: "stickers" },
  { id: "angel", name: "小天使", emoji: "😇", label: "光环", color: "#c9eeff", category: "stickers" },
  { id: "devil", name: "小恶魔", emoji: "😈", label: "调皮", color: "#ff657c", category: "stickers" },

  { id: "magazine", name: "封面人物", emoji: "M", label: "杂志", color: "#ff6c85", category: "frames" },
  { id: "wanted", name: "西部通缉令", emoji: "★", label: "复古", color: "#d5a766", category: "frames" },
  { id: "filmstrip", name: "电影胶片", emoji: "▥", label: "电影感", color: "#ece7dd", category: "frames" },
  { id: "heartframe", name: "怦然心框", emoji: "♡", label: "浪漫", color: "#ff8fb3", category: "frames" },
  { id: "starframe", name: "星光边框", emoji: "✦", label: "闪耀", color: "#ffe16b", category: "frames" },

  { id: "noir", name: "黑白电影", emoji: "◑", label: "高反差", color: "#e8e8ec", category: "art" },
  { id: "poster", name: "海报色块", emoji: "▰", label: "强色彩", color: "#ff7f71", category: "art" },
  { id: "sketch", name: "铅笔速写", emoji: "✎", label: "素描", color: "#ddd6cc", category: "art" },
  { id: "dream", name: "柔焦梦境", emoji: "☁", label: "柔光", color: "#c6b9ff", category: "art" },
  { id: "duotone", name: "双色波普", emoji: "◒", label: "平面设计", color: "#63f0d2", category: "art" },
  { id: "glitch", name: "数码故障", emoji: "⌁", label: "动态", color: "#ff5db1", category: "art" },

  { id: "pixel", name: "像素玩家", emoji: "▦", label: "8-bit", color: "#69f0ae", category: "retro" },
  { id: "vhs", name: "录像带", emoji: "▤", label: "VHS", color: "#ff75ed", category: "retro" },
  { id: "sepia", name: "旧日相纸", emoji: "◌", label: "棕褐", color: "#d4a56f", category: "retro" },
  { id: "thermal", name: "热成像", emoji: "♨", label: "实验", color: "#ff705d", category: "retro" },
  { id: "gameboy", name: "掌机绿屏", emoji: "▣", label: "四色", color: "#a8c65a", category: "retro" },
  { id: "crt", name: "显像管电视", emoji: "▤", label: "扫描线", color: "#76e1d4", category: "retro" },

  { id: "neon", name: "霓虹夜游", emoji: "⚡", label: "高饱和", color: "#ff75ed", category: "color" },
  { id: "ice", name: "冰川蓝调", emoji: "❄", label: "冷色", color: "#72dcff", category: "color" },
  { id: "sunset", name: "落日橘光", emoji: "☀", label: "暖色", color: "#ff9c61", category: "color" },
  { id: "candy", name: "糖果宇宙", emoji: "✺", label: "甜酷", color: "#ff91d7", category: "color" },
  { id: "mint", name: "薄荷汽水", emoji: "◌", label: "清新", color: "#77efc5", category: "color" },
  { id: "fire", name: "烈焰光晕", emoji: "△", label: "炽热", color: "#ff653f", category: "color" },

  { id: "newyear", name: "新年纳福", emoji: "🧧", label: "好运", color: "#ff5349", category: "festival" },
  { id: "valentine", name: "情人节心动", emoji: "💘", label: "浪漫", color: "#ff7fab", category: "festival" },
  { id: "christmas", name: "圣诞快乐", emoji: "🎄", label: "飘雪", color: "#63d39a", category: "festival" },
  { id: "halloween", name: "万圣夜", emoji: "🎃", label: "搞怪", color: "#ff9b42", category: "festival" },
  { id: "birthday", name: "生日派对", emoji: "🎂", label: "庆祝", color: "#a98cff", category: "festival" },
  { id: "midautumn", name: "中秋月夜", emoji: "🥮", label: "月光", color: "#ffd578", category: "festival" },
  { id: "songkran", name: "宋干泼水节", emoji: "💦", label: "清凉", color: "#62dfff", category: "festival" },

  { id: "bg-custom", name: "我的背景", emoji: "＋", label: "选择图片", color: "#d8ff66", category: "background" },
  { id: "bg-beach", name: "夏日海滩", emoji: "🏖️", label: "度假", color: "#65dfff", category: "background" },
  { id: "bg-space", name: "深空漫游", emoji: "🪐", label: "宇宙", color: "#9c87ff", category: "background" },
  { id: "bg-city", name: "霓虹都市", emoji: "🌃", label: "夜景", color: "#ff75ed", category: "background" },
  { id: "bg-sakura", name: "樱花庭院", emoji: "🌸", label: "春日", color: "#ff9fc4", category: "background" },
  { id: "bg-forest", name: "魔法森林", emoji: "🌲", label: "自然", color: "#66d28f", category: "background" },
  { id: "bg-cafe", name: "温暖咖啡馆", emoji: "☕", label: "生活", color: "#d99a67", category: "background" },
  { id: "bg-snow", name: "冰雪世界", emoji: "❄", label: "冬日", color: "#b8e8ff", category: "background" },
];

const featuredEffectIds: EffectId[] = ["bighead", "bunny", "heartframe", "cat", "halloween", "magazine", "bg-space", "glasses"];
const showcaseCategoryIds: CategoryId[] = ["warp", "stickers", "frames", "festival", "background"];
const pickerCategoryIds: CategoryId[] = ["featured", ...showcaseCategoryIds];

const effectPreview: Partial<Record<EffectId, string>> = {
  bighead: "/effects/bighead.png",
  bunny: "/effects/bunny.png",
  heartframe: "/effects/heartframe.png",
  cat: "/effects/cat.png",
  halloween: "/effects/halloween.png",
  magazine: "/effects/magazine.png",
  "bg-space": "/effects/bg-space.png",
  glasses: "/effects/glasses.png",
};

function curatedEffectsForCategory(category: CategoryId) {
  const selected = featuredEffectIds.map((id) => effects.find((effect) => effect.id === id)).filter((effect): effect is Effect => Boolean(effect));
  return category === "featured" ? selected : selected.filter((effect) => effect.category === category);
}

const overlayAssetPaths: Partial<Record<EffectId, string>> = { cat: "/overlays/cat.png", bunny: "/overlays/bunny.png", glasses: "/overlays/glasses.png" };
const overlayAssetCache = new Map<EffectId, HTMLImageElement>();

function getOverlayAsset(effect: EffectId) {
  const path = overlayAssetPaths[effect];
  if (!path || typeof window === "undefined") return null;
  const cached = overlayAssetCache.get(effect);
  if (cached) return cached;
  const image = new window.Image();
  image.src = path;
  overlayAssetCache.set(effect, image);
  return image;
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
  duotone: "grayscale(1) sepia(1) saturate(5) hue-rotate(115deg) contrast(1.35)",
  glitch: "saturate(2) contrast(1.35) hue-rotate(12deg)",
  gameboy: "grayscale(1) sepia(1) saturate(3) hue-rotate(42deg) contrast(1.7)",
  crt: "contrast(1.3) saturate(.75) brightness(.9)",
  mint: "saturate(.9) sepia(.16) hue-rotate(92deg) brightness(1.08)",
  fire: "sepia(.5) saturate(2.3) hue-rotate(330deg) contrast(1.16)",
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
        "bg-city": ["#071225", "#e044b2"], "bg-sakura": ["#ffd7e6", "#91d6cb"], "bg-forest": ["#163f35", "#9bd36a"],
        "bg-cafe": ["#8c563d", "#f2c990"], "bg-snow": ["#b8e8ff", "#f7fbff"],
      };
      const [top, bottom] = palettes[effect] ?? palettes["bg-custom"];
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, top); gradient.addColorStop(1, bottom);
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center"; ctx.font = `${Math.round(width * .17)}px sans-serif`;
      const icons: Record<string, string> = { "bg-custom": "＋", "bg-beach": "☀️  〰️", "bg-space": "✦  🪐  ·", "bg-city": "▥  ▦  ▥", "bg-sakura": "🌸  〰  🌸", "bg-forest": "🌲  ✦  🌲", "bg-cafe": "☕  ♨  ♫", "bg-snow": "❄  ☃  ❄" };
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
  } else if (effect === "triptych") {
    const buffer = document.createElement("canvas"); buffer.width = width; buffer.height = height;
    const bufferContext = buffer.getContext("2d");
    if (bufferContext) {
      drawCover(bufferContext, source, sourceWidth, sourceHeight, width, height);
      for (let col = 0; col < 3; col += 1) ctx.drawImage(buffer, width * .22, 0, width * .56, height, col * width / 3, 0, width / 3, height);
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
    } else if (effect === "tallhead") {
      const snapshot = document.createElement("canvas"); snapshot.width = width; snapshot.height = height; snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.drawImage(snapshot, width * .18, height * .08, width * .64, height * .72, width * .18, -height * .08, width * .64, height * .9);
    } else if (effect === "tinyhead") {
      const snapshot = document.createElement("canvas"); snapshot.width = width; snapshot.height = height; snapshot.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
      ctx.drawImage(snapshot, width * .2, height * .02, width * .6, height * .55, width * .34, height * .18, width * .32, height * .34);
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
  if (effect === "vhs" || effect === "crt") {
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
    halloween: ["🎃", "🦇", "👻", "🌙"], birthday: ["🎈", "🎉", "🎂", "✨"], midautumn: ["🥮", "🌕", "🐇", "✨"], songkran: ["💦", "🌼", "🔫", "💧"],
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
    const titles: Partial<Record<EffectId, string>> = { newyear: "HAPPY NEW YEAR", valentine: "LOVE IS IN THE AIR", christmas: "MERRY CHRISTMAS", halloween: "TRICK OR TREAT", birthday: "HAPPY BIRTHDAY", midautumn: "MOON FESTIVAL", songkran: "HAPPY SONGKRAN" };
    ctx.fillText(titles[effect] ?? "", width / 2, height * .94);
  }
  const refinedOverlay = getOverlayAsset(effect);
  if (refinedOverlay?.complete && refinedOverlay.naturalWidth) {
    ctx.filter = "none";
    ctx.drawImage(refinedOverlay, 0, 0, width, height);
  }
  const stickerMap: Partial<Record<EffectId, { top: string; middle?: string }>> = {
    crown: { top: "👑" }, mustache: { top: "", middle: "👨🏻" }, angel: { top: "😇" }, devil: { top: "😈" },
  };
  const sticker = stickerMap[effect];
  if (sticker) {
    ctx.filter = "none"; ctx.textAlign = "center";
    if (sticker.top) { ctx.font = `${Math.round(width * .22)}px sans-serif`; ctx.fillText(sticker.top, width / 2, height * .25 + Math.sin(tick / 300) * 5); }
    if (sticker.middle) { ctx.font = `${Math.round(width * .21)}px sans-serif`; ctx.fillText(sticker.middle, width / 2, effect === "mustache" ? height * .59 : height * .47); }
  }
  if (["magazine", "wanted", "filmstrip", "heartframe", "starframe"].includes(effect)) {
    ctx.filter = "none"; ctx.textAlign = "center"; ctx.lineWidth = effect === "filmstrip" ? 28 : 12;
    ctx.strokeStyle = effect === "wanted" ? "#8f602d" : effect === "heartframe" ? "#ff8fb3" : effect === "starframe" ? "#ffe16b" : "rgba(255,255,255,.9)";
    ctx.strokeRect(18, 18, width - 36, height - 36);
    ctx.fillStyle = ctx.strokeStyle; ctx.font = `700 ${Math.round(width * .055)}px sans-serif`;
    const frameTitle: Partial<Record<EffectId, string>> = { magazine: "FUN / COVER", wanted: "WANTED", filmstrip: "●  01  /  CAMERA FILM", heartframe: "♡  LOVE THIS MOMENT  ♡", starframe: "✦  YOU ARE THE STAR  ✦" };
    ctx.fillText(frameTitle[effect] ?? "", width / 2, effect === "wanted" ? height * .12 : height * .94);
    if (effect === "heartframe" || effect === "starframe") {
      ctx.font = `${Math.round(width * .09)}px sans-serif`; const mark = effect === "heartframe" ? "♡" : "✦";
      ctx.fillText(mark, width * .1, height * .14); ctx.fillText(mark, width * .9, height * .18); ctx.fillText(mark, width * .12, height * .82); ctx.fillText(mark, width * .88, height * .78);
    }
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
  const mirroredSourceRef = useRef<HTMLCanvasElement | null>(null);
  const lastSegmentationRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraOpenRef = useRef(false);
  const cameraRequestRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const activeEffectRef = useRef<EffectId>("bighead");
  const [locale, setLocale] = useState<Locale>("zh");
  const [activeEffect, setActiveEffect] = useState<EffectId>("bighead");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("featured");
  const [cameraState, setCameraState] = useState<"idle" | "loading" | "live" | "denied">("idle");
  const [isMirrored, setIsMirrored] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [backgroundRevision, setBackgroundRevision] = useState(0);
  const [segmenterReady, setSegmenterReady] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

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
    if (localeOptions.some((option) => option.id === saved)) window.setTimeout(() => setLocale(saved as Locale), 0);
  }, []);

  useEffect(() => {
    document.documentElement.lang = localeOptions.find((option) => option.id === locale)?.lang ?? "en";
  }, [locale]);

  useEffect(() => {
    activeEffectRef.current = activeEffect;
  }, [activeEffect]);

  const drawFrame = useCallback((tick = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const video = videoRef.current;
    let source: CanvasImageSource | null = video;
    const sourceWidth = video?.videoWidth;
    const sourceHeight = video?.videoHeight;

    if (source && sourceWidth && sourceHeight) {
      if (isMirrored) {
        const mirroredSource = mirroredSourceRef.current ?? document.createElement("canvas");
        mirroredSource.width = sourceWidth;
        mirroredSource.height = sourceHeight;
        mirroredSourceRef.current = mirroredSource;
        const mirroredContext = mirroredSource.getContext("2d");
        if (mirroredContext) {
          mirroredContext.setTransform(1, 0, 0, 1, 0, 0);
          mirroredContext.clearRect(0, 0, sourceWidth, sourceHeight);
          mirroredContext.setTransform(-1, 0, 0, 1, sourceWidth, 0);
          mirroredContext.drawImage(video, 0, 0, sourceWidth, sourceHeight);
          mirroredContext.setTransform(1, 0, 0, 1, 0, 0);
          source = mirroredSource;
        }
      }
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

  }, [isMirrored]);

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

  const startCamera = async () => {
    const requestId = cameraRequestRef.current + 1;
    cameraRequestRef.current = requestId;
    setCameraState("loading");
    setResult(null);
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      if (requestId !== cameraRequestRef.current || !cameraOpenRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState("live");
    } catch {
      if (requestId === cameraRequestRef.current && cameraOpenRef.current) setCameraState("denied");
    }
  };

  const openCamera = (effect?: Effect) => {
    if (effect) {
      setActiveEffect(effect.id);
      setActiveCategory(effect.category);
      if (effect.category === "background") initializeSegmenter();
    }
    setPickerOpen(false);
    cameraOpenRef.current = true;
    setCameraOpen(true);
    window.setTimeout(() => startCamera(), 0);
  };

  const closeCamera = () => {
    cameraOpenRef.current = false;
    cameraRequestRef.current += 1;
    stopCamera();
    setCameraState("idle");
    setPickerOpen(false);
    setCameraOpen(false);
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
        const sourceCanvas = canvasRef.current;
        const data = sourceCanvas?.toDataURL("image/jpeg", 0.92);
        if (data) setResult(data);
        setFlash(true);
        window.setTimeout(() => setFlash(false), 220);
      } else {
        setCountdown(remaining);
      }
    }, 760);
  };

  const randomize = () => {
    const playful = curatedEffectsForCategory("featured");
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
  const discovery = discoveryCopy[locale];
  const categoryName = (category: CategoryId) => locale === "zh" ? categories.find((item) => item.id === category)?.name ?? "推荐" : locale === "en" ? categoryEnglish[category] : categoryLocalized[locale][category];
  const effectName = (effect: Effect) => locale === "zh" ? effect.name : locale === "en" ? effectEnglish[effect.id].name : localizedEffectNames[locale][effect.id] ?? effectEnglish[effect.id].name;
  const effectLabel = (effect: Effect) => locale === "zh" || locale === "zh-Hant" ? effect.label : effectEnglish[effect.id].label;
  const currentCategoryName = categoryName(current.category);

  const changeLocale = (next: Locale) => {
    setLocale(next);
    window.localStorage.setItem("fun-camera-locale", next);
  };

  const chooseShowcaseCategory = (category: CategoryId) => {
    setActiveCategory(category);
    document.querySelector<HTMLElement>(`.showcase-tile[data-category="${category}"]`)?.focus({ preventScroll: true });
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
          <span className="brand-mark">FF</span>
          <span>FACEFIZZ.FUN</span>
        </a>
        <div className="privacy-pill"><span />{t.privacy}</div>
        <div className="header-actions">
          <div className="language-switch" aria-label="Language">
            {localeOptions.map((option) => <button key={option.id} type="button" className={locale === option.id ? "active" : ""} onClick={() => changeLocale(option.id)} lang={option.lang}>{option.label}</button>)}
          </div>
          <button className="about-button" type="button" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>{t.howLink}</button>
        </div>
      </header>

      <section className="editorial-hero" id="top">
        <div className="hero-intro">
          <div>
            <p className="eyebrow">8 CURATED EFFECTS · ZERO UPLOADS</p>
            <h1>{t.effectsTitle}</h1>
            <p className="lede">{t.lede}</p>
          </div>
          <div className="hero-count"><strong>8</strong><span>LIVE<br />EFFECTS</span></div>
          <button className="primary-cta editorial-cta" type="button" onClick={() => openCamera()}><span>{t.start}</span><b>↗</b></button>
        </div>

        <div className="showcase-layout">
          <nav className="category-rail" aria-label={t.categoriesAria}>
            {showcaseCategoryIds.map((categoryId, index) => {
              const category = categories.find((item) => item.id === categoryId)!;
              return (
              <button key={category.id} type="button" className={activeCategory === category.id ? "active" : ""} onClick={() => chooseShowcaseCategory(category.id)}>
                <span>{String(index + 1).padStart(2, "0")}</span>{categoryName(category.id)}
              </button>
              );
            })}
          </nav>
          <div className="showcase-mosaic">
            {featuredEffectIds.map((id, index) => {
              const effect = effects.find((item) => item.id === id)!;
              return (
                <button key={id} type="button" data-category={effect.category} className={`showcase-tile tile-${index + 1} ${activeCategory !== "featured" && activeCategory !== effect.category ? "muted" : ""}`} onClick={() => openCamera(effect)} style={{ "--tile-color": effect.color } as React.CSSProperties}>
                  <span className="tile-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="tile-visual" aria-hidden="true"><Image src={effectPreview[effect.id]!} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" /></span>
                  <span className="tile-copy"><strong>{effectName(effect)}</strong><small>{categoryName(effect.category)} · {effectLabel(effect)}</small></span>
                  {index === 3 && <span className="live-badge">LIVE</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="privacy-strip"><strong>{t.privacy}</strong><span>{t.note}</span><button type="button" onClick={() => openCamera()}>{t.start} →</button></div>
      </section>

      <section className="compact-info" id="about">
        <div className="info-steps">{discovery.items.map((item, index) => <article key={item.title}><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
        <div className="faq-block"><h2>{discovery.faqTitle}</h2><div>{discovery.faqs.map((item) => <details key={item.q}><summary>{item.q}<span>＋</span></summary><p>{item.a}</p></details>)}</div></div>
      </section>

      <footer><span>FACEFIZZ.FUN</span><p>{t.footer}</p><span>© 2026</span></footer>

      <input ref={backgroundInputRef} className="sr-only" type="file" accept="image/*" onChange={handleBackgroundUpload} aria-label={t.customBackground} />

      {cameraOpen && (
        <div className="camera-modal" role="dialog" aria-modal="true" aria-label={t.readyTitle}>
          <button className="modal-backdrop" type="button" onClick={closeCamera} aria-label={t.close} />
          <div className="studio-card modal-studio">
            <div className="studio-meta"><div><span className="live-dot" />{cameraState === "live" ? "LIVE" : "READY"}</div><span>{effectName(current)}</span><button className="studio-close" type="button" onClick={closeCamera} aria-label={t.close}>×</button></div>
            <div className={`camera-stage effect-${activeEffect}`} style={{ "--effect-color": current.color } as React.CSSProperties}>
              <video ref={videoRef} playsInline muted className="source-video" />
              <canvas ref={canvasRef} width={720} height={720} aria-label={t.canvasAria} />
              {cameraState === "idle" && <div className="camera-empty"><div className="face-orbit"><span>◉</span></div><strong>{t.readyTitle}</strong><p>{t.readyText}</p><button type="button" onClick={() => startCamera()}>{t.allow}</button></div>}
              {cameraState === "loading" && <div className="camera-message"><span className="loader" />{t.loading}</div>}
              {cameraState === "denied" && <div className="camera-empty denied"><div className="face-orbit"><span>×</span></div><strong>{t.deniedTitle}</strong><p>{t.deniedText}</p><button type="button" onClick={() => startCamera()}>{t.retry}</button></div>}
              {countdown !== null && <div className="countdown" aria-live="assertive">{countdown}</div>}
              {flash && <div className="flash" />}
              {cameraState === "live" && <div className="effect-tag"><span style={{ background: current.color }} />{currentCategoryName} - {effectName(current)}</div>}
              {cameraState === "live" && current.category === "background" && !segmenterReady && <div className="segmenter-status"><span className="loader" />{t.backgroundLoading}</div>}
            </div>
            <div className="studio-controls">
              <button className="icon-control" type="button" onClick={() => setPickerOpen(true)} aria-label={t.effectsAria}><span>◫</span>{t.effects}</button>
              <button className="shutter" type="button" onClick={capture} disabled={cameraState !== "live"} aria-label={t.captureAria}><span /></button>
              <button className="icon-control" type="button" onClick={() => setIsMirrored((value) => !value)} disabled={cameraState !== "live"} aria-pressed={isMirrored} aria-label={t.flipAria}><span>↔</span>{t.flip}</button>
            </div>
            {pickerOpen && <div className="effect-picker" role="dialog" aria-modal="true" aria-label={t.pickerTitle}><div className="picker-header"><div><strong>{t.pickerTitle}</strong><span>{t.pickerHint}</span></div><button type="button" onClick={() => setPickerOpen(false)} aria-label={t.closePicker}>×</button></div><div className="picker-categories" role="tablist" aria-label={t.categoriesAria}>{pickerCategoryIds.map((categoryId) => <button key={categoryId} type="button" role="tab" aria-selected={activeCategory === categoryId} className={activeCategory === categoryId ? "active" : ""} onClick={() => setActiveCategory(categoryId)}>{categoryName(categoryId)}</button>)}</div><div className="picker-effects">{curatedEffectsForCategory(activeCategory).map((effect) => <button key={effect.id} type="button" className={activeEffect === effect.id ? "active" : ""} onClick={() => chooseEffect(effect)}><span style={{ "--picker-color": effect.color } as React.CSSProperties}><Image src={effectPreview[effect.id]!} alt="" fill sizes="48px" /></span><strong>{effectName(effect)}</strong><small>{effectLabel(effect)}</small></button>)}</div><button className="surprise-button" type="button" onClick={randomize}><span>✣</span>{t.surprise}</button></div>}
          </div>
        </div>
      )}

      {result && (
        <div className="result-modal" role="dialog" aria-modal="true" aria-label={t.resultAria}>
          <div className="result-panel">
            <div className="result-top"><span>LOOK AT YOU!</span><button type="button" onClick={() => { setResult(null); closeCamera(); }} aria-label={t.close}>×</button></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result} alt={`${t.photoAlt}: ${effectName(current)}`} />
            <div className="result-copy"><h2>{t.resultTitle}</h2><p>{currentCategoryName} - {effectName(current)} · {t.localOnly}</p></div>
            <div className="result-actions">
              <button type="button" onClick={() => setResult(null)}>{t.retake}</button>
              <a href={result} download={`facefizz-${activeEffect}.jpg`} onClick={() => window.setTimeout(closeCamera, 0)}>{t.save}</a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
