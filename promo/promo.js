/* ============================================================================
   Supply Chain Workbench — 44s Pure Motion Film Engine (1920 x 1080 · 16:9)
   Aesthetic: Swiss Internationalism + UPA Mid-Century Geometry + Arknights Craft
   Upgrades:
     - Camera Breathing (Wide-then-Tight subtle push-ins & orbital pullback)
     - Foreground Depth Occlusion (Factory I-beams, foreground clouds & gulls, streetlamps)
     - 4 Distinct Kinetic Typography Reveals (Scan-wipe / Staggered glide / Split-shutter / Apple tracking-settle)
     - 100% Pure Visual Storytelling (zero data curves, zero compliance/telemetry clutter)
     - Clean 2-wheel side-profile UPA flatbed carrier
   ============================================================================ */
(function () {
  "use strict";

  const W = 1920;
  const H = 1080;
  const CX = W / 2; // 960 — immovable optical center
  const CY = H / 2; // 540 — immovable optical center
  const DURATION = 44.0;

  // Shared hero parcel dimensions across ALL acts (100% consistent!)
  const PARCEL_W = 144;
  const PARCEL_H = 116;
  const APEX_Y = CY + PARCEL_H / 2; // 598 — exact ground/belt/planet-crest contact Y

  // Palette anchored directly to supply-chain-app/app/app.css
  const C = {
    paper: "#F4F4F1",
    paper2: "#E9E9E2",
    paper3: "#DDDCD3",
    paper4: "#CFCFC4",
    line: "#DEDED6",
    lineStrong: "#C4C4BA",
    ink: "#111111",
    ink2: "#262624",
    muted: "#6E6E6A",
    muted2: "#9A9A94",
    cobalt: "#0047AB",
    cobaltLight: "#1D68D4",
    cobaltDark: "#002D6E",
    cobaltSoft: "#E6EFFC",
    globeSea: "#163D70",
    globeSeaMid: "#1E4E8C",
    globeSeaRing: "#255DA3",
    land: "#EFEFE8",
    landShade: "#DFDFD4",
    ochre: "#C86400",
    ochreWarm: "#D97A1E",
    danger: "#D92D20",
    positive: "#0A7B47",
    sage: "#7B9B89",
    hudDark: "#0E1116",
    white: "#FFFFFF"
  };

  const FONT_SANS = '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
  const FONT_MONO = '"IBM Plex Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace';

  // --------------------------------------------------------------------------
  // Math & Smooth Easing ("Transitions are verbs, easing is the adverb")
  // --------------------------------------------------------------------------
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function prog(t, t0, t1) {
    if (t1 <= t0) return t >= t1 ? 1 : 0;
    return clamp((t - t0) / (t1 - t0), 0, 1);
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  function easeInCubic(x) {
    return x * x * x;
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutExpo(x) {
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
  }

  function easeInOutExpo(x) {
    if (x === 0) return 0;
    if (x === 1) return 1;
    return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
  }

  function easeSwiss(x) {
    return 1 - Math.pow(1 - x, 3.6);
  }

  function smoothScroll(t, tStart, rampDur, speed) {
    if (t <= tStart) return 0;
    const dt = t - tStart;
    if (dt < rampDur) {
      const u = dt / rampDur;
      return speed * rampDur * (u * u * u - 0.5 * u * u * u * u);
    }
    return speed * rampDur * 0.5 + speed * (dt - rampDur);
  }

  // Smooth C-infinity bell bump on [t0, t1] peaking at 1.0 in middle, 0 at both ends
  function smoothBump(t, t0, tPeak, t1) {
    if (t <= t0 || t >= t1) return 0;
    if (t < tPeak) return easeInOutCubic(prog(t, t0, tPeak));
    return 1 - easeInOutCubic(prog(t, tPeak, t1));
  }

  // --------------------------------------------------------------------------
  // Vector Primitives
  // --------------------------------------------------------------------------
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawCrosshair(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x - size, y); ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size); ctx.lineTo(x, y + size);
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerBrackets(ctx, x, y, w, h, len, color, lw, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x + w, y + h - len); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - len, y + h);
    ctx.moveTo(x + len, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - len);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrackedText(ctx, text, x, y, tracking, align) {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * tracking;
    let curX = x;
    if (align === "center") curX = x - totalW / 2;
    else if (align === "right") curX = x - totalW;
    const prevAlign = ctx.textAlign;
    ctx.textAlign = "left";
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, y);
      curX += widths[i] + tracking;
    }
    ctx.textAlign = prevAlign;
    return totalW;
  }

  function measureTrackedWidth(ctx, text, tracking) {
    const chars = Array.from(text);
    const sum = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
    return sum + Math.max(0, chars.length - 1) * tracking;
  }

  // --------------------------------------------------------------------------
  // 4 DISTINCT KINETIC TYPOGRAPHY REVEALS (No repetitive identical slide-ups!)
  // --------------------------------------------------------------------------

  // Style 1 (Act 1 — Industrial Precision): Optical Wireframe Scan-Wipe Reveal
  function drawScanWipeTitle(ctx, eyebrow, headline, x, y, p, exitAlpha) {
    if (p <= 0.005 || exitAlpha <= 0.005) return;
    const ep = easeOutExpo(clamp(p, 0, 1));
    ctx.save();
    ctx.globalAlpha = exitAlpha;

    // Eyebrow reveals swiftly left-to-right with razor cursor
    ctx.font = `600 13px ${FONT_MONO}`;
    const ebW = measureTrackedWidth(ctx, eyebrow, 2.0);
    const ebClipW = ebW * easeOutExpo(clamp(p * 1.4, 0, 1));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, y - 78, ebClipW + 8, 28);
    ctx.clip();
    ctx.fillStyle = C.cobalt;
    ctx.textBaseline = "alphabetic";
    drawTrackedText(ctx, eyebrow, x, y - 56, 2.0, "left");
    ctx.restore();

    // Headline revealed by a crisp vertical cobalt optical scanner bar sweeping L -> R
    ctx.font = `700 48px ${FONT_SANS}`;
    const hlW = measureTrackedWidth(ctx, headline, -1.4);
    const scanX = x + hlW * ep;

    // Subtle Swiss wireframe guide ticks around title box during wipe
    if (ep < 0.98) {
      drawCornerBrackets(ctx, x - 12, y - 46, hlW + 24, 62, 10, C.cobalt, 1.3, (1 - ep) * 0.7 * exitAlpha);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, y - 50, Math.max(0, scanX - x + 6), 72);
    ctx.clip();
    ctx.fillStyle = C.ink;
    ctx.textBaseline = "alphabetic";
    drawTrackedText(ctx, headline, x, y, -1.4, "left");
    ctx.restore();

    // Sharp vertical cobalt sweep cursor vanishing cleanly on completion
    if (p > 0.02 && p < 0.96) {
      ctx.strokeStyle = C.cobalt;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = exitAlpha * (1 - prog(p, 0.78, 0.96));
      ctx.beginPath();
      ctx.moveTo(scanX + 2, y - 46);
      ctx.lineTo(scanX + 2, y + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Style 2 (Act 2 — Planetary Motion): Staggered Word-by-Word Horizontal Glide + Tracking Settle
  function drawOrbitalWordTitle(ctx, eyebrow, words, x, y, p, exitAlpha) {
    if (p <= 0.005 || exitAlpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = exitAlpha;

    // Eyebrow fades in with gentle horizontal tracking settle
    const ebP = easeOutExpo(clamp(p * 1.35, 0, 1));
    ctx.font = `600 13px ${FONT_MONO}`;
    ctx.fillStyle = C.cobalt;
    ctx.globalAlpha = exitAlpha * ebP;
    drawTrackedText(ctx, eyebrow, x, y - 56, lerp(6.5, 2.0, ebP), "left");

    // Headline words stagger horizontally from right to left (echoing globe rotation!)
    ctx.font = `700 48px ${FONT_SANS}`;
    ctx.fillStyle = C.ink;
    let curX = x;
    const spaceW = ctx.measureText(" ").width;

    for (let i = 0; i < words.length; i++) {
      const wp = easeOutExpo(clamp((p - i * 0.14) / 0.62, 0, 1));
      const word = words[i];
      const ww = measureTrackedWidth(ctx, word, -1.4);
      if (wp > 0.005) {
        ctx.save();
        ctx.globalAlpha = exitAlpha * clamp(wp * 1.4, 0, 1);
        const driftX = (1 - wp) * 46;
        const track = lerp(3.0, -1.4, wp);
        drawTrackedText(ctx, word, curX + driftX, y, track, "left");
        ctx.restore();
      }
      curX += ww + spaceW + 4;
    }
    ctx.restore();
  }

  // Style 3 (Act 3 — Architectural Horizon): Split-Shutter Curtain Parting from Datum Line
  function drawSplitShutterTitle(ctx, eyebrow, headline, x, y, p, exitAlpha) {
    if (p <= 0.005 || exitAlpha <= 0.005) return;
    const ep = easeOutExpo(clamp(p, 0, 1));
    ctx.save();
    ctx.globalAlpha = exitAlpha;

    // Architectural hairline rule extends first, then headline parts upward & eyebrow settles cleanly
    const ruleP = easeOutExpo(clamp(p * 1.6, 0, 1));
    ctx.font = `700 48px ${FONT_SANS}`;
    const hlW = measureTrackedWidth(ctx, headline, -1.4);

    // Subtle hairline datum above headline
    ctx.strokeStyle = C.lineStrong;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 48);
    ctx.lineTo(x + Math.min(hlW, 380) * ruleP, y - 48);
    ctx.stroke();

    // Eyebrow drops subtly from above the datum rule
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, y - 82, 560, 32);
    ctx.clip();
    ctx.font = `600 13px ${FONT_MONO}`;
    ctx.fillStyle = C.cobalt;
    ctx.globalAlpha = exitAlpha * clamp(ep * 1.5, 0, 1);
    drawTrackedText(ctx, eyebrow, x, y - 58 - (1 - ep) * 18, 2.0, "left");
    ctx.restore();

    // Headline splits cleanly from horizontal center-shutter mask
    const midY = y - 18;
    const openHalf = 36 * ep;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 8, midY - openHalf, hlW + 40, openHalf * 2);
    ctx.clip();
    ctx.font = `700 48px ${FONT_SANS}`;
    ctx.fillStyle = C.ink;
    ctx.globalAlpha = exitAlpha * clamp(ep * 1.35, 0, 1);
    drawTrackedText(ctx, headline, x, y, -1.4, "left");
    ctx.restore();
    ctx.restore();
  }

  // Style 4 (Act 4 — Pure Apple Keynote): Monumental Tracking-Settle + Soft Optical Scale-In
  function drawAppleKeynoteTitle(ctx, text, cx, y, p) {
    if (p <= 0.005) return;
    const ep = easeOutExpo(clamp(p, 0, 1));
    ctx.save();
    ctx.globalAlpha = clamp(ep * 1.35, 0, 1);
    const scale = lerp(1.038, 1.0, ep);
    const tracking = lerp(9.5, -3.2, ep);
    const dy = (1 - ep) * 18;

    ctx.translate(cx, y + dy);
    ctx.scale(scale, scale);
    ctx.font = `700 104px ${FONT_SANS}`;
    ctx.fillStyle = C.white;
    ctx.textBaseline = "alphabetic";
    drawTrackedText(ctx, text, 0, 0, tracking, "center");
    ctx.restore();
  }

  // Exact Supply Chain 2x2 brand mark from index.html
  function drawBrandMark(ctx, cx, cy, size, color, lineWidth, drawProg) {
    const s = size / 18;
    const p = drawProg === undefined ? 1 : clamp(drawProg, 0, 1);
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth / s;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const items = [
      { type: "rect", x: 1.5, y: 1.5, w: 6, h: 6, r: 1.6, delay: 0.0 },
      { type: "rect", x: 10.5, y: 1.5, w: 6, h: 6, r: 1.6, delay: 0.14 },
      { type: "rect", x: 1.5, y: 10.5, w: 6, h: 6, r: 1.6, delay: 0.28 },
      { type: "circle", x: 13.5, y: 13.5, r: 3, delay: 0.42 }
    ];

    for (const it of items) {
      const lp = easeSwiss(clamp((p - it.delay) / 0.58, 0, 1));
      if (lp <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha *= lp;
      const ox = it.type === "circle" ? it.x : it.x + it.w / 2;
      const oy = it.type === "circle" ? it.y : it.y + it.h / 2;
      ctx.translate(ox, oy);
      ctx.scale(0.68 + 0.32 * lp, 0.68 + 0.32 * lp);
      ctx.translate(-ox, -oy);
      if (it.type === "rect") {
        roundRectPath(ctx, it.x, it.y, it.w, it.h, it.r);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSwissGrid(ctx, alpha, lineColor) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = lineColor || C.line;
    ctx.lineWidth = 1;
    const marginX = 72;
    const usableW = W - marginX * 2;
    for (let i = 0; i <= 12; i++) {
      const x = Math.round(marginX + (usableW / 12) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 62); ctx.lineTo(x, H - 62); ctx.stroke();
    }
    const marginY = 72;
    const usableH = H - marginY * 2;
    for (let j = 0; j <= 6; j++) {
      const y = Math.round(marginY + (usableH / 6) * j) + 0.5;
      ctx.beginPath(); ctx.moveTo(marginX, y); ctx.lineTo(W - marginX, y); ctx.stroke();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Hero Object: THE COBALT BLUE PARCEL (144 × 116 · Pure visual design)
  // --------------------------------------------------------------------------
  function drawSideParcel(ctx, cx, bottomY, w, h, opts) {
    const o = opts || {};
    const sx = o.sx || 1;
    const sy = o.sy || 1;
    const rot = o.rot || 0;
    const isHero = o.hero !== false;
    const bodyCol = isHero ? C.cobalt : (o.color || C.paper3);
    const lightCol = isHero ? C.cobaltLight : C.paper2;
    const darkCol = isHero ? C.cobaltDark : C.paper4;
    const shadowAlpha = o.shadowAlpha !== undefined ? o.shadowAlpha : 0.16;

    ctx.save();
    if (shadowAlpha > 0) {
      ctx.fillStyle = `rgba(17, 17, 17, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, bottomY + 1, (w * sx) * 0.48, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, bottomY);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    const x = -w / 2;
    const y = -h;
    const depth = Math.max(8, w * 0.088);

    // Subtle 2.5D UPA side face
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.moveTo(x + w - 1, y);
    ctx.lineTo(x + w + depth, y + 5);
    ctx.lineTo(x + w + depth, y + h);
    ctx.lineTo(x + w - 1, y + h);
    ctx.closePath();
    ctx.fill();

    // Main front face
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x, y, w, h);

    // Top bevel highlight
    ctx.fillStyle = lightCol;
    ctx.fillRect(x, y, w, 6);

    // Swiss off-center white packing strap
    const tapeW = Math.max(10, w * 0.14);
    ctx.fillStyle = isHero ? "rgba(255, 255, 255, 0.92)" : "rgba(17, 17, 17, 0.12)";
    ctx.fillRect(x + w * 0.21, y, tapeW, h * 0.34);

    // Minimalist shipping label (pure graphic barcode + project mark SCW-01)
    const lblW = w * 0.42;
    const lblH = h * 0.31;
    const lblX = x + w * 0.48;
    const lblY = y + h * 0.52;
    ctx.fillStyle = isHero ? C.paper : "rgba(255,255,255,0.6)";
    ctx.fillRect(lblX, lblY, lblW, lblH);

    ctx.fillStyle = isHero ? C.ink : C.muted;
    const bars = [2, 1, 3, 1, 2, 1, 1, 3, 2];
    let bx = lblX + 5;
    const by = lblY + lblH * 0.56;
    const bh = lblH * 0.28;
    for (let i = 0; i < bars.length && bx < lblX + lblW - 7; i++) {
      ctx.fillRect(bx, by, bars[i] * (w / 140), bh);
      bx += (bars[i] + 2.1) * (w / 140);
    }

    if (isHero) {
      ctx.fillStyle = C.ink;
      ctx.font = `600 ${Math.max(8, Math.round(w * 0.08))}px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("SCW-01", lblX + 5, lblY + 4);
    }

    ctx.strokeStyle = isHero ? C.cobaltDark : "rgba(17, 17, 17, 0.2)";
    ctx.lineWidth = isHero ? 2 : 1.4;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // UPA Stylized Geometric Seagull & Mid-Century Clouds
  // --------------------------------------------------------------------------
  function drawUPASeagull(ctx, x, y, scale, heading, wingPhase, alpha) {
    if (alpha <= 0.01) return;
    const flap = Math.sin(wingPhase);
    const wingTipBack = -12 + flap * 10;
    const wingSpan = 32 - Math.abs(flap) * 4.5;
    const elbowFwd = 8 - flap * 3;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.scale(scale, scale);

    ctx.fillStyle = C.white;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.quadraticCurveTo(elbowFwd, -wingSpan * 0.45, wingTipBack, -wingSpan);
    ctx.lineTo(-3, -wingSpan * 0.36);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-3, wingSpan * 0.36);
    ctx.lineTo(wingTipBack, wingSpan);
    ctx.quadraticCurveTo(elbowFwd, wingSpan * 0.45, 15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(wingTipBack + 6, -wingSpan * 0.72);
    ctx.lineTo(wingTipBack, -wingSpan);
    ctx.lineTo(wingTipBack + 1, -wingSpan * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(wingTipBack + 6, wingSpan * 0.72);
    ctx.lineTo(wingTipBack, wingSpan);
    ctx.lineTo(wingTipBack + 1, wingSpan * 0.68);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = C.ochreWarm;
    ctx.beginPath();
    ctx.moveTo(14, -1.8); ctx.lineTo(21, 0); ctx.lineTo(14, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawUPACloud(ctx, x, y, scale, alpha, isForeground) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = isForeground ? "rgba(255, 255, 255, 0.86)" : C.white;
    ctx.strokeStyle = isForeground ? "rgba(17, 17, 17, 0.08)" : "rgba(17, 17, 17, 0.14)";
    ctx.lineWidth = isForeground ? 1.1 : 1.4;
    ctx.beginPath();
    ctx.moveTo(-68, 18);
    ctx.arc(-44, 2, 22, Math.PI * 0.5, Math.PI * 1.48);
    ctx.arc(-8, -12, 32, Math.PI * 1.05, Math.PI * 1.92);
    ctx.arc(34, 0, 22, Math.PI * 1.25, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // GLOBAL CAMERA BREATHING (Wide-then-Tight subtle cinematic lens scaling!)
  // --------------------------------------------------------------------------
  function getCameraScale(t) {
    // 1. Act 1 Landing Impact Push-in (1.00 -> 1.055 -> 1.00)
    const dropPush = smoothBump(t, 1.3, 1.85, 3.4) * 0.055;
    // 2. Act 2 Orbital Pullback at mid-voyage so the spinning planet feels vast (1.00 -> 0.96 -> 1.00)
    const globePull = -smoothBump(t, 12.6, 17.8, 23.4) * 0.04;
    // 3. Act 3 Arrival Push-in as carrier brakes smoothly at Pavilion (1.00 -> 1.045 -> 1.00)
    const arrivalPush = smoothBump(t, 28.4, 30.8, 34.0) * 0.045;
    // 4. Act 4 Pre-Unboxing tension breath right before flaps split open
    const unboxBreath = smoothBump(t, 35.6, 36.5, 37.6) * 0.04;
    return 1.0 + dropPush + globePull + arrivalPush + unboxBreath;
  }

  // --------------------------------------------------------------------------
  // ACT 2: BENDING HORIZON & SPINNING SWISS-UPA GLOBE (11.2s – 24.7s)
  // 100% Pure Cartographic Poetry — Zero telemetry/privacy/database labels!
  // --------------------------------------------------------------------------
  const GLOBE_R = 680;

  function traceBendingEarthPath(ctx, apexY, k) {
    if (k < 0.002) {
      ctx.beginPath();
      ctx.moveTo(0, apexY); ctx.lineTo(W, apexY); ctx.lineTo(W, H + 40); ctx.lineTo(0, H + 40);
      ctx.closePath();
      return;
    }
    const rEff = GLOBE_R / k;
    const cy = apexY + rEff;
    if (k >= 0.35) {
      ctx.beginPath();
      ctx.arc(CX, cy, rEff, 0, Math.PI * 2);
      ctx.closePath();
      return;
    }
    ctx.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const x = (W / steps) * i;
      const dx = x - CX;
      const inside = rEff * rEff - dx * dx;
      const y = inside > 0 ? cy - Math.sqrt(inside) : H + 60;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H + 60); ctx.lineTo(0, H + 60);
    ctx.closePath();
  }

  function traceBendingHorizonRim(ctx, apexY, k) {
    if (k < 0.002) {
      ctx.beginPath(); ctx.moveTo(72, apexY); ctx.lineTo(W - 72, apexY);
      return;
    }
    const rEff = GLOBE_R / k;
    const cy = apexY + rEff;
    if (k >= 0.35) {
      const halfSpan = Math.acos(clamp((cy - (H + 20)) / rEff, -1, 1));
      ctx.beginPath();
      ctx.arc(CX, cy, rEff, -Math.PI / 2 - halfSpan, -Math.PI / 2 + halfSpan);
      return;
    }
    ctx.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const x = lerp(72, W - 72, i / steps);
      const dx = x - CX;
      const inside = rEff * rEff - dx * dx;
      const y = inside > 0 ? cy - Math.sqrt(inside) : H + 40;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }

  // Pure stylized UPA continents (no database/entity text!)
  const GLOBE_CONTINENTS = [
    {
      baseAngle: -0.04,
      pts: [
        [-0.36, 1.02], [-0.26, 0.96], [-0.14, 1.01], [0.06, 1.01], [0.16, 0.94],
        [0.14, 0.72], [0.02, 0.62], [-0.14, 0.66], [-0.28, 0.58], [-0.40, 0.78]
      ],
      shadePts: [[-0.22, 0.88], [-0.04, 0.90], [0.04, 0.76], [-0.16, 0.74]]
    },
    {
      baseAngle: 1.02,
      pts: [[-0.14, 1.01], [0.00, 1.01], [0.13, 1.01], [0.10, 0.86], [-0.02, 0.82], [-0.12, 0.89]],
      shadePts: [[-0.06, 0.94], [0.05, 0.94], [0.02, 0.87], [-0.05, 0.89]]
    },
    {
      baseAngle: 0.56,
      pts: [[-0.20, 0.68], [-0.04, 0.72], [0.16, 0.65], [0.22, 0.48], [0.02, 0.44], [-0.18, 0.50]],
      shadePts: []
    },
    {
      baseAngle: 2.02,
      pts: [
        [-0.18, 1.01], [0.00, 1.01], [0.24, 1.02], [0.42, 1.02],
        [0.36, 0.70], [0.18, 0.62], [-0.02, 0.68], [-0.16, 0.78]
      ],
      shadePts: [[-0.08, 0.90], [0.14, 0.92], [0.20, 0.76], [-0.04, 0.78]]
    },
    {
      baseAngle: 1.56,
      pts: [[-0.16, 0.70], [0.06, 0.74], [0.18, 0.62], [0.08, 0.48], [-0.12, 0.52]],
      shadePts: []
    }
  ];

  function drawRadialLandmark(ctx, centerX, centerY, r, screenAngle, type, alpha) {
    if (alpha <= 0.01) return;
    if (screenAngle < -Math.PI * 0.95 || screenAngle > -Math.PI * 0.05) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(centerX + Math.cos(screenAngle) * r, centerY + Math.sin(screenAngle) * r);
    ctx.rotate(screenAngle + Math.PI / 2);

    if (type === "factory") {
      ctx.fillStyle = C.ink2;
      ctx.beginPath();
      ctx.moveTo(-42, 2); ctx.lineTo(-42, -26); ctx.lineTo(-14, -40); ctx.lineTo(-14, -24);
      ctx.lineTo(14, -38); ctx.lineTo(14, -22); ctx.lineTo(36, -22); ctx.lineTo(36, 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.ochre;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(46, 0); ctx.lineTo(46, -42); ctx.lineTo(74, -42); ctx.stroke();
    } else if (type === "ship") {
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.moveTo(-36, 2); ctx.lineTo(-42, -11); ctx.lineTo(42, -11); ctx.lineTo(32, 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.ochre;  ctx.fillRect(-26, -21, 14, 10);
      ctx.fillStyle = C.cobalt; ctx.fillRect(-10, -23, 14, 12);
      ctx.fillStyle = C.paper;  ctx.fillRect(6, -21, 14, 10);
      ctx.fillStyle = C.white;  ctx.fillRect(-36, -27, 9, 16);
      ctx.strokeStyle = C.white;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-48, 1); ctx.quadraticCurveTo(0, -4, 48, 1); ctx.stroke();
    } else if (type === "lighthouse") {
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.moveTo(-10, 2); ctx.lineTo(-6, -46); ctx.lineTo(6, -46); ctx.lineTo(10, 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = C.danger;
      ctx.fillRect(-8, -32, 16, 10);
      ctx.fillRect(-9, -12, 18, 9);
      ctx.fillStyle = C.ink;
      ctx.fillRect(-8, -50, 16, 5);
      ctx.fillStyle = "rgba(251, 191, 36, 0.34)";
      ctx.beginPath();
      ctx.moveTo(0, -48); ctx.lineTo(-56, -64); ctx.lineTo(-56, -32); ctx.closePath();
      ctx.moveTo(0, -48); ctx.lineTo(56, -64); ctx.lineTo(56, -32); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath(); ctx.arc(0, -48, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === "city") {
      const blocks = [
        [-48, 28, C.ink2], [-28, 46, C.cobalt], [-6, 36, C.paper3], [16, 54, C.ink2], [38, 32, C.sage]
      ];
      for (const [bx, bh, col] of blocks) {
        ctx.fillStyle = col;
        ctx.fillRect(bx, -bh, 18, bh + 2);
      }
    }
    ctx.restore();
  }

  function drawGlobeScene(ctx, t) {
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);

    drawSwissGrid(ctx, 0.48, C.line);

    const bendIn = easeInOutCubic(prog(t, 11.2, 12.7));
    const bendOut = 1 - easeInOutCubic(prog(t, 23.1, 24.6));
    const k = bendIn * bendOut;
    const globeAlpha = easeOutCubic(prog(t, 11.3, 12.2)) * (1 - easeInCubic(prog(t, 23.8, 24.6)));

    const spinP = easeInOutCubic(prog(t, 11.5, 24.3));
    const spinAngle = lerp(-0.04, 2.02, spinP);

    const rEff = k > 0.002 ? GLOBE_R / k : 999999;
    const centerY = APEX_Y + rEff;

    // 1. Minimalist Swiss Orbital Arc, Tiny Jet & Mid-Background UPA Clouds
    if (k > 0.25) {
      const orbitA = easeSwiss(prog(k, 0.25, 0.95));
      ctx.save();
      ctx.globalAlpha = orbitA;

      // Delicate Swiss compass hairline arc (pure graphic rhythm, no data text)
      const degR = rEff + 52;
      const halfSpan = 0.68 * k;
      ctx.strokeStyle = C.lineStrong;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(CX, centerY, degR, -Math.PI / 2 - halfSpan, -Math.PI / 2 + halfSpan);
      ctx.stroke();

      const degStep = 0.085;
      for (let i = -14; i <= 34; i++) {
        const a = -Math.PI / 2 + i * degStep - spinAngle;
        if (a < -Math.PI / 2 - halfSpan || a > -Math.PI / 2 + halfSpan) continue;
        const major = i % 4 === 0;
        const r1 = degR - (major ? 9 : 4);
        const r2 = degR + (major ? 9 : 4);
        ctx.strokeStyle = major ? C.ink : C.muted2;
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(a) * r1, centerY + Math.sin(a) * r1);
        ctx.lineTo(CX + Math.cos(a) * r2, centerY + Math.sin(a) * r2);
        ctx.stroke();
      }

      // Delicate high-altitude flight contrail arc & miniature UPA jet
      const arcR = rEff + 126;
      ctx.strokeStyle = "rgba(0, 71, 171, 0.22)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 9]);
      ctx.lineDashOffset = spinAngle * 380;
      ctx.beginPath();
      ctx.arc(CX, centerY, arcR, -Math.PI / 2 - 0.56, -Math.PI / 2 + 0.56);
      ctx.stroke();
      ctx.setLineDash([]);

      const jetAngle = -Math.PI / 2 + lerp(0.52, -0.52, prog(t, 13.0, 22.8));
      if (t >= 13.0 && t <= 22.8) {
        const jFade = Math.min(prog(t, 13.0, 13.8), 1 - prog(t, 22.0, 22.8));
        ctx.save();
        ctx.globalAlpha = orbitA * jFade;
        ctx.translate(CX + Math.cos(jetAngle) * arcR, centerY + Math.sin(jetAngle) * arcR);
        ctx.rotate(jetAngle + Math.PI / 2);
        ctx.fillStyle = C.cobalt;
        ctx.beginPath();
        ctx.moveTo(-16, 0); ctx.lineTo(14, -4); ctx.lineTo(16, 0); ctx.lineTo(14, 4);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, -1); ctx.lineTo(6, -15); ctx.lineTo(10, -15); ctx.lineTo(6, -1);
        ctx.moveTo(-2, 1);  ctx.lineTo(6, 15);  ctx.lineTo(10, 15);  ctx.lineTo(6, 1);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Mid-ground UPA clouds behind the planet & blue box
      const bgClouds = [
        { x0: 2020, y: 265, sc: 0.98, spd: 110 },
        { x0: 1480, y: 375, sc: 0.74, spd: 82  },
        { x0: 2420, y: 315, sc: 0.88, spd: 122 },
        { x0: 1140, y: 228, sc: 0.64, spd: 68  }
      ];
      for (const cl of bgClouds) {
        drawUPACloud(ctx, cl.x0 - (t - 11.4) * cl.spd, cl.y, cl.sc, orbitA * 0.9, false);
      }
      ctx.restore();
    }

    // 2. Radial UPA Landmarks around the spinning planet rim
    if (k > 0.35) {
      const lmAlpha = easeSwiss(prog(k, 0.35, 0.95));
      drawRadialLandmark(ctx, CX, centerY, rEff - 2, -Math.PI / 2 - 0.12 - spinAngle, "factory", lmAlpha);
      drawRadialLandmark(ctx, CX, centerY, rEff - 2, -Math.PI / 2 + 0.52 - spinAngle, "ship", lmAlpha);
      drawRadialLandmark(ctx, CX, centerY, rEff - 2, -Math.PI / 2 + 1.02 - spinAngle, "lighthouse", lmAlpha);
      drawRadialLandmark(ctx, CX, centerY, rEff - 2, -Math.PI / 2 + 1.54 - spinAngle, "ship", lmAlpha);
      drawRadialLandmark(ctx, CX, centerY, rEff - 2, -Math.PI / 2 + 2.04 - spinAngle, "city", lmAlpha);
    }

    // 3. THE SPINNING SWISS-UPA GLOBE BODY
    ctx.save();
    traceBendingEarthPath(ctx, APEX_Y, k);
    ctx.clip();

    ctx.fillStyle = C.globeSea;
    ctx.fillRect(0, APEX_Y - 10, W, H - APEX_Y + 60);

    if (k > 0.15) {
      ctx.fillStyle = C.globeSeaMid;
      ctx.beginPath(); ctx.arc(CX, centerY, rEff * 0.86, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = C.globeSeaRing;
      ctx.beginPath(); ctx.arc(CX, centerY, rEff * 0.66, 0, Math.PI * 2); ctx.fill();

      // Rotating Swiss cartographic graticule
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1.25;
      for (let m = 0; m < 24; m++) {
        const a = (m / 24) * Math.PI * 2 - spinAngle;
        ctx.beginPath();
        ctx.moveTo(CX, centerY);
        ctx.lineTo(CX + Math.cos(a) * rEff, centerY + Math.sin(a) * rEff);
        ctx.stroke();
      }
      for (const frac of [0.88, 0.74, 0.58]) {
        ctx.beginPath(); ctx.arc(CX, centerY, rEff * frac, 0, Math.PI * 2); ctx.stroke();
      }

      // Clean geometric paper-white continents rotating across ocean
      for (const cont of GLOBE_CONTINENTS) {
        const baseA = -Math.PI / 2 + cont.baseAngle - spinAngle;
        if (baseA < -Math.PI * 1.25 || baseA > Math.PI * 0.25) continue;

        ctx.fillStyle = C.land;
        ctx.beginPath();
        for (let i = 0; i < cont.pts.length; i++) {
          const [da, radFrac] = cont.pts[i];
          const a = baseA + da;
          const pr = rEff * radFrac;
          const px = CX + Math.cos(a) * pr;
          const py = centerY + Math.sin(a) * pr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        if (cont.shadePts.length > 0) {
          ctx.fillStyle = C.landShade;
          ctx.beginPath();
          for (let i = 0; i < cont.shadePts.length; i++) {
            const [da, radFrac] = cont.shadePts[i];
            const a = baseA + da;
            const pr = rEff * radFrac;
            const px = CX + Math.cos(a) * pr;
            const py = centerY + Math.sin(a) * pr;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }

        ctx.strokeStyle = "rgba(17, 17, 17, 0.24)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Animated white UPA wave chevrons on the open ocean sectors
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 2;
      const oceanAngles = [0.30, 0.44, 0.64, 0.78, 1.24, 1.38, 1.56, 1.70];
      for (let i = 0; i < oceanAngles.length; i++) {
        const a = -Math.PI / 2 + oceanAngles[i] - spinAngle;
        const wr = rEff * (i % 2 === 0 ? 0.91 : 0.79);
        if (a < -Math.PI * 0.95 || a > -Math.PI * 0.05) continue;
        ctx.save();
        ctx.translate(CX + Math.cos(a) * wr, centerY + Math.sin(a) * wr);
        ctx.rotate(a + Math.PI / 2);
        const bob = Math.sin(t * 3.5 + i) * 2.5;
        ctx.beginPath();
        ctx.moveTo(-18, bob); ctx.lineTo(-6, -5 + bob); ctx.lineTo(6, bob); ctx.lineTo(18, -5 + bob);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();

    // Horizon rim outline + Cobalt apex contact highlight
    ctx.save();
    ctx.globalAlpha = globeAlpha;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.6;
    traceBendingHorizonRim(ctx, APEX_Y, k);
    ctx.stroke();

    if (k > 0.3) {
      ctx.strokeStyle = C.cobalt;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, centerY, rEff, -Math.PI / 2 - 0.14 * k, -Math.PI / 2 + 0.14 * k);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Mid-sky UPA White Seagulls
    const bgGulls = [
      { t0: 13.4, dur: 4.8, x0: 1960, y0: 470, x1: 120, y1: 180, sc: 0.90, ph: 0.0, freq: 5.8 },
      { t0: 13.9, dur: 5.0, x0: 2040, y0: 540, x1: 240, y1: 240, sc: 0.72, ph: 1.7, freq: 6.3 },
      { t0: 14.5, dur: 4.6, x0: 1920, y0: 410, x1: 60,  y1: 140, sc: 0.78, ph: 3.1, freq: 5.5 },
      { t0: 18.8, dur: 4.5, x0: 1980, y0: 510, x1: 180, y1: 190, sc: 0.84, ph: 0.9, freq: 5.9 }
    ];
    for (const g of bgGulls) {
      if (t < g.t0 || t > g.t0 + g.dur) continue;
      const gp = (t - g.t0) / g.dur;
      const gx = lerp(g.x0, g.x1, gp);
      const gy = lerp(g.y0, g.y1, gp) + Math.sin(gp * Math.PI * 2.5) * 18;
      const heading = Math.atan2(g.y1 - g.y0, g.x1 - g.x0);
      const fade = Math.min(prog(gp, 0, 0.12), 1 - prog(gp, 0.88, 1)) * globeAlpha;
      drawUPASeagull(ctx, gx, gy, g.sc, heading, t * g.freq + g.ph, fade);
    }

    // 5. Kinetic Typography Style 2 (Staggered Orbital Word Glide)
    const h2Out = 1 - easeInCubic(prog(t, 22.9, 23.7));
    drawOrbitalWordTitle(
      ctx,
      "02 / GLOBAL TRANSIT",
      ["ACROSS", "EVERY", "MERIDIAN."],
      96, 194,
      prog(t, 12.1, 13.5),
      h2Out
    );

    // 6. CENTER-LOCKED HERO COBALT BLUE PARCEL RIDING THE PLANET APEX
    const bounceEnv = easeOutCubic(prog(t, 12.2, 13.0)) * (1 - easeInCubic(prog(t, 23.0, 23.8)));
    const bobY = -Math.abs(Math.sin(t * 5.2)) * 5.5 * bounceEnv;
    const tilt = Math.sin(t * 2.6) * 0.022 * bounceEnv;

    drawSideParcel(ctx, CX, APEX_Y + bobY, PARCEL_W, PARCEL_H, {
      rot: tilt,
      hero: true,
      shadowAlpha: 0.22
    });

    // Clean minimalist optical corner framing (no data text)
    const retA = easeOutCubic(prog(t, 12.3, 13.0)) * (1 - easeInCubic(prog(t, 23.2, 24.0)));
    if (retA > 0.01) {
      drawCornerBrackets(ctx, CX - 93, CY - 76, 186, 152, 14, C.cobalt, 1.8, retA * 0.72);
    }

    // 7. FOREGROUND DEPTH OCCLUSION — Oversized fast clouds & close gull sweeping IN FRONT of globe & box!
    if (k > 0.35) {
      const fgA = easeSwiss(prog(k, 0.35, 0.95));
      // Large semi-translucent foreground cloud passing right across the lower-mid lens plane (~15.5s - 18.8s)
      const fgCloud1X = 2350 - (t - 14.5) * 440;
      if (fgCloud1X > -320 && fgCloud1X < W + 320) {
        drawUPACloud(ctx, fgCloud1X, 680, 2.25, fgA * 0.62, true);
      }
      // Second high-speed foreground cloud skimming upper-right sky (~19.2s - 22.8s)
      const fgCloud2X = 2400 - (t - 18.4) * 510;
      if (fgCloud2X > -320 && fgCloud2X < W + 320) {
        drawUPACloud(ctx, fgCloud2X, 465, 1.9, fgA * 0.52, true);
      }
      // Close foreground UPA seagull gliding dramatically right in front of the lens!
      if (t >= 19.6 && t <= 22.6) {
        const gp = prog(t, 19.6, 22.6);
        const gx = lerp(2060, -140, gp);
        const gy = lerp(610, 320, gp) + Math.sin(gp * Math.PI * 2) * 14;
        const heading = Math.atan2(320 - 610, -140 - 2060);
        const fade = Math.min(prog(gp, 0, 0.1), 1 - prog(gp, 0.9, 1)) * fgA;
        drawUPASeagull(ctx, gx, gy, 1.38, heading, t * 5.2 + 0.6, fade);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Minimalist Swiss Editorial Frame (Purely visual — zero data/dates)
  // --------------------------------------------------------------------------
  function getActMeta(t) {
    if (t < 11.8) return { code: "01 / LINE", cam: "SIDE 00°" };
    if (t < 24.4) return { code: "02 / GLOBE", cam: "ORBITAL" };
    if (t < 35.0) return { code: "03 / CITY", cam: "HORIZON" };
    return { code: "04 / FINALE", cam: "ORIGIN" };
  }

  function drawGlobalHUD(ctx, t) {
    const enterA = easeOutCubic(prog(t, 0.15, 0.85));
    const exitA = 1 - easeInCubic(prog(t, 34.4, 35.6));
    const alpha = enterA * exitA;
    if (alpha <= 0.005) return;

    const meta = getActMeta(t);
    const inGlobe = t >= 12.0 && t <= 24.0;

    ctx.save();
    ctx.globalAlpha = alpha;

    drawCrosshair(ctx, 42, 42, 7, C.ink, 0.52);
    drawCrosshair(ctx, W - 42, 42, 7, C.ink, 0.52);
    drawCrosshair(ctx, 42, H - 42, 7, C.ink, 0.52);
    drawCrosshair(ctx, W - 42, H - 42, 7, C.ink, 0.52);

    ctx.strokeStyle = C.lineStrong;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(72, 62); ctx.lineTo(W - 72, 62); ctx.stroke();

    drawBrandMark(ctx, 84, 38, 17, C.cobalt, 1.8, 1);
    ctx.fillStyle = C.ink;
    ctx.font = `600 12.5px ${FONT_MONO}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("SCW // 01", 104, 39);

    ctx.fillStyle = C.muted;
    ctx.font = `500 12px ${FONT_MONO}`;
    ctx.fillText(`·   ${meta.code}`, 194, 39);

    ctx.textAlign = "right";
    ctx.fillStyle = C.muted;
    ctx.fillText(meta.cam, W - 72, 39);

    const bRule = inGlobe ? "rgba(255, 255, 255, 0.24)" : C.lineStrong;
    const bInk = inGlobe ? "rgba(255, 255, 255, 0.72)" : C.muted;
    const bBar = inGlobe ? C.white : C.cobalt;

    ctx.strokeStyle = bRule;
    ctx.beginPath(); ctx.moveTo(72, H - 62); ctx.lineTo(W - 72, H - 62); ctx.stroke();

    const rulerW = W - 144;
    for (let i = 0; i <= 44; i++) {
      const rx = 72 + (rulerW / 44) * i;
      const major = i % 4 === 0;
      ctx.beginPath();
      ctx.moveTo(rx, H - 62);
      ctx.lineTo(rx, H - (major ? 53 : 57));
      ctx.stroke();
    }

    const pRatio = clamp(t / 35.6, 0, 1);
    ctx.strokeStyle = bBar;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(72, H - 62);
    ctx.lineTo(72 + rulerW * pRatio, H - 62);
    ctx.stroke();

    ctx.fillStyle = bInk;
    ctx.font = `500 11px ${FONT_MONO}`;
    ctx.textAlign = "left";
    ctx.fillText("SUPPLY CHAIN WORKBENCH", 72, H - 34);
    ctx.textAlign = "right";
    ctx.fillText(`${t.toFixed(1).padStart(4, "0")}S`, W - 72, H - 34);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT 1: CENTER-LOCKED PRODUCTION LINE — SIDE VIEW (0.0s – 12.2s)
  // Pure Industrial UPA Storytelling + Foreground I-Beam Depth Occlusion
  // --------------------------------------------------------------------------
  function drawProductionScene(ctx, t, fadeOutOverride) {
    const fade = fadeOutOverride !== undefined ? fadeOutOverride : 1;
    if (fade <= 0.005) return;

    ctx.save();
    ctx.globalAlpha = fade;

    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);

    const gridA = easeOutCubic(prog(t, 0.0, 0.8)) * 0.65;
    drawSwissGrid(ctx, gridA, C.line);

    const beltY = APEX_Y; // 598
    const beltH = 44;
    const worldX = smoothScroll(t, 1.85, 0.9, 310);

    // 1. Parallax UPA Factory Architecture scrolling right-to-left
    const bgIn = easeSwiss(prog(t, 0.3, 1.3));
    if (bgIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = fade * bgIn;
      ctx.beginPath();
      ctx.rect(72, 110, W - 144, beltY + 140);
      ctx.clip();

      const p1 = (worldX * 0.28) % 440;
      ctx.fillStyle = "rgba(232, 232, 224, 0.84)";
      ctx.beginPath();
      ctx.moveTo(72, beltY + 140);
      for (let i = -1; i < 6; i++) {
        const sx = 72 + i * 440 - p1;
        ctx.lineTo(sx, 386);
        ctx.lineTo(sx + 280, 266);
        ctx.lineTo(sx + 280, 386);
      }
      ctx.lineTo(W - 72, 386);
      ctx.lineTo(W - 72, beltY + 140);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
      for (let i = -1; i < 6; i++) {
        const wx = 72 + i * 440 - p1 + 26;
        ctx.fillRect(wx, 418, 190, 14);
        ctx.fillRect(wx, 442, 130, 14);
      }

      const chimX = ((1760 - worldX * 0.16) % (W + 320) + (W + 320)) % (W + 320) - 120;
      ctx.fillStyle = C.paper3;
      ctx.fillRect(chimX, 200, 40, 240);
      ctx.fillStyle = C.ink2;
      ctx.fillRect(chimX - 4, 200, 48, 9);
      for (let k = 0; k < 4; k++) {
        const sp = ((t * 0.55 + k * 0.25) % 1);
        ctx.fillStyle = `rgba(218, 218, 210, ${(1 - sp) * 0.72})`;
        ctx.beginPath();
        ctx.arc(chimX + 20 - sp * 110, 184 - sp * 84, 10 + sp * 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Kinetic Typography Style 1: Optical Wireframe Scan-Wipe Reveal
    const titleOut = 1 - easeInCubic(prog(t, 10.7, 11.5));
    drawScanWipeTitle(ctx, "01 / PRODUCTION LINE", "FROM THE LINE.", 96, 194, prog(t, 0.3, 1.35), fade * titleOut);

    // 3. Conveyor Belt Assembly (Clean industrial floor — zero data curves underneath!)
    const convIn = easeSwiss(prog(t, 0.25, 1.1));
    const convLeft = lerp(-W, 72, convIn);
    const convRight = convLeft + (W - 144);

    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, beltY + 132);
    ctx.lineTo(72 + (W - 144) * convIn, beltY + 132);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(72, beltY + beltH, W - 144, 100);
    ctx.clip();
    const legSpacing = 360;
    const legOffset = worldX % legSpacing;
    for (let sx = 72 - legOffset; sx < W - 40; sx += legSpacing) {
      if (sx > convRight - 20 || sx < convLeft + 20) continue;
      ctx.fillStyle = C.ink2;
      ctx.fillRect(sx - 8, beltY + beltH, 16, 88);
      ctx.fillStyle = C.muted2;
      ctx.fillRect(sx - 22, beltY + 124, 44, 8);
    }
    ctx.restore();

    ctx.fillStyle = C.hudDark;
    roundRectPath(ctx, convLeft, beltY, W - 144, beltH, 22);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.44)";
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 16]);
    ctx.lineDashOffset = worldX * 0.35;
    ctx.beginPath();
    ctx.moveTo(convLeft + 24, beltY + 6);
    ctx.lineTo(convRight - 24, beltY + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    roundRectPath(ctx, convLeft + 18, beltY + 4, W - 180, beltH - 8, 18);
    ctx.clip();
    const rSpacing = 74;
    const rOffset = worldX % rSpacing;
    const rAngle = worldX / 11;
    for (let rx = convLeft + 24 - rOffset; rx < convRight + 40; rx += rSpacing) {
      const ry = beltY + beltH / 2;
      ctx.strokeStyle = "rgba(244, 244, 241, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(rx, ry, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx - Math.cos(rAngle) * 8, ry - Math.sin(rAngle) * 8);
      ctx.lineTo(rx + Math.cos(rAngle) * 8, ry + Math.sin(rAngle) * 8);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // 4. Companion Muted Paper Cartons
    if (t >= 1.75) {
      const compA = easeOutCubic(prog(t, 1.75, 2.4)) * (1 - easeInCubic(prog(t, 10.6, 11.4)));
      if (compA > 0.01) {
        ctx.save();
        ctx.globalAlpha = fade * compA;
        ctx.beginPath();
        ctx.rect(72, 340, W - 144, beltY - 330);
        ctx.clip();
        const drift = Math.sin(t * 1.4) * 2;
        drawSideParcel(ctx, CX + 430 + drift, beltY, 108, 88, { hero: false, color: C.paper3, shadowAlpha: 0.1 });
        drawSideParcel(ctx, CX - 430 - drift, beltY, 114, 92, { hero: false, color: "#E2E2D9", shadowAlpha: 0.1 });
        ctx.restore();
      }
    }

    // 5. Overhead UPA Feeder Arm gliding past center around t = 4.4s
    const armScreenX = CX + (660 - worldX);
    if (armScreenX > 120 && armScreenX < W - 120) {
      const proximity = clamp(1 - Math.abs(armScreenX - CX) / 260, 0, 1);
      const headY = lerp(230, 395, easeSwiss(proximity));
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(armScreenX, 62); ctx.lineTo(armScreenX, headY); ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.fillRect(armScreenX - 20, headY - 6, 40, 12);
      if (armScreenX > CX - 20 && armScreenX < CX + 170) {
        const dropP = prog(CX + 170 - armScreenX, 0, 170);
        const cy = lerp(headY + 12, beltY - PARCEL_H, dropP * dropP);
        ctx.fillStyle = C.cobalt;
        ctx.fillRect(armScreenX - 10, cy - 8, 20, 16);
      }
      ctx.restore();
    }

    // 6. Clean Architectural Factory Light Portal Arch gliding past center around t = 7.7s (Pure visual, no data tags!)
    const gateX = CX + (1680 - worldX);
    if (gateX > -120 && gateX < W + 120) {
      const passed = gateX <= CX + 10;
      ctx.save();
      ctx.fillStyle = C.hudDark;
      ctx.fillRect(gateX - 96, 376, 12, beltY - 376);
      ctx.fillRect(gateX + 84, 376, 12, beltY - 376);
      ctx.fillRect(gateX - 104, 362, 208, 18);

      // Subtle architectural light strip
      ctx.fillStyle = passed ? C.cobaltLight : C.ochreWarm;
      ctx.fillRect(gateX - 96, 366, 192, 8);

      // Soft warm light curtain when hero passes through the arch
      if (Math.abs(gateX - CX) < 130) {
        ctx.fillStyle = "rgba(0, 71, 171, 0.08)";
        ctx.fillRect(gateX - 84, 380, 168, beltY - 380);
      }
      ctx.restore();
    }

    // 7. HERO COBALT BLUE PARCEL dropping to exact (960, 540)
    let parcelBottomY = beltY;
    let sx = 1;
    let sy = 1;

    if (t < 0.9) {
      parcelBottomY = -170;
    } else if (t < 1.5) {
      const dp = prog(t, 0.9, 1.5);
      parcelBottomY = lerp(-140, beltY, dp * dp);
      sx = lerp(0.93, 0.89, dp);
      sy = lerp(1.07, 1.13, dp);
    } else if (t < 2.1) {
      const bp = prog(t, 1.5, 2.1);
      const decay = Math.exp(-bp * 6.8);
      const osc = Math.cos(bp * Math.PI * 3.5);
      sx = 1 + 0.25 * decay * osc;
      sy = 1 - 0.22 * decay * osc;
      parcelBottomY = beltY - Math.max(0, -osc) * 14 * decay;
    }

    if (t >= 1.5 && t <= 2.4) {
      const ip = prog(t, 1.5, 2.4);
      const eip = easeOutCubic(ip);
      ctx.save();
      ctx.globalAlpha = fade * (1 - ip);
      ctx.strokeStyle = C.cobalt;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(CX - 76 - eip * 72, beltY - 2); ctx.lineTo(CX - 76 - eip * 32, beltY - 2);
      ctx.moveTo(CX + 76 + eip * 32, beltY - 2); ctx.lineTo(CX + 76 + eip * 72, beltY - 2);
      ctx.stroke();

      for (const pf of [
        { dx: -84, dy: -18, r: 9 }, { dx: -54, dy: -32, r: 6 },
        { dx: 84, dy: -17, r: 9 },  { dx: 56, dy: -30, r: 5 }
      ]) {
        ctx.fillStyle = C.cobaltSoft;
        ctx.strokeStyle = C.cobalt;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(CX + pf.dx * (0.7 + eip * 0.72), beltY + pf.dy * (0.4 + eip * 0.9), pf.r * (1 - ip * 0.5), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    if (fadeOutOverride === undefined) {
      drawSideParcel(ctx, CX, parcelBottomY, PARCEL_W, PARCEL_H, {
        sx, sy,
        hero: true,
        shadowAlpha: t < 1.5 ? 0 : 0.18
      });

      const retA = easeOutCubic(prog(t, 1.85, 2.45)) * titleOut;
      if (retA > 0.01) {
        drawCornerBrackets(ctx, CX - 93, CY - 76, 186, 152, 14, C.cobalt, 1.8, retA * 0.72);
      }
    }

    // 8. FOREGROUND DEPTH OCCLUSION — Fast architectural steel I-beams passing IN FRONT of conveyor!
    if (t >= 2.2 && t <= 11.4) {
      const fgAlpha = easeOutCubic(prog(t, 2.2, 2.8)) * (1 - easeInCubic(prog(t, 10.6, 11.4))) * fade;
      const fgSpeed = 1.75; // faster parallax = closer to camera lens!
      const fgStride = 1580;
      ctx.save();
      ctx.globalAlpha = fgAlpha;
      for (let i = 0; i < 3; i++) {
        const fx = 2040 + i * fgStride - worldX * fgSpeed;
        if (fx < -120 || fx > W + 120) continue;
        // Soft silhouette architectural pillar sweeping swiftly right across the foreground plane
        ctx.fillStyle = "rgba(17, 17, 17, 0.11)";
        ctx.fillRect(fx, 62, 54, H - 124);
        ctx.fillStyle = "rgba(17, 17, 17, 0.06)";
        ctx.fillRect(fx + 54, 62, 14, H - 124);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // ACT 3: CENTER-LOCKED DESTINATION CITY — HORIZON ELEVATION (23.8s – 35.8s)
  // Pure Bauhaus City + Clean 2-Wheel Flatbed Carrier + Foreground Streetlamps
  // --------------------------------------------------------------------------
  function drawCityScene(ctx, t, skipParcel) {
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);

    const exitCity = 1 - easeInCubic(prog(t, 34.2, 35.6));
    drawSwissGrid(ctx, 0.52 * exitCity, C.line);

    const parcelBottomY = APEX_Y;       // 598
    const groundY = parcelBottomY + 38; // 636

    const extrude = easeSwiss(prog(t, 24.4, 25.8)) * exitCity;
    const travelP = easeOutCubic(prog(t, 24.2, 30.2));
    const cityScroll = lerp(0, 1360, travelP);

    // 1. Far Parallax Layer: Warm UPA Sun Disc & Arched Suspension Bridge
    if (extrude > 0.01) {
      ctx.save();
      ctx.globalAlpha = extrude;
      ctx.beginPath();
      ctx.rect(72, 62, W - 144, groundY - 62);
      ctx.clip();

      ctx.fillStyle = "#E7E3D7";
      ctx.beginPath();
      ctx.arc(1660 - cityScroll * 0.12, 232, 84, 0, Math.PI * 2);
      ctx.fill();

      const brOff = 180 - cityScroll * 0.25;
      ctx.strokeStyle = C.lineStrong;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(brOff, groundY - 108);
      ctx.quadraticCurveTo(brOff + 380, groundY - 290, brOff + 760, groundY - 108);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      for (let bx = 80; bx <= 680; bx += 46) {
        const u = bx / 760;
        const archY = groundY - 108 - Math.sin(u * Math.PI) * 92;
        ctx.beginPath(); ctx.moveTo(brOff + bx, archY); ctx.lineTo(brOff + bx, groundY - 108); ctx.stroke();
      }
      ctx.restore();
    }

    // 2. UPA Bauhaus City Skyline scrolling right-to-left until Arrival Pavilion aligns at CX = 960
    const cityTowers = [
      { wx: 180,  w: 130, h: 240, col: C.paper2, win: true,  roof: "flat"  },
      { wx: 340,  w: 108, h: 330, col: C.paper3, win: true,  roof: "angle" },
      { wx: 490,  w: 150, h: 210, col: C.paper2, win: false, roof: "flat"  },
      { wx: 680,  w: 136, h: 375, col: "#DCDCD2",win: true,  roof: "spire" },
      { wx: 860,  w: 124, h: 280, col: C.paper2, win: true,  roof: "step"  },
      { wx: 1040, w: 148, h: 340, col: C.paper3, win: true,  roof: "angle" },
      { wx: 1230, w: 118, h: 250, col: C.paper2, win: true,  roof: "flat"  },
      { wx: 1410, w: 156, h: 390, col: "#D4D4CA",win: true,  roof: "flat"  },
      { wx: 1620, w: 128, h: 290, col: C.paper2, win: true,  roof: "step"  },
      { wx: 1800, w: 144, h: 365, col: C.paper3, win: true,  roof: "spire" },
      { wx: 1990, w: 130, h: 260, col: C.paper2, win: true,  roof: "flat"  },
      // Architectural Arrival Pavilion centered at wx = 2320
      { wx: 2178, w: 284, h: 254, col: C.white,  win: false, roof: "pavilion" },
      { wx: 2510, w: 140, h: 330, col: C.paper3, win: true,  roof: "angle" },
      { wx: 2690, w: 152, h: 410, col: "#D4D4CA",win: true,  roof: "flat"  },
      { wx: 2880, w: 120, h: 270, col: C.paper2, win: true,  roof: "step"  },
      { wx: 3040, w: 144, h: 350, col: C.paper3, win: true,  roof: "flat"  }
    ];

    ctx.save();
    ctx.beginPath();
    ctx.rect(72, 62, W - 144, groundY - 60);
    ctx.clip();

    for (let i = 0; i < cityTowers.length; i++) {
      const b = cityTowers[i];
      const sx = b.wx - cityScroll;
      if (sx + b.w < 50 || sx > W - 50) continue;
      const bh = b.h * extrude;
      const by = groundY - bh;

      ctx.fillStyle = b.col;
      ctx.fillRect(sx, by, b.w, bh);

      if (b.roof === "angle") {
        ctx.beginPath();
        ctx.moveTo(sx, by); ctx.lineTo(sx + b.w, by - 36 * extrude); ctx.lineTo(sx + b.w, by);
        ctx.closePath(); ctx.fill();
      } else if (b.roof === "step") {
        ctx.fillRect(sx + 20, by - 26 * extrude, b.w - 40, 26 * extrude);
      } else if (b.roof === "spire") {
        ctx.strokeStyle = C.ink2;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx + b.w / 2, by); ctx.lineTo(sx + b.w / 2, by - 52 * extrude); ctx.stroke();
      } else if (b.roof === "pavilion") {
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2.4;
        ctx.strokeRect(sx, by, b.w, bh);
        // Clean architectural cobalt fascia with subtle white 2x2 brand emblem (zero database IDs!)
        ctx.fillStyle = C.cobalt;
        ctx.fillRect(sx, by, b.w, 32 * extrude);
        if (extrude > 0.6) {
          drawBrandMark(ctx, sx + b.w / 2, by + 16 * extrude, 16, C.white, 1.8, 1);
        }
        ctx.fillStyle = C.hudDark;
        ctx.fillRect(sx + 48, groundY - 172 * extrude, b.w - 96, 172 * extrude);
      }

      if (b.win && extrude > 0.5) {
        ctx.fillStyle = "rgba(17, 17, 17, 0.13)";
        const rows = Math.floor((bh - 34) / 28);
        for (let r = 0; r < rows; r++) {
          ctx.fillRect(sx + 16, by + 24 + r * 26, b.w - 32, 6);
        }
      }
      if (b.roof !== "pavilion") {
        ctx.strokeStyle = "rgba(17, 17, 17, 0.13)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sx, by, b.w, bh);
      }
    }

    for (const wtx of [465, 1008, 1590, 2140, 2486, 2856]) {
      const tx = wtx - cityScroll;
      if (tx < 60 || tx > W - 60 || extrude <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = extrude;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(tx, groundY); ctx.lineTo(tx, groundY - 46 * extrude); ctx.stroke();
      ctx.fillStyle = C.sage;
      ctx.beginPath(); ctx.arc(tx, groundY - 62 * extrude, 22 * extrude, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Boulevard horizon & moving dashes (zero data curves below!)
    ctx.save();
    ctx.globalAlpha = exitCity;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(72, groundY);
    ctx.lineTo(72 + (W - 144) * extrude, groundY);
    ctx.stroke();

    ctx.strokeStyle = C.lineStrong;
    ctx.lineWidth = 2;
    ctx.setLineDash([24, 28]);
    ctx.lineDashOffset = cityScroll;
    ctx.beginPath();
    ctx.moveTo(72, groundY + 18);
    ctx.lineTo(W - 72, groundY + 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Kinetic Typography Style 3: Architectural Split-Shutter Reveal
    drawSplitShutterTitle(
      ctx,
      "03 / DESTINATION CITY",
      "ARRIVING ON TIME.",
      96, 194,
      prog(t, 25.0, 26.2),
      exitCity
    );

    // 4. Clean 2-WHEELED UPA Minimalist Flatbed Carrier holding our CENTER-LOCKED BLUE PARCEL!
    const truckIn = easeSwiss(prog(t, 24.3, 25.2));
    const truckExit = easeInCubic(prog(t, 30.4, 31.8));
    if (t < 32.0 && exitCity > 0.01 && truckIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = truckIn * (1 - truckExit) * exitCity;
      const tx = CX + 22 - (1 - truckIn) * 180 + truckExit * 340;
      const ty = groundY;

      // Flatbed deck & crisp chassis
      ctx.fillStyle = C.ink;
      ctx.fillRect(tx - 114, ty - 38, 196, 14);
      // Side under-rail connecting rear & front axles cleanly
      ctx.fillStyle = C.ink2;
      ctx.fillRect(tx - 104, ty - 25, 220, 8);
      // Minimalist Bauhaus cab
      ctx.fillStyle = C.ink2;
      ctx.fillRect(tx + 54, ty - 88, 66, 63);
      // Crisp cab windshield
      ctx.fillStyle = C.cobaltSoft;
      ctx.fillRect(tx + 82, ty - 79, 32, 26);
      // Warm amber headlight accent
      ctx.fillStyle = C.ochreWarm;
      ctx.fillRect(tx + 116, ty - 42, 4, 10);

      // EXACTLY 2 BALANCED SIDE-PROFILE WHEELS (Rear axle & Front steer axle!)
      const wheelRot = (cityScroll + truckExit * 340) / 16;
      for (const wx of [tx - 64, tx + 86]) {
        // Subtle wheel arch recess
        ctx.fillStyle = C.paper;
        ctx.beginPath(); ctx.arc(wx, ty - 17, 19, Math.PI, 0); ctx.fill();
        // Tire
        ctx.fillStyle = C.ink;
        ctx.beginPath(); ctx.arc(wx, ty - 17, 17, 0, Math.PI * 2); ctx.fill();
        // Crisp UPA hubcap & rotating spoke
        ctx.fillStyle = C.paper;
        ctx.beginPath(); ctx.arc(wx, ty - 17, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.paper;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(wheelRot) * 12, ty - 17 - Math.sin(wheelRot) * 12);
        ctx.lineTo(wx + Math.cos(wheelRot) * 12, ty - 17 + Math.sin(wheelRot) * 12);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. HERO COBALT BLUE PARCEL — ALWAYS DEAD CENTER (960, 540)!
    if (!skipParcel && t < 34.4) {
      drawSideParcel(ctx, CX, parcelBottomY, PARCEL_W, PARCEL_H, {
        hero: true,
        shadowAlpha: 0.18 * exitCity
      });
    }

    // 6. FOREGROUND DEPTH OCCLUSION — Minimalist UPA Streetlamps gliding swiftly in front of road!
    if (extrude > 0.15) {
      const lampParallax = cityScroll * 1.55;
      const fgLamps = [620, 1280, 1940, 2600, 3260];
      ctx.save();
      ctx.globalAlpha = extrude * 0.24;
      for (const wl of fgLamps) {
        const lx = wl - lampParallax;
        if (lx < 40 || lx > W - 40) continue;
        // Tall slender silhouette lamp post rising cleanly across the foreground plane
        ctx.fillStyle = C.ink;
        ctx.fillRect(lx - 4, 240, 8, H - 302);
        // Sleek cantilevered modernist lamp arm
        ctx.fillRect(lx - 4, 240, 62, 7);
        ctx.fillStyle = C.ochreWarm;
        ctx.fillRect(lx + 42, 247, 16, 4);
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // SEAMLESS HORIZON MORPHS (1 -> 2 & 2 -> 3)
  // --------------------------------------------------------------------------
  function drawMorph1to2(ctx, t) {
    const factoryFade = 1 - easeInOutCubic(prog(t, 11.2, 12.1));
    drawGlobeScene(ctx, t);
    if (factoryFade > 0.005) {
      drawProductionScene(ctx, t, factoryFade);
      drawSideParcel(ctx, CX, APEX_Y, PARCEL_W, PARCEL_H, {
        hero: true,
        shadowAlpha: 0.2
      });
    }
  }

  function drawMorph2to3(ctx, t) {
    const cityBlend = easeInOutCubic(prog(t, 23.7, 24.7));
    drawGlobeScene(ctx, t);
    if (cityBlend > 0.005) {
      ctx.save();
      ctx.globalAlpha = cityBlend;
      drawCityScene(ctx, t, true);
      ctx.restore();
      drawSideParcel(ctx, CX, APEX_Y, PARCEL_W, PARCEL_H, {
        hero: true,
        shadowAlpha: 0.2
      });
    }
  }

  // --------------------------------------------------------------------------
  // ACT 4: IN-PLACE CENTER UNBOXING & PURE APPLE-SWISS FINALE (34.4s – 44.0s)
  // --------------------------------------------------------------------------
  function drawFinaleScene(ctx, t) {
    if (t < 35.8) {
      drawCityScene(ctx, t, true);
    } else {
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, W, H);
    }

    const scaleP = easeInOutCubic(prog(t, 34.4, 36.2));
    const boxW = lerp(PARCEL_W, 256, scaleP);
    const boxH = lerp(PARCEL_H, 206, scaleP);

    const seamP = easeSwiss(prog(t, 36.2, 36.75));
    const flapP = easeSwiss(prog(t, 36.65, 37.55));
    const expandP = easeInOutExpo(prog(t, 37.2, 38.55));

    if (expandP < 0.999) {
      if (t < 36.2) {
        drawSideParcel(ctx, CX, CY + boxH / 2, boxW, boxH, {
          hero: true,
          shadowAlpha: 0.16 * (1 - prog(t, 34.8, 35.9))
        });
      } else {
        const curW = lerp(boxW, W * 1.15, expandP);
        const curH = lerp(boxH, H * 1.15, expandP);
        const x0 = CX - curW / 2;
        const y0 = CY - curH / 2;

        ctx.save();
        if (expandP < 0.6) {
          ctx.fillStyle = `rgba(0, 45, 110, ${(1 - expandP / 0.6) * 0.18})`;
          ctx.fillRect(x0 + 12, y0 + 18, curW, curH);
        }

        if (flapP > 0.01 && expandP < 0.85) {
          const fl = Math.min(curW, curH) * 0.45 * flapP;
          const taper = fl * 0.35;
          const flapAlpha = 1 - prog(expandP, 0.35, 0.85);
          ctx.save();
          ctx.globalAlpha = flapAlpha;

          ctx.fillStyle = C.cobaltLight;
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x0 + curW, y0);
          ctx.lineTo(x0 + curW + taper, y0 - fl); ctx.lineTo(x0 - taper, y0 - fl);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = C.cobaltDark;
          ctx.beginPath();
          ctx.moveTo(x0, y0 + curH); ctx.lineTo(x0 + curW, y0 + curH);
          ctx.lineTo(x0 + curW + taper, y0 + curH + fl); ctx.lineTo(x0 - taper, y0 + curH + fl);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = "#0856C4";
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + curH);
          ctx.lineTo(x0 - fl, y0 + curH + taper); ctx.lineTo(x0 - fl, y0 - taper);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = "#003B8E";
          ctx.beginPath();
          ctx.moveTo(x0 + curW, y0); ctx.lineTo(x0 + curW, y0 + curH);
          ctx.lineTo(x0 + curW + fl, y0 + curH + taper); ctx.lineTo(x0 + curW + fl, y0 - taper);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = C.cobalt;
        ctx.fillRect(x0, y0, curW, curH);

        if (seamP > 0 && flapP < 0.9) {
          const seamA = seamP * (1 - flapP);
          ctx.fillStyle = `rgba(255, 255, 255, ${seamA * 0.95})`;
          const sw = 2 + flapP * 32;
          ctx.fillRect(CX - sw / 2, y0, sw, curH);
          ctx.fillRect(x0, CY - sw / 2, curW, sw);
        }
        ctx.restore();
      }
    } else {
      // 100% PURE SOLID COBALT BLUE — Apple-Swiss Monumental Purity
      ctx.fillStyle = C.cobalt;
      ctx.fillRect(0, 0, W, H);
    }

    // 4C (38.5s – 44.0s): Kinetic Typography Style 4 — Apple Keynote Tracking-Settle Reveal
    if (t >= 38.5) {
      drawBrandMark(ctx, CX, 404, 46, C.white, 2.8, prog(t, 38.55, 39.4));
      drawAppleKeynoteTitle(ctx, "Supply Chain Workbench.", CX, 546, prog(t, 38.9, 40.4));

      const codeP = easeOutExpo(prog(t, 39.9, 41.1));
      if (codeP > 0.005) {
        ctx.save();
        ctx.globalAlpha = codeP * 0.78;
        ctx.fillStyle = C.white;
        ctx.font = `500 18px ${FONT_MONO}`;
        ctx.textBaseline = "middle";
        drawTrackedText(ctx, "PROJECT NO. SCW-01", CX, 622, lerp(11.0, 5.5, codeP), "center");
        ctx.restore();
      }
    }
  }

  // --------------------------------------------------------------------------
  // Master Deterministic Render Dispatcher (with subtle Cinematic Camera Breathing!)
  // --------------------------------------------------------------------------
  function renderFrame(ctx, t) {
    ctx.save();
    // Pre-fill full unscaled canvas with warm archival paper so <1.0x camera pullbacks never expose black edges!
    ctx.fillStyle = t >= 38.55 ? C.cobalt : C.paper;
    ctx.fillRect(0, 0, W, H);

    // Apply subtle lens breathing anchored cleanly at dead center (960, 540)
    // (Finale text slate after 38.4s stays locked at pure 1.000x razor sharpness!)
    const camScale = t < 38.4 ? getCameraScale(t) : 1.0;

    ctx.save();
    if (Math.abs(camScale - 1.0) > 0.0001) {
      ctx.translate(CX, CY);
      ctx.scale(camScale, camScale);
      ctx.translate(-CX, -CY);
    }

    if (t < 11.2) {
      drawProductionScene(ctx, t);
    } else if (t < 12.2) {
      drawMorph1to2(ctx, t);
    } else if (t < 23.6) {
      drawGlobeScene(ctx, t);
    } else if (t < 24.7) {
      drawMorph2to3(ctx, t);
    } else if (t < 34.4) {
      drawCityScene(ctx, t, false);
    } else {
      drawFinaleScene(ctx, t);
    }
    ctx.restore();

    // Global Swiss Frame sits cleanly on the unscaled viewport plane
    drawGlobalHUD(ctx, t);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Player Runtime, DPR Scaling & Controls
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stageWrap = document.getElementById("stageWrap");
  const controlsEl = document.getElementById("controls");
  const btnPlay = document.getElementById("btnPlay");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  const btnRestart = document.getElementById("btnRestart");
  const btnMute = document.getElementById("btnMute");
  const iconSoundOn = document.getElementById("iconSoundOn");
  const iconSoundOff = document.getElementById("iconSoundOff");
  const audioPromptEl = document.getElementById("audioPrompt");
  const btnSpeed = document.getElementById("btnSpeed");
  const btnHide = document.getElementById("btnHide");
  const btnFullscreen = document.getElementById("btnFullscreen");
  const timecodeEl = document.getElementById("timecode");
  const actBadgeEl = document.getElementById("actBadge");
  const scrubberWrap = document.getElementById("scrubberWrap");
  const scrubberFill = document.getElementById("scrubberFill");
  const scrubberThumb = document.getElementById("scrubberThumb");
  const toastEl = document.getElementById("toast");
  const finaleRepoLink = document.getElementById("finaleRepoLink");
  const audio = window.PromoAudio || null;

  const params = new URLSearchParams(window.location.search);
  let currentTime = clamp(parseFloat(params.get("t")) || 0, 0, DURATION);
  let isPlaying = params.get("paused") !== "1";
  let speed = 1.0;
  const speeds = [1.0, 1.5, 0.5];
  let speedIdx = 0;
  let forceHideUI = params.get("hud") === "0";
  let isScrubbing = false;
  let lastTs = null;
  let hideTimer = null;

  function syncAudioUI() {
    if (!audio) return;
    const isMuted = audio.muted;
    if (iconSoundOn) iconSoundOn.classList.toggle("hidden", isMuted);
    if (iconSoundOff) iconSoundOff.classList.toggle("hidden", !isMuted);
    if (audioPromptEl) {
      const hidePrompt = forceHideUI || isMuted || audio.isReady();
      audioPromptEl.classList.toggle("is-hidden", hidePrompt);
    }
  }

  function unlockAudio() {
    if (!audio) return;
    audio.unlock();
    syncAudioUI();
  }

  function toggleMute() {
    if (!audio) return;
    audio.unlock();
    audio.setMuted(!audio.muted);
    syncAudioUI();
    showToast(audio.muted ? "Audio muted (M)" : "Audio unmuted (M)");
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stageWrap.getBoundingClientRect();
    const targetW = Math.max(W, Math.round(rect.width * dpr));
    const scale = Math.min(2, Math.max(1, targetW / W));
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    renderFrame(ctx, currentTime);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`;
  }

  function syncControls() {
    const pct = (currentTime / DURATION) * 100;
    scrubberFill.style.width = `${pct}%`;
    scrubberThumb.style.left = `${pct}%`;
    timecodeEl.textContent = `${formatTime(currentTime)} / ${formatTime(DURATION)}`;
    actBadgeEl.textContent = getActMeta(currentTime).code;
    iconPlay.classList.toggle("hidden", isPlaying);
    iconPause.classList.toggle("hidden", !isPlaying);

    if (finaleRepoLink) {
      const logoVisible = currentTime >= 38.9;
      const ctaVisible = currentTime >= 40.5;
      finaleRepoLink.classList.toggle("is-visible", logoVisible);
      finaleRepoLink.classList.toggle("is-cta-visible", ctaVisible);
      finaleRepoLink.classList.toggle("is-hud-hidden", forceHideUI);
      finaleRepoLink.setAttribute("aria-hidden", logoVisible ? "false" : "true");
      finaleRepoLink.tabIndex = logoVisible ? 0 : -1;
    }
  }

  function showControlsTemporarily() {
    if (forceHideUI) return;
    controlsEl.classList.remove("is-hidden");
    clearTimeout(hideTimer);
    if (isPlaying) {
      hideTimer = setTimeout(() => {
        if (isPlaying && !isScrubbing) controlsEl.classList.add("is-hidden");
      }, 2400);
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.add("hidden"), 2200);
  }

  function togglePlay() {
    unlockAudio();
    if (currentTime >= DURATION - 0.05) currentTime = 0;
    isPlaying = !isPlaying;
    if (!isPlaying && audio) audio.silenceContinuous();
    lastTs = null;
    syncControls();
    showControlsTemporarily();
  }

  function restart() {
    unlockAudio();
    currentTime = 0;
    isPlaying = true;
    lastTs = null;
    syncControls();
    renderFrame(ctx, currentTime);
    showControlsTemporarily();
  }

  function seekFromEvent(e) {
    unlockAudio();
    const rect = scrubberWrap.getBoundingClientRect();
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    currentTime = ratio * DURATION;
    if (audio) audio.silenceContinuous();
    syncControls();
    renderFrame(ctx, currentTime);
  }

  btnPlay.addEventListener("click", togglePlay);
  btnRestart.addEventListener("click", restart);
  if (btnMute) btnMute.addEventListener("click", toggleMute);
  if (audioPromptEl) {
    audioPromptEl.addEventListener("click", (e) => {
      e.stopPropagation();
      unlockAudio();
      if (audio) audio.setMuted(false);
      // If clicked right at the beginning, restart cleanly from 00:00 so the viewer catches beat 1!
      if (currentTime < 3.5) {
        currentTime = 0;
        isPlaying = true;
        lastTs = null;
      }
      syncAudioUI();
    });
  }
  btnSpeed.addEventListener("click", () => {
    speedIdx = (speedIdx + 1) % speeds.length;
    speed = speeds[speedIdx];
    btnSpeed.textContent = `${speed.toFixed(1)}×`;
  });

  btnHide.addEventListener("click", () => {
    forceHideUI = true;
    controlsEl.classList.add("is-hidden");
    syncAudioUI();
    showToast("Controls hidden — press H to restore");
  });

  btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      stageWrap.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  scrubberWrap.addEventListener("pointerdown", (e) => {
    isScrubbing = true;
    scrubberWrap.setPointerCapture(e.pointerId);
    seekFromEvent(e);
  });
  scrubberWrap.addEventListener("pointermove", (e) => {
    if (isScrubbing) seekFromEvent(e);
  });
  scrubberWrap.addEventListener("pointerup", () => {
    isScrubbing = false;
    showControlsTemporarily();
  });

  stageWrap.addEventListener("mousemove", (e) => {
    if (forceHideUI) {
      const rect = stageWrap.getBoundingClientRect();
      if (e.clientY > rect.bottom - 72) {
        forceHideUI = false;
        showControlsTemporarily();
      }
      return;
    }
    showControlsTemporarily();
  });

  canvas.addEventListener("click", () => {
    // If audio was suspended by browser autoplay policy while playing, first click unlocks sound without pausing!
    if (audio && !audio.isReady() && isPlaying && !audio.muted) {
      unlockAudio();
      showToast("Audio enabled · 120 BPM");
      return;
    }
    togglePlay();
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "r" || e.key === "R") {
      restart();
    } else if (e.key === "m" || e.key === "M") {
      toggleMute();
    } else if (e.key === "h" || e.key === "H") {
      forceHideUI = !forceHideUI;
      controlsEl.classList.toggle("is-hidden", forceHideUI);
      syncAudioUI();
      if (!forceHideUI) showControlsTemporarily();
    } else if (e.key === "f" || e.key === "F") {
      btnFullscreen.click();
    } else if (e.code === "ArrowRight") {
      currentTime = clamp(currentTime + 2, 0, DURATION);
      if (audio) audio.silenceContinuous();
      syncControls();
      renderFrame(ctx, currentTime);
    } else if (e.code === "ArrowLeft") {
      currentTime = clamp(currentTime - 2, 0, DURATION);
      if (audio) audio.silenceContinuous();
      syncControls();
      renderFrame(ctx, currentTime);
    }
  });

  window.addEventListener("resize", resizeCanvas);

  window.__PROMO__ = {
    DURATION,
    seek(sec) {
      currentTime = clamp(sec, 0, DURATION);
      isPlaying = false;
      if (audio) audio.silenceContinuous();
      syncControls();
      renderFrame(ctx, currentTime);
    },
    play() { unlockAudio(); isPlaying = true; lastTs = null; syncControls(); },
    pause() { isPlaying = false; if (audio) audio.silenceContinuous(); syncControls(); }
  };

  function tick(ts) {
    const prevTime = currentTime;
    if (lastTs !== null && isPlaying && !isScrubbing) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000) * speed;
      currentTime += dt;
      if (currentTime >= DURATION) {
        currentTime = DURATION;
        isPlaying = false;
        if (audio) audio.silenceContinuous();
        syncControls();
      }
    }
    lastTs = ts;
    if (audio) {
      audio.update(prevTime, currentTime, isPlaying && !isScrubbing);
      syncAudioUI();
    }
    renderFrame(ctx, currentTime);
    syncControls();
    requestAnimationFrame(tick);
  }

  if (forceHideUI) controlsEl.classList.add("is-hidden");
  resizeCanvas();
  syncControls();
  syncAudioUI();
  showControlsTemporarily();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderFrame(ctx, currentTime));
  }
  requestAnimationFrame(tick);
})();
