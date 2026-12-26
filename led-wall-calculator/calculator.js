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
    screenLabel: 'Main Display Wall',
    width: 4.8,
    height: 2.7,
    unit: 'm',
    pitch: 1.86,
    orientation: 'landscape',
    environment: 'indoor',
    lockDim: 'w',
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
    screenLabel: document.getElementById('screenLabel'),
    stageProjectTitle: document.getElementById('stageProjectTitle'),
    width: document.getElementById('screenWidth'),
    height: document.getElementById('screenHeight'),
    unit: document.getElementById('measurementUnit'),
    lockWidthBtn: document.getElementById('lockWidthBtn'),
    lockHeightBtn: document.getElementById('lockHeightBtn'),
    ratioBtns: Array.from(document.querySelectorAll('.cfg-ratio-btn')),
    customRatioW: document.getElementById('customRatioW'),
    customRatioH: document.getElementById('customRatioH'),
    applyCustomRatioBtn: document.getElementById('applyCustomRatioBtn'),

    pitchButtons: Array.from(document.querySelectorAll('.calc-pitch-btn')),
    pitchEnvLabel: document.getElementById('pitchEnvLabel'),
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
    errorBox: document.getElementById('calcError'),

    zoomInBtn: document.getElementById('zoomInBtn'),
    zoomOutBtn: document.getElementById('zoomOutBtn'),
    zoomResetBtn: document.getElementById('zoomResetBtn'),
    vizScaleText: document.getElementById('vizScaleText'),
    vizZoomLayer: document.getElementById('vizZoomLayer'),
    vizResolutionTop: document.getElementById('vizResolutionTop'),
    vizWidthPill: document.getElementById('vizWidthPill'),
    vizHeightPill: document.getElementById('vizHeightPill'),
    vizModuleGrid: document.getElementById('vizModuleGrid'),
    vizTotalArea: document.getElementById('vizTotalArea'),

    previewScreen: document.getElementById('previewScreen'),
    previewGrid: document.getElementById('previewGrid'),
    previewDenseLabel: document.getElementById('previewDenseLabel'),
    previewDenseCount: document.getElementById('previewDenseCount'),

    resHero: document.getElementById('resultsHeroCard'),
    resResolutionMain: document.getElementById('resResolutionMain'),
    resHorizPxHero: document.getElementById('resHorizPxHero'),
    resVertPxHero: document.getElementById('resVertPxHero'),
    resMegapixels: document.getElementById('resMegapixels'),
    resOrientBadge: document.getElementById('resOrientBadge'),
    resEnvBadge: document.getElementById('resEnvBadge'),
    resPitchBadge: document.getElementById('resPitchBadge'),
    resAspectRatio: document.getElementById('resAspectRatio'),
    resViewingDistTop: document.getElementById('resViewingDistTop'),
    resViewingDist: document.getElementById('resViewingDist'),
    resBrightness: document.getElementById('resBrightness'),
    resUseNote: document.getElementById('resUseNote'),
    resDensity: document.getElementById('resDensity'),

    widthUnitTag: document.getElementById('widthUnitTag'),
    heightUnitTag: document.getElementById('heightUnitTag'),
    pitchHint: document.getElementById('pitchHint'),
    quickPresetBtns: Array.from(document.querySelectorAll('.calc-quick-btn[data-w]')),
    sizeFillBtns: Array.from(document.querySelectorAll('.calc-size-fill')),
    copySummaryBtn: document.getElementById('copySummaryBtn'),
    whatsappQuoteBtn: document.getElementById('whatsappQuoteBtn'),

    resWidth: document.getElementById('resWidth'),
    resWidthUnit: document.getElementById('resWidthUnit'),
    resHeight: document.getElementById('resHeight'),
    resHeightUnit: document.getElementById('resHeightUnit'),
    resAreaSub: document.getElementById('resAreaSub'),
    resDiagonal: document.getElementById('resDiagonal'),
    resDiagonalSub: document.getElementById('resDiagonalSub'),
    resPitchVal: document.getElementById('resPitchVal'),

    resAvgPower: document.getElementById('resAvgPower'),
    resMaxPower: document.getElementById('resMaxPower'),
    resPsuCount: document.getElementById('resPsuCount'),
    resRecvCards: document.getElementById('resRecvCards'),
    resPowerCables: document.getElementById('resPowerCables'),
    resCtrlPorts: document.getElementById('resCtrlPorts'),

    resModulesVal: document.getElementById('resModulesVal'),
    resModulesSub: document.getElementById('resModulesSub'),
    resCabinetsVal: document.getElementById('resCabinetsVal'),
    resCabinetsSub: document.getElementById('resCabinetsSub'),

    year: document.getElementById('footerYear'),
  };

  let activePitch = DEFAULTS.pitch;
  let activeOrientation = DEFAULTS.orientation;
  let activeEnvironment = DEFAULTS.environment;
  let lockedDim = DEFAULTS.lockDim;
  let prevUnit = DEFAULTS.unit;
  let zoomScale = 1;
  let lastResult = null;

  function getPitchRecommendation(pitchMm, env) {
    if (env === 'outdoor' || pitchMm >= 4) {
      if (pitchMm >= 6) return 'outdoor billboards, building wraps, stadiums, and long-distance viewing';
      return 'high-brightness outdoor signage, facades, and large public displays';
    }
    if (pitchMm <= 1.25) return 'executive boardrooms, luxury showrooms, and ultra-sharp close-up viewing';
    if (pitchMm <= 1.6) return 'control rooms, broadcast studios, and high-detail indoor video walls';
    if (pitchMm <= 2.1) return 'corporate lobbies, hospitality interiors, and commercial displays';
    if (pitchMm <= 2.6) return 'retail storefronts, conference rooms, and commercial indoor walls';
    return 'larger indoor walls, malls, exhibition halls, and event stages';
  }

  function setOrientationActive(orient) {
    activeOrientation = orient === 'portrait' ? 'portrait' : 'landscape';
    els.orientButtons.forEach((btn) => {
      const matched = btn.getAttribute('data-orientation') === activeOrientation;
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
  }

  function filterPitchOptionsForEnv(env) {
    if (els.pitchEnvLabel) {
      els.pitchEnvLabel.textContent = env === 'outdoor' ? 'Outdoor Options' : 'Indoor Options';
    }
    let currentVisible = false;
    let firstVisiblePitch = null;
    els.pitchButtons.forEach((btn) => {
      const btnEnv = btn.getAttribute('data-env') || 'both';
      const show = btnEnv === 'both' || btnEnv === env;
      btn.hidden = !show;
      const pVal = parseFloat(btn.getAttribute('data-pitch'));
      if (show && firstVisiblePitch === null) firstVisiblePitch = pVal;
      if (show && Math.abs(pVal - activePitch) < 0.0001) currentVisible = true;
    });
    if (!currentVisible && !els.customPitch.value.trim() && firstVisiblePitch !== null) {
      activePitch = env === 'outdoor' ? 4 : 1.86;
    }
    setPitchActive(activePitch);
  }

  function setEnvironmentActive(env) {
    activeEnvironment = env === 'outdoor' ? 'outdoor' : 'indoor';
    els.envButtons.forEach((btn) => {
      const matched = btn.getAttribute('data-environment') === activeEnvironment;
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
    filterPitchOptionsForEnv(activeEnvironment);
  }

  function setLockDim(dim) {
    lockedDim = dim === 'h' ? 'h' : 'w';
    if (els.lockWidthBtn) {
      els.lockWidthBtn.classList.toggle('is-locked', lockedDim === 'w');
      els.lockWidthBtn.setAttribute('aria-pressed', String(lockedDim === 'w'));
    }
    if (els.lockHeightBtn) {
      els.lockHeightBtn.classList.toggle('is-locked', lockedDim === 'h');
      els.lockHeightBtn.setAttribute('aria-pressed', String(lockedDim === 'h'));
    }
    if (els.width) els.width.classList.toggle('is-locked', lockedDim === 'w');
    if (els.height) els.height.classList.toggle('is-locked', lockedDim === 'h');
  }

  function applyAspectRatio(ratioValue) {
    if (!Number.isFinite(ratioValue) || ratioValue <= 0) return;
    const dec = els.unit.value === 'mm' ? 0 : els.unit.value === 'cm' ? 1 : 2;
    const w = Number(els.width.value);
    const h = Number(els.height.value);
    if (lockedDim === 'w' && Number.isFinite(w) && w > 0) {
      els.height.value = String(Number((w / ratioValue).toFixed(dec)));
    } else if (lockedDim === 'h' && Number.isFinite(h) && h > 0) {
      els.width.value = String(Number((h * ratioValue).toFixed(dec)));
    } else {
      const base = Number.isFinite(w) && w > 0 ? w : 4.8;
      els.width.value = String(base);
      els.height.value = String(Number((base / ratioValue).toFixed(dec)));
    }
    calculate(true);
  }

  function updateZoom(nextScale) {
    zoomScale = Math.max(0.4, Math.min(2.2, Number(nextScale.toFixed(2))));
    if (els.vizZoomLayer) {
      els.vizZoomLayer.style.transform = `scale(${zoomScale})`;
    }
    if (els.vizScaleText) {
      els.vizScaleText.textContent = `Scale: ${Math.round(zoomScale * 100)}%`;
    }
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
        els.optionalArrow.textContent = isHidden ? 'Hide' : 'Customize';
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
      const matched = !btn.hidden && Math.abs(btnVal - pitchVal) < 0.0001 && !els.customPitch.value.trim();
      btn.classList.toggle('is-active', matched);
      btn.setAttribute('aria-pressed', String(matched));
    });
  }

  function syncRatioPresetHighlight(widthM, heightM) {
    const cur = widthM / heightM;
    els.ratioBtns.forEach((btn) => {
      const rw = parseFloat(btn.getAttribute('data-rw'));
      const rh = parseFloat(btn.getAttribute('data-rh'));
      const target = rw / rh;
      const matched = Math.abs(cur - target) / target <= 0.03;
      btn.classList.toggle('is-active', matched);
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

  function getEffectiveModuleSize(rawW, rawH, orientation) {
    const big = Math.max(rawW, rawH);
    const small = Math.min(rawW, rawH);
    if (rawW === rawH) return { modW: rawW, modH: rawH };
    return orientation === 'portrait'
      ? { modW: small, modH: big }
      : { modW: big, modH: small };
  }

  function computeSpecEstimates(res) {
    const baseW = res.modules ? res.modules.rawW : 320;
    const baseH = res.modules ? res.modules.rawH : 160;
    const { modW, modH } = getEffectiveModuleSize(baseW, baseH, res.orientation);
    const modCols = Math.max(1, Math.ceil(res.widthMm / modW));
    const modRows = Math.max(1, Math.ceil(res.heightMm / modH));
    const modTotal = modCols * modRows;

    const avgPerSqM = res.environment === 'outdoor' ? 450 : 390;
    const maxPerSqM = res.environment === 'outdoor' ? 900 : 780;
    const avgWatts = Math.round(res.areaSqM * avgPerSqM);
    const maxWatts = Math.round(res.areaSqM * maxPerSqM);
    const maxKw = maxWatts / 1000;

    const psuCount = Math.max(1, Math.ceil(maxWatts / 225));
    const recvCards = Math.max(1, Math.max(Math.ceil(res.totalPixels / 262144), Math.ceil(modTotal / 9)));
    const powerCables = Math.max(1, Math.ceil(maxWatts / 3500));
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

    let modules = null;
    if (modW && modH) {
      const eff = getEffectiveModuleSize(modW, modH, activeOrientation);
      const cols = Math.ceil(widthMm / eff.modW);
      const rows = Math.ceil(heightMm / eff.modH);
      modules = {
        rawW: modW,
        rawH: modH,
        modW: eff.modW,
        modH: eff.modH,
        cols,
        rows,
        total: cols * rows,
        fitWidthM: (cols * eff.modW) / 1000,
        fitHeightM: (rows * eff.modH) / 1000,
        pxPerModW: Math.round(eff.modW / pitchMm),
        pxPerModH: Math.round(eff.modH / pitchMm),
      };
    }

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

    const screenTitle = (els.screenLabel && els.screenLabel.value.trim()) || DEFAULTS.screenLabel;

    const result = {
      screenLabel: screenTitle,
      widthInput: widthRaw,
      heightInput: heightRaw,
      unit,
      unitLabel: UNIT_LABELS[unit] || unit,
      widthMm,
      heightMm,
      widthM,
      heightM,
      pitchMm,
      orientation: activeOrientation,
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

    syncRatioPresetHighlight(widthM, heightM);
    lastResult = result;
    renderResults(result, pulse);
    return result;
  }

  function renderVisualizerGrid(res, est) {
    if (!els.previewScreen || !els.previewGrid) return;

    const isWide = window.innerWidth >= 1280;
    const isMobile = window.innerWidth < 640;
    const maxW = isMobile ? Math.max(190, window.innerWidth - 135) : isWide ? 560 : 420;
    const maxH = isMobile ? 190 : isWide ? 310 : 250;
    const ratio = res.widthM / res.heightM;

    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    drawW = Math.max(drawW, 92);
    drawH = Math.max(drawH, 68);

    els.previewScreen.style.width = `${drawW.toFixed(0)}px`;
    els.previewScreen.style.height = `${drawH.toFixed(0)}px`;

    const gridCols = res.cabinets ? res.cabinets.cols : est.modCols;
    const gridRows = res.cabinets ? res.cabinets.rows : est.modRows;
    const totalCells = gridCols * gridRows;

    if (totalCells <= 900) {
      els.previewGrid.style.gridTemplateColumns = `repeat(${Math.max(1, gridCols)}, 1fr)`;
      els.previewGrid.style.gridTemplateRows = `repeat(${Math.max(1, gridRows)}, 1fr)`;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < totalCells; i++) {
        const cell = document.createElement('div');
        cell.className = 'viz-mod-cell';
        frag.appendChild(cell);
      }
      els.previewGrid.replaceChildren(frag);
      if (els.previewDenseLabel) els.previewDenseLabel.hidden = true;
    } else {
      els.previewGrid.replaceChildren();
      els.previewGrid.style.gridTemplateColumns = '1fr';
      els.previewGrid.style.gridTemplateRows = '1fr';
      if (els.previewDenseLabel) els.previewDenseLabel.hidden = false;
      if (els.previewDenseCount) {
        els.previewDenseCount.textContent = `${fmtInt(totalCells)} ${res.cabinets ? 'cabinets' : 'modules'}`;
      }
    }

    if (els.vizWidthPill) els.vizWidthPill.textContent = `${fmtDec(res.widthM, 2)} m`;
    if (els.vizHeightPill) els.vizHeightPill.textContent = `${fmtDec(res.heightM, 2)} m`;
    if (els.vizModuleGrid) els.vizModuleGrid.textContent = `${est.modCols}W × ${est.modRows}H`;
    if (els.vizTotalArea) els.vizTotalArea.textContent = `${fmtDec(res.areaSqM, 2)} m²`;
    if (els.vizResolutionTop) els.vizResolutionTop.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)}`;
  }

  function renderResults(res, pulse) {
    const est = computeSpecEstimates(res);
    const useText = getPitchRecommendation(res.pitchMm, res.environment);

    if (els.stageProjectTitle) els.stageProjectTitle.textContent = res.screenLabel;
    if (els.resResolutionMain) els.resResolutionMain.textContent = `${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px`;
    if (els.resHorizPxHero) els.resHorizPxHero.textContent = fmtInt(res.horizPx);
    if (els.resVertPxHero) els.resVertPxHero.textContent = fmtInt(res.vertPx);
    if (els.resMegapixels) els.resMegapixels.textContent = `${est.megapixels.toFixed(2)} Megapixels`;

    if (els.resOrientBadge) els.resOrientBadge.textContent = res.orientation === 'portrait' ? 'Portrait' : 'Landscape';
    if (els.resEnvBadge) els.resEnvBadge.textContent = res.environment === 'outdoor' ? 'Outdoor' : 'Indoor';
    if (els.resPitchBadge) els.resPitchBadge.textContent = `P${fmtDec(res.pitchMm, 2)}`;
    if (els.resAspectRatio) els.resAspectRatio.textContent = res.aspectRatio;
    if (els.resViewingDistTop) els.resViewingDistTop.textContent = `View: ${fmtDec(res.minViewM, 1)} – ${fmtDec(res.optViewM, 1)} m`;
    if (els.resViewingDist) els.resViewingDist.textContent = `Best view: ${fmtDec(res.minViewM, 1)} – ${fmtDec(res.optViewM, 1)} m`;
    if (els.resBrightness) els.resBrightness.textContent = res.brightnessNote;
    if (els.resDensity) els.resDensity.textContent = `${fmtInt(res.pixelDensity)} px/m²`;
    if (els.resPitchVal) els.resPitchVal.textContent = `Pitch: P${fmtDec(res.pitchMm, 2)}`;

    if (els.resWidth) els.resWidth.textContent = fmtDec(res.widthInput, 2);
    if (els.resHeight) els.resHeight.textContent = fmtDec(res.heightInput, 2);
    if (els.resWidthUnit) els.resWidthUnit.textContent = res.unitLabel;
    if (els.resHeightUnit) els.resHeightUnit.textContent = res.unitLabel;
    if (els.widthUnitTag) els.widthUnitTag.textContent = res.unitLabel;
    if (els.heightUnitTag) els.heightUnitTag.textContent = res.unitLabel;
    if (els.resAreaSub) els.resAreaSub.textContent = `${fmtDec(res.areaSqM, 2)} m² total area · ${fmtDec(res.areaSqFt, 1)} sq ft`;

    if (els.resModulesVal) els.resModulesVal.textContent = `${est.modCols} × ${est.modRows}`;
    if (els.resModulesSub) {
      els.resModulesSub.textContent = `${fmtInt(est.modTotal)} modules total (${est.modW}×${est.modH} mm${est.isCustomModules ? '' : ' est.'})`;
    }

    if (els.resAvgPower) els.resAvgPower.textContent = `${(est.avgWatts / 1000).toFixed(2)} kW`;
    if (els.resMaxPower) els.resMaxPower.textContent = `${est.maxKw.toFixed(2)} kW`;
    if (els.resPsuCount) els.resPsuCount.textContent = String(est.psuCount);
    if (els.resRecvCards) els.resRecvCards.textContent = String(est.recvCards);
    if (els.resPowerCables) els.resPowerCables.textContent = String(est.powerCables);
    if (els.resCtrlPorts) els.resCtrlPorts.textContent = String(est.controllerPorts);

    if (els.resDiagonal) els.resDiagonal.textContent = `${fmtDec(res.diagonalM, 2)} m`;
    if (els.resDiagonalSub) els.resDiagonalSub.textContent = `${fmtDec(res.diagonalIn, 1)}" · ${fmtDec(res.diagonalFt, 2)} ft`;

    if (els.resCabinetsVal && els.resCabinetsSub) {
      if (res.cabinets) {
        els.resCabinetsVal.textContent = `${res.cabinets.cols} × ${res.cabinets.rows}`;
        els.resCabinetsSub.textContent = `${fmtInt(res.cabinets.total)} cabinets (${res.cabinets.cabW}×${res.cabinets.cabH} mm)`;
      } else {
        els.resCabinetsVal.textContent = 'Not set';
        els.resCabinetsSub.textContent = 'Optional · configure in sidebar';
      }
    }

    if (els.resUseNote) {
      els.resUseNote.textContent = `Recommended for ${useText}.`;
    }
    if (els.pitchHint) {
      els.pitchHint.textContent = `P${fmtDec(res.pitchMm, 2)} · Best viewed from ${fmtDec(res.minViewM, 1)} – ${fmtDec(res.optViewM, 1)} m · Ideal for ${useText}.`;
    }

    if (els.whatsappQuoteBtn) {
      const lines = [
        `Hello EzzyVUE, I would like a quote for: ${res.screenLabel}`,
        `Size: ${fmtDec(res.widthM, 2)} m × ${fmtDec(res.heightM, 2)} m (${fmtDec(res.areaSqM, 2)} m²)`,
        `Type: ${res.orientation === 'portrait' ? 'Portrait' : 'Landscape'} · ${res.environment === 'outdoor' ? 'Outdoor' : 'Indoor'}`,
        `Pixel Pitch: P${fmtDec(res.pitchMm, 2)}`,
        `Resolution: ${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px (${est.megapixels.toFixed(2)} MP)`,
        `Modules: ${fmtInt(est.modTotal)} (${est.modCols}×${est.modRows})`,
        `Est. Power: ${(est.avgWatts / 1000).toFixed(2)} kW avg / ${est.maxKw.toFixed(2)} kW max`,
      ];
      if (res.cabinets) lines.push(`Cabinets: ${fmtInt(res.cabinets.total)} (${res.cabinets.cols}×${res.cabinets.rows})`);
      els.whatsappQuoteBtn.href = `https://wa.me/971558378610?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    renderVisualizerGrid(res, est);

    if (pulse && els.resHero) {
      els.resHero.classList.remove('is-pulsing');
      void els.resHero.offsetWidth;
      els.resHero.classList.add('is-pulsing');
    }
  }

  /* Load same-origin image for PDF canvas */
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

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

  /* Render crisp A4 Landscape Specification Sheet matching EzzyVUE theme */
  async function renderSpecSheetCanvas(res) {
    const W = 1684;
    const H = 1190;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const est = computeSpecEstimates(res);
    const fontFamily = 'ui-sans-serif, system-ui, -apple-system, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    const ACCENT = '#38bdf8';
    const ACCENT_BLUE = '#2563eb';
    const ACCENT_DARK = '#0284c7';
    const NAVY = '#020617';
    const SLATE_TEXT = '#475569';
    const BORDER = '#cbd5e1';
    const CARD_BORDER = '#cfe3f5';
    const BG = '#f8fafc';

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

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    const mx = 74;
    const contentW = W - mx * 2;

    const headerY = 58;
    const logoBoxW = 352;
    const logoBoxH = 128;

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
      const scale = Math.min((logoBoxW - padX * 2) / logoImg.naturalWidth, (logoBoxH - padY * 2) / logoImg.naturalHeight);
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

    ctx.strokeStyle = BORDER;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx + logoBoxW + 30, headerY + 20);
    ctx.lineTo(mx + logoBoxW + 30, headerY + logoBoxH - 20);
    ctx.stroke();

    const titleX = mx + logoBoxW + 62;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = NAVY;
    const headingText = (res.screenLabel || 'MAIN DISPLAY WALL').toUpperCase();
    let headingSize = 34;
    ctx.font = `800 ${headingSize}px ${fontFamily}`;
    while (ctx.measureText(headingText).width > 640 && headingSize > 20) {
      headingSize -= 2;
      ctx.font = `800 ${headingSize}px ${fontFamily}`;
    }
    ctx.fillText(headingText, titleX, headerY + 58);

    ctx.fillStyle = ACCENT_DARK;
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText('PROFESSIONAL LED DISPLAY SPECIFICATION', titleX, headerY + 90);

    const rightX = W - mx;
    ctx.textAlign = 'right';
    ctx.fillStyle = NAVY;
    ctx.font = `800 20px ${fontFamily}`;
    ctx.fillText('EZZY VUE DISPLAY SYSTEMS TRADING L.L.C.', rightX, headerY + 46);
    ctx.fillStyle = '#334155';
    ctx.font = `600 17px ${fontFamily}`;
    ctx.fillText('+971 55 837 8610  |  info@ezzyvue.com', rightX, headerY + 75);
    ctx.fillText('www.ezzyvue.com', rightX, headerY + 102);

    const ruleY = headerY + logoBoxH + 26;
    ctx.strokeStyle = makeAccentGradient(mx, ruleY, W - mx, ruleY);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx, ruleY);
    ctx.lineTo(W - mx, ruleY);
    ctx.stroke();

    const previewY = ruleY + 24;
    const previewH = 446;

    roundRectPath(ctx, mx, previewY, contentW, previewH, 24);
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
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

    ctx.textAlign = 'right';
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 17px ${fontFamily}`;
    ctx.fillText(
      est.isCustomModules
        ? `${est.modCols} × ${est.modRows} MODULE MATRIX (${est.modTotal} MODULES)`
        : `${est.modCols} × ${est.modRows} EST. MODULE MATRIX (${est.modTotal} MODULES · ${est.modW}×${est.modH}MM)`,
      mx + contentW - 30,
      previewY + 50
    );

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

    roundRectPath(ctx, sx, sy, drawW, drawH, 12);
    const scrGrad = ctx.createLinearGradient(sx, sy, sx + drawW, sy + drawH);
    scrGrad.addColorStop(0, '#020617');
    scrGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = scrGrad;
    ctx.fill();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 2.5;
    ctx.stroke();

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

    const brOff = 12;
    const brLen = 24;
    ctx.strokeStyle = makeAccentGradient(sx - brOff, sy - brOff, sx + drawW + brOff, sy + drawH + brOff);
    ctx.lineWidth = 5;
    ctx.lineCap = 'square';
    for (const [cx, cy, dx, dy] of [
      [sx - brOff, sy - brOff, 1, 1],
      [sx + drawW + brOff, sy - brOff, -1, 1],
      [sx - brOff, sy + drawH + brOff, 1, -1],
      [sx + drawW + brOff, sy + drawH + brOff, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * brLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * brLen);
      ctx.stroke();
    }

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

    const gap = 20;
    const row1Y = previewY + previewH + 22;
    const row1H = 160;
    const col4W = (contentW - gap * 3) / 4;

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
    ctx.fillText('TOTAL RESOLUTION', mx + 26, row1Y + 34);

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

    const drawValueUnit = (x, y, valueText, valueSize, unitText, unitSize, gapPx = 10) => {
      ctx.fillStyle = NAVY;
      ctx.font = `800 ${valueSize}px ${fontFamily}`;
      ctx.fillText(valueText, x, y);
      const valW = ctx.measureText(valueText).width;
      ctx.fillStyle = SLATE_TEXT;
      ctx.font = `700 ${unitSize}px ${fontFamily}`;
      ctx.fillText(unitText, x + valW + gapPx, y);
    };

    const r1c2X = mx + resCardW + gap;
    drawWhiteCard(r1c2X, row1Y, col4W, row1H, 'SCREEN DIMENSIONS');
    drawValueUnit(r1c2X + 22, row1Y + 74, fmtDec(res.widthM, 2), 32, 'M', 17, 10);
    drawValueUnit(r1c2X + 22, row1Y + 110, `× ${fmtDec(res.heightM, 2)}`, 32, 'M', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText(`${fmtDec(res.areaSqM, 2)} M² TOTAL AREA`, r1c2X + 22, row1Y + 140);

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

    const row2Y = row1Y + row1H + 18;
    const row2H = 148;

    drawWhiteCard(mx, row2Y, col4W, row2H, 'POWER USAGE');
    drawValueUnit(mx + 22, row2Y + 70, fmtInt(est.avgWatts), 28, 'W AVG', 16, 10);
    drawValueUnit(mx + 22, row2Y + 102, est.maxKw.toFixed(2), 28, 'kW MAX', 16, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 14px ${fontFamily}`;
    ctx.fillText('ESTIMATED DRAW', mx + 22, row2Y + 128);

    const r2c2X = mx + col4W + gap;
    drawWhiteCard(r2c2X, row2Y, col4W, row2H, 'POWER SUPPLIES');
    drawValueUnit(r2c2X + 22, row2Y + 78, String(est.psuCount), 32, 'UNITS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText('300W UNITS', r2c2X + 22, row2Y + 112);

    const r2c3X = r2c2X + col4W + gap;
    drawWhiteCard(r2c3X, row2Y, col4W, row2H, 'RECEIVING CARDS');
    drawValueUnit(r2c3X + 22, row2Y + 78, String(est.recvCards), 32, 'CARDS', 17, 10);
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 15px ${fontFamily}`;
    ctx.fillText('MRV412', r2c3X + 22, row2Y + 112);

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

  function wrapJpegInPdf(jpegBytes, imgW, imgH) {
    const pageW = 841.89;
    const pageH = 595.28;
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
    xref.push(offset);
    pushStr('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n');
    xref.push(offset);
    pushStr('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n');
    xref.push(offset);
    pushStr(
      `3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >> endobj\n`
    );
    xref.push(offset);
    pushStr(
      `4 0 obj << /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >> stream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream endobj\n');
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
    const prevHtml = els.pdfBtn.innerHTML;
    els.pdfBtn.disabled = true;
    els.pdfBtn.textContent = 'Generating PDF...';
    try {
      const canvas = await renderSpecSheetCanvas(res);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
      const bin = atob(dataUrl.split(',')[1]);
      const jpegBytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        jpegBytes[i] = bin.charCodeAt(i);
      }
      const blob = wrapJpegInPdf(jpegBytes, canvas.width, canvas.height);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeLabel = res.screenLabel.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'LED-Wall';
      link.href = url;
      link.download = `EzzyVUE-${safeLabel}-P${fmtDec(res.pitchMm, 2)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      els.pdfBtn.disabled = false;
      els.pdfBtn.innerHTML = prevHtml;
    }
  }

  /* Bind events */
  if (els.screenLabel) {
    els.screenLabel.addEventListener('input', () => calculate(false));
  }

  if (els.lockWidthBtn) els.lockWidthBtn.addEventListener('click', () => setLockDim('w'));
  if (els.lockHeightBtn) els.lockHeightBtn.addEventListener('click', () => setLockDim('h'));

  els.ratioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rw = parseFloat(btn.getAttribute('data-rw'));
      const rh = parseFloat(btn.getAttribute('data-rh'));
      applyAspectRatio(rw / rh);
    });
  });

  if (els.applyCustomRatioBtn) {
    els.applyCustomRatioBtn.addEventListener('click', () => {
      const rw = parseFloat(els.customRatioW.value);
      const rh = parseFloat(els.customRatioH.value);
      if (Number.isFinite(rw) && rw > 0 && Number.isFinite(rh) && rh > 0) {
        applyAspectRatio(rw / rh);
      } else {
        showError('Enter positive W and H values for a custom aspect ratio.');
      }
    });
  }

  if (els.zoomInBtn) els.zoomInBtn.addEventListener('click', () => updateZoom(zoomScale + 0.15));
  if (els.zoomOutBtn) els.zoomOutBtn.addEventListener('click', () => updateZoom(zoomScale - 0.15));
  if (els.zoomResetBtn) els.zoomResetBtn.addEventListener('click', () => updateZoom(1));

  els.orientButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-orientation');
      setOrientationActive(target);
      calculate(false);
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

  if (els.customPitch) {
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
  }

  if (els.unit) {
    els.unit.addEventListener('change', () => {
      const nextUnit = els.unit.value;
      const oldFactor = UNIT_TO_MM[prevUnit] || 1000;
      const newFactor = UNIT_TO_MM[nextUnit] || 1000;
      const wVal = Number(els.width.value);
      const hVal = Number(els.height.value);
      if (prevUnit !== nextUnit) {
        const dec = nextUnit === 'mm' ? 0 : nextUnit === 'cm' ? 1 : 2;
        if (Number.isFinite(wVal) && wVal > 0) {
          els.width.value = String(Number(((wVal * oldFactor) / newFactor).toFixed(dec)));
        }
        if (Number.isFinite(hVal) && hVal > 0) {
          els.height.value = String(Number(((hVal * oldFactor) / newFactor).toFixed(dec)));
        }
        prevUnit = nextUnit;
      }
      calculate(false);
    });
  }

  [els.width, els.height, els.moduleW, els.moduleH, els.cabinetW, els.cabinetH].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', () => calculate(false));
    el.addEventListener('change', () => calculate(false));
  });

  if (els.copySummaryBtn) {
    els.copySummaryBtn.addEventListener('click', async () => {
      const res = lastResult || calculate(false);
      if (!res) return;
      const est = computeSpecEstimates(res);
      const lines = [
        `EzzyVUE LED Wall Specification — ${res.screenLabel}`,
        `Size: ${fmtDec(res.widthM, 2)} m × ${fmtDec(res.heightM, 2)} m (${fmtDec(res.areaSqM, 2)} m² / ${fmtDec(res.areaSqFt, 1)} sq ft)`,
        `Diagonal: ${fmtDec(res.diagonalM, 2)} m (${fmtDec(res.diagonalIn, 1)}")`,
        `Type: ${res.orientation === 'portrait' ? 'Portrait' : 'Landscape'} · ${res.environment === 'outdoor' ? 'Outdoor' : 'Indoor'}`,
        `Pixel Pitch: P${fmtDec(res.pitchMm, 2)}`,
        `Resolution: ${fmtInt(res.horizPx)} × ${fmtInt(res.vertPx)} px (${est.megapixels.toFixed(2)} MP)`,
        `Modules: ${fmtInt(est.modTotal)} (${est.modCols}×${est.modRows} of ${est.modW}×${est.modH} mm)`,
        `Power: ${(est.avgWatts / 1000).toFixed(2)} kW avg / ${est.maxKw.toFixed(2)} kW max | PSUs: ${est.psuCount} | Receiving Cards: ${est.recvCards} | Power Cables: ${est.powerCables} | Controller Ports: ${est.controllerPorts}`,
      ];
      if (res.cabinets) lines.push(`Cabinets: ${fmtInt(res.cabinets.total)} (${res.cabinets.cols}×${res.cabinets.rows} of ${res.cabinets.cabW}×${res.cabinets.cabH} mm)`);
      const text = lines.join('\n');
      const prevLabel = els.copySummaryBtn.textContent;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        els.copySummaryBtn.textContent = 'Copied!';
      } catch {
        els.copySummaryBtn.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => {
        els.copySummaryBtn.textContent = prevLabel;
      }, 1800);
    });
  }

  els.sizeFillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      const sw = btn.getAttribute('data-sw');
      const sh = btn.getAttribute('data-sh');
      if (target === 'module') {
        els.moduleW.value = sw;
        els.moduleH.value = sh;
      } else {
        els.cabinetW.value = sw;
        els.cabinetH.value = sh;
      }
      calculate(true);
    });
  });

  els.quickPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wVal = parseFloat(btn.getAttribute('data-w'));
      const hVal = parseFloat(btn.getAttribute('data-h'));
      const pVal = parseFloat(btn.getAttribute('data-p'));
      const envVal = btn.getAttribute('data-env') || (pVal >= 4 ? 'outdoor' : 'indoor');
      const lbl = btn.getAttribute('data-label');
      if (lbl && els.screenLabel) els.screenLabel.value = lbl;
      els.width.value = btn.getAttribute('data-w');
      els.height.value = btn.getAttribute('data-h');
      els.unit.value = 'm';
      prevUnit = 'm';
      els.customPitch.value = '';
      activePitch = pVal;
      setOrientationActive(hVal > wVal ? 'portrait' : 'landscape');
      setEnvironmentActive(envVal);
      setPitchActive(pVal);
      els.quickPresetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      calculate(true);
    });
  });

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = calculate(true);
    if (res && window.innerWidth < 1024 && els.resHero) {
      els.resHero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  els.resetBtn.addEventListener('click', () => {
    if (els.screenLabel) els.screenLabel.value = DEFAULTS.screenLabel;
    els.width.value = String(DEFAULTS.width);
    els.height.value = String(DEFAULTS.height);
    els.unit.value = DEFAULTS.unit;
    prevUnit = DEFAULTS.unit;
    els.customPitch.value = '';
    els.moduleW.value = DEFAULTS.moduleW;
    els.moduleH.value = DEFAULTS.moduleH;
    els.cabinetW.value = DEFAULTS.cabinetW;
    els.cabinetH.value = DEFAULTS.cabinetH;
    if (els.customRatioW) els.customRatioW.value = '';
    if (els.customRatioH) els.customRatioH.value = '';
    activePitch = DEFAULTS.pitch;
    setLockDim(DEFAULTS.lockDim);
    setOrientationActive(DEFAULTS.orientation);
    setEnvironmentActive(DEFAULTS.environment);
    setPitchActive(DEFAULTS.pitch);
    updateZoom(1);
    els.quickPresetBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-w') === '4.8');
    });
    calculate(true);
  });

  els.pdfBtn.addEventListener('click', downloadPdf);

  window.addEventListener('resize', () => {
    if (lastResult) renderVisualizerGrid(lastResult, computeSpecEstimates(lastResult));
  }, { passive: true });

  /* Initial load */
  setLockDim(DEFAULTS.lockDim);
  setOrientationActive(DEFAULTS.orientation);
  setEnvironmentActive(DEFAULTS.environment);
  setPitchActive(DEFAULTS.pitch);
  calculate(false);
})();
