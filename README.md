# k-raf
Ben 10 yaşındaki bir çocuğum yapay zeka ile birlikte bir Minecraft benzeri bir oyun yaptım
```html
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Minecraft 3D - Ultimate Edition</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      overflow: hidden; background: #87CEEB;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    #game-container { position: relative; width: 100%; height: 100%; }
    canvas { display: block; width: 100%; height: 100%; }

    #screen-tint {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      transition: background 0.15s;
    }
    #crosshair {
      position: absolute; top: 50%; left: 50%; width: 22px; height: 22px;
      transform: translate(-50%, -50%); pointer-events: none; z-index: 10;
    }
    #crosshair::before, #crosshair::after {
      content: ''; position: absolute; background: rgba(255,255,255,0.92);
      box-shadow: 0 0 3px rgba(0,0,0,0.85);
    }
    #crosshair::before { top: 10px; left: 2px; width: 18px; height: 2px; }
    #crosshair::after { left: 10px; top: 2px; width: 2px; height: 18px; }

    #mine-bar-wrap {
      position: absolute; top: calc(50% + 20px); left: 50%;
      transform: translateX(-50%); width: 68px; height: 6px;
      background: rgba(0,0,0,0.65); border: 1px solid rgba(255,255,255,0.4);
      border-radius: 4px; overflow: hidden; display: none; pointer-events: none; z-index: 11;
    }
    #mine-bar-fill { width: 0%; height: 100%; background: #facc15; }

    #top-bar {
      position: absolute; top: 10px; left: 10px; right: 10px;
      display: flex; justify-content: space-between; align-items: flex-start;
      pointer-events: none; z-index: 20; gap: 8px; flex-wrap: wrap;
    }
    .hud-panel {
      background: rgba(15, 23, 42, 0.74); backdrop-filter: blur(8px);
      color: #f8fafc; padding: 6px 10px; border-radius: 10px; font-size: 12px;
      border: 1px solid rgba(255,255,255,0.16); pointer-events: auto;
      display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
    }
    .hud-btn {
      background: rgba(255,255,255,0.12); color: #fff;
      border: 1px solid rgba(255,255,255,0.22); border-radius: 7px;
      padding: 5px 9px; font-size: 11.5px; font-weight: 600; cursor: pointer;
      transition: background 0.15s, transform 0.1s;
    }
    .hud-btn:hover { background: rgba(255,255,255,0.24); }
    .hud-btn:active { transform: scale(0.96); }
    .hud-btn.active { background: #22c55e; border-color: #4ade80; color: #052e16; }
    .hud-btn.warn { background: rgba(239,68,68,0.3); border-color: rgba(248,113,113,0.5); }
    .hud-btn.nether { background: rgba(168,85,247,0.35); border-color: rgba(192,132,252,0.6); }

    /* Survival Bars */
    #status-bars {
      position: absolute; bottom: 72px; left: 50%; transform: translateX(-50%);
      width: min(460px, 94vw); display: flex; flex-direction: column; gap: 4px;
      pointer-events: none; z-index: 20; padding: 0 4px;
    }
    #status-bars.hidden { display: none; }
    .bars-top { display: flex; justify-content: space-between; align-items: center; }
    .stat-row {
      display: flex; gap: 2px; background: rgba(15,23,42,0.58);
      padding: 3px 6px; border-radius: 8px;
    }
    .heart, .food { font-size: 13px; line-height: 1; filter: drop-shadow(0 1px 1px #000); }
    .dim { opacity: 0.25; filter: grayscale(1); }
    #xp-wrap {
      width: 100%; height: 6px; background: rgba(15,23,42,0.72);
      border: 1px solid rgba(255,255,255,0.2); border-radius: 999px;
      overflow: hidden; position: relative;
    }
    #xp-fill { height: 100%; width: 0%; background: #4ade80; transition: width 0.2s; }
    #xp-lvl {
      position: absolute; bottom: 82px; left: 50%; transform: translateX(-50%);
      font-size: 11px; font-weight: 800; color: #86efac; text-shadow: 0 1px 2px #000;
      pointer-events: none; z-index: 21;
    }

    /* Hotbar */
    #hotbar {
      position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
      display: flex; gap: 5px; background: rgba(15,23,42,0.8);
      backdrop-filter: blur(8px); padding: 6px; border-radius: 12px;
      border: 2px solid rgba(255,255,255,0.22); z-index: 20;
      max-width: 96vw; overflow-x: auto;
    }
    .slot {
      width: 46px; height: 46px; border-radius: 8px;
      background: rgba(255,255,255,0.1); border: 2px solid transparent;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      cursor: pointer; position: relative; flex-shrink: 0;
      transition: transform 0.1s, border-color 0.15s, background 0.15s;
    }
    .slot:hover { background: rgba(255,255,255,0.2); }
    .slot.selected { border-color: #facc15; background: rgba(250,204,21,0.25); transform: translateY(-2px); }
    .slot img { width: 28px; height: 28px; image-rendering: pixelated; border-radius: 3px; }
    .slot-emoji { font-size: 22px; line-height: 1; }
    .slot-num {
      position: absolute; top: 2px; left: 4px; font-size: 10px; font-weight: 700;
      color: rgba(255,255,255,0.85); text-shadow: 0 1px 2px #000;
    }
    .slot-count {
      position: absolute; bottom: 2px; right: 4px; font-size: 10px; font-weight: 800;
      color: #fde047; text-shadow: 0 1px 2px #000;
    }
    #block-label {
      position: absolute; bottom: 106px; left: 50%; transform: translateX(-50%);
      background: rgba(15,23,42,0.8); color: #fde047; padding: 4px 12px;
      border-radius: 999px; font-size: 12px; font-weight: 600;
      pointer-events: none; z-index: 20; opacity: 0; transition: opacity 0.25s;
    }
    #block-label.visible { opacity: 1; }

    #toast {
      position: absolute; top: 68px; left: 50%; transform: translateX(-50%);
      background: rgba(15,23,42,0.9); color: #fff; padding: 7px 14px;
      border-radius: 999px; font-size: 12px; font-weight: 600;
      border: 1px solid rgba(255,255,255,0.2); z-index: 40;
      opacity: 0; pointer-events: none; transition: opacity 0.2s;
    }
    #toast.show { opacity: 1; }
    #boss-bar-wrap {
      position: absolute; top: 54px; left: 50%; transform: translateX(-50%);
      width: min(380px, 86vw); display: none; flex-direction: column; align-items: center;
      gap: 3px; z-index: 22; pointer-events: none;
    }
    #boss-name {
      font-size: 12px; font-weight: 800; color: #f0abfc;
      text-shadow: 0 1px 3px #000; letter-spacing: 0.04em;
    }
    #boss-track {
      width: 100%; height: 10px; background: rgba(15,23,42,0.8);
      border: 1px solid rgba(217,70,239,0.7); border-radius: 999px; overflow: hidden;
    }
    #boss-fill { width: 100%; height: 100%; background: linear-gradient(90deg, #a855f7, #ec4899); transition: width 0.15s; }
    @media (max-width: 640px) { #boss-bar-wrap { top: 106px; } }

    /* Modals */
    #overlay, #inv-modal, #trade-modal {
      position: absolute; inset: 0; background: rgba(15,23,42,0.7);
      backdrop-filter: blur(6px); display: flex; align-items: center;
      justify-content: center; z-index: 30; padding: 16px;
    }
    #overlay.hidden, #inv-modal.hidden, #trade-modal.hidden { display: none; }
    .modal-card {
      background: #1e293b; color: #f8fafc;
      border: 1px solid rgba(255,255,255,0.16); border-radius: 16px;
      max-width: 520px; width: 100%; padding: 22px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.55); text-align: center;
      max-height: 90vh; overflow-y: auto;
    }
    .modal-card h1, .modal-card h2 { margin: 0 0 8px; color: #4ade80; }
    .modal-card p { margin: 0 0 12px; font-size: 13px; color: #cbd5e1; line-height: 1.5; }
    .controls-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 7px;
      text-align: left; margin-bottom: 14px; font-size: 12px;
    }
    .ctrl-item { background: rgba(255,255,255,0.06); padding: 7px 9px; border-radius: 8px; }
    .ctrl-key {
      display: inline-block; background: #334155; color: #fde047;
      padding: 2px 6px; border-radius: 4px; font-weight: 700; font-size: 11px; margin-right: 4px;
    }
    .mode-switch { display: flex; gap: 8px; margin-bottom: 14px; }
    .mode-opt {
      flex: 1; padding: 10px; border-radius: 10px;
      border: 2px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.06);
      color: #e2e8f0; font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .mode-opt.active { border-color: #4ade80; background: rgba(74,222,128,0.18); color: #fff; }
    #play-btn {
      width: 100%; padding: 12px; background: #22c55e; color: #052e16;
      border: none; border-radius: 10px; font-size: 15.5px; font-weight: 700; cursor: pointer;
    }
    #play-btn:hover { background: #4ade80; }

    .tab-row { display: flex; gap: 6px; margin: 10px 0; }
    .tab-btn {
      flex: 1; padding: 7px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15);
      background: rgba(255,255,255,0.07); color: #cbd5e1; font-weight: 600; font-size: 12px; cursor: pointer;
    }
    .tab-btn.active { background: #3b82f6; border-color: #60a5fa; color: #fff; }

    .inv-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); gap: 7px;
    }
    .inv-item {
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
      border-radius: 8px; padding: 7px 4px; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      font-size: 10.5px; color: #f1f5f9;
    }
    .inv-item:hover { background: rgba(255,255,255,0.18); border-color: #facc15; }
    .inv-item img { width: 26px; height: 26px; image-rendering: pixelated; }
    .craft-list { display: flex; flex-direction: column; gap: 6px; }
    .craft-row {
      display: flex; align-items: center; justify-content: space-between;
      background: rgba(255,255,255,0.06); padding: 8px 10px; border-radius: 8px; font-size: 12px;
    }
    .craft-btn {
      background: #3b82f6; color: #fff; border: none; border-radius: 6px;
      padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .craft-btn:disabled { opacity: 0.4; cursor: not-allowed; }

    /* Touch Controls */
    #touch-controls {
      display: none; position: absolute; bottom: 96px; left: 12px; right: 12px;
      justify-content: space-between; align-items: flex-end; pointer-events: none; z-index: 25;
    }
    #touch-controls.show { display: flex; }
    .dpad {
      display: grid; grid-template-columns: repeat(3, 42px); grid-template-rows: repeat(3, 42px);
      gap: 4px; pointer-events: auto;
    }
    .t-btn {
      background: rgba(15,23,42,0.65); color: #fff; border: 1px solid rgba(255,255,255,0.25);
      border-radius: 10px; font-size: 15px; font-weight: 700;
      display: flex; align-items: center; justify-content: center; cursor: pointer; touch-action: manipulation;
    }
    .t-btn:active { background: rgba(255,255,255,0.35); }
    .action-pad { display: flex; flex-direction: column; gap: 8px; pointer-events: auto; }
    .action-row { display: flex; gap: 8px; }
    .t-action { padding: 11px 13px; font-size: 12.5px; min-width: 68px; }
    .t-break { background: rgba(239,68,68,0.72); }
    .t-place { background: rgba(34,197,94,0.72); }
    .t-jump { background: rgba(59,130,246,0.72); }

    @media (max-width: 640px) {
      #top-bar { top: 52px; }
      .slot { width: 36px; height: 36px; }
      .slot img { width: 22px; height: 22px; }
      .hud-panel { font-size: 11px; padding: 5px 7px; gap: 5px; }
      .hud-btn { padding: 4px 7px; font-size: 11px; }
    }
  </style>
</head>
<body>
<div id="game-container">
  <div id="screen-tint"></div>
  <div id="crosshair"></div>
  <div id="mine-bar-wrap"><div id="mine-bar-fill"></div></div>
  <div id="toast"></div>
  <div id="boss-bar-wrap">
    <div id="boss-name">ENDER EJDERHASI</div>
    <div id="boss-track"><div id="boss-fill"></div></div>
  </div>

  <div id="top-bar">
    <div class="hud-panel">
      <span id="coords">X: 0 Y: 0 Z: 0</span>
      <span id="block-count">Blok: 0</span>
      <span id="dim-badge" style="color:#38bdf8;font-weight:700;">Dünya</span>
      <span id="mode-badge" style="color:#4ade80;font-weight:700;">Yaratıcı</span>
    </div>
    <div class="hud-panel">
      <button id="mode-btn" class="hud-btn">Mod: Yaratıcı</button>
      <button id="inv-btn" class="hud-btn">Envanter (E)</button>
      <button id="fly-btn" class="hud-btn">Uçuş: Kapalı</button>
      <button id="time-btn" class="hud-btn">Gündüz</button>
      <button id="nether-btn" class="hud-btn nether">Nether'a Git</button>
      <button id="end-btn" class="hud-btn" style="background:rgba(217,70,239,0.3);border-color:rgba(232,121,249,0.6);">End'e Git</button>
      <button id="sound-btn" class="hud-btn active">Ses: Açık</button>
      <button id="save-btn" class="hud-btn">Kaydet</button>
      <button id="reset-btn" class="hud-btn warn">Yeni Dünya</button>
      <button id="touch-toggle-btn" class="hud-btn">Kontrol</button>
      <button id="help-btn" class="hud-btn">?</button>
    </div>
  </div>

  <div id="xp-lvl" class="hidden">Sv. 0</div>
  <div id="status-bars" class="hidden">
    <div class="bars-top">
      <div id="hearts-row" class="stat-row"></div>
      <div id="hunger-row" class="stat-row"></div>
    </div>
    <div id="xp-wrap"><div id="xp-fill"></div></div>
  </div>

  <div id="block-label">Çimen</div>
  <div id="hotbar"></div>

  <div id="touch-controls">
    <div class="dpad">
      <div></div><button class="t-btn" data-key="KeyW">▲</button><div></div>
      <button class="t-btn" data-key="KeyA">◀</button><button class="t-btn" data-key="KeyS">▼</button><button class="t-btn" data-key="KeyD">▶</button>
      <div></div><div></div><div></div>
    </div>
    <div class="action-pad">
      <div class="action-row">
        <button id="btn-break" class="t-btn t-action t-break">Kır</button>
        <button id="btn-place" class="t-btn t-action t-place">Koy</button>
      </div>
      <button id="btn-jump" class="t-btn t-action t-jump">Zıpla</button>
    </div>
  </div>

  <!-- Inventory, Crafting & Furnace Modal -->
  <div id="inv-modal" class="hidden">
    <div class="modal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2>Çanta, Üretim ve Fırın</h2>
        <button id="close-inv-btn" class="hud-btn">Kapat (E)</button>
      </div>
      <div class="tab-row">
        <button id="tab-items" class="tab-btn active">Eşyalar & Aletler</button>
        <button id="tab-craft" class="tab-btn">Üretim Masası</button>
        <button id="tab-smelt" class="tab-btn">Fırın (Eritme)</button>
      </div>
      <div id="panel-items">
        <p style="font-size:12px;">Seçili slota almak için bir bloğa veya alete tıkla:</p>
        <div id="inv-grid" class="inv-grid"></div>
      </div>
      <div id="panel-craft" class="hidden" style="display:none;">
        <div id="craft-list" class="craft-list"></div>
      </div>
      <div id="panel-smelt" class="hidden" style="display:none;">
        <div id="smelt-list" class="craft-list"></div>
      </div>
    </div>
  </div>

  <!-- Villager Trade Modal -->
  <div id="trade-modal" class="hidden">
    <div class="modal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2>Köylü Tüccar</h2>
        <button id="close-trade-btn" class="hud-btn">Kapat</button>
      </div>
      <p style="font-size:12px;">Köylü ile takas yaparak nadir eşyalar ve zümrüt kazanabilirsin!</p>
      <div id="trade-list" class="craft-list"></div>
    </div>
  </div>

  <!-- Start / Help Modal -->
  <div id="overlay">
    <div class="modal-card">
      <h1>Kıraf</h1>
      <p>Orman, Çöl, Karlı Dağlar ve Nether boyutu! Kazmalar, kılıçlar, fırın, üretim masası, TNT, meşaleler ve canlılarla tam deneyim.</p>
      <div class="mode-switch">
        <button id="pick-creative" class="mode-opt active">Yaratıcı Mod<br><small style="font-weight:400;opacity:0.8">Sınırsız blok & uçuş</small></button>
        <button id="pick-survival" class="mode-opt">Hayatta Kalma<br><small style="font-weight:400;opacity:0.8">Can, kazma & canavarlar</small></button>
      </div>
      <div class="controls-grid">
        <div class="ctrl-item"><span class="ctrl-key">W A S D</span> Hareket</div>
        <div class="ctrl-item"><span class="ctrl-key">Boşluk</span> Zıpla / Yüz</div>
        <div class="ctrl-item"><span class="ctrl-key">Sol Tık</span> Kaz / Saldır</div>
        <div class="ctrl-item"><span class="ctrl-key">Sağ Tık</span> Koy / Ye / TNT</div>
        <div class="ctrl-item"><span class="ctrl-key">1 - 9</span> Slot Seç</div>
        <div class="ctrl-item"><span class="ctrl-key">E</span> Çanta / Fırın</div>
        <div class="ctrl-item"><span class="ctrl-key">F</span> Uçuş Modu</div>
        <div class="ctrl-item"><span class="ctrl-key">Shift</span> Eğil / Aşağı</div>
      </div>
      <button id="play-btn">Oyuna Başla</button>
    </div>
  </div>
</div>

<script>
window.onload = function () {
  // --- Audio Synthesizer ---
  let audioCtx = null;
  let soundEnabled = true;
  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }
  function playSound(type) {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      if (type === 'break') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.09);
        gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'place') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.06);
        gain.gain.setValueAtTime(0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now); osc.stop(now + 0.08);
      } else if (type === 'jump') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.1);
      } else if (type === 'hurt') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.16);
        gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.start(now); osc.stop(now + 0.18);
      } else if (type === 'explode') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(26, now + 0.45);
        gain.gain.setValueAtTime(0.32, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        osc.start(now); osc.stop(now + 0.48);
      } else if (type === 'fuse') {
        osc.type = 'square'; osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.07, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now); osc.stop(now + 0.14);
      } else if (type === 'xp') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.1);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
