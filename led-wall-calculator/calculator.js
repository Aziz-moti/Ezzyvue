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
    resPitchBadge: document.getElementById('resPitchBadge'),
    resAspectRatio: document.getElementById('resAspectRatio'),
    resViewingDist: document.getElementById('resViewingDist'),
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
  let lastResult = null;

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

    lastResult = result;
    renderResults(result, pulse);
    return result;
  }

  function renderResults(res, pulse) {
    els.resResolutionMain.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px`;
    els.resPitchBadge.textContent = `P${fmtDec(res.pitchMm, 2)}`;
    els.resAspectRatio.textContent = res.aspectRatio;
    els.resViewingDist.textContent = `${fmtDec(res.minViewM, 1)} – ${fmtDec(res.optViewM, 1)} m`;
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

  /* Zero-dependency pure-JS PDF 1.4 generator for crisp specification export */
  function escapePdfText(text) {
    return String(text)
      .replace(/[^\x20-\x7E]/g, (ch) => {
        if (ch === '×') return 'x';
        if (ch === '²') return '2';
        if (ch === '–' || ch === '—') return '-';
        if (ch === '·' || ch === '•') return '|';
        return ' ';
      })
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function buildPdfBytes(res) {
    const pageW = 595.28; // A4 width pt
    const pageH = 841.89; // A4 height pt
    const ops = [];

    const drawRect = (x, y, w, h, rgb) => {
      ops.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    };
    const strokeLine = (x1, y1, x2, y2, rgb, lw = 0.75) => {
      ops.push(`${lw} w ${rgb[0]} ${rgb[1]} ${rgb[2]} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    };
    const drawText = (x, y, text, font, size, rgb) => {
      ops.push(`BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(text)}) Tj ET`);
    };

    const dateStr = new Date().toISOString().slice(0, 10);

    // Header band (EzzyVUE dark slate + cyan accent bar)
    drawRect(0, pageH - 118, pageW, 118, [0.008, 0.024, 0.09]);
    drawRect(0, pageH - 122, pageW, 4, [0.22, 0.74, 0.97]);
    drawText(42, pageH - 48, 'EZZYVUE', 'F2', 22, [1, 1, 1]);
    drawText(42, pageH - 72, 'LED Wall Calculator - Specification Report', 'F2', 14, [0.49, 0.83, 0.99]);
    drawText(42, pageH - 94, 'EZZY VUE DISPLAY SYSTEMS TRADING L.L.C  |  Dubai, UAE  |  www.ezzyvue.com', 'F1', 9.5, [0.8, 0.85, 0.9]);
    drawText(470, pageH - 48, `Date: ${dateStr}`, 'F1', 9.5, [0.8, 0.85, 0.9]);

    // Highlight resolution box
    const boxY = pageH - 224;
    drawRect(42, boxY, pageW - 84, 78, [0.94, 0.98, 1]);
    strokeLine(42, boxY, pageW - 42, boxY, [0.22, 0.74, 0.97], 1.2);
    strokeLine(42, boxY + 78, pageW - 42, boxY + 78, [0.22, 0.74, 0.97], 1.2);
    drawText(60, boxY + 52, 'RECOMMENDED DISPLAY RESOLUTION', 'F2', 9, [0.01, 0.52, 0.78]);
    drawText(60, boxY + 22, `${fmtInt(res.horizPx)} x ${fmtInt(res.vertPx)} px`, 'F2', 24, [0.035, 0.035, 0.05]);
    drawText(365, boxY + 52, 'PIXEL PITCH', 'F2', 9, [0.01, 0.52, 0.78]);
    drawText(365, boxY + 22, `P${fmtDec(res.pitchMm, 2)} (${fmtDec(res.pitchMm, 2)} mm)`, 'F2', 16, [0.035, 0.035, 0.05]);

    // Specifications table
    let y = pageH - 266;
    drawText(42, y, 'Calculated LED Wall Specifications', 'F2', 13, [0.035, 0.035, 0.05]);
    y -= 14;
    strokeLine(42, y, pageW - 42, y, [0.89, 0.89, 0.91], 1);

    const rows = [
      ['Total Screen Width', `${fmtDec(res.widthInput, 2)} ${res.unitLabel}  (${fmtDec(res.widthM, 2)} m / ${fmtInt(res.widthMm)} mm)`],
      ['Total Screen Height', `${fmtDec(res.heightInput, 2)} ${res.unitLabel}  (${fmtDec(res.heightM, 2)} m / ${fmtInt(res.heightMm)} mm)`],
      ['Aspect Ratio', res.aspectRatio],
      ['Pixel Pitch', `P${fmtDec(res.pitchMm, 2)} (${fmtDec(res.pitchMm, 2)} mm)`],
      ['Horizontal Pixel Resolution', `${fmtInt(res.horizPx)} px`],
      ['Vertical Pixel Resolution', `${fmtInt(res.vertPx)} px`],
      ['Total Pixel Resolution', `${fmtInt(res.horizPx)} x ${fmtInt(res.vertPx)} px`],
      ['Total Number of LED Pixels', `${fmtInt(res.totalPixels)} pixels`],
      ['Pixel Density', `${fmtInt(res.pixelDensity)} pixels / m2`],
      ['Total Screen Area', `${fmtDec(res.areaSqM, 2)} m2  (${fmtDec(res.areaSqFt, 1)} sq ft)`],
      ['Screen Diagonal', `${fmtDec(res.diagonalM, 2)} m  (${fmtDec(res.diagonalIn, 1)} in / ${fmtDec(res.diagonalFt, 2)} ft)`],
      ['Suggested Viewing Distance', `${fmtDec(res.minViewM, 1)} m - ${fmtDec(res.optViewM, 1)} m (general guideline)`],
    ];

    if (res.modules) {
      rows.push([
        'Estimated LED Modules',
        `${fmtInt(res.modules.total)} total (${res.modules.cols} x ${res.modules.rows}) | ${res.modules.modW}x${res.modules.modH} mm`,
      ]);
      rows.push([
        'Module Pixel Matrix',
        `${fmtInt(res.modules.pxPerModW)} x ${fmtInt(res.modules.pxPerModH)} px | Fits ${fmtDec(res.modules.fitWidthM, 2)}x${fmtDec(res.modules.fitHeightM, 2)} m`,
      ]);
    }

    if (res.cabinets) {
      rows.push([
        'Estimated LED Cabinets',
        `${fmtInt(res.cabinets.total)} total (${res.cabinets.cols} x ${res.cabinets.rows}) | ${res.cabinets.cabW}x${res.cabinets.cabH} mm`,
      ]);
      rows.push([
        'Cabinet Pixel Matrix',
        `${fmtInt(res.cabinets.pxPerCabW)} x ${fmtInt(res.cabinets.pxPerCabH)} px | Fits ${fmtDec(res.cabinets.fitWidthM, 2)}x${fmtDec(res.cabinets.fitHeightM, 2)} m`,
      ]);
    }

    rows.forEach((row, idx) => {
      y -= 24;
      if (idx % 2 === 0) {
        drawRect(42, y - 6, pageW - 84, 24, [0.98, 0.98, 0.99]);
      }
      drawText(52, y + 2, row[0], 'F2', 9.5, [0.28, 0.3, 0.34]);
      drawText(235, y + 2, row[1], 'F1', 9.5, [0.05, 0.05, 0.07]);
      strokeLine(42, y - 6, pageW - 42, y - 6, [0.92, 0.92, 0.94], 0.5);
    });

    // Advisory note
    y -= 38;
    drawText(
      42,
      y,
      'Note: Estimates are for project planning. Actual dimensions, cabinet layout, and viewing distance',
      'F1',
      8.5,
      [0.44, 0.44, 0.48]
    );
    drawText(
      42,
      y - 12,
      'depend on selected LED series, bezel/mounting structure, and installation conditions.',
      'F1',
      8.5,
      [0.44, 0.44, 0.48]
    );

    // Footer band
    drawRect(0, 0, pageW, 66, [0.97, 0.97, 0.98]);
    strokeLine(0, 66, pageW, 66, [0.89, 0.89, 0.91], 0.75);
    drawText(42, 40, 'Request a tailored LED display quotation from EzzyVUE:', 'F2', 10, [0.035, 0.035, 0.05]);
    drawText(
      42,
      22,
      'Email: info@ezzyvue.com   |   WhatsApp / Call: +971 55 837 8610   |   https://www.ezzyvue.com/',
      'F1',
      9.2,
      [0.28, 0.3, 0.34]
    );

    const stream = ops.join('\n');
    const objects = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj`,
      '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
      `6 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj + '\n';
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return new Blob([pdf], { type: 'application/pdf' });
  }

  function downloadPdf() {
    const res = lastResult || calculate(false);
    if (!res) return;
    const blob = buildPdfBytes(res);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EzzyVUE-LED-Wall-Specs-P${fmtDec(res.pitchMm, 2)}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  /* Bind events */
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
    setPitchActive(DEFAULTS.pitch);
    calculate(true);
  });

  els.pdfBtn.addEventListener('click', downloadPdf);

  els.presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.width.value = btn.getAttribute('data-w');
      els.height.value = btn.getAttribute('data-h');
      els.unit.value = 'm';
      els.customPitch.value = '';
      setPitchActive(parseFloat(btn.getAttribute('data-p')));
      calculate(true);
      const calcSection = document.getElementById('calculator');
      if (calcSection) calcSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* Initial calculation on load */
  setPitchActive(DEFAULTS.pitch);
  calculate(false);
})();
