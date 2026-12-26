(function () {
  'use strict';

  const UNIT_TO_MM = {
    mm: 1,
    cm: 10,
    m: 1000,
    ft: 304.8,
  };

  const UNIT_LABELS = {
    mm: 'mm',
    cm: 'cm',
    m: 'm',
    ft: 'ft',
  };

  const DEFAULTS = {
    width: 4,
    height: 2,
    unit: 'm',
    pitch: 2.5,
    orientation: 'landscape',
    environment: 'indoor',
    moduleW: '',
    moduleH: '',
    cabinetW: '',
    cabinetH: '',
  };

  const els = {
    headerInner: document.getElementById('calcHeaderInner'),
    menuToggle: document.getElementById('calcMenuToggle'),
    menuIcon: document.getElementById('calcMenuIcon'),
    mobilePanel: document.getElementById('calcMobilePanel'),
    productsDropdown: document.getElementById('calcProductsDropdown'),
    productsBtn: document.getElementById('calcProductsBtn'),
    backToTop: document.getElementById('calcBackToTop'),

    form: document.getElementById('ledCalculatorForm'),
    width: document.getElementById('screenWidth'),
    height: document.getElementById('screenHeight'),
    unit: document.getElementById('measurementUnit'),
    pitchButtons: Array.from(document.querySelectorAll('.calc-pitch-btn')),
    orientButtons: Array.from(document.querySelectorAll('.calc-orient-btn')),
    envButtons: Array.from(document.querySelectorAll('.calc-env-btn')),
    customPitch: document.getElementById('customPixelPitch'),
    optionalToggle: document.getElementById('optionalConfigToggle'),
    optionalBody: document.getElementById('optionalConfigBody'),
    optionalArrow: document.getElementById('optionalConfigArrow'),
    moduleW: document.getElementById('moduleWidth'),
    moduleH: document.getElementById('moduleHeight'),
    cabinetW: document.getElementById('cabinetWidth'),
    cabinetH: document.getElementById('cabinetHeight'),
    calcBtn: document.getElementById('calculateNowBtn'),
    resetBtn: document.getElementById('resetCalcBtn'),
    pdfBtn: document.getElementById('downloadPdfBtn'),
    presetBtns: Array.from(document.querySelectorAll('.calc-hero-preset')),
    errorBox: document.getElementById('calcError'),

    resHero: document.getElementById('resultsHeroCard'),
    resResolutionMain: document.getElementById('resResolutionMain'),
    resOrientBadge: document.getElementById('resOrientBadge'),
    resEnvBadge: document.getElementById('resEnvBadge'),
    resPitchBadge: document.getElementById('resPitchBadge'),
    resAspectRatio: document.getElementById('resAspectRatio'),
    resViewingDist: document.getElementById('resViewingDist'),
    resBrightness: document.getElementById('resBrightness'),
    resDensity: document.getElementById('resDensity'),

    previewScreen: document.getElementById('previewScreen'),
    previewGrid: document.getElementById('previewGrid'),
    previewDimText: document.getElementById('previewDimText'),
    previewResText: document.getElementById('previewResText'),

    resWidth: document.getElementById('resWidth'),
    resWidthSub: document.getElementById('resWidthSub'),
    resHeight: document.getElementById('resHeight'),
    resHeightSub: document.getElementById('resHeightSub'),
    resHorizPx: document.getElementById('resHorizPx'),
    resVertPx: document.getElementById('resVertPx'),
    resTotalRes: document.getElementById('resTotalRes'),
    resArea: document.getElementById('resArea'),
    resAreaSub: document.getElementById('resAreaSub'),
    resDiagonal: document.getElementById('resDiagonal'),
    resDiagonalSub: document.getElementById('resDiagonalSub'),
    resTotalPixels: document.getElementById('resTotalPixels'),
    resPitchVal: document.getElementById('resPitchVal'),

    resModulesCard: document.getElementById('resModulesCard'),
    resModulesVal: document.getElementById('resModulesVal'),
    resModulesSub: document.getElementById('resModulesSub'),
    resCabinetsCard: document.getElementById('resCabinetsCard'),
    resCabinetsVal: document.getElementById('resCabinetsVal'),
    resCabinetsSub: document.getElementById('resCabinetsSub'),

    year: document.getElementById('footerYear'),
  };

  let activePitch = DEFAULTS.pitch;
  let activeOrientation = DEFAULTS.orientation;
  let activeEnvironment = DEFAULTS.environment;
  let lastResult = null;

  function setOrientationActive(orient) {
    activeOrientation = orient === 'portrait' ? 'portrait' : 'landscape';
    els.orientButtons.forEach((btn) => {
      const matched = btn.getAttribute('data-orientation') === activeOrientation;
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
  }

  function setEnvironmentActive(env) {
    activeEnvironment = env === 'outdoor' ? 'outdoor' : 'indoor';
    els.envButtons.forEach((btn) => {
      const matched = btn.getAttribute('data-environment') === activeEnvironment;
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
  }

  if (els.year) {
    els.year.textContent = String(new Date().getFullYear());
  }

  /* Header scroll glass state */
  function updateHeaderGlass() {
    if (!els.headerInner) return;
    if (window.scrollY > 14) {
      els.headerInner.classList.add('glass');
      els.headerInner.style.boxShadow = '0 14px 40px rgba(0,0,0,0.10)';
    } else {
      els.headerInner.classList.remove('glass');
      els.headerInner.style.boxShadow = 'none';
    }
    if (els.backToTop) {
      els.backToTop.hidden = window.scrollY < 420;
    }
  }
  window.addEventListener('scroll', updateHeaderGlass, { passive: true });
  updateHeaderGlass();

  if (els.backToTop) {
    els.backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Mobile menu toggle */
  if (els.menuToggle && els.mobilePanel) {
    els.menuToggle.addEventListener('click', () => {
      const willOpen = els.mobilePanel.hidden;
      els.mobilePanel.hidden = !willOpen;
      els.menuToggle.setAttribute('aria-expanded', String(willOpen));
      if (els.menuIcon) els.menuIcon.textContent = willOpen ? '×' : '≡';
    });
    els.mobilePanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        els.mobilePanel.hidden = true;
        els.menuToggle.setAttribute('aria-expanded', 'false');
        if (els.menuIcon) els.menuIcon.textContent = '≡';
      });
    });
  }

  /* Products dropdown toggle on click */
  if (els.productsBtn && els.productsDropdown) {
    els.productsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = els.productsDropdown.classList.toggle('is-open');
      els.productsBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => {
      els.productsDropdown.classList.remove('is-open');
      els.productsBtn.setAttribute('aria-expanded', 'false');
    });
  }

  /* Optional configuration toggle */
  if (els.optionalToggle && els.optionalBody) {
    els.optionalToggle.addEventListener('click', () => {
      const isHidden = els.optionalBody.hidden;
      els.optionalBody.hidden = !isHidden;
      els.optionalToggle.setAttribute('aria-expanded', String(isHidden));
      if (els.optionalArrow) {
        els.optionalArrow.textContent = isHidden ? 'Hide' : 'Configure';
      }
    });
  }

  /* Formatting helpers */
  function fmtInt(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function fmtDec(n, digits = 2) {
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits,
    });
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }

  function getAspectLabel(w, h) {
    const ratio = w / h;
    const common = [
      { label: '16:9', r: 16 / 9 },
      { label: '16:10', r: 16 / 10 },
      { label: '21:9', r: 21 / 9 },
      { label: '32:9', r: 32 / 9 },
      { label: '4:3', r: 4 / 3 },
      { label: '3:2', r: 3 / 2 },
      { label: '2:1', r: 2 },
      { label: '3:1', r: 3 },
      { label: '1:1', r: 1 },
      { label: '9:16', r: 9 / 16 },
    ];
    for (const c of common) {
      if (Math.abs(ratio - c.r) / c.r <= 0.03) return c.label;
    }
    const d = gcd(w * 10, h * 10);
    const rw = Math.round((w * 10) / d);
    const rh = Math.round((h * 10) / d);
    if (rw <= 40 && rh <= 40) return `${rw}:${rh}`;
    return `${ratio.toFixed(2)}:1`;
  }

  function clearInvalid() {
    [els.width, els.height, els.customPitch, els.moduleW, els.moduleH, els.cabinetW, els.cabinetH].forEach((input) => {
      if (input) input.classList.remove('is-invalid');
    });
    if (els.errorBox) {
      els.errorBox.hidden = true;
      els.errorBox.textContent = '';
    }
  }

  function showError(message, badInputs = []) {
    badInputs.forEach((inp) => inp && inp.classList.add('is-invalid'));
    if (els.errorBox) {
      els.errorBox.textContent = message;
      els.errorBox.hidden = false;
    }
  }

  function setPitchActive(pitchVal) {
    activePitch = pitchVal;
    els.pitchButtons.forEach((btn) => {
      const btnVal = parseFloat(btn.getAttribute('data-pitch'));
      const matched = Math.abs(btnVal - pitchVal) < 0.0001 && !els.customPitch.value.trim();
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
  }

  function parseOptionalPositive(input, label) {
    const raw = input.value.trim();
    if (!raw) return null;
    const val = Number(raw);
    if (!Number.isFinite(val) || val <= 0) {
      throw { message: `${label} must be a positive number greater than 0.`, input };
    }
    return val;
  }

  function calculate(pulse = false) {
    clearInvalid();

    const widthRaw = Number(els.width.value);
    const heightRaw = Number(els.height.value);
    const unit = els.unit.value;
    const factor = UNIT_TO_MM[unit] || 1000;

    if (!Number.isFinite(widthRaw) || widthRaw <= 0) {
      showError('Please enter a valid Screen Width greater than 0.', [els.width]);
      return null;
    }
    if (!Number.isFinite(heightRaw) || heightRaw <= 0) {
      showError('Please enter a valid Screen Height greater than 0.', [els.height]);
      return null;
    }

    let pitchMm = activePitch;
    const customPitchRaw = els.customPitch.value.trim();
    if (customPitchRaw !== '') {
      const customVal = Number(customPitchRaw);
      if (!Number.isFinite(customVal) || customVal <= 0) {
        showError('Custom Pixel Pitch must be a positive number (in mm).', [els.customPitch]);
        return null;
      }
      pitchMm = customVal;
      els.pitchButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
    } else if (!Number.isFinite(pitchMm) || pitchMm <= 0) {
      showError('Please select a Pixel Pitch or enter a custom pitch value.');
      return null;
    }

    let modW = null;
    let modH = null;
    let cabW = null;
    let cabH = null;

    try {
      modW = parseOptionalPositive(els.moduleW, 'LED Module Width');
      modH = parseOptionalPositive(els.moduleH, 'LED Module Height');
      cabW = parseOptionalPositive(els.cabinetW, 'LED Cabinet Width');
      cabH = parseOptionalPositive(els.cabinetH, 'LED Cabinet Height');
    } catch (err) {
      showError(err.message, [err.input]);
      return null;
    }

    if ((modW && !modH) || (!modW && modH)) {
      showError('Please enter both Module Width and Module Height to estimate module count.', [
        modW ? els.moduleH : els.moduleW,
      ]);
      return null;
    }

    if ((cabW && !cabH) || (!cabW && cabH)) {
      showError('Please enter both Cabinet Width and Cabinet Height to estimate cabinet count.', [
        cabW ? els.cabinetH : els.cabinetW,
      ]);
      return null;
    }

    // Core calculation formulas
    const widthMm = widthRaw * factor;
    const heightMm = heightRaw * factor;
    const widthM = widthMm / 1000;
    const heightM = heightMm / 1000;

    const horizPx = Math.round(widthMm / pitchMm);
    const vertPx = Math.round(heightMm / pitchMm);
    const totalPixels = horizPx * vertPx;
    const areaSqM = widthM * heightM;
    const areaSqFt = areaSqM * 10.7639104;
    const diagonalM = Math.sqrt(widthM * widthM + heightM * heightM);
    const diagonalIn = diagonalM / 0.0254;
    const diagonalFt = diagonalM / 0.3048;
    const pixelDensity = areaSqM > 0 ? Math.round(totalPixels / areaSqM) : 0;
    const aspectRatio = getAspectLabel(widthM, heightM);
    const minViewM = pitchMm * 1;
    const optViewM = pitchMm * 2;

    // Optional module estimates
    let modules = null;
    if (modW && modH) {
      const cols = Math.ceil(widthMm / modW);
      const rows = Math.ceil(heightMm / modH);
      modules = {
        modW,
        modH,
        cols,
        rows,
        total: cols * rows,
        exactW: widthMm / modW,
        exactH: heightMm / modH,
        fitWidthM: (cols * modW) / 1000,
        fitHeightM: (rows * modH) / 1000,
        pxPerModW: Math.round(modW / pitchMm),
        pxPerModH: Math.round(modH / pitchMm),
      };
    }

    // Optional cabinet estimates
    let cabinets = null;
    if (cabW && cabH) {
      const cols = Math.ceil(widthMm / cabW);
      const rows = Math.ceil(heightMm / cabH);
      cabinets = {
        cabW,
        cabH,
        cols,
        rows,
        total: cols * rows,
        fitWidthM: (cols * cabW) / 1000,
        fitHeightM: (rows * cabH) / 1000,
        pxPerCabW: Math.round(cabW / pitchMm),
        pxPerCabH: Math.round(cabH / pitchMm),
      };
    }

    const result = {
      widthInput: widthRaw,
      heightInput: heightRaw,
      unit,
      unitLabel: UNIT_LABELS[unit] || unit,
      widthMm,
      heightMm,
      widthM,
      heightM,
      pitchMm,
      orientation: heightM > widthM ? 'portrait' : 'landscape',
      environment: activeEnvironment,
      brightnessNote: activeEnvironment === 'outdoor' ? '4,500 – 6,500 nits (IP65)' : '800 – 1,200 nits',
      horizPx,
      vertPx,
      totalPixels,
      areaSqM,
      areaSqFt,
      diagonalM,
      diagonalIn,
      diagonalFt,
      pixelDensity,
      aspectRatio,
      minViewM,
      optViewM,
      modules,
      cabinets,
    };

    setOrientationActive(result.orientation);
    lastResult = result;
    renderResults(result, pulse);
    return result;
  }

  function renderResults(res, pulse) {
    els.resResolutionMain.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px`;
    if (els.resOrientBadge) {
      els.resOrientBadge.textContent = res.orientation === 'portrait' ? 'Portrait' : 'Landscape';
    }
    if (els.resEnvBadge) {
      els.resEnvBadge.textContent = res.environment === 'outdoor' ? 'Outdoor' : 'Indoor';
    }
    els.resPitchBadge.textContent = `P${fmtDec(res.pitchMm, 2)}`;
    els.resAspectRatio.textContent = res.aspectRatio;
    els.resViewingDist.textContent = `${fmtDec(res.minViewM, 1)} – ${fmtDec(res.optViewM, 1)} m`;
    if (els.resBrightness) {
      els.resBrightness.textContent = res.brightnessNote;
    }
    els.resDensity.textContent = `${fmtInt(res.pixelDensity)} px/m²`;

    els.resWidth.textContent = `${fmtDec(res.widthInput, 2)} ${res.unitLabel}`;
    els.resWidthSub.textContent = `${fmtDec(res.widthM, 2)} m · ${fmtInt(res.widthMm)} mm`;

    els.resHeight.textContent = `${fmtDec(res.heightInput, 2)} ${res.unitLabel}`;
    els.resHeightSub.textContent = `${fmtDec(res.heightM, 2)} m · ${fmtInt(res.heightMm)} mm`;

    els.resHorizPx.textContent = `${fmtInt(res.horizPx)} px`;
    els.resVertPx.textContent = `${fmtInt(res.vertPx)} px`;
    els.resTotalRes.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)}`;

    els.resArea.textContent = `${fmtDec(res.areaSqM, 2)} m²`;
    els.resAreaSub.textContent = `${fmtDec(res.areaSqFt, 1)} sq ft`;

    els.resDiagonal.textContent = `${fmtDec(res.diagonalM, 2)} m`;
    els.resDiagonalSub.textContent = `${fmtDec(res.diagonalIn, 1)}" · ${fmtDec(res.diagonalFt, 2)} ft`;

    els.resTotalPixels.textContent = fmtInt(res.totalPixels);
    els.resPitchVal.textContent = `P${fmtDec(res.pitchMm, 2)} (${fmtDec(res.pitchMm, 2)} mm)`;

    // Update module estimate card
    if (res.modules) {
      els.resModulesVal.textContent = `${fmtInt(res.modules.total)} modules`;
      els.resModulesSub.textContent = `${res.modules.cols} wide × ${res.modules.rows} high · ${fmtInt(res.modules.pxPerModW)}×${fmtInt(res.modules.pxPerModH)} px/mod (fits ${fmtDec(res.modules.fitWidthM, 2)} × ${fmtDec(res.modules.fitHeightM, 2)} m)`;
    } else {
      els.resModulesVal.textContent = 'Not configured';
      els.resModulesSub.textContent = 'Add optional module width & height (e.g. 320 × 160 mm) to estimate count.';
    }

    // Update cabinet estimate card
    if (res.cabinets) {
      els.resCabinetsVal.textContent = `${fmtInt(res.cabinets.total)} cabinets`;
      els.resCabinetsSub.textContent = `${res.cabinets.cols} wide × ${res.cabinets.rows} high · ${fmtInt(res.cabinets.pxPerCabW)}×${fmtInt(res.cabinets.pxPerCabH)} px/cab (fits ${fmtDec(res.cabinets.fitWidthM, 2)} × ${fmtDec(res.cabinets.fitHeightM, 2)} m)`;
    } else {
      els.resCabinetsVal.textContent = 'Not configured';
      els.resCabinetsSub.textContent = 'Add optional cabinet width & height (e.g. 640 × 480 mm) to estimate count.';
    }

    // Update proportional screen preview
    const maxW = 320;
    const maxH = 148;
    const ratio = res.widthM / res.heightM;
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    drawW = Math.max(drawW, 88);
    drawH = Math.max(drawH, 54);
    els.previewScreen.style.width = `${drawW.toFixed(0)}px`;
    els.previewScreen.style.height = `${drawH.toFixed(0)}px`;
    els.previewDimText.textContent = `${fmtDec(res.widthM, 2)} m × ${fmtDec(res.heightM, 2)} m`;
    els.previewResText.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px`;

    // Show module or cabinet grid lines on preview
    const gridCols = res.cabinets ? res.cabinets.cols : res.modules ? Math.min(res.modules.cols, 24) : 4;
    const gridRows = res.cabinets ? res.cabinets.rows : res.modules ? Math.min(res.modules.rows, 16) : 2;
    els.previewGrid.style.backgroundImage =
      'linear-gradient(to right, rgba(125,211,252,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.55) 1px, transparent 1px)';
    els.previewGrid.style.backgroundSize = `${100 / Math.max(gridCols, 1)}% ${100 / Math.max(gridRows, 1)}%`;

    if (pulse && els.resHero) {
      els.resHero.classList.remove('is-pulsing');
      void els.resHero.offsetWidth;
      els.resHero.classList.add('is-pulsing');
    }
  }

  /* Load same-origin image for canvas embedding (never fails export if unavailable) */
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /* Compute hardware & power engineering estimates for the specification sheet */
  function computeSpecEstimates(res) {
    const modW = res.modules ? res.modules.modW : 320;
    const modH = res.modules ? res.modules.modH : 160;
    const modCols = res.modules ? res.modules.cols : Math.max(1, Math.ceil(res.widthMm / modW));
    const modRows = res.modules ? res.modules.rows : Math.max(1, Math.ceil(res.heightMm / modH));
    const modTotal = modCols * modRows;

    const avgPerSqM = res.environment === 'outdoor' ? 450 : 390;
    const maxPerSqM = res.environment === 'outdoor' ? 900 : 780;
    const avgWatts = Math.round(res.areaSqM * avgPerSqM);
    const maxWatts = Math.round(res.areaSqM * maxPerSqM);
    const maxKw = maxWatts / 1000;

    // 300W power supplies sized with ~75% continuous derating safety margin
    const psuCount = Math.max(1, Math.ceil(maxWatts / 225));
    // Receiving cards (MRV412 ~262k px or ~9 modules per card)
    const recvCards = Math.max(1, Math.max(Math.ceil(res.totalPixels / 262144), Math.ceil(modTotal / 9)));
    // 2.5mm 3-core power cables rated 3500W per cable
    const powerCables = Math.max(1, Math.ceil(maxWatts / 3500));
    // Controller 600K-pixel Ethernet ports
    const controllerPorts = Math.max(1, Math.ceil(res.totalPixels / 650000));
    const megapixels = res.totalPixels / 1_000_000;

    return {
      modCols,
      modRows,
      modTotal,
      modW,
      modH,
      avgWatts,
      maxWatts,
      maxKw,
      psuCount,
      recvCards,
      powerCables,
      controllerPorts,
      megapixels,
      isCustomModules: Boolean(res.modules),
    };
  }

  /* Canvas rounded rectangle helper */
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /* Wrap text cleanly inside maxWidth */
  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, x, curY);
  }

  /* Render crisp A4 Landscape Specification Sheet matching EzzyVUE reference layout */
  async function renderSpecSheetCanvas(res) {
    const W = 1684;
    const H = 1190;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const est = computeSpecEstimates(res);
    const fontFamily = 'Inter, ui-sans-serif, system-ui, -apple-system, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    // EzzyVUE website theme palette (matching assets/index-BrXG0sGF.css)
    const ACCENT = '#38bdf8';       // --led-cyan
    const ACCENT_BLUE = '#2563eb';  // --led-blue
    const ACCENT_DARK = '#0284c7';  // readable sky-600 for text on white
    const NAVY = '#020617';         // obsidian dark surface
    const SLATE_TEXT = '#475569';
    const BORDER = '#cbd5e1';
    const CARD_BORDER = '#cfe3f5';
    const BG = '#f8fafc';

    // Gradient helpers matching EzzyVUE .led-border-dark & buttons
    const makeAccentGradient = (x0, y0, x1, y1) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, ACCENT);
      g.addColorStop(1, ACCENT_BLUE);
      return g;
    };

    const makePillGradient = (x0, y0, x1, y1) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, ACCENT_DARK);
      g.addColorStop(1, ACCENT_BLUE);
      return g;
    };

    // Page background
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    const mx = 74; // horizontal margin
    const contentW = W - mx * 2;

    // ─── HEADER SECTION ───
    const headerY = 58;
    const logoBoxW = 352;
    const logoBoxH = 128;

    // Left Logo Card
    roundRectPath(ctx, mx, headerY, logoBoxW, logoBoxH, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = CARD_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();

    const logoImg = await loadImage('/images/logo.png');
    if (logoImg && logoImg.naturalWidth > 0) {
      const padX = 36;
      const padY = 24;
      const maxLW = logoBoxW - padX * 2;
      const maxLH = logoBoxH - padY * 2;
      const scale = Math.min(maxLW / logoImg.naturalWidth, maxLH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * scale;
      const dh = logoImg.naturalHeight * scale;
      ctx.drawImage(logoImg, mx + (logoBoxW - dw) / 2, headerY + (logoBoxH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = NAVY;
      ctx.font = `800 36px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EZZYVUE', mx + logoBoxW / 2, headerY + logoBoxH / 2);
      ctx.textAlign = 'left';
    }

    // Vertical divider
    ctx.strokeStyle = BORDER;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx + logoBoxW + 30, headerY + 20);
    ctx.lineTo(mx + logoBoxW + 30, headerY + logoBoxH - 20);
    ctx.stroke();

    // Title block
    const titleX = mx + logoBoxW + 62;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = NAVY;
    ctx.font = `800 34px ${fontFamily}`;
    ctx.fillText('MAIN DISPLAY WALL', titleX, headerY + 58);

    ctx.fillStyle = ACCENT_DARK;
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText('PROFESSIONAL LED DISPLAY SPECIFICATION', titleX, headerY + 90);

    // Company details (right-aligned)
    const rightX = W - mx;
    ctx.textAlign = 'right';
    ctx.fillStyle = NAVY;
    ctx.font = `800 20px ${fontFamily}`;
    ctx.fillText('EZZY VUE DISPLAY SYSTEMS TRADING L.L.C.', rightX, headerY + 46);

    ctx.fillStyle = '#334155';
    ctx.font = `600 17px ${fontFamily}`;
    ctx.fillText('+971 55 837 8610  |  info@ezzyvue.com', rightX, headerY + 75);
    ctx.fillText('www.ezzyvue.com', rightX, headerY + 102);

    // EzzyVUE cyan-to-blue accent line
    const ruleY = headerY + logoBoxH + 26;
    ctx.strokeStyle = makeAccentGradient(mx, ruleY, W - mx, ruleY);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx, ruleY);
    ctx.lineTo(W - mx, ruleY);
    ctx.stroke();

    // ─── SCREEN LAYOUT PREVIEW CARD ───
    const previewY = ruleY + 24;
    const previewH = 446;

    roundRectPath(ctx, mx, previewY, contentW, previewH, 24);
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();

    // Subtle engineering graph grid with cool slate-blue tint
    const gridStep = 28;
    ctx.strokeStyle = '#e8f0f9';
    ctx.lineWidth = 1;
    for (let gx = mx; gx <= mx + contentW; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, previewY);
      ctx.lineTo(gx, previewY + previewH);
      ctx.stroke();
    }
    for (let gy = previewY; gy <= previewY + previewH; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(mx, gy);
      ctx.lineTo(mx + contentW, gy);
      ctx.stroke();
    }
    ctx.restore();

    roundRectPath(ctx, mx, previewY, contentW, previewH, 24);
    ctx.strokeStyle = CARD_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top-left INFO pill + label
    ctx.textAlign = 'left';
    roundRectPath(ctx, mx + 28, previewY + 26, 74, 42, 10);
    ctx.fillStyle = makePillGradient(mx + 28, previewY + 26, mx + 102, previewY + 68);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 18px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INFO', mx + 65, previewY + 47);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = ACCENT_DARK;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText('SCREEN LAYOUT PREVIEW', mx + 120, previewY + 38);
    ctx.fillStyle = NAVY;
    ctx.font = `800 22px ${fontFamily}`;
    const envLabel = res.environment === 'outdoor' ? 'Outdoor' : 'Indoor';
    const orientLabel = res.orientation === 'portrait' ? 'Portrait' : 'Landscape';
    ctx.fillText(`Scale: 100%  •  ${orientLabel} · ${envLabel}`, mx + 120, previewY + 66);

    // Top-right module matrix label
    ctx.textAlign = 'right';
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 17px ${fontFamily}`;
    const matrixLabel = est.isCustomModules
      ? `${est.modCols} × ${est.modRows} MODULE MATRIX (${est.modTotal} MODULES)`
      : `${est.modCols} × ${est.modRows} EST. MODULE MATRIX (${est.modTotal} MODULES · ${est.modW}×${est.modH}MM)`;
    ctx.fillText(matrixLabel, mx + contentW - 30, previewY + 50);

    // Center scaled screen diagram with EzzyVUE cyan-blue corner brackets + calipers
    const centerX = mx + contentW / 2;
    const centerY = previewY + previewH / 2 + 22;
    const maxDrawW = 540;
    const maxDrawH = 248;
    const ratio = res.widthM / res.heightM;
    let drawW = maxDrawW;
    let drawH = drawW / ratio;
    if (drawH > maxDrawH) {
      drawH = maxDrawH;
      drawW = drawH * ratio;
    }
    drawW = Math.max(drawW, 120);
    drawH = Math.max(drawH, 100);
    const sx = centerX - drawW / 2;
    const sy = centerY - drawH / 2;

    // LED screen body (deep obsidian cabinet matching website dark cards)
    roundRectPath(ctx, sx, sy, drawW, drawH, 12);
    const scrGrad = ctx.createLinearGradient(sx, sy, sx + drawW, sy + drawH);
    scrGrad.addColorStop(0, '#020617');
    scrGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = scrGrad;
    ctx.fill();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Subtle internal cyan module grid inside screen
    ctx.save();
    roundRectPath(ctx, sx + 2, sy + 2, drawW - 4, drawH - 4, 10);
    ctx.clip();
    const gCols = Math.min(est.modCols, 24);
    const gRows = Math.min(est.modRows, 16);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1;
    for (let c = 1; c < gCols; c++) {
      const lx = sx + (drawW * c) / gCols;
      ctx.beginPath();
      ctx.moveTo(lx, sy);
      ctx.lineTo(lx, sy + drawH);
      ctx.stroke();
    }
    for (let r = 1; r < gRows; r++) {
      const ly = sy + (drawH * r) / gRows;
      ctx.beginPath();
      ctx.moveTo(sx, ly);
      ctx.lineTo(sx + drawW, ly);
      ctx.stroke();
    }
    ctx.restore();

    // Corner L-brackets in EzzyVUE cyan-blue gradient
    const brOff = 12;
    const brLen = 24;
    ctx.strokeStyle = makeAccentGradient(sx - brOff, sy - brOff, sx + drawW + brOff, sy + drawH + brOff);
    ctx.lineWidth = 5;
    ctx.lineCap = 'square';
    const corners = [
      [sx - brOff, sy - brOff, 1, 1],
      [sx + drawW + brOff, sy - brOff, -1, 1],
      [sx - brOff, sy + drawH + brOff, 1, -1],
      [sx + drawW + brOff, sy + drawH + brOff, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * brLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * brLen);
      ctx.stroke();
    }

    // Top width caliper + pill
    const topDimY = sy - 44;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, topDimY);
    ctx.lineTo(sx + drawW, topDimY);
    ctx.moveTo(sx, topDimY - 10);
    ctx.lineTo(sx, topDimY + 10);
    ctx.moveTo(sx + drawW, topDimY - 10);
    ctx.lineTo(sx + drawW, topDimY + 10);
    ctx.stroke();

    const wLabel = `${fmtDec(res.widthM, 2)} M`;
    ctx.font = `700 17px ${fontFamily}`;
    const wPillW = ctx.measureText(wLabel).width + 34;
    roundRectPath(ctx, centerX - wPillW / 2, topDimY - 20, wPillW, 40, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.75;
    ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(wLabel, centerX, topDimY);

    // Left height caliper + rotated pill
    const leftDimX = sx - 48;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftDimX, sy);
    ctx.lineTo(leftDimX, sy + drawH);
    ctx.moveTo(leftDimX - 10, sy);
    ctx.lineTo(leftDimX + 10, sy);
    ctx.moveTo(leftDimX - 10, sy + drawH);
    ctx.lineTo(leftDimX + 10, sy + drawH);
    ctx.stroke();

    const hLabel = `${fmtDec(res.heightM, 2)} M`;
    ctx.font = `700 17px ${fontFamily}`;
    const hPillW = ctx.measureText(hLabel).width + 34;
    ctx.save();
    ctx.translate(leftDimX, centerY);
    ctx.rotate(-Math.PI / 2);
    roundRectPath(ctx, -hPillW / 2, -20, hPillW, 40, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.75;
    ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hLabel, 0, 0);
    ctx.restore();

    // ─── CARD ROWS ───
    const gap = 20;
    const row1Y = previewY + previewH + 22;
    const row1H = 160;
    const col4W = (contentW - gap * 3) / 4;

    // Row 1 - Card 1: TOTAL RESOLUTION (Dark obsidian with cyan-blue .led-border-dark style)
    const resCardW = col4W * 2 + gap;
    roundRectPath(ctx, mx, row1Y, resCardW, row1H, 20);
    ctx.fillStyle = NAVY;
    ctx.fill();
    ctx.strokeStyle = makeAccentGradient(mx, row1Y, mx + resCardW, row1Y + row1H);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = ACCENT;
    ctx.font = `700 16px ${fontFamily}`;
    ctx.fillText('•  TOTAL RESOLUTION', mx + 26, row1Y + 34);

    // Draw "W × H" with EzzyVUE cyan multiplication sign (auto-scale so large resolutions fit)
    const wStr = fmtInt(res.horizPx);
    const xStr = ' × ';
    const hStr = fmtInt(res.vertPx);
    const maxResW = resCardW - 52;
    let resFontSize = 54;
    ctx.font = `800 ${resFontSize}px ${fontFamily}`;
    let wTw = ctx.measureText(wStr).width;
    let xTw = ctx.measureText(xStr).width;
    let hTw = ctx.measureText(hStr).width;
    while (wTw + xTw + hTw > maxResW && resFontSize > 26) {
      resFontSize -= 2;
      ctx.font = `800 ${resFontSize}px ${fontFamily}`;
      wTw = ctx.measureText(wStr).width;
      xTw = ctx.measureText(xStr).width;
      hTw = ctx.measureText(hStr).width;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(wStr, mx + 26, row1Y + 94);
    ctx.fillStyle = ACCENT;
    ctx.fillText(xStr, mx + 26 + wTw, row1Y + 94);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(hStr, mx + 26 + wTw + xTw, row1Y + 94);

    // Megapixel pill (EzzyVUE cyan-blue gradient) + Pitch
    const mpText = `${est.megapixels.toFixed(2)} MEGAPIXELS`;
    ctx.font = `800 15px ${fontFamily}`;
    const mpW = ctx.measureText(mpText).width + 32;
    roundRectPath(ctx, mx + 26, row1Y + 114, mpW, 30, 15);
    ctx.fillStyle = makePillGradient(mx + 26, row1Y + 114, mx + 26 + mpW, row1Y + 144);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mpText, mx + 26 + mpW / 2, row1Y + 129);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 17px ${fontFamily}`;
    ctx.fillText(`PITCH: P${fmtDec(res.pitchMm, 2)}`, mx + 26 + mpW + 18, row1Y + 129);

    // Helper for crisp white spec cards
    const drawWhiteCard = (x, y, w, h, title) => {
      roundRectPath(ctx, x, y, w, h, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = CARD_BORDER;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = ACCENT_DARK;
      ctx.font = `700 15px ${fontFamily}`;
      ctx.fillText(title, x + 22, y + 32);
    };

    // Helper to draw a bold value followed by a neatly spaced unit label
    const drawValueUnit = (x, y, valueText, valueSize, unitText, unitSize, gapPx = 10) => {
      ctx.fillStyle = NAVY;
      ctx.font = `800 ${valueSize}px ${fontFamily}`;
      ctx.fillText(valueText, x, y);
      const valW = ctx.measureText(valueText).width;
      ctx.fillStyle = SLATE_TEXT;
      ctx.font = `700 ${unitSize}px ${fontFamily}`;
      ctx.fillText(unitText, x + valW + gapPx, y);
    };

    // Row 1 - Card 2: SCREEN DIMENSIONS
    const r1c2X = mx + resCardW + gap;
    drawWhiteCard(r1c2X, row1Y, col4W, row1H, 'SCREEN DIMENSIONS');
    drawValueUnit(r1c2X + 22, row1Y + 74, fmtDec(res.widthM, 2), 32, 'M', 17, 10);
    drawValueUnit(r1c2X + 22, row1Y + 110, `× ${fmtDec(res.heightM, 2)}`, 32, 'M', 17, 10);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText(`${fmtDec(res.areaSqM, 2)} M² TOTAL AREA`, r1c2X + 22, row1Y + 140);

    // Row 1 - Card 3: MODULES
    const r1c3X = r1c2X + col4W + gap;
    drawWhiteCard(r1c3X, row1Y, col4W, row1H, 'MODULES');
    const modMainText = `${est.modCols} × ${est.modRows}`;
    let modFontSize = 36;
    ctx.font = `800 ${modFontSize}px ${fontFamily}`;
    while (ctx.measureText(modMainText).width > col4W - 44 && modFontSize > 22) {
      modFontSize -= 2;
      ctx.font = `800 ${modFontSize}px ${fontFamily}`;
    }
    ctx.fillStyle = NAVY;
    ctx.fillText(modMainText, r1c3X + 22, row1Y + 80);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 16px ${fontFamily}`;
    ctx.fillText(`${fmtInt(est.modTotal)} MODULES TOTAL`, r1c3X + 22, row1Y + 112);
    if (!est.isCustomModules) {
      ctx.fillStyle = '#64748b';
      ctx.font = `600 13px ${fontFamily}`;
      ctx.fillText(`EST. (${est.modW} × ${est.modH} MM)`, r1c3X + 22, row1Y + 138);
    }

    // ─── ROW 2: 4 EQUAL CARDS ───
    const row2Y = row1Y + row1H + 18;
    const row2H = 148;

    // Power Usage
    drawWhiteCard(mx, row2Y, col4W, row2H, 'POWER USAGE');
    drawValueUnit(mx + 22, row2Y + 70, fmtInt(est.avgWatts), 28, 'W AVG', 16, 10);
    drawValueUnit(mx + 22, row2Y + 102, est.maxKw.toFixed(2), 28, 'kW MAX', 16, 10);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 14px ${fontFamily}`;
    ctx.fillText('ESTIMATED DRAW', mx + 22, row2Y + 128);

    // Power Supplies
    const r2c2X = mx + col4W + gap;
    drawWhiteCard(r2c2X, row2Y, col4W, row2H, 'POWER SUPPLIES');
    drawValueUnit(r2c2X + 22, row2Y + 78, String(est.psuCount), 32, 'UNITS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText('300W UNITS', r2c2X + 22, row2Y + 112);

    // Receiving Cards
    const r2c3X = r2c2X + col4W + gap;
    drawWhiteCard(r2c3X, row2Y, col4W, row2H, 'RECEIVING CARDS');
    drawValueUnit(r2c3X + 22, row2Y + 78, String(est.recvCards), 32, 'CARDS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText('MRV412', r2c3X + 22, row2Y + 112);

    // Power Cables
    const r2c4X = r2c3X + col4W + gap;
    drawWhiteCard(r2c4X, row2Y, col4W, row2H, 'POWER CABLES');
    drawValueUnit(r2c4X + 22, row2Y + 78, String(est.powerCables), 32, 'SETS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    const cableNote = '2.5MM 3-CORE (3500W PER CABLE)';
    let cableNoteSize = 14;
    ctx.font = `700 ${cableNoteSize}px ${fontFamily}`;
    while (ctx.measureText(cableNote).width > col4W - 44 && cableNoteSize > 11) {
      cableNoteSize -= 0.5;
      ctx.font = `700 ${cableNoteSize}px ${fontFamily}`;
    }
    ctx.fillText(cableNote, r2c4X + 22, row2Y + 112);

    // ─── ROW 3: CONTROLLER INFO (1 col) + DOCUMENT NOTES (3 cols) ───
    const row3Y = row2Y + row2H + 18;
    const row3H = 112;

    drawWhiteCard(mx, row3Y, col4W, row3H, 'CONTROLLER INFO');
    drawValueUnit(mx + 22, row3Y + 72, String(est.controllerPorts), 32, 'PORTS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 14px ${fontFamily}`;
    ctx.fillText('REQUIRED 600K PORTS', mx + 22, row3Y + 98);

    const notesX = mx + col4W + gap;
    const notesW = col4W * 3 + gap * 2;
    drawWhiteCard(notesX, row3Y, notesW, row3H, 'DOCUMENT NOTES');
    ctx.fillStyle = '#1e293b';
    ctx.font = `500 18px ${fontFamily}`;
    drawWrappedText(
      ctx,
      'Technical specification prepared by EZZY VUE DISPLAY SYSTEMS TRADING L.L.C. For inquiries, quotations, or custom LED display configurations, please contact us at +971 55 837 8610 or info@ezzyvue.com.',
      notesX + 22,
      row3Y + 64,
      notesW - 44,
      26
    );

    return canvas;
  }

  /* Wrap raw JPEG bytes into a valid A4 Landscape PDF 1.4 binary Blob */
  function wrapJpegInPdf(jpegBytes, imgW, imgH) {
    const pageW = 841.89; // A4 Landscape width pt
    const pageH = 595.28; // A4 Landscape height pt
    const enc = new TextEncoder();

    const chunks = [];
    let offset = 0;
    const xref = [0];

    const pushStr = (s) => {
      const b = enc.encode(s);
      chunks.push(b);
      offset += b.length;
    };
    const pushBytes = (b) => {
      chunks.push(b);
      offset += b.length;
    };

    pushStr('%PDF-1.4\n');
    pushBytes(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

    // 1: Catalog
    xref.push(offset);
    pushStr('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n');

    // 2: Pages
    xref.push(offset);
    pushStr('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n');

    // 3: Page
    xref.push(offset);
    pushStr(
      `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >> endobj\n`
    );

    // 4: Image XObject (JPEG)
    xref.push(offset);
    pushStr(
      `4 0 obj << /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >> stream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream endobj\n');

    // 5: Content stream placing image full-bleed on A4 landscape
    const content = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    xref.push(offset);
    pushStr(`5 0 obj << /Length ${content.length} >> stream\n${content}endstream endobj\n`);

    const xrefStart = offset;
    pushStr(`xref\n0 ${xref.length}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i < xref.length; i++) {
      pushStr(String(xref[i]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer << /Size ${xref.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function downloadPdf() {
    const res = lastResult || calculate(false);
    if (!res) return;
    const prevText = els.pdfBtn.textContent;
    els.pdfBtn.disabled = true;
    els.pdfBtn.textContent = 'Generating PDF...';
    try {
      const canvas = await renderSpecSheetCanvas(res);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
      const b64 = dataUrl.split(',')[1];
      const bin = atob(b64);
      const jpegBytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        jpegBytes[i] = bin.charCodeAt(i);
      }
      const blob = wrapJpegInPdf(jpegBytes, canvas.width, canvas.height);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `EzzyVUE-LED-Wall-Specs-P${fmtDec(res.pitchMm, 2)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      els.pdfBtn.disabled = false;
      els.pdfBtn.textContent = prevText;
    }
  }

  /* Bind events */
  els.orientButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-orientation');
      const w = Number(els.width.value);
      const h = Number(els.height.value);
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        if ((target === 'portrait' && w > h) || (target === 'landscape' && h > w)) {
          const temp = els.width.value;
          els.width.value = els.height.value;
          els.height.value = temp;
        }
      }
      setOrientationActive(target);
      calculate(true);
    });
  });

  els.envButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setEnvironmentActive(btn.getAttribute('data-environment'));
      calculate(false);
    });
  });

  els.pitchButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = parseFloat(btn.getAttribute('data-pitch'));
      els.customPitch.value = '';
      setPitchActive(val);
      calculate(false);
    });
  });

  els.customPitch.addEventListener('input', () => {
    if (els.customPitch.value.trim() !== '') {
      els.pitchButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
    } else {
      setPitchActive(activePitch);
    }
    calculate(false);
  });

  [els.width, els.height, els.unit, els.moduleW, els.moduleH, els.cabinetW, els.cabinetH].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', () => calculate(false));
    el.addEventListener('change', () => calculate(false));
  });

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = calculate(true);
    if (res && window.innerWidth < 1024 && els.resHero) {
      els.resHero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  els.resetBtn.addEventListener('click', () => {
    els.width.value = String(DEFAULTS.width);
    els.height.value = String(DEFAULTS.height);
    els.unit.value = DEFAULTS.unit;
    els.customPitch.value = '';
    els.moduleW.value = DEFAULTS.moduleW;
    els.moduleH.value = DEFAULTS.moduleH;
    els.cabinetW.value = DEFAULTS.cabinetW;
    els.cabinetH.value = DEFAULTS.cabinetH;
    setOrientationActive(DEFAULTS.orientation);
    setEnvironmentActive(DEFAULTS.environment);
    setPitchActive(DEFAULTS.pitch);
    calculate(true);
  });

  els.pdfBtn.addEventListener('click', downloadPdf);

  els.presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wVal = parseFloat(btn.getAttribute('data-w'));
      const hVal = parseFloat(btn.getAttribute('data-h'));
      const pVal = parseFloat(btn.getAttribute('data-p'));
      els.width.value = btn.getAttribute('data-w');
      els.height.value = btn.getAttribute('data-h');
      els.unit.value = 'm';
      els.customPitch.value = '';
      setOrientationActive(hVal > wVal ? 'portrait' : 'landscape');
      setEnvironmentActive(pVal >= 4 ? 'outdoor' : 'indoor');
      setPitchActive(pVal);
      calculate(true);
      const calcSection = document.getElementById('calculator');
      if (calcSection) calcSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* Initial calculation on load */
  setOrientationActive(DEFAULTS.orientation);
  setEnvironmentActive(DEFAULTS.environment);
  setPitchActive(DEFAULTS.pitch);
  calculate(false);
})();
