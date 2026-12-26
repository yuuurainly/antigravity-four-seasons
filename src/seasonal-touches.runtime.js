// Antigravity Four Seasons — Composer Micro-Landscape Runtime
// Permanent Winter by default (independent of Antigravity's Jan 1st native seasonal toggle).
// API: window.AntigravityFourSeasons.setMode('winter' | 'auto' | 'spring' | 'summer' | 'autumn' | 'off')
(() => {
  'use strict';
  if (window.AntigravityFourSeasons && typeof window.AntigravityFourSeasons.dispose === 'function') {
    window.AntigravityFourSeasons.dispose();
  }

  const STYLE_ID = 'ag-four-seasons-style';
  const MODE_STORAGE_KEY = 'ag_four_seasons_mode_v1';
  const HIDDEN_STORAGE_KEY = 'ag_four_seasons_hidden_v1';
  const ATTR_STRIP = 'data-ag-fs-strip';
  const ATTR_FROST = 'data-ag-fs-frost';
  const ATTR_SETTINGS_ROW = 'data-ag-fs-settings-row';
  const DEFAULT_MODE = 'theme';

  const SEASONS = /* @INSERT_SEASONS_DATA */ {};
  const CSS_TEXT = /* @INSERT_CSS_TEXT */ '';

  let mode = DEFAULT_MODE;
  let isHidden = false;
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved && ['theme', 'winter', 'spring', 'summer', 'autumn', 'auto', 'off'].includes(saved)) {
      mode = saved;
    }
    isHidden = localStorage.getItem(HIDDEN_STORAGE_KEY) === '1';
  } catch {}

  function parseCssRgb(str) {
    if (!str) return null;
    const s = str.trim().toLowerCase();
    const mRgb = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    if (mRgb) return [Number(mRgb[1]), Number(mRgb[2]), Number(mRgb[3])];
    const mHex = s.match(/^#([0-9a-f]{6}|[0-9a-f]{3})/);
    if (mHex) {
      let h = mHex[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    return null;
  }

  function resolveColorToRgb(cssExpr) {
    try {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;color:' + cssExpr;
      (document.body || document.documentElement).appendChild(probe);
      const computed = getComputedStyle(probe).color;
      probe.remove();
      return parseCssRgb(computed);
    } catch {
      return null;
    }
  }

  function detectSeasonByTheme() {
    try {
      // 1. Check active wallpaper image URIs in DOM (file:///...yili-... / tuscany-... / oxford-... / otaru-...)
      const imgs = document.querySelectorAll('img[src]');
      for (const img of imgs) {
        const s = (img.getAttribute('src') || '').toLowerCase();
        if (s.includes('tuscany-') || s.includes('tuscany_summer')) return 'summer';
        if (s.includes('oxford-') || s.includes('oxford_autumn')) return 'autumn';
        if (s.includes('yili-') || s.includes('yili_apricot')) return 'spring';
        if (s.includes('otaru-')) return 'winter';
      }
      // 2. Check direct un-derived extra seed var(--link) first:
      //    Summer = #6EE7B7 (Tuscan firefly-mint R=110, G=231, B=183)
      //    Autumn = #FBBF24 (warm gold R>=220, G>=165, B<=80)
      //    Spring = #F9A8D4 (blossom pink R>=215, B>=180, R>B+15)
      //    Winter = #38BDF8 (ice blue R<=90, B>=220)
      const linkRgb = resolveColorToRgb('var(--link)');
      if (linkRgb) {
        const [r, g, b] = linkRgb;
        if (g >= 205 && r >= 80 && r <= 150 && b >= 145 && b <= 215 && g > r + 60) return 'summer';
        if (r >= 220 && g >= 165 && g <= 215 && b <= 80) return 'autumn';
        if (r >= 215 && g >= 135 && g <= 195 && b >= 180 && r > b + 15) return 'spring';
        if (r <= 90 && g >= 165 && b >= 220) return 'winter';
      }
      // 3. Check resolved var(--primary) & var(--background)
      const primRgb = resolveColorToRgb('var(--primary)');
      if (primRgb) {
        const [r, g, b] = primRgb;
        if (g >= 180 && r <= 95 && b >= 120 && b <= 190 && g > r + 70) return 'summer';
        if (r >= 210 && g >= 130 && g <= 195 && b <= 65) return 'autumn';
        if (r >= 200 && g >= 130 && g <= 195 && b >= 160 && r > b + 15) return 'spring';
        if (r <= 100 && g >= 150 && b >= 215) return 'winter';
      }
      const bgRgb = resolveColorToRgb('var(--background)');
      if (bgRgb) {
        const [r, g, b] = bgRgb;
        if (r <= 25 && g >= 24 && g <= 42 && b >= 26 && b <= 44 && Math.abs(b - g) <= 6) return 'spring';
        if (r <= 20 && g >= 19 && g <= 29 && b >= 26 && b <= 38 && b > g + 4 && b <= g + 12) return 'summer';
        if (r <= 24 && g >= 18 && g <= 28 && b >= 32 && b <= 46 && b > g + 8) return 'autumn';
        if (r <= 20 && g >= 14 && g <= 34 && b >= 34 && b <= 56 && b > g + 10) return 'winter';
      }
      // 4. Fallback: localStorage preset name if present
      const preset = (localStorage.getItem('theme-preset-dark') || localStorage.getItem('theme-preset-light') || '').toLowerCase();
      if (preset.includes('tuscany') || preset.includes('summer') || preset.includes('托斯卡纳')) return 'summer';
      if (preset.includes('oxford') || preset.includes('autumn') || preset.includes('牛津')) return 'autumn';
      if (preset.includes('yili') || preset.includes('spring') || preset.includes('杏花')) return 'spring';
      if (preset.includes('otaru') || preset.includes('winter') || preset.includes('小樽')) return 'winter';
    } catch {}
    return null;
  }

  function detectSeasonByMonth(m) {
    const mm = Number.isFinite(m) ? m : (new Date().getMonth() + 1);
    if (mm >= 3 && mm <= 5) return 'spring';
    if (mm >= 6 && mm <= 8) return 'summer';
    if (mm >= 9 && mm <= 11) return 'autumn';
    return 'winter';
  }

  function resolveActiveSeason() {
    if (mode === 'off') return null;
    let candidate = mode;
    if (mode === 'theme') {
      candidate = detectSeasonByTheme() || detectSeasonByMonth();
    } else if (mode === 'auto') {
      candidate = detectSeasonByMonth();
    }
    return SEASONS[candidate] && SEASONS[candidate].enabled ? candidate : null;
  }

  function ensureStyle() {
    let st = document.getElementById(STYLE_ID);
    if (!st) {
      st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS_TEXT;
      document.head.appendChild(st);
    }
  }

  const SIDE_PARTICLES = [
    { leftPct: 12, size: 7.5, dur: 12.5, delay: -2.1, v: 'flake', d: 'a' },
    { leftPct: 28, size: 2.6, dur: 10.8, delay: -6.4, v: 'dot',   d: 'b' },
    { leftPct: 46, size: 6.2, dur: 14.2, delay: -9.3, v: 'flake', d: 'b' },
    { leftPct: 64, size: 2.2, dur: 11.6, delay: -4.0, v: 'dot',   d: 'a' },
    { leftPct: 82, size: 3.0, dur: 13.4, delay: -7.8, v: 'dot',   d: 'b' }
  ];
  const CENTER_PARTICLES = [
    { leftPct: 7,  size: 2.5, dur: 11.2, delay: -3.2,  v: 'dot',   d: 'a' },
    { leftPct: 18, size: 8.5, dur: 14.6, delay: -8.5,  v: 'flake', d: 'b' },
    { leftPct: 30, size: 2.2, dur: 10.4, delay: -1.6,  v: 'dot',   d: 'a' },
    { leftPct: 42, size: 6.8, dur: 13.2, delay: -11.0, v: 'flake', d: 'a' },
    { leftPct: 54, size: 3.1, dur: 12.0, delay: -5.4,  v: 'dot',   d: 'b' },
    { leftPct: 67, size: 9.0, dur: 15.6, delay: -9.8,  v: 'flake', d: 'b' },
    { leftPct: 79, size: 2.4, dur: 10.9, delay: -4.3,  v: 'dot',   d: 'a' },
    { leftPct: 91, size: 6.4, dur: 13.8, delay: -7.1,  v: 'flake', d: 'a' }
  ];

  function buildParticlesHtml(list) {
    return list.map(p => {
      const icon = p.v === 'flake'
        ? '<svg width="' + p.size + '" height="' + p.size + '" viewBox="0 0 16 16" fill="none"><path d="M8 1.2V14.8M2.1 4.6L13.9 11.4M13.9 4.6L2.1 11.4M8 3.3L6.5 2.1M8 3.3L9.5 2.1M8 12.7L6.5 13.9M8 12.7L9.5 13.9" stroke="#F1F5F9" stroke-width="1.25" stroke-linecap="round"/></svg>'
        : '<svg width="' + (p.size * 2) + '" height="' + (p.size * 2) + '" viewBox="0 0 6 6"><circle cx="3" cy="3" r="2.4" fill="#E2E8F0"/></svg>';
      return '<span class="fs-flake" style="left:' + p.leftPct + '%;animation-name:fs-snowfall-' + p.d + ';animation-duration:' + p.dur + 's;animation-delay:' + p.delay + 's">' + icon + '</span>';
    }).join('');
  }

  function createWinterFrostElement() {
    const frost = document.createElement('div');
    frost.className = 'fs-corner-frost';
    frost.setAttribute(ATTR_FROST, 'winter');
    frost.setAttribute('aria-hidden', 'true');
    frost.innerHTML =
      '<svg class="fs-frost-tr" viewBox="0 0 146 64" fill="none">' +
        '<defs>' +
          '<radialGradient id="fs-frost-tr-g" cx="96%" cy="8%" r="85%">' +
            '<stop offset="0%" stop-color="#DCEBFA" stop-opacity="0.46"/>' +
            '<stop offset="46%" stop-color="#A8C7E8" stop-opacity="0.16"/>' +
            '<stop offset="100%" stop-color="#A8C7E8" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="146" height="64" fill="url(#fs-frost-tr-g)"/>' +
        '<g stroke="#DCEBFF" stroke-linecap="round" opacity="0.62">' +
          '<path d="M144,1 L118,22 M132,10 L127,3 M126,15 L117,14 M145,5 L129,34 M136,20 L143,23 M132,27 L124,29" stroke-width="0.6"/>' +
          '<path d="M145,14 L137,48 M140,31 L145,35 M138,39 L131,41 M141,1 L96,12 M118,6 L112,2 M109,9 L102,13" stroke-width="0.55"/>' +
          '<path d="M124,2 L106,28 M115,15 L108,13 M112,21 L119,25 M134,18 L114,42 M125,29 L118,28 M122,35 L128,39" stroke-width="0.45" opacity="0.72"/>' +
          '<path d="M104,1 L86,16 M95,8 L91,4 M144,24 L126,56 M135,40 L129,39" stroke-width="0.45" opacity="0.58"/>' +
        '</g>' +
      '</svg>' +
      '<svg class="fs-frost-tl" viewBox="0 0 84 46" fill="none">' +
        '<defs>' +
          '<radialGradient id="fs-frost-tl-g" cx="4%" cy="8%" r="86%">' +
            '<stop offset="0%" stop-color="#DCEBFA" stop-opacity="0.34"/>' +
            '<stop offset="55%" stop-color="#A8C7E8" stop-opacity="0.10"/>' +
            '<stop offset="100%" stop-color="#A8C7E8" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="84" height="46" fill="url(#fs-frost-tl-g)"/>' +
        '<path d="M2,1 L22,16 M12,8 L17,3 M2,7 L13,28 M14,2 L28,10" stroke="#DCEBFF" stroke-width="0.55" stroke-linecap="round" opacity="0.52"/>' +
      '</svg>';
    return frost;
  }

  function createSummerCornerElement() {
    const corner = document.createElement('div');
    corner.className = 'fs-corner-frost';
    corner.setAttribute(ATTR_FROST, 'summer');
    corner.setAttribute('aria-hidden', 'true');
    corner.innerHTML =
      '<svg class="fs-summer-corner-tr" viewBox="0 0 58 50" fill="none">' +
        '<defs>' +
          '<radialGradient id="fs-sum-tr-mist" cx="96%" cy="6%" r="86%">' +
            '<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.72"/>' +
            '<stop offset="48%" stop-color="#1E3A8A" stop-opacity="0.28"/>' +
            '<stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="fs-sum-dot" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FEF9C3" stop-opacity="1"/>' +
            '<stop offset="42%" stop-color="#FACC15" stop-opacity="0.62"/>' +
            '<stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="58" height="50" fill="url(#fs-sum-tr-mist)"/>' +
        '<path d="M57,10 C42,10 30,2 22,1 M57,21 C45,20 36,12 31,1 M57,33 C49,30 44,22 42,11" stroke="#7DD3FC" stroke-width="0.65" stroke-linecap="round" opacity="0.58"/>' +
        '<circle cx="47" cy="11" r="2.8" fill="url(#fs-sum-dot)"/>' +
        '<circle cx="38" cy="18" r="2.1" fill="url(#fs-sum-dot)"/>' +
        '<circle cx="51" cy="25" r="2.4" fill="url(#fs-sum-dot)"/>' +
        '<circle cx="31" cy="8" r="1.8" fill="url(#fs-sum-dot)"/>' +
      '</svg>' +
      '<svg class="fs-summer-corner-tl" viewBox="0 0 58 50" fill="none">' +
        '<defs>' +
          '<radialGradient id="fs-sum-tl-mist" cx="4%" cy="6%" r="86%">' +
            '<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.70"/>' +
            '<stop offset="48%" stop-color="#1E3A8A" stop-opacity="0.26"/>' +
            '<stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="58" height="50" fill="url(#fs-sum-tl-mist)"/>' +
        '<path d="M1,10 C16,10 28,2 36,1 M1,21 C13,20 22,12 27,1 M1,33 C9,30 14,22 16,11" stroke="#7DD3FC" stroke-width="0.65" stroke-linecap="round" opacity="0.55"/>' +
        '<circle cx="11" cy="12" r="2.6" fill="url(#fs-sum-dot)"/>' +
        '<circle cx="21" cy="17" r="2.0" fill="url(#fs-sum-dot)"/>' +
        '<circle cx="8" cy="26" r="2.2" fill="url(#fs-sum-dot)"/>' +
      '</svg>';
    return corner;
  }

  const SUMMER_SIDE_FIREFLIES = [
    { leftPct: 12, size: 8,  dur: 11.4, delay: -1.8, d: 'a' },
    { leftPct: 36, size: 11, dur: 14.2, delay: -6.2, d: 'b' },
    { leftPct: 62, size: 7,  dur: 12.6, delay: -9.5, d: 'a' },
    { leftPct: 84, size: 10, dur: 15.0, delay: -3.7, d: 'b' }
  ];
  const SUMMER_CENTER_FIREFLIES = [
    { leftPct: 5,  size: 10, dur: 12.2, delay: -1.1,  d: 'a' },
    { leftPct: 12, size: 7,  dur: 14.8, delay: -7.4,  d: 'b' },
    { leftPct: 19, size: 12, dur: 11.0, delay: -4.2,  d: 'a' },
    { leftPct: 26, size: 8,  dur: 15.6, delay: -10.3, d: 'b' },
    { leftPct: 33, size: 11, dur: 13.0, delay: -2.6,  d: 'a' },
    { leftPct: 40, size: 7,  dur: 11.8, delay: -8.5,  d: 'b' },
    { leftPct: 47, size: 13, dur: 16.0, delay: -5.1,  d: 'a' },
    { leftPct: 54, size: 8,  dur: 12.6, delay: -11.4, d: 'b' },
    { leftPct: 61, size: 11, dur: 14.2, delay: -3.3,  d: 'a' },
    { leftPct: 68, size: 7,  dur: 10.8, delay: -6.9,  d: 'b' },
    { leftPct: 75, size: 12, dur: 15.2, delay: -9.1,  d: 'a' },
    { leftPct: 82, size: 8,  dur: 12.0, delay: -1.9,  d: 'b' },
    { leftPct: 89, size: 10, dur: 13.8, delay: -7.8,  d: 'a' },
    { leftPct: 95, size: 7,  dur: 14.6, delay: -4.6,  d: 'b' }
  ];

  function buildFirefliesHtml(list) {
    return list.map(p =>
      '<span class="fs-firefly" style="left:' + p.leftPct + '%;width:' + p.size + 'px;height:' + p.size + 'px;animation-name:fs-firefly-' + p.d + ';animation-duration:' + p.dur + 's;animation-delay:' + p.delay + 's"></span>'
    ).join('');
  }

  function createSummerStripElement(sprites) {
    const el = document.createElement('div');
    el.className = 'fs-seasonal-strip';
    el.setAttribute(ATTR_STRIP, 'summer');
    el.dataset.hidden = isHidden ? 'true' : 'false';
    el.innerHTML =
      '<div class="fs-snow-zones" aria-hidden="true">' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildFirefliesHtml(SUMMER_SIDE_FIREFLIES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--center">' + buildFirefliesHtml(SUMMER_CENTER_FIREFLIES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildFirefliesHtml(SUMMER_SIDE_FIREFLIES) + '</div>' +
      '</div>' +
      '<div class="fs-character-row">' +
        '<div class="fs-group fs-group--left">' +
          '<img class="fs-sprite fs-sprite--vespa" src="' + sprites.vespa + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--pot-cat" src="' + sprites.potCat + '" alt="" draggable="false"/>' +
        '</div>' +
        '<div class="fs-spacer"></div>' +
        '<div class="fs-group fs-group--right">' +
          '<img class="fs-sprite fs-sprite--fountain" src="' + sprites.fountain + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--cypress" src="' + sprites.cypressTree + '" alt="" draggable="false"/>' +
        '</div>' +
      '</div>' +
      '<span class="fs-prop-wrap--summer-lantern" aria-hidden="true"><img class="fs-prop-img--summer-lantern" src="' + sprites.lantern + '" alt="" draggable="false"/></span>' +
      '<img class="fs-meadow-cap-img" src="' + sprites.meadowStrip + '" alt="" draggable="false"/>';
    return el;
  }

  const SPRING_SIDE_PETALS = [
    { leftPct: 8,  s: 9,  dur: 11.4, delay: -1.6,  color: '#FBCFE8', d: 'a' },
    { leftPct: 22, s: 7,  dur: 9.8,  delay: -4.9,  color: '#FFF1F2', d: 'b' },
    { leftPct: 37, s: 10, dur: 13.6, delay: -8.2,  color: '#F9A8D4', d: 'a' },
    { leftPct: 52, s: 8,  dur: 10.9, delay: -2.7,  color: '#FFF1F2', d: 'b' },
    { leftPct: 66, s: 9,  dur: 12.8, delay: -6.5,  color: '#FBCFE8', d: 'a' },
    { leftPct: 80, s: 7,  dur: 10.2, delay: -9.1,  color: '#FCE7F3', d: 'b' },
    { leftPct: 92, s: 8,  dur: 14.0, delay: -3.8,  color: '#FBCFE8', d: 'a' }
  ];
  const SPRING_CENTER_PETALS = [
    { leftPct: 4,  s: 8,  dur: 10.6, delay: -1.4,  color: '#FFF1F2', d: 'a' },
    { leftPct: 10, s: 10, dur: 13.8, delay: -6.9,  color: '#FBCFE8', d: 'b' },
    { leftPct: 16, s: 7,  dur: 9.6,  delay: -3.2,  color: '#F9A8D4', d: 'a' },
    { leftPct: 22, s: 9,  dur: 12.4, delay: -8.8,  color: '#FFF1F2', d: 'b' },
    { leftPct: 29, s: 8,  dur: 11.2, delay: -0.9,  color: '#FBCFE8', d: 'a' },
    { leftPct: 35, s: 11, dur: 14.6, delay: -5.5,  color: '#FCE7F3', d: 'b' },
    { leftPct: 41, s: 7,  dur: 10.1, delay: -9.4,  color: '#F9A8D4', d: 'a' },
    { leftPct: 47, s: 9,  dur: 12.9, delay: -2.8,  color: '#FFF1F2', d: 'b' },
    { leftPct: 54, s: 8,  dur: 11.6, delay: -7.6,  color: '#FBCFE8', d: 'a' },
    { leftPct: 60, s: 10, dur: 14.2, delay: -4.1,  color: '#F9A8D4', d: 'b' },
    { leftPct: 66, s: 7,  dur: 9.9,  delay: -10.3, color: '#FFF1F2', d: 'a' },
    { leftPct: 72, s: 9,  dur: 13.1, delay: -1.9,  color: '#FBCFE8', d: 'b' },
    { leftPct: 78, s: 8,  dur: 11.0, delay: -6.2,  color: '#FCE7F3', d: 'a' },
    { leftPct: 84, s: 10, dur: 13.9, delay: -8.5,  color: '#FBCFE8', d: 'b' },
    { leftPct: 90, s: 7,  dur: 10.4, delay: -3.5,  color: '#FFF1F2', d: 'a' },
    { leftPct: 96, s: 9,  dur: 12.6, delay: -7.0,  color: '#F9A8D4', d: 'b' }
  ];

  function buildPetalsHtml(list) {
    return list.map(p => {
      const svg = '<svg width="' + p.s + '" height="' + p.s + '" viewBox="0 0 12 12"><path d="M6,1 C8.8,2.2 10.6,5.2 9.4,8.2 C8.5,10.2 6.8,11 6,11 C5.2,11 3.5,10.2 2.6,8.2 C1.4,5.2 3.2,2.2 6,1 Z" fill="' + p.color + '" opacity="0.92"/></svg>';
      return '<span class="fs-flake" style="left:' + p.leftPct + '%;animation-name:fs-petalfall-' + p.d + ';animation-duration:' + p.dur + 's;animation-delay:' + p.delay + 's">' + svg + '</span>';
    }).join('');
  }

  const AUTUMN_SIDE_LEAVES = [
    { leftPct: 6,  s: 11, dur: 12.8, delay: -1.4,  kind: 'ginkgo', color: '#EAB308', d: 'a' },
    { leftPct: 18, s: 12, dur: 11.2, delay: -5.8,  kind: 'maple',  color: '#DC2626', d: 'b' },
    { leftPct: 31, s: 10, dur: 14.6, delay: -9.1,  kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 44, s: 12, dur: 11.9, delay: -3.2,  kind: 'maple',  color: '#EA580C', d: 'b' },
    { leftPct: 57, s: 10, dur: 15.4, delay: -7.6,  kind: 'ginkgo', color: '#D97706', d: 'a' },
    { leftPct: 70, s: 11, dur: 12.4, delay: -11.2, kind: 'maple',  color: '#DC2626', d: 'b' },
    { leftPct: 82, s: 10, dur: 14.0, delay: -4.5,  kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 93, s: 11, dur: 13.3, delay: -8.9,  kind: 'maple',  color: '#EA580C', d: 'b' }
  ];
  const AUTUMN_CENTER_LEAVES = [
    { leftPct: 3,  s: 11, dur: 11.8, delay: -1.2,  kind: 'maple',  color: '#DC2626', d: 'a' },
    { leftPct: 8,  s: 10, dur: 14.8, delay: -7.4,  kind: 'ginkgo', color: '#FACC15', d: 'b' },
    { leftPct: 12, s: 13, dur: 12.6, delay: -3.9,  kind: 'maple',  color: '#EA580C', d: 'a' },
    { leftPct: 17, s: 10, dur: 10.9, delay: -9.6,  kind: 'ginkgo', color: '#EAB308', d: 'b' },
    { leftPct: 21, s: 12, dur: 15.2, delay: -2.1,  kind: 'maple',  color: '#DC2626', d: 'a' },
    { leftPct: 26, s: 10, dur: 13.4, delay: -11.4, kind: 'ginkgo', color: '#D97706', d: 'b' },
    { leftPct: 30, s: 11, dur: 11.5, delay: -5.2,  kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 35, s: 13, dur: 15.8, delay: -8.1,  kind: 'maple',  color: '#EA580C', d: 'b' },
    { leftPct: 39, s: 10, dur: 12.2, delay: -0.8,  kind: 'ginkgo', color: '#EAB308', d: 'a' },
    { leftPct: 44, s: 12, dur: 14.2, delay: -6.7,  kind: 'maple',  color: '#DC2626', d: 'b' },
    { leftPct: 48, s: 11, dur: 11.1, delay: -10.3, kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 53, s: 13, dur: 16.0, delay: -3.0,  kind: 'maple',  color: '#EA580C', d: 'b' },
    { leftPct: 57, s: 10, dur: 12.9, delay: -9.0,  kind: 'ginkgo', color: '#D97706', d: 'a' },
    { leftPct: 62, s: 12, dur: 14.6, delay: -4.4,  kind: 'maple',  color: '#DC2626', d: 'b' },
    { leftPct: 66, s: 10, dur: 11.6, delay: -12.2, kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 71, s: 12, dur: 13.8, delay: -2.6,  kind: 'maple',  color: '#EA580C', d: 'b' },
    { leftPct: 75, s: 11, dur: 15.4, delay: -7.8,  kind: 'ginkgo', color: '#EAB308', d: 'a' },
    { leftPct: 80, s: 12, dur: 11.4, delay: -5.9,  kind: 'maple',  color: '#DC2626', d: 'b' },
    { leftPct: 84, s: 10, dur: 14.4, delay: -10.8, kind: 'ginkgo', color: '#FACC15', d: 'a' },
    { leftPct: 89, s: 13, dur: 12.8, delay: -1.9,  kind: 'maple',  color: '#EA580C', d: 'b' },
    { leftPct: 93, s: 10, dur: 15.0, delay: -6.3,  kind: 'ginkgo', color: '#D97706', d: 'a' },
    { leftPct: 97, s: 11, dur: 13.2, delay: -9.4,  kind: 'maple',  color: '#DC2626', d: 'b' }
  ];

  function buildAutumnLeavesHtml(list) {
    return list.map(p => {
      const path = p.kind === 'ginkgo'
        ? '<path d="M8,13.5 L8,10.2 C4.2,9.2 1.8,6.2 2.6,3.4 C3.4,1.4 5.8,1.8 7.4,4.2 C7.8,2.6 8.2,2.6 8.6,4.2 C10.2,1.8 12.6,1.4 13.4,3.4 C14.2,6.2 11.8,9.2 8,10.2 Z" fill="' + p.color + '" opacity="0.86"/>'
        : '<path d="M8,14 L8,10.4 L4.2,11.6 L5.4,8.6 L1.6,7.2 L4.8,5.4 L3.8,2.6 L6.8,4.2 L8,1.2 L9.2,4.2 L12.2,2.6 L11.2,5.4 L14.4,7.2 L10.6,8.6 L11.8,11.6 L8,10.4 Z" fill="' + p.color + '" opacity="0.86"/>';
      const svg = '<svg width="' + p.s + '" height="' + p.s + '" viewBox="0 0 16 16">' + path + '</svg>';
      return '<span class="fs-flake" style="left:' + p.leftPct + '%;animation-name:fs-leaffall-' + p.d + ';animation-duration:' + p.dur + 's;animation-delay:' + p.delay + 's">' + svg + '</span>';
    }).join('');
  }

  function createAutumnStripElement(sprites) {
    const el = document.createElement('div');
    el.className = 'fs-seasonal-strip';
    el.setAttribute(ATTR_STRIP, 'autumn');
    el.dataset.hidden = isHidden ? 'true' : 'false';
    el.innerHTML =
      '<div class="fs-snow-zones" aria-hidden="true">' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildAutumnLeavesHtml(AUTUMN_SIDE_LEAVES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--center">' + buildAutumnLeavesHtml(AUTUMN_CENTER_LEAVES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildAutumnLeavesHtml(AUTUMN_SIDE_LEAVES) + '</div>' +
      '</div>' +
      '<div class="fs-character-row">' +
        '<div class="fs-group fs-group--left">' +
          '<img class="fs-sprite fs-sprite--bench" src="' + sprites.bench + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--pets" src="' + sprites.pets + '" alt="" draggable="false"/>' +
        '</div>' +
        '<div class="fs-spacer"></div>' +
        '<div class="fs-group fs-group--right">' +
          '<span class="fs-lamp-wrap"><img class="fs-sprite fs-sprite--lamp" src="' + sprites.lamp + '" alt="" draggable="false"/></span>' +
          '<img class="fs-sprite fs-sprite--phonebox" src="' + sprites.phonebox + '" alt="" draggable="false"/>' +
        '</div>' +
      '</div>' +
      '<img class="fs-ground-prop fs-prop--postbox" src="' + sprites.postbox + '" alt="" draggable="false"/>' +
      '<img class="fs-leaf-cap-img" src="' + sprites.leafStrip + '" alt="" draggable="false"/>';
    return el;
  }

  function createSpringStripElement(sprites) {
    const el = document.createElement('div');
    el.className = 'fs-seasonal-strip';
    el.setAttribute(ATTR_STRIP, 'spring');
    el.dataset.hidden = isHidden ? 'true' : 'false';
    el.innerHTML =
      '<div class="fs-snow-zones" aria-hidden="true">' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildPetalsHtml(SPRING_SIDE_PETALS) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--center">' + buildPetalsHtml(SPRING_CENTER_PETALS) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildPetalsHtml(SPRING_SIDE_PETALS) + '</div>' +
      '</div>' +
      '<div class="fs-character-row">' +
        '<div class="fs-group fs-group--left">' +
          '<img class="fs-sprite fs-sprite--shepherd" src="' + sprites.shepherd + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--lamb" src="' + sprites.lamb + '" alt="" draggable="false"/>' +
        '</div>' +
        '<div class="fs-spacer"></div>' +
        '<div class="fs-group fs-group--right">' +
          '<img class="fs-sprite fs-sprite--horse" src="' + sprites.horse + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--apricot-tree" src="' + sprites.apricotTree + '" alt="" draggable="false"/>' +
        '</div>' +
      '</div>' +
      '<img class="fs-ground-prop fs-prop--birdhouse" src="' + sprites.birdhouse + '" alt="" draggable="false"/>' +
      '<img class="fs-grass-cap-img" src="' + sprites.grassStrip + '" alt="" draggable="false"/>';
    return el;
  }

  function createWinterStripElement(sprites) {
    const el = document.createElement('div');
    el.className = 'fs-seasonal-strip';
    el.setAttribute(ATTR_STRIP, 'winter');
    el.dataset.hidden = isHidden ? 'true' : 'false';
    el.innerHTML =
      '<div class="fs-snow-zones" aria-hidden="true">' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildParticlesHtml(SIDE_PARTICLES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--center">' + buildParticlesHtml(CENTER_PARTICLES) + '</div>' +
        '<div class="fs-snow-zone fs-snow-zone--side">' + buildParticlesHtml(SIDE_PARTICLES) + '</div>' +
      '</div>' +
      '<div class="fs-character-row">' +
        '<div class="fs-group fs-group--left">' +
          '<img class="fs-sprite fs-sprite--santa" src="' + sprites.santa + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--sleigh" src="' + sprites.sleigh + '" alt="" draggable="false"/>' +
        '</div>' +
        '<div class="fs-spacer"></div>' +
        '<div class="fs-group fs-group--right">' +
          '<img class="fs-sprite fs-sprite--snowman" src="' + sprites.snowman + '" alt="" draggable="false"/>' +
          '<img class="fs-sprite fs-sprite--tree" src="' + sprites.tree + '" alt="" draggable="false"/>' +
        '</div>' +
      '</div>' +
      '<img class="fs-ground-prop fs-prop--lantern" src="' + sprites.lantern + '" alt="" draggable="false"/>' +
      '<img class="fs-ground-prop fs-prop--fence" src="' + sprites.fence + '" alt="" draggable="false"/>' +
      '<img class="fs-ground-prop fs-prop--grass" src="' + sprites.grass + '" alt="" draggable="false"/>' +
      '<svg class="fs-snow-cap-svg" viewBox="0 0 1000 11" preserveAspectRatio="none" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="fs-snow-back" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#C8DCF2" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#9BB7D9" stop-opacity="0.58"/>' +
          '</linearGradient>' +
          '<linearGradient id="fs-snow-fill" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#F2F7FD" stop-opacity="0.96"/>' +
            '<stop offset="52%" stop-color="#D7E5F5" stop-opacity="0.94"/>' +
            '<stop offset="100%" stop-color="#B2C9E4" stop-opacity="0.92"/>' +
          '</linearGradient>' +
          '<linearGradient id="fs-snow-shine" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>' +
            '<stop offset="3%" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
            '<stop offset="97%" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<!-- Back secondary snow drift layer for natural 3D depth -->' +
        '<path d="M 6,11 C 18,7.2 38,5.4 64,6.4 C 92,7.2 114,4.2 142,4.8 C 174,5.4 202,6.8 232,5.6 C 264,4.4 294,6.6 324,5.0 C 356,3.6 388,6.2 422,5.0 C 456,3.8 486,6.8 518,4.6 C 552,2.8 584,5.8 618,4.8 C 652,3.8 684,6.6 716,4.8 C 750,3.2 782,6.2 816,5.2 C 848,4.2 878,6.6 908,4.4 C 938,2.8 964,5.4 994,11 Z" fill="url(#fs-snow-back)"/>' +
        '<!-- Front primary organic bumpy snow drift traced from Image 1 (12 irregular mounds & dips, 4px-8px) -->' +
        '<path d="M 0,11 C 5,7.2 14,4.8 24,4.8 C 36,4.8 46,6.0 62,5.8 C 78,5.6 96,7.0 112,6.8 C 126,6.6 138,4.6 156,3.8 C 174,3.2 188,2.4 202,2.6 C 216,2.8 228,6.8 246,6.8 C 264,6.8 276,5.6 294,5.8 C 312,6.0 322,3.8 338,3.6 C 354,3.4 366,5.0 380,4.8 C 394,4.6 404,3.6 420,4.6 C 436,5.6 452,6.2 472,6.0 C 492,5.8 504,5.8 516,4.4 C 528,3.0 538,2.4 554,3.2 C 570,4.0 584,4.0 600,5.0 C 616,6.0 630,7.0 646,6.8 C 660,6.6 668,4.8 682,5.4 C 696,6.0 710,4.8 728,3.8 C 746,3.0 762,3.6 780,4.2 C 798,4.8 810,7.0 826,6.8 C 842,6.6 854,5.8 872,5.6 C 890,5.4 904,3.8 920,2.8 C 936,2.0 948,3.4 960,4.8 C 972,6.2 986,6.0 1000,11 Z" fill="url(#fs-snow-fill)"/>' +
        '<!-- Crisp snowy highlight crest -->' +
        '<path d="M 4,9.8 C 11,6.0 18,4.8 28,4.8 C 44,4.8 56,6.0 74,5.8 C 92,5.6 104,7.0 116,6.6 C 132,6.0 144,4.2 162,3.6 C 180,3.0 192,2.4 206,2.8 C 220,3.2 232,6.8 250,6.8 C 272,6.8 286,5.6 304,5.6 C 320,5.6 330,3.6 346,3.6 C 362,3.6 372,5.0 386,4.8 C 400,4.6 410,3.8 426,4.8 C 444,6.0 464,6.0 484,6.0 C 502,6.0 512,5.0 524,3.6 C 536,2.4 548,2.8 564,3.6 C 584,4.6 600,4.6 618,5.8 C 632,6.8 644,7.0 656,6.4 C 668,5.6 676,5.0 692,5.4 C 708,5.8 720,4.2 738,3.6 C 756,3.0 772,3.8 790,4.4 C 806,5.0 816,7.0 832,6.8 C 850,6.6 864,5.6 882,5.4 C 900,5.2 912,3.4 928,2.6 C 942,2.0 954,3.8 966,5.0 C 978,6.2 988,6.8 996,9.8" fill="none" stroke="url(#fs-snow-shine)" stroke-width="0.7" stroke-linecap="round"/>' +
      '</svg>';
    return el;
  }

  function findComposers() {
    const found = new Set();
    document.querySelectorAll('.surface-composer, [data-testid="composer"]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width >= 200 && r.height >= 40) found.add(el);
    });
    if (found.size === 0) {
      document.querySelectorAll('form').forEach(el => {
        if (el.querySelector('[contenteditable="true"], textarea') && el.querySelector('button')) {
          const r = el.getBoundingClientRect();
          if (r.width >= 200 && r.height >= 40) found.add(el);
        }
      });
    }
    return Array.from(found);
  }

  function removeAllOverlays() {
    document.querySelectorAll('[' + ATTR_STRIP + '], [' + ATTR_FROST + ']').forEach(el => el.remove());
    document.querySelectorAll('.fs-composer-host').forEach(el => {
      el.classList.remove('fs-composer-host', 'fs-composer-host--hidden');
    });
  }

  function syncSettingsToggle() {
    ensureStyle();
    // Locate the official 「季节性点缀」 / "Seasonal Touches" row in Settings > Appearance
    const walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let anchorRow = null;
    while (walker.nextNode()) {
      const txt = (walker.currentNode.nodeValue || '').trim();
      if (txt === '季节性点缀' || /^Seasonal Touches$/i.test(txt)) {
        let cur = walker.currentNode.parentElement;
        for (let depth = 0; cur && depth < 6; depth += 1) {
          if (cur.getAttribute && cur.getAttribute(ATTR_SETTINGS_ROW) === '1') { cur = null; break; }
          if (cur.querySelector && cur.querySelector('button[role="switch"], input[type="checkbox"]')) {
            anchorRow = cur;
            break;
          }
          cur = cur.parentElement;
        }
        if (anchorRow) break;
      }
    }
    if (!anchorRow || !anchorRow.parentElement) return;

    let myRow = anchorRow.parentElement.querySelector(':scope > [' + ATTR_SETTINGS_ROW + ']');
    if (!myRow) {
      myRow = document.createElement('div');
      myRow.className = 'fs-settings-row';
      myRow.setAttribute(ATTR_SETTINGS_ROW, '1');
      myRow.innerHTML =
        '<div class="fs-settings-row-text">' +
          '<span class="fs-settings-row-title">微缩角色与点缀</span>' +
          '<span class="fs-settings-row-desc">显示或关闭聊天输入框上方的四季微缩角色、草雪带与飘落动效</span>' +
        '</div>' +
        '<button type="button" role="switch" class="fs-switch" aria-label="微缩角色与点缀" aria-checked="' + (!isHidden ? 'true' : 'false') + '">' +
          '<span class="fs-switch-thumb"></span>' +
        '</button>';
      const sw = myRow.querySelector('.fs-switch');
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        setHidden(!isHidden);
      });
      anchorRow.insertAdjacentElement('afterend', myRow);
    } else {
      const sw = myRow.querySelector('.fs-switch');
      if (sw) sw.setAttribute('aria-checked', !isHidden ? 'true' : 'false');
    }
  }

  function sync() {
    syncSettingsToggle();
    const activeSeason = resolveActiveSeason();
    if (document.documentElement) {
      if (activeSeason) document.documentElement.dataset.agFsSeason = activeSeason;
      else delete document.documentElement.dataset.agFsSeason;
    }
    if (!activeSeason) {
      removeAllOverlays();
      return;
    }
    ensureStyle();
    const seasonData = SEASONS[activeSeason];
    const composers = findComposers();
    for (const host of composers) {
      host.classList.add('fs-composer-host');
      host.classList.toggle('fs-composer-host--hidden', isHidden);
      let strip = host.querySelector(':scope > [' + ATTR_STRIP + ']');
      if (!strip || strip.getAttribute(ATTR_STRIP) !== activeSeason) {
        if (strip) strip.remove();
        if (activeSeason === 'winter') {
          strip = createWinterStripElement(seasonData.sprites);
          host.appendChild(strip);
          if (resizeObserver) resizeObserver.observe(host);
        } else if (activeSeason === 'spring') {
          strip = createSpringStripElement(seasonData.sprites);
          host.appendChild(strip);
          if (resizeObserver) resizeObserver.observe(host);
        } else if (activeSeason === 'summer') {
          strip = createSummerStripElement(seasonData.sprites);
          host.appendChild(strip);
          if (resizeObserver) resizeObserver.observe(host);
        } else if (activeSeason === 'autumn') {
          strip = createAutumnStripElement(seasonData.sprites);
          host.appendChild(strip);
          if (resizeObserver) resizeObserver.observe(host);
        }
      } else {
        strip.dataset.hidden = isHidden ? 'true' : 'false';
      }
      let frost = host.querySelector(':scope > [' + ATTR_FROST + ']');
      if (activeSeason === 'winter' || activeSeason === 'summer') {
        if (!frost || frost.getAttribute(ATTR_FROST) !== activeSeason) {
          if (frost) frost.remove();
          frost = activeSeason === 'winter' ? createWinterFrostElement() : createSummerCornerElement();
          host.appendChild(frost);
        }
        frost.dataset.hidden = isHidden ? 'true' : 'false';
      } else if (frost) {
        frost.remove();
      }
      if (strip) {
        const w = host.getBoundingClientRect().width;
        strip.dataset.density = w < 480 ? 'compact' : (w < 580 ? 'medium' : 'full');
      }
    }
  }

  function setHidden(next) {
    isHidden = Boolean(next);
    try { localStorage.setItem(HIDDEN_STORAGE_KEY, isHidden ? '1' : '0'); } catch {}
    sync();
    return isHidden;
  }

  function setMode(nextMode) {
    if (!['theme', 'winter', 'spring', 'summer', 'autumn', 'auto', 'off'].includes(nextMode)) return mode;
    mode = nextMode;
    try { localStorage.setItem(MODE_STORAGE_KEY, mode); } catch {}
    sync();
    return mode;
  }

  let scheduled = false;
  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      sync();
    });
  }

  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(scheduleSync) : null;
  const observer = new MutationObserver(scheduleSync);
  observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  const rootAttrObserver = new MutationObserver(scheduleSync);
  rootAttrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
  const headObserver = new MutationObserver(scheduleSync);
  if (document.head) headObserver.observe(document.head, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
  window.addEventListener('themechange', scheduleSync);
  sync();

  const disposeFn = () => {
    observer.disconnect();
    rootAttrObserver.disconnect();
    headObserver.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener('resize', scheduleSync);
    window.removeEventListener('themechange', scheduleSync);
    removeAllOverlays();
    if (document.documentElement) delete document.documentElement.dataset.agFsSeason;
    document.querySelectorAll('[' + ATTR_SETTINGS_ROW + ']').forEach(el => el.remove());
    const st = document.getElementById(STYLE_ID);
    if (st) st.remove();
  };

  if (globalThis.__AGContextMeterDisposers && typeof globalThis.__AGContextMeterDisposers.add === 'function') {
    globalThis.__AGContextMeterDisposers.add(disposeFn);
  }

  window.AntigravityFourSeasons = {
    getMode: () => mode,
    getActiveSeason: () => resolveActiveSeason(),
    setMode,
    hide: () => setHidden(true),
    show: () => setHidden(false),
    sync,
    dispose: disposeFn
  };
})();
