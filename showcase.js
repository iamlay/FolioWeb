/* Foliot Interactive Tech Showcase — 3D Gyroscope Cards, Real-Device Chapter Switcher & Cinema Controls */

(function () {
  "use strict";

  // 1. Bilingual Toggle (Shared with /privacy, /terms, /support)
  window.setLang = function setLang(lang) {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hans";
    try { localStorage.setItem("foliot_lang", lang); } catch (e) {}
    syncActiveChapterHUD();
    syncVaultButtonLabel();
  };

  window.toggleLang = function toggleLang() {
    var cur = document.documentElement.getAttribute("data-lang") || "zh";
    window.setLang(cur === "zh" ? "en" : "zh");
  };

  (function initLang() {
    var saved = null;
    try { saved = localStorage.getItem("foliot_lang"); } catch (e) {}
    if (saved === "en" || saved === "zh") {
      document.documentElement.setAttribute("data-lang", saved);
      document.documentElement.lang = saved === "en" ? "en" : "zh-Hans";
    } else if (navigator.language && !navigator.language.toLowerCase().startsWith("zh")) {
      document.documentElement.setAttribute("data-lang", "en");
      document.documentElement.lang = "en";
    }
  })();

  // 2. Smooth 3D Mouse Tilt Helper for Titanium Phones & Interactive Cards
  function bind3DTilt(container, target, maxTilt) {
    if (!container || !target) return;
    var rafId = null;
    var rx = 0, ry = 0, mx = 50, my = 35;

    function apply() {
      rafId = null;
      target.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      target.style.setProperty("--glare-x", mx.toFixed(1) + "%");
      target.style.setProperty("--glare-y", my.toFixed(1) + "%");
      target.style.setProperty("--mx", mx.toFixed(1) + "%");
      target.style.setProperty("--my", my.toFixed(1) + "%");
    }

    container.addEventListener("pointermove", function (e) {
      var rect = container.getBoundingClientRect();
      var px = (e.clientX - rect.left) / Math.max(1, rect.width);
      var py = (e.clientY - rect.top) / Math.max(1, rect.height);
      ry = (px - 0.5) * maxTilt * 2;
      rx = (0.5 - py) * maxTilt * 2;
      mx = px * 100;
      my = py * 100;
      if (!rafId) rafId = requestAnimationFrame(apply);
    });

    container.addEventListener("pointerleave", function () {
      rx = 0; ry = 0; mx = 32; my = 22;
      if (!rafId) rafId = requestAnimationFrame(apply);
    });
  }

  bind3DTilt(document.getElementById("heroPhoneWrap"), document.getElementById("heroPhoneStage"), 10);
  bind3DTilt(document.getElementById("explorerPhoneWrap"), document.getElementById("explorerPhoneStage"), 8);
  bind3DTilt(document.getElementById("giftCardStage"), document.getElementById("giftCardTilt"), 13);
  bind3DTilt(document.getElementById("ticketCardStage"), document.getElementById("ticketCardTilt"), 13);

  // 3. Real-Device 6-Chapter Explorer Switcher
  var chapters = [
    {
      id: 0,
      src: "/assets/videos/demo-deck-search.mp4",
      glow: "rgba(104, 186, 255, 0.44)",
      code: "01 / TACTILE DECK & SEARCH",
      quoteZh: "“告别在 2000 张相册截图里大海捞针”",
      quoteEn: "“Never dig through 2,000 camera-roll screenshots again.”",
      ocr: false
    },
    {
      id: 1,
      src: "/assets/videos/demo-gift-3d.mp4",
      glow: "rgba(148, 112, 255, 0.46)",
      code: "02 / 3D FLIP & FACE ID VAULT",
      quoteZh: "“敏感兑换码默认打码，一步不离你的 iPhone”",
      quoteEn: "“Redeem codes stay masked and locked behind Face ID on-device.”",
      ocr: false
    },
    {
      id: 2,
      src: "/assets/videos/demo-train-print.mp4",
      glow: "rgba(110, 198, 250, 0.48)",
      code: "03 / 1:1 TRUE-SCALE PRINT",
      quoteZh: "“无纸化时代，留给铁道迷的 86×54mm 浪漫彩蛋”",
      quoteEn: "“True 86×54mm blue-ticket keepsakes with print crop marks.”",
      ocr: false
    },
    {
      id: 3,
      src: "/assets/videos/demo-footprint-poster.mp4",
      glow: "rgba(92, 224, 174, 0.44)",
      code: "04 / FOOTPRINT & POSTMARKS",
      quoteZh: "“原来这一年，我悄悄走过这么多座城”",
      quoteEn: "“Every trip turns into a postmark wall & dark gallery poster.”",
      ocr: false
    },
    {
      id: 4,
      src: "/assets/videos/demo-vision-ocr.mp4",
      glow: "rgba(56, 220, 245, 0.48)",
      code: "05 / APPLE VISION OFFLINE OCR",
      quoteZh: "“飞行模式下也能丝滑识别，拒绝云端窥探”",
      quoteEn: "“100% offline Apple Vision OCR — works even in Airplane Mode.”",
      ocr: true
    },
    {
      id: 5,
      src: "/assets/videos/demo-dark-mode.mp4",
      glow: "rgba(124, 196, 255, 0.40)",
      code: "06 / IVORY & OBSIDIAN MODES",
      quoteZh: "“日间温润如纸，夜间深邃如钛，随心一秒切换”",
      quoteEn: "“Warm Ivory by day, deep Obsidian Titanium by night.”",
      ocr: false
    }
  ];

  var activeChapterIdx = 0;
  var stageVideo = document.getElementById("explorerVideo");
  var stageGlow = document.getElementById("explorerGlow");
  var stageHudCode = document.getElementById("explorerHudCode");
  var stageHudQuote = document.getElementById("explorerHudQuote");
  var stageOcrOverlay = document.getElementById("explorerOcrOverlay");
  var chapterCards = Array.prototype.slice.call(document.querySelectorAll(".chapter-card"));

  function syncActiveChapterHUD() {
    var ch = chapters[activeChapterIdx] || chapters[0];
    var isEn = (document.documentElement.getAttribute("data-lang") === "en");
    if (stageHudCode) stageHudCode.textContent = ch.code;
    if (stageHudQuote) stageHudQuote.textContent = isEn ? ch.quoteEn : ch.quoteZh;
  }

  function selectChapter(idx) {
    if (idx < 0 || idx >= chapters.length) return;
    activeChapterIdx = idx;
    var ch = chapters[idx];

    chapterCards.forEach(function (card, i) {
      card.classList.toggle("active", i === idx);
      card.setAttribute("aria-pressed", i === idx ? "true" : "false");
    });

    if (stageGlow) stageGlow.style.setProperty("--stage-glow", ch.glow);
    if (stageOcrOverlay) stageOcrOverlay.classList.toggle("active", !!ch.ocr);
    syncActiveChapterHUD();

    if (stageVideo && stageVideo.getAttribute("data-current") !== ch.src) {
      stageVideo.style.opacity = "0.2";
      stageVideo.setAttribute("data-current", ch.src);
      stageVideo.src = ch.src;
      stageVideo.load();
      stageVideo.onloadeddata = function () {
        stageVideo.style.opacity = "1";
        stageVideo.play().catch(function () {});
      };
      setTimeout(function () { stageVideo.style.opacity = "1"; }, 260);
    }
  }

  chapterCards.forEach(function (card, i) {
    card.addEventListener("click", function () { selectChapter(i); });
  });
  syncActiveChapterHUD();

  // 4. Interactive 3D Card Lab — Gift Card Flip, Themes & Simulated Face ID
  var giftStage = document.getElementById("giftCardStage");
  var giftFront = document.getElementById("giftCardFront");
  var giftFlipBtn = document.getElementById("giftFlipBtn");
  var faceIdBtn = document.getElementById("faceIdBtn");
  var vaultCodeText = document.getElementById("vaultCodeText");
  var isVaultUnlocked = false;

  function syncVaultButtonLabel() {
    if (!faceIdBtn) return;
    var isEn = document.documentElement.getAttribute("data-lang") === "en";
    if (isVaultUnlocked) {
      faceIdBtn.textContent = isEn ? "✓ Copy Demo" : "✓ 复制演示码";
    } else {
      faceIdBtn.innerHTML = isEn ? "Unlock Face ID" : "Face ID 解锁";
    }
  }

  function toggleGiftFlip() {
    if (giftStage) giftStage.classList.toggle("flipped");
  }

  if (giftStage) {
    giftStage.addEventListener("click", function (e) {
      if (e.target.closest("button")) return;
      toggleGiftFlip();
    });
  }
  if (giftFlipBtn) giftFlipBtn.addEventListener("click", toggleGiftFlip);

  var swatches = Array.prototype.slice.call(document.querySelectorAll(".swatch-btn"));
  swatches.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var theme = btn.getAttribute("data-theme") || "aurora";
      swatches.forEach(function (b) { b.classList.toggle("active", b === btn); });
      if (giftFront) giftFront.setAttribute("data-theme", theme);
    });
  });

  if (faceIdBtn && vaultCodeText) {
    faceIdBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var isEn = document.documentElement.getAttribute("data-lang") === "en";
      if (!isVaultUnlocked) {
        faceIdBtn.textContent = isEn ? "Scanning..." : "面容验证中…";
        setTimeout(function () {
          isVaultUnlocked = true;
          vaultCodeText.textContent = "X4K9-PL2M-7Q8R-DEMO";
          faceIdBtn.classList.add("unlocked");
          faceIdBtn.textContent = isEn ? "✓ Copy Demo" : "✓ 复制演示码";
        }, 420);
      } else {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("X4K9-PL2M-7Q8R-DEMO").catch(function () {});
        }
        faceIdBtn.textContent = isEn ? "Copied!" : "已复制！";
        setTimeout(function () {
          faceIdBtn.textContent = isEn ? "✓ Copy Demo" : "✓ 复制演示码";
        }, 1200);
      }
    });
  }

  // 5. Interactive 3D Card Lab — Retro Blue Train Ticket Flip & Postmark Stamp
  var ticketStage = document.getElementById("ticketCardStage");
  var ticketFlipBtn = document.getElementById("ticketFlipBtn");
  var stampBtn = document.getElementById("stampBtn");
  var ticketStamp = document.getElementById("ticketStamp");

  function toggleTicketFlip() {
    if (ticketStage) ticketStage.classList.toggle("flipped");
  }

  if (ticketStage) {
    ticketStage.addEventListener("click", function (e) {
      if (e.target.closest("button")) return;
      toggleTicketFlip();
    });
  }
  if (ticketFlipBtn) ticketFlipBtn.addEventListener("click", toggleTicketFlip);

  if (stampBtn && ticketStamp) {
    stampBtn.addEventListener("click", function () {
      if (ticketStage && ticketStage.classList.contains("flipped")) {
        ticketStage.classList.remove("flipped");
      }
      ticketStamp.classList.toggle("stamped");
    });
  }

  // 6. Cinema 16:9 Chapter Jump Controls & Hero CTA
  var cinemaVideo = document.getElementById("cinemaVideo");
  var watchFilmBtn = document.getElementById("watchFilmBtn");
  if (watchFilmBtn && cinemaVideo) {
    watchFilmBtn.addEventListener("click", function () {
      var section = document.getElementById("cinema");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () {
        cinemaVideo.play().catch(function () {});
      }, 450);
    });
  }

  Array.prototype.slice.call(document.querySelectorAll(".cinema-jump")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var t = parseFloat(btn.getAttribute("data-time") || "0");
      if (cinemaVideo) {
        cinemaVideo.currentTime = t;
        cinemaVideo.play().catch(function () {});
      }
    });
  });
})();
