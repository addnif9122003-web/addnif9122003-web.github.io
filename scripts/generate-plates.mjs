import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'public', 'plates');
mkdirSync(OUT_DIR, { recursive: true });

const BG_PAPER = '#F6F6F4';
const BG_SHEET = '#FFFFFF';
const INK = '#0D0D0D';
const MID = '#4A4A48';
const MUTED = '#6E6E6A';
const FAINT = '#C8C8C4';
const GUIDE = '#DEDED9';
const FONT_MONO = "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";
const FONT_SANS = "'Archivo', 'Helvetica Neue', Arial, sans-serif";

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function cropMarks(x, y, w, h, len = 14) {
  const x2 = x + w;
  const y2 = y + h;
  return `
  <g stroke="${INK}" stroke-width="1" opacity="0.65">
    <path d="M ${x - len} ${y} H ${x - 4} M ${x} ${y - len} V ${y - 4}"/>
    <path d="M ${x2 + 4} ${y} H ${x2 + len} M ${x2} ${y - len} V ${y - 4}"/>
    <path d="M ${x - len} ${y2} H ${x - 4} M ${x} ${y2 + 4} V ${y2 + len}"/>
    <path d="M ${x2 + 4} ${y2} H ${x2 + len} M ${x2} ${y2 + 4} V ${y2 + len}"/>
  </g>`;
}

function northArrow(cx, cy, r = 18) {
  return `
  <g transform="translate(${cx}, ${cy})">
    <circle cx="0" cy="0" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/>
    <path d="M 0 ${-r} L 0 ${r}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M 0 ${-r} L 6 -2 L 0 -5 Z" fill="${INK}"/>
    <path d="M 0 ${-r} L -6 -2 L 0 -5 Z" fill="none" stroke="${INK}" stroke-width="0.9"/>
    <text x="0" y="${-r - 7}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${INK}" letter-spacing="1.2">N</text>
  </g>`;
}

function scaleBar(x, y, totalW, segments, labels, unit = 'm') {
  const segW = totalW / segments;
  let bars = '';
  for (let i = 0; i < segments; i++) {
    const sx = x + i * segW;
    bars += `<rect x="${sx}" y="${y}" width="${segW}" height="6" fill="${i % 2 === 0 ? INK : BG_SHEET}" stroke="${INK}" stroke-width="0.9"/>`;
  }
  let ticks = '';
  labels.forEach((lbl, idx) => {
    const tx = x + idx * (totalW / (labels.length - 1));
    const txt = idx === labels.length - 1 ? `${lbl} ${unit}` : lbl;
    ticks += `<line x1="${tx}" y1="${y - 4}" x2="${tx}" y2="${y + 10}" stroke="${INK}" stroke-width="0.7"/>`;
    ticks += `<text x="${tx}" y="${y + 23}" text-anchor="${idx === 0 ? 'start' : idx === labels.length - 1 ? 'end' : 'middle'}" font-family="${FONT_MONO}" font-size="10.5" fill="${MID}">${esc(txt)}</text>`;
  });
  return `<g>${bars}${ticks}</g>`;
}

function gridBubble(cx, cy, label, r = 13) {
  return `
  <g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${BG_SHEET}" stroke="${MID}" stroke-width="0.9"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${INK}">${esc(label)}</text>
  </g>`;
}

function datumTag(x, y, label, align = 'left') {
  const dir = align === 'left' ? 1 : -1;
  return `
  <g>
    <path d="M ${x} ${y} L ${x + 7 * dir} ${y - 7} L ${x - 7 * dir} ${y - 7} Z" fill="${BG_SHEET}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M ${x} ${y} L ${x + 7 * dir} ${y - 7} L ${x} ${y - 7} Z" fill="${INK}"/>
    <text x="${x + 12 * dir}" y="${y - 3}" text-anchor="${align === 'left' ? 'start' : 'end'}" font-family="${FONT_MONO}" font-size="11" fill="${INK}">${esc(label)}</text>
  </g>`;
}

function isoProject(originX, originY, scale, x, y, z = 0) {
  const cos30 = 0.8660254;
  const sin30 = 0.5;
  return [
    +(originX + (x - y) * cos30 * scale).toFixed(2),
    +(originY + (x + y) * sin30 * scale - z * scale).toFixed(2),
  ];
}

function isoPoly(originX, originY, scale, pts, attrs = '') {
  const d = pts.map(([x, y, z]) => isoProject(originX, originY, scale, x, y, z).join(',')).join(' ');
  return `<polygon points="${d}" ${attrs}/>`;
}

function isoLine(originX, originY, scale, p1, p2, attrs = '') {
  const [x1, y1] = isoProject(originX, originY, scale, ...p1);
  const [x2, y2] = isoProject(originX, originY, scale, ...p2);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
}

function wrapPlate({ width, height, code, title, category, drawingType, ratio, scale, slotLabel, defs = '', body }) {
  const pad = 42;
  const frameX = pad;
  const frameY = pad;
  const frameW = width - pad * 2;
  const tbH = 54;
  const frameH = height - pad * 2;
  const drawBottom = frameY + frameH - tbH;
  const drawH = drawBottom - frameY;

  const col1 = frameX + 104;
  const col2 = frameX + Math.round(frameW * 0.56);
  const col3 = frameX + Math.round(frameW * 0.72);
  const col4 = frameX + Math.round(frameW * 0.86);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(`${code} — ${title} (${drawingType}, Scale ${scale}, Ratio ${ratio})`)}">
  <defs>
    <pattern id="hatch-existing" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="${MID}" stroke-width="0.9"/>
    </pattern>
    <pattern id="hatch-cut" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="0.75" opacity="0.5"/>
    </pattern>
    <pattern id="hatch-court" width="12" height="12" patternUnits="userSpaceOnUse">
      <line x1="0" y1="12" x2="12" y2="0" stroke="${FAINT}" stroke-width="0.7"/>
    </pattern>
    <pattern id="grid-fine" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${GUIDE}" stroke-width="0.6"/>
    </pattern>
    ${defs}
  </defs>

  <rect width="${width}" height="${height}" fill="${BG_PAPER}"/>
  ${cropMarks(frameX, frameY, frameW, frameH)}

  <!-- Primary drafting sheet -->
  <rect x="${frameX}" y="${frameY}" width="${frameW}" height="${frameH}" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.2"/>
  <rect x="${frameX + 1}" y="${frameY + 1}" width="${frameW - 2}" height="${drawH - 2}" fill="url(#grid-fine)" opacity="0.48"/>

  <!-- Inner drafting registration border -->
  <line x1="${frameX}" y1="${drawBottom}" x2="${frameX + frameW}" y2="${drawBottom}" stroke="${INK}" stroke-width="1"/>
  <rect x="${frameX + 14}" y="${frameY + 14}" width="${frameW - 28}" height="${drawH - 28}" fill="none" stroke="${FAINT}" stroke-width="0.7"/>

  <!-- Top plate eyebrow -->
  <text x="${frameX + 26}" y="${frameY + 34}" font-family="${FONT_MONO}" font-size="10.5" fill="${MUTED}" letter-spacing="1.4">${esc(category.toUpperCase())} / ${esc(drawingType.toUpperCase())}</text>
  <text x="${frameX + frameW - 26}" y="${frameY + 34}" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${MUTED}" letter-spacing="1.1">${esc(slotLabel || 'WIREFRAME SLOT — REPLACE WITH ORIGINAL DRAWING')}</text>

  <!-- Drawing Content -->
  <g>
    ${body}
  </g>

  <!-- Architectural Title Block -->
  <g>
    <line x1="${col1}" y1="${drawBottom}" x2="${col1}" y2="${frameY + frameH}" stroke="${FAINT}" stroke-width="0.9"/>
    <line x1="${col2}" y1="${drawBottom}" x2="${col2}" y2="${frameY + frameH}" stroke="${FAINT}" stroke-width="0.9"/>
    <line x1="${col3}" y1="${drawBottom}" x2="${col3}" y2="${frameY + frameH}" stroke="${FAINT}" stroke-width="0.9"/>
    <line x1="${col4}" y1="${drawBottom}" x2="${col4}" y2="${frameY + frameH}" stroke="${FAINT}" stroke-width="0.9"/>

    <text x="${frameX + 18}" y="${drawBottom + 21}" font-family="${FONT_MONO}" font-size="9.5" fill="${MUTED}" letter-spacing="1">PLATE</text>
    <text x="${frameX + 18}" y="${drawBottom + 40}" font-family="${FONT_MONO}" font-size="14" font-weight="500" fill="${INK}">${esc(code)}</text>

    <text x="${col1 + 18}" y="${drawBottom + 21}" font-family="${FONT_MONO}" font-size="9.5" fill="${MUTED}" letter-spacing="1">DRAWING TITLE</text>
    <text x="${col1 + 18}" y="${drawBottom + 40}" font-family="${FONT_SANS}" font-size="14.5" font-weight="600" fill="${INK}">${esc(title)}</text>

    <text x="${col2 + 16}" y="${drawBottom + 21}" font-family="${FONT_MONO}" font-size="9.5" fill="${MUTED}" letter-spacing="1">SCALE</text>
    <text x="${col2 + 16}" y="${drawBottom + 40}" font-family="${FONT_MONO}" font-size="13" fill="${INK}">${esc(scale)}</text>

    <text x="${col3 + 16}" y="${drawBottom + 21}" font-family="${FONT_MONO}" font-size="9.5" fill="${MUTED}" letter-spacing="1">RATIO</text>
    <text x="${col3 + 16}" y="${drawBottom + 40}" font-family="${FONT_MONO}" font-size="13" fill="${INK}">${esc(ratio)}</text>

    <text x="${col4 + 16}" y="${drawBottom + 21}" font-family="${FONT_MONO}" font-size="9.5" fill="${MUTED}" letter-spacing="1">DIM / UNIT</text>
    <text x="${col4 + 16}" y="${drawBottom + 40}" font-family="${FONT_MONO}" font-size="12.5" fill="${MID}">${width}×${height}</text>
  </g>
</svg>
`;
}

// ============================================================
// PROJECT 1: CIVIC (Public Pavilion)
// ============================================================
function civic01Massing() {
  const ox = 780;
  const oy = 320;
  const s = 18;
  const lines = [];

  // Ground plinth projection
  lines.push(isoPoly(ox, oy, s, [[-2, -2, 0], [26, -2, 0], [26, 18, 0], [-2, 18, 0]], `fill="${BG_PAPER}" stroke="${FAINT}" stroke-width="1" stroke-dasharray="6 4"`));
  // Ground plinth slab
  lines.push(isoPoly(ox, oy, s, [[0, 0, 0], [24, 0, 0], [24, 16, 0], [0, 16, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.3"`));
  lines.push(isoPoly(ox, oy, s, [[0, 16, 0], [24, 16, 0], [24, 16, 0.8], [0, 16, 0.8]], `fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.1"`));
  lines.push(isoPoly(ox, oy, s, [[24, 0, 0], [24, 16, 0], [24, 16, 0.8], [24, 0, 0.8]], `fill="#EAEAE6" stroke="${INK}" stroke-width="1.1"`));

  // Inner courtyard recess hatch
  lines.push(isoPoly(ox, oy, s, [[8, 4, 0.8], [17, 4, 0.8], [17, 12, 0.8], [8, 12, 0.8]], `fill="url(#hatch-court)" stroke="${MID}" stroke-width="1"`));

  // Perimeter structural volumes (rear & west wings + columns)
  lines.push(isoPoly(ox, oy, s, [[1, 1, 0.8], [8, 1, 0.8], [8, 15, 0.8], [1, 15, 0.8]], `fill="none" stroke="${MID}" stroke-width="0.9"`));
  for (const [cx, cy] of [[1.5, 1.5], [7.5, 1.5], [14.5, 1.5], [22.5, 1.5], [1.5, 14.5], [7.5, 14.5], [14.5, 14.5], [22.5, 14.5], [17.5, 4.5], [17.5, 11.5]]) {
    lines.push(isoLine(ox, oy, s, [cx, cy, 0.8], [cx, cy, 5.2], `stroke="${INK}" stroke-width="1.3"`));
  }

  // Lower glazed wing blocks (wireframe)
  lines.push(isoPoly(ox, oy, s, [[1, 1, 0.8], [7.5, 1, 0.8], [7.5, 1, 4.6], [1, 1, 4.6]], `fill="${BG_SHEET}" fill-opacity="0.7" stroke="${MID}" stroke-width="0.9"`));
  lines.push(isoPoly(ox, oy, s, [[17.5, 1, 0.8], [22.8, 1, 0.8], [22.8, 14.5, 0.8], [17.5, 14.5, 0.8]], `fill="none" stroke="${MID}" stroke-width="0.9"`));
  lines.push(isoLine(ox, oy, s, [17.5, 1, 4.6], [22.8, 1, 4.6], `stroke="${MID}" stroke-width="0.9"`));
  lines.push(isoLine(ox, oy, s, [22.8, 1, 4.6], [22.8, 14.5, 4.6], `stroke="${MID}" stroke-width="0.9"`));
  lines.push(isoLine(ox, oy, s, [17.5, 14.5, 4.6], [22.8, 14.5, 4.6], `stroke="${MID}" stroke-width="0.9"`));
  lines.push(isoLine(ox, oy, s, [22.8, 14.5, 0.8], [22.8, 14.5, 4.6], `stroke="${MID}" stroke-width="0.9"`));

  // Perimeter vertical louver tick array on front elevation
  for (let i = 1.5; i <= 22.5; i += 1.0) {
    if (i > 8.2 && i < 16.8) continue;
    lines.push(isoLine(ox, oy, s, [i, 14.8, 0.9], [i, 14.8, 5.1], `stroke="${MID}" stroke-width="0.7"`));
  }

  // Cantilevered roof plane with carved courtyard opening
  lines.push(isoPoly(ox, oy, s, [[-1.5, -1.2, 5.2], [25.2, -1.2, 5.2], [25.2, 16.8, 5.2], [-1.5, 16.8, 5.2]], `fill="${BG_SHEET}" fill-opacity="0.88" stroke="${INK}" stroke-width="1.8"`));
  lines.push(isoPoly(ox, oy, s, [[-1.5, 16.8, 5.2], [25.2, 16.8, 5.2], [25.2, 16.8, 6.0], [-1.5, 16.8, 6.0]], `fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.3"`));
  lines.push(isoPoly(ox, oy, s, [[25.2, -1.2, 5.2], [25.2, 16.8, 5.2], [25.2, 16.8, 6.0], [25.2, -1.2, 6.0]], `fill="#EAEAE6" stroke="${INK}" stroke-width="1.3"`));
  lines.push(isoPoly(ox, oy, s, [[-1.5, -1.2, 6.0], [25.2, -1.2, 6.0], [25.2, 16.8, 6.0], [-1.5, 16.8, 6.0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"`));

  // Roof courtyard cutout
  lines.push(isoPoly(ox, oy, s, [[8, 4, 6.0], [17, 4, 6.0], [17, 12, 6.0], [8, 12, 6.0]], `fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.4"`));
  lines.push(isoLine(ox, oy, s, [8, 4, 6.0], [8, 4, 5.2], `stroke="${INK}" stroke-width="1.1"`));
  lines.push(isoLine(ox, oy, s, [17, 4, 6.0], [17, 4, 5.2], `stroke="${INK}" stroke-width="1.1"`));
  lines.push(isoLine(ox, oy, s, [8, 4, 5.2], [8, 12, 5.2], `stroke="${MID}" stroke-width="0.9" stroke-dasharray="4 3"`));

  // Elevated clerestory monitor above reading hall
  lines.push(isoPoly(ox, oy, s, [[1.5, 1.8, 6.0], [6.8, 1.8, 6.0], [6.8, 13.8, 6.0], [1.5, 13.8, 6.0]], `fill="none" stroke="${MID}" stroke-width="1"`));
  lines.push(isoPoly(ox, oy, s, [[1.5, 1.8, 7.6], [6.8, 1.8, 7.6], [6.8, 13.8, 7.6], [1.5, 13.8, 7.6]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.4"`));
  lines.push(isoLine(ox, oy, s, [1.5, 13.8, 6.0], [1.5, 13.8, 7.6], `stroke="${INK}" stroke-width="1.1"`));
  lines.push(isoLine(ox, oy, s, [6.8, 13.8, 6.0], [6.8, 13.8, 7.6], `stroke="${INK}" stroke-width="1.1"`));
  lines.push(isoLine(ox, oy, s, [6.8, 1.8, 6.0], [6.8, 1.8, 7.6], `stroke="${INK}" stroke-width="1.1"`));

  // Callout annotations & datum references (projected exactly onto geometry)
  const [pClerX, pClerY] = isoProject(ox, oy, s, 6.8, 3.2, 7.6);
  const [pEaveX, pEaveY] = isoProject(ox, oy, s, 25.2, 6.0, 5.6);
  const [pCourtX, pCourtY] = isoProject(ox, oy, s, 12.5, 8.0, 0.8);
  const [pPlinthX, pPlinthY] = isoProject(ox, oy, s, 0, 12.0, 0.4);
  lines.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${MID}">
    <polyline points="${pClerX},${pClerY} ${pClerX + 55},${pClerY - 52} 1132,${pClerY - 52}" fill="none" stroke="${MID}" stroke-width="0.8"/>
    <circle cx="${pClerX}" cy="${pClerY}" r="2.8" fill="${INK}"/>
    <text x="1140" y="${pClerY - 48}" text-anchor="start">CLERESTORY RIDGE (+7.60)</text>

    <line x1="${pEaveX}" y1="${pEaveY}" x2="1220" y2="${pEaveY}" stroke="${MID}" stroke-width="0.8"/>
    <circle cx="${pEaveX}" cy="${pEaveY}" r="2.8" fill="${INK}"/>
    <text x="1228" y="${pEaveY + 4}">CANTILEVERED EAVE (+6.00)</text>

    <polyline points="${pCourtX},${pCourtY} ${pCourtX + 125},${pCourtY + 135} 1120,${pCourtY + 135}" fill="none" stroke="${MID}" stroke-width="0.8"/>
    <circle cx="${pCourtX}" cy="${pCourtY}" r="2.8" fill="${INK}"/>
    <text x="1128" y="${pCourtY + 139}">COURTYARD VOID (9×8 m)</text>

    <line x1="${pPlinthX}" y1="${pPlinthY}" x2="310" y2="${pPlinthY}" stroke="${MID}" stroke-width="0.8"/>
    <circle cx="${pPlinthX}" cy="${pPlinthY}" r="2.8" fill="${INK}"/>
    <text x="302" y="${pPlinthY + 4}" text-anchor="end">ENTRY PLINTH (+0.80)</text>
  </g>`);

  // Technical legend top-left
  lines.push(`<g transform="translate(105, 165)" font-family="${FONT_MONO}" font-size="11" fill="${MID}">
    <text x="0" y="0" fill="${INK}" letter-spacing="1.2">AXONOMETRIC STUDY</text>
    <line x1="0" y1="10" x2="210" y2="10" stroke="${INK}" stroke-width="0.9"/>
    <text x="0" y="30">PROJECTION: ISOMETRIC 30°/30°</text>
    <text x="0" y="48">ENVELOPE:   36.0 × 24.0 m</text>
    <text x="0" y="66">EAVE HEIGHT: +6.00 m DATUM</text>
    <text x="0" y="84">COURTYARD:  OPEN TO SKY</text>
  </g>`);

  lines.push(northArrow(1430, 195, 22));
  lines.push(scaleBar(1210, 770, 260, 4, ['0', '5', '10', '20']));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 01',
    title: 'Axonometric Massing & Courtyard Void',
    category: 'Civic',
    drawingType: 'Axonometric',
    ratio: '16:10',
    scale: '1:200',
    body: lines.join('\n'),
  });
}

function civic02Plan() {
  const gx = [280, 472, 664, 856, 1048, 1240];
  const gy = [250, 420, 590, 740];
  const gLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
  const parts = [];

  // Grid lines & bubbles
  gx.forEach((x, i) => {
    parts.push(`<line x1="${x}" y1="185" x2="${x}" y2="795" stroke="${FAINT}" stroke-width="0.9" stroke-dasharray="10 6"/>`);
    parts.push(gridBubble(x, 165, gLabels[i]));
  });
  gy.forEach((y, i) => {
    parts.push(`<line x1="215" y1="${y}" x2="1320" y2="${y}" stroke="${FAINT}" stroke-width="0.9" stroke-dasharray="10 6"/>`);
    parts.push(gridBubble(195, y, String(i + 1)));
  });

  // Outer roof overhang dashed projection
  parts.push(`<rect x="236" y="212" width="1048" height="568" fill="none" stroke="${MID}" stroke-width="1" stroke-dasharray="8 6"/>`);
  // Main building footprint
  parts.push(`<rect x="280" y="250" width="960" height="490" fill="${BG_SHEET}" stroke="${INK}" stroke-width="2.2"/>`);

  // Structural wall poché (west wing, north stacks, east gallery)
  parts.push(`<rect x="280" y="250" width="12" height="490" fill="${INK}"/>`);
  parts.push(`<rect x="1228" y="250" width="12" height="490" fill="${INK}"/>`);
  parts.push(`<rect x="280" y="250" width="960" height="12" fill="${INK}"/>`);
  parts.push(`<rect x="280" y="728" width="220" height="12" fill="${INK}"/>`);
  parts.push(`<rect x="980" y="728" width="260" height="12" fill="${INK}"/>`);

  // Interior partitions
  parts.push(`<rect x="472" y="250" width="8" height="260" fill="${INK}"/>`);
  parts.push(`<rect x="472" y="575" width="8" height="165" fill="${INK}"/>`);
  parts.push(`<rect x="856" y="250" width="8" height="170" fill="${INK}"/>`);
  parts.push(`<rect x="856" y="590" width="8" height="150" fill="${INK}"/>`);
  parts.push(`<rect x="1048" y="420" width="8" height="320" fill="${INK}"/>`);

  // Central courtyard hatch
  parts.push(`<rect x="500" y="340" width="336" height="295" fill="url(#hatch-court)" stroke="${MID}" stroke-width="1.2"/>`);
  parts.push(`<rect x="526" y="366" width="284" height="243" fill="none" stroke="${FAINT}" stroke-width="0.9"/>`);

  // Structural columns at intersections
  for (const x of gx) {
    for (const y of gy) {
      parts.push(`<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${INK}"/>`);
    }
  }

  // Door swings
  parts.push(`<path d="M 500 734 L 500 680 A 54 54 0 0 1 554 734" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
  parts.push(`<path d="M 980 734 L 980 680 A 54 54 0 0 0 926 734" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
  parts.push(`<path d="M 476 510 L 520 510 A 44 44 0 0 1 476 554" fill="none" stroke="${INK}" stroke-width="0.8"/>`);

  // Reading tables schematic wireframe (west hall)
  for (const ty of [315, 385, 455, 525, 615, 675]) {
    parts.push(`<rect x="318" y="${ty}" width="124" height="28" fill="none" stroke="${MID}" stroke-width="0.8"/>`);
  }
  // Archive shelving ticks (east wing)
  for (let sy = 290; sy <= 690; sy += 32) {
    parts.push(`<line x1="1085" y1="${sy}" x2="1195" y2="${sy}" stroke="${MID}" stroke-width="0.9"/>`);
  }

  // Section cut line A — A'
  parts.push(`<g stroke="${INK}" stroke-width="1.6">
    <line x1="145" y1="490" x2="210" y2="490"/>
    <line x1="225" y1="490" x2="1310" y2="490" stroke-dasharray="16 6 3 6"/>
    <line x1="1325" y1="490" x2="1395" y2="490"/>
    <polygon points="155,490 175,470 175,490" fill="${INK}"/>
    <polygon points="1385,490 1365,470 1365,490" fill="${INK}"/>
  </g>
  <text x="155" y="460" font-family="${FONT_MONO}" font-size="13" font-weight="500" fill="${INK}">A</text>
  <text x="1370" y="460" font-family="${FONT_MONO}" font-size="13" font-weight="500" fill="${INK}">A'</text>`);

  // Room labels
  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}" text-anchor="middle">
    <text x="380" y="300">MAIN READING HALL</text>
    <text x="380" y="314" fill="${MUTED}" font-size="9.5">±0.00 · 340 m²</text>
    <text x="668" y="476">OPEN COURTYARD</text>
    <text x="668" y="492" fill="${MUTED}" font-size="9.5">-0.15 · 260 m²</text>
    <text x="955" y="350">COMMUNITY GALLERY</text>
    <text x="955" y="365" fill="${MUTED}" font-size="9.5">±0.00 · 140 m²</text>
    <text x="1142" y="280">STACKS</text>
    <text x="1142" y="294" fill="${MUTED}" font-size="9.5">150 m²</text>
    <text x="740" y="762">PUBLIC ENTRY TERRACE (ROOF OVERHANG)</text>
  </g>`);

  // Dimension string top
  parts.push(`<g stroke="${MID}" stroke-width="0.8" fill="${MID}" font-family="${FONT_MONO}" font-size="10.5" text-anchor="middle">
    <line x1="280" y1="120" x2="1240" y2="120"/>
    ${gx.map((x) => `<line x1="${x}" y1="112" x2="${x}" y2="128"/><line x1="${x - 4}" y1="124" x2="${x + 4}" y2="116" stroke="${INK}"/>`).join('')}
    <text x="376" y="112">7.20 m</text>
    <text x="568" y="112">7.20 m</text>
    <text x="760" y="112">7.20 m</text>
    <text x="952" y="112">7.20 m</text>
    <text x="1144" y="112">7.20 m</text>
  </g>`);

  parts.push(northArrow(1435, 195, 22));
  parts.push(scaleBar(1240, 815, 220, 4, ['0', '2.5', '5', '10']));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 02',
    title: 'Ground Floor Plan — Grid A–F / 1–4',
    category: 'Civic',
    drawingType: 'Floor Plan',
    ratio: '16:10',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function civic03Section() {
  const groundY = 665;
  const parts = [];

  // Ground earth cut
  parts.push(`<rect x="110" y="${groundY}" width="1380" height="44" fill="url(#hatch-cut)" stroke="none"/>`);
  parts.push(`<line x1="110" y1="${groundY}" x2="1490" y2="${groundY}" stroke="${INK}" stroke-width="2.4"/>`);

  // Raised plinth slab
  parts.push(`<rect x="240" y="${groundY - 26}" width="1120" height="26" fill="${INK}"/>`);
  // Courtyard recessed bed
  parts.push(`<rect x="610" y="${groundY - 18}" width="370" height="18" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1"/>`);

  // Structural columns
  for (const cx of [290, 450, 610, 980, 1140, 1300]) {
    parts.push(`<rect x="${cx - 6}" y="350" width="12" height="${groundY - 26 - 350}" fill="${INK}"/>`);
  }

  // Main overhanging roof slab with courtyard opening
  parts.push(`<rect x="190" y="318" width="430" height="32" fill="${INK}"/>`);
  parts.push(`<rect x="970" y="318" width="440" height="32" fill="${INK}"/>`);

  // Clerestory stepped roof monitor on west reading hall
  parts.push(`<polygon points="290,318 290,235 550,210 550,318" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.4"/>`);
  parts.push(`<rect x="282" y="220" width="286" height="18" fill="${INK}"/>`);
  parts.push(`<line x1="550" y1="238" x2="550" y2="318" stroke="${INK}" stroke-width="1.1"/>`);
  // Louver ticks in clerestory
  for (let ly = 248; ly <= 310; ly += 12) {
    parts.push(`<line x1="544" y1="${ly}" x2="556" y2="${ly - 5}" stroke="${INK}" stroke-width="1"/>`);
  }

  // Interior mezzanine shelf lines
  parts.push(`<line x1="290" y1="535" x2="450" y2="535" stroke="${MID}" stroke-width="1.2"/>`);
  for (let bx = 1152; bx <= 1288; bx += 22) {
    parts.push(`<line x1="${bx}" y1="410" x2="${bx}" y2="${groundY - 26}" stroke="${MID}" stroke-width="0.9"/>`);
  }

  // Courtyard louver & tree datum wireframe
  parts.push(`<g stroke="${MID}" stroke-width="0.9" fill="none">
    <line x1="795" y1="${groundY - 18}" x2="795" y2="415"/>
    <ellipse cx="795" cy="390" rx="82" ry="52" stroke-dasharray="5 4"/>
    <line x1="795" y1="455" x2="740" y2="420"/>
    <line x1="795" y1="440" x2="848" y2="410"/>
  </g>`);

  // Cross-ventilation & daylight dashed vector lines
  parts.push(`<g stroke="${MID}" stroke-width="1.1" stroke-dasharray="7 5" fill="none">
    <path d="M 165 510 L 580 510 L 660 440 L 795 290"/>
    <path d="M 1425 480 L 1010 480 L 910 380 L 820 270"/>
    <path d="M 670 210 L 420 560"/>
  </g>`);

  // Vertical datum guides & level tags
  parts.push(`<line x1="115" y1="220" x2="1485" y2="220" stroke="${GUIDE}" stroke-width="0.9" stroke-dasharray="4 4"/>`);
  parts.push(`<line x1="115" y1="318" x2="1485" y2="318" stroke="${GUIDE}" stroke-width="0.9" stroke-dasharray="4 4"/>`);
  parts.push(datumTag(130, 220, '+7.60 RIDGE', 'left'));
  parts.push(datumTag(130, 318, '+6.00 EAVE', 'left'));
  parts.push(datumTag(130, groundY - 26, '+0.45 FFL', 'left'));
  parts.push(datumTag(1465, groundY, '±0.00 GL', 'right'));

  // Section callouts
  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}" text-anchor="middle">
    <text x="450" y="750">READING HALL</text>
    <text x="795" y="750">SHADED COURTYARD</text>
    <text x="1140" y="750">GALLERY &amp; ARCHIVE</text>
  </g>`);

  parts.push(scaleBar(1240, 815, 220, 4, ['0', '2.5', '5', '10']));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 03',
    title: "Longitudinal Section A–A' — Clerestory & Courtyard",
    category: 'Civic',
    drawingType: 'Section',
    ratio: '16:10',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function civic04Elevation() {
  const parts = [];
  const gy = 635;

  // Ground line
  parts.push(`<line x1="110" y1="${gy}" x2="1090" y2="${gy}" stroke="${INK}" stroke-width="2.2"/>`);
  // Plinth
  parts.push(`<rect x="170" y="${gy - 22}" width="860" height="22" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.3"/>`);

  // Horizontal slab & parapet edges
  parts.push(`<rect x="145" y="340" width="910" height="32" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.8"/>`);
  parts.push(`<rect x="180" y="255" width="320" height="85" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.2"/>`);
  parts.push(`<rect x="170" y="242" width="340" height="14" fill="${INK}"/>`);

  // Vertical facade bay louver modules
  const bays = [[180, 390], [420, 560], [640, 810], [840, 1020]];
  bays.forEach(([x1, x2], idx) => {
    parts.push(`<rect x="${x1}" y="372" width="${x2 - x1}" height="${gy - 22 - 372}" fill="none" stroke="${INK}" stroke-width="1.1"/>`);
    const step = idx === 1 ? 18 : 11;
    for (let x = x1 + step; x < x2; x += step) {
      parts.push(`<line x1="${x}" y1="372" x2="${x}" y2="${gy - 22}" stroke="${idx === 2 ? FAINT : MID}" stroke-width="${idx === 2 ? 0.7 : 0.95}"/>`);
    }
  });

  // Entry portal clear opening
  parts.push(`<rect x="560" y="372" width="80" height="${gy - 22 - 372}" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.2"/>`);
  parts.push(`<line x1="600" y1="372" x2="600" y2="${gy - 22}" stroke="${MID}" stroke-width="0.9"/>`);

  // Proportion & bay dimension lines
  parts.push(`<g stroke="${MID}" stroke-width="0.8" fill="${MID}" font-family="${FONT_MONO}" font-size="10.5" text-anchor="middle">
    <line x1="180" y1="185" x2="1020" y2="185"/>
    <line x1="180" y1="175" x2="180" y2="195"/>
    <line x1="420" y1="175" x2="420" y2="195"/>
    <line x1="640" y1="175" x2="640" y2="195"/>
    <line x1="840" y1="175" x2="840" y2="195"/>
    <line x1="1020" y1="175" x2="1020" y2="195"/>
    <text x="300" y="174">MODULE 200 mm</text>
    <text x="530" y="174">THRESHOLD</text>
    <text x="740" y="174">COURTYARD</text>
    <text x="930" y="174">LOUVER BAY</text>
  </g>`);

  parts.push(datumTag(100, 242, '+7.60', 'left'));
  parts.push(datumTag(100, 340, '+6.00', 'left'));
  parts.push(datumTag(100, gy, '±0.00', 'left'));
  parts.push(scaleBar(860, 715, 210, 4, ['0', '1', '2', '4']));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 04',
    title: 'South Facade Bay Elevation & Screen Rhythm',
    category: 'Civic',
    drawingType: 'Elevation',
    ratio: '4:3',
    scale: '1:50',
    body: parts.join('\n'),
  });
}

// ============================================================
// PROJECT 2: RESIDENTIAL (Courtyard House)
// ============================================================
function residential01Plan() {
  const parts = [];
  const plots = [
    { label: 'LEVEL 01 — GROUND (+0.00)', x0: 210, y0: 195 },
    { label: 'LEVEL 02 — UPPER (+3.20)', x0: 660, y0: 195 },
  ];
  const pw = 310;
  const ph = 490;

  plots.forEach((p, idx) => {
    // Grid ticks
    [0, 155, 310].forEach((dx, i) => {
      const gx = p.x0 + dx;
      parts.push(`<line x1="${gx}" y1="${p.y0 - 28}" x2="${gx}" y2="${p.y0 + ph + 18}" stroke="${FAINT}" stroke-width="0.8" stroke-dasharray="8 5"/>`);
      parts.push(gridBubble(gx, p.y0 - 44, ['A', 'B', 'C'][i], 11));
    });
    [0, 122, 245, 368, 490].forEach((dy, i) => {
      const gy = p.y0 + dy;
      parts.push(`<line x1="${p.x0 - 22}" y1="${gy}" x2="${p.x0 + pw + 18}" y2="${gy}" stroke="${FAINT}" stroke-width="0.8" stroke-dasharray="8 5"/>`);
      if (idx === 0) parts.push(gridBubble(p.x0 - 38, gy, String(i + 1), 11));
    });

    // Plot boundary & party walls
    parts.push(`<rect x="${p.x0}" y="${p.y0}" width="${pw}" height="${ph}" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.8"/>`);
    parts.push(`<rect x="${p.x0}" y="${p.y0}" width="9" height="${ph}" fill="${INK}"/>`);
    parts.push(`<rect x="${p.x0 + pw - 9}" y="${p.y0}" width="9" height="${ph}" fill="${INK}"/>`);

    if (idx === 0) {
      // Ground floor: entry setback, living, central lightwell, dining/kitchen, rear bedroom
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 80}" width="${pw}" height="8" fill="${INK}"/>`);
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 215}" width="${pw}" height="8" fill="${INK}"/>`);
      parts.push(`<rect x="${p.x0 + 40}" y="${p.y0 + 223}" width="230" height="120" fill="url(#hatch-court)" stroke="${MID}" stroke-width="1"/>`);
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 343}" width="${pw}" height="8" fill="${INK}"/>`);
      // Stair treads
      for (let t = 0; t < 11; t++) {
        parts.push(`<line x1="${p.x0 + 20}" y1="${p.y0 + 100 + t * 10}" x2="${p.x0 + 62}" y2="${p.y0 + 100 + t * 10}" stroke="${MID}" stroke-width="0.9"/>`);
      }
      parts.push(`<g font-family="${FONT_MONO}" font-size="10" fill="${INK}" text-anchor="middle">
        <text x="${p.x0 + 155}" y="${p.y0 + 46}">SETBACK / CARPORT</text>
        <text x="${p.x0 + 168}" y="${p.y0 + 154}">LIVING ROOM</text>
        <text x="${p.x0 + 155}" y="${p.y0 + 286}">LIGHTWELL COURT</text>
        <text x="${p.x0 + 155}" y="${p.y0 + 420}">DINING &amp; SERVICE</text>
      </g>`);
    } else {
      // Upper floor: double height void + bedrooms + front loggia
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 65}" width="${pw}" height="8" fill="${INK}"/>`);
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 215}" width="${pw}" height="8" fill="${INK}"/>`);
      parts.push(`<rect x="${p.x0 + 40}" y="${p.y0 + 223}" width="230" height="120" fill="${BG_PAPER}" stroke="${MID}" stroke-width="1"/>`);
      parts.push(`<line x1="${p.x0 + 40}" y1="${p.y0 + 223}" x2="${p.x0 + 270}" y2="${p.y0 + 343}" stroke="${FAINT}" stroke-width="1" stroke-dasharray="6 4"/>`);
      parts.push(`<line x1="${p.x0 + 270}" y1="${p.y0 + 223}" x2="${p.x0 + 40}" y2="${p.y0 + 343}" stroke="${FAINT}" stroke-width="1" stroke-dasharray="6 4"/>`);
      parts.push(`<rect x="${p.x0}" y="${p.y0 + 343}" width="${pw}" height="8" fill="${INK}"/>`);
      // Corridor bridge along lightwell
      parts.push(`<rect x="${p.x0 + 9}" y="${p.y0 + 223}" width="31" height="120" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1"/>`);
      parts.push(`<g font-family="${FONT_MONO}" font-size="10" fill="${INK}" text-anchor="middle">
        <text x="${p.x0 + 155}" y="${p.y0 + 38}">LOGGIA</text>
        <text x="${p.x0 + 155}" y="${p.y0 + 146}">BEDROOM 01</text>
        <text x="${p.x0 + 155}" y="${p.y0 + 286}">VOID</text>
        <text x="${p.x0 + 155}" y="${p.y0 + 420}">BEDROOM 02</text>
      </g>`);
    }

    parts.push(`<text x="${p.x0}" y="${p.y0 + ph + 38}" font-family="${FONT_MONO}" font-size="10.5" fill="${INK}" letter-spacing="0.8">${esc(p.label)}</text>`);
  });

  // Plot dimensions
  parts.push(`<text x="365" y="752" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${MUTED}">PLOT 8.0 × 24.0 m</text>`);
  parts.push(northArrow(1060, 210, 18));
  parts.push(scaleBar(860, 725, 200, 4, ['0', '2', '4', '8']));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 01',
    title: 'Infill Plot Plans — Levels 01 & 02 (8 × 24 m)',
    category: 'Residential',
    drawingType: 'Floor Plan',
    ratio: '4:3',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function residential02Section() {
  const parts = [];
  const gy = 690;

  parts.push(`<rect x="130" y="${gy}" width="1340" height="40" fill="url(#hatch-cut)"/>`);
  parts.push(`<line x1="130" y1="${gy}" x2="1470" y2="${gy}" stroke="${INK}" stroke-width="2.4"/>`);

  // Building outer shell & slabs
  const bx = 270;
  const bw = 1040;
  // Ground slab
  parts.push(`<rect x="${bx}" y="${gy - 18}" width="${bw}" height="18" fill="${INK}"/>`);
  // Level 2 slab split around central court void
  parts.push(`<rect x="${bx}" y="470" width="380" height="22" fill="${INK}"/>`);
  parts.push(`<rect x="${bx + 660}" y="470" width="380" height="22" fill="${INK}"/>`);

  // Outer masonry walls
  parts.push(`<rect x="${bx}" y="270" width="14" height="${gy - 270}" fill="${INK}"/>`);
  parts.push(`<rect x="${bx + bw - 14}" y="270" width="14" height="${gy - 270}" fill="${INK}"/>`);
  // Inner court walls (wireframe window mullions)
  parts.push(`<line x1="${bx + 380}" y1="270" x2="${bx + 380}" y2="${gy - 18}" stroke="${INK}" stroke-width="1.4"/>`);
  parts.push(`<line x1="${bx + 660}" y1="270" x2="${bx + 660}" y2="${gy - 18}" stroke="${INK}" stroke-width="1.4"/>`);

  // Pitched roof silhouettes flanking open court
  parts.push(`<polygon points="${bx - 24},280 ${bx + 190},190 ${bx + 404},280" fill="${BG_SHEET}" stroke="${INK}" stroke-width="2"/>`);
  parts.push(`<polygon points="${bx + 636},280 ${bx + 850},190 ${bx + 1064},280" fill="${BG_SHEET}" stroke="${INK}" stroke-width="2"/>`);
  parts.push(`<line x1="${bx}" y1="280" x2="${bx + 380}" y2="280" stroke="${INK}" stroke-width="1.2"/>`);
  parts.push(`<line x1="${bx + 660}" y1="280" x2="${bx + bw}" y2="280" stroke="${INK}" stroke-width="1.2"/>`);

  // Stair profile & diagonal sun rays entering central courtyard
  for (let i = 0; i < 9; i++) {
    parts.push(`<polyline points="${bx + 290 + i * 10},${gy - 18 - i * 20} ${bx + 290 + i * 10},${gy - 38 - i * 20} ${bx + 300 + i * 10},${gy - 38 - i * 20}" fill="none" stroke="${MID}" stroke-width="1"/>`);
  }
  parts.push(`<g stroke="${MID}" stroke-width="1" stroke-dasharray="6 5">
    <line x1="720" y1="150" x2="880" y2="${gy - 18}"/>
    <line x1="650" y1="150" x2="810" y2="${gy - 18}"/>
  </g>`);

  parts.push(datumTag(140, 190, '+6.20 RIDGE', 'left'));
  parts.push(datumTag(140, 470, '+3.20 L2 FFL', 'left'));
  parts.push(datumTag(140, gy - 18, '+0.20 L1 FFL', 'left'));
  parts.push(datumTag(1460, gy, '±0.00 GL', 'right'));

  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}" text-anchor="middle">
    <text x="460" y="590">LIVING / L1</text>
    <text x="460" y="388">BEDROOM 01</text>
    <text x="790" y="590">LIGHTWELL COURT</text>
    <text x="1120" y="590">DINING / SERVICE</text>
    <text x="1120" y="388">BEDROOM 02</text>
  </g>`);

  parts.push(scaleBar(1240, 815, 220, 4, ['0', '2', '4', '8']));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 02',
    title: "Longitudinal Section B–B' — Courtyard Stack",
    category: 'Residential',
    drawingType: 'Section',
    ratio: '16:10',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function residential03Elevation() {
  const parts = [];
  const gy = 695;

  parts.push(`<line x1="160" y1="${gy}" x2="1340" y2="${gy}" stroke="${INK}" stroke-width="2.2"/>`);
  // Neighbor party wall ghost outlines
  parts.push(`<rect x="260" y="295" width="220" height="${gy - 295}" fill="${BG_PAPER}" stroke="${FAINT}" stroke-width="1" stroke-dasharray="6 5"/>`);
  parts.push(`<rect x="1020" y="310" width="220" height="${gy - 310}" fill="${BG_PAPER}" stroke="${FAINT}" stroke-width="1" stroke-dasharray="6 5"/>`);

  // Main street facade (8.0 m scaled wide)
  const fx = 480;
  const fw = 540;
  parts.push(`<rect x="${fx}" y="255" width="${fw}" height="${gy - 255}" fill="${BG_SHEET}" stroke="${INK}" stroke-width="2"/>`);
  // Recessed upper loggia screen
  parts.push(`<rect x="${fx + 38}" y="295" width="${fw - 76}" height="175" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.4"/>`);
  for (let x = fx + 54; x < fx + fw - 44; x += 14) {
    parts.push(`<line x1="${x}" y1="295" x2="${x}" y2="470" stroke="${MID}" stroke-width="0.9"/>`);
  }
  // Slab fascia band
  parts.push(`<rect x="${fx}" y="470" width="${fw}" height="24" fill="${INK}"/>`);
  // Ground entry gate & recessed vestibule
  parts.push(`<rect x="${fx + 38}" y="535" width="250" height="${gy - 535}" fill="none" stroke="${INK}" stroke-width="1.3"/>`);
  parts.push(`<rect x="${fx + 320}" y="515" width="182" height="${gy - 515}" fill="url(#hatch-court)" stroke="${INK}" stroke-width="1.3"/>`);
  parts.push(`<line x1="${fx}" y1="255" x2="${fx + fw}" y2="255" stroke="${INK}" stroke-width="3.2"/>`);

  // Dimension strings
  parts.push(`<g stroke="${MID}" stroke-width="0.8" fill="${MID}" font-family="${FONT_MONO}" font-size="10.5" text-anchor="middle">
    <line x1="${fx}" y1="195" x2="${fx + fw}" y2="195"/>
    <line x1="${fx}" y1="185" x2="${fx}" y2="205"/>
    <line x1="${fx + fw}" y1="185" x2="${fx + fw}" y2="205"/>
    <text x="${fx + fw / 2}" y="184">8.00 m FRONTAGE</text>
  </g>`);

  parts.push(datumTag(425, 255, '+6.20', 'right'));
  parts.push(datumTag(425, 470, '+3.20', 'right'));
  parts.push(datumTag(425, gy, '±0.00', 'right'));
  parts.push(scaleBar(1110, 775, 210, 4, ['0', '1', '2', '4']));

  return wrapPlate({
    width: 1500,
    height: 1000,
    code: 'PL. 03',
    title: 'Street Elevation — Recessed Loggia & Screen',
    category: 'Residential',
    drawingType: 'Elevation',
    ratio: '3:2',
    scale: '1:50',
    body: parts.join('\n'),
  });
}

function residential04Axon() {
  const ox = 560;
  const s = 18;
  const parts = [];

  // Vertical dashed alignment guides between exploded layers
  for (const [x, y] of [[0, 0], [8, 0], [8, 16], [0, 16]]) {
    parts.push(isoLine(ox, 560, s, [x, y, 0], [x, y, 22], `stroke="${FAINT}" stroke-width="0.85" stroke-dasharray="4 4"`));
  }

  // Layer 1: Ground level
  parts.push(isoPoly(ox, 560, s, [[0, 0, 0], [8, 0, 0], [8, 16, 0], [0, 16, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.5"`));
  parts.push(isoPoly(ox, 560, s, [[1, 6, 0], [7, 6, 0], [7, 10, 0], [1, 10, 0]], `fill="url(#hatch-court)" stroke="${MID}" stroke-width="1"`));

  // Layer 2: Upper sleeping volume
  parts.push(isoPoly(ox, 420, s, [[0, 0, 0], [8, 0, 0], [8, 6, 0], [0, 6, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoPoly(ox, 420, s, [[0, 0, 3], [8, 0, 3], [8, 6, 3], [0, 6, 3]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoLine(ox, 420, s, [8, 0, 0], [8, 0, 3], `stroke="${INK}" stroke-width="1.1"`));
  parts.push(isoLine(ox, 420, s, [8, 6, 0], [8, 6, 3], `stroke="${INK}" stroke-width="1.1"`));
  parts.push(isoLine(ox, 420, s, [0, 6, 0], [0, 6, 3], `stroke="${INK}" stroke-width="1.1"`));

  parts.push(isoPoly(ox, 420, s, [[0, 10, 0], [8, 10, 0], [8, 16, 0], [0, 16, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoPoly(ox, 420, s, [[0, 10, 3], [8, 10, 3], [8, 16, 3], [0, 16, 3]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoLine(ox, 420, s, [8, 10, 0], [8, 10, 3], `stroke="${INK}" stroke-width="1.1"`));
  parts.push(isoLine(ox, 420, s, [8, 16, 0], [8, 16, 3], `stroke="${INK}" stroke-width="1.1"`));
  parts.push(isoLine(ox, 420, s, [0, 16, 0], [0, 16, 3], `stroke="${INK}" stroke-width="1.1"`));

  // Connecting gallery bridge
  parts.push(isoPoly(ox, 420, s, [[0, 6, 0], [1.4, 6, 0], [1.4, 10, 0], [0, 10, 0]], `fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.1"`));

  // Layer 3: Roof plane
  parts.push(isoPoly(ox, 275, s, [[-0.5, -0.5, 0], [8.5, -0.5, 0], [8.5, 6.2, 0], [-0.5, 6.2, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"`));
  parts.push(isoLine(ox, 275, s, [-0.5, 2.8, 1.4], [8.5, 2.8, 1.4], `stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoPoly(ox, 275, s, [[-0.5, 9.8, 0], [8.5, 9.8, 0], [8.5, 16.5, 0], [-0.5, 16.5, 0]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"`));
  parts.push(isoLine(ox, 275, s, [-0.5, 13.1, 1.4], [8.5, 13.1, 1.4], `stroke="${INK}" stroke-width="1.3"`));

  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}">
    <text x="820" y="295">03 / ROOF ENVELOPE</text>
    <line x1="700" y1="291" x2="810" y2="291" stroke="${MID}" stroke-width="0.8"/>
    <text x="820" y="455">02 / SPLIT UPPER VOLUMES</text>
    <line x1="710" y1="451" x2="810" y2="451" stroke="${MID}" stroke-width="0.8"/>
    <text x="820" y="615">01 / GROUND &amp; LIGHTWELL</text>
    <line x1="700" y1="611" x2="810" y2="611" stroke="${MID}" stroke-width="0.8"/>
  </g>`);

  parts.push(northArrow(1040, 195, 18));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 04',
    title: 'Exploded Axonometric — Split Volumes & Bridge',
    category: 'Residential',
    drawingType: 'Axonometric',
    ratio: '4:3',
    scale: '1:150',
    body: parts.join('\n'),
  });
}

// ============================================================
// PROJECT 3: ADAPTIVE REUSE (Shophouse Gallery)
// ============================================================
function reuse01Plan() {
  const parts = [];
  const x0 = 240;
  const y0 = 190;
  const w = 720;
  const h = 390;

  // Grid bubbles
  [0, 180, 360, 540, 720].forEach((dx, i) => {
    parts.push(`<line x1="${x0 + dx}" y1="${y0 - 28}" x2="${x0 + dx}" y2="${y0 + h + 28}" stroke="${FAINT}" stroke-width="0.8" stroke-dasharray="8 6"/>`);
    parts.push(gridBubble(x0 + dx, y0 - 44, String(i + 1), 11));
  });

  // Existing masonry party walls (diagonal cross-hatch!)
  parts.push(`<rect x="${x0}" y="${y0}" width="${w}" height="28" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.5"/>`);
  parts.push(`<rect x="${x0}" y="${y0 + h - 28}" width="${w}" height="28" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.5"/>`);
  parts.push(`<rect x="${x0}" y="${y0}" width="24" height="125" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.5"/>`);
  parts.push(`<rect x="${x0}" y="${y0 + h - 125}" width="24" height="125" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.5"/>`);
  parts.push(`<rect x="${x0 + w - 24}" y="${y0}" width="24" height="${h}" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.5"/>`);

  // Removed historic partition (dashed)
  parts.push(`<rect x="${x0 + 230}" y="${y0 + 28}" width="14" height="${h - 56}" fill="none" stroke="${MUTED}" stroke-width="1" stroke-dasharray="5 4"/>`);

  // New independent structural insertion (solid Stark Black poché)
  parts.push(`<rect x="${x0 + 160}" y="${y0 + 68}" width="12" height="165" fill="${INK}"/>`);
  parts.push(`<rect x="${x0 + 350}" y="${y0 + 148}" width="12" height="175" fill="${INK}"/>`);
  parts.push(`<rect x="${x0 + 505}" y="${y0 + 68}" width="12" height="145" fill="${INK}"/>`);
  parts.push(`<rect x="${x0 + 160}" y="${y0 + 68}" width="240" height="8" fill="${INK}"/>`);
  parts.push(`<rect x="${x0 + 362}" y="${y0 + 315}" width="210" height="8" fill="${INK}"/>`);

  // Steel mezzanine column markers (clear of existing walls)
  for (const cx of [190, 360, 530, 640]) {
    parts.push(`<rect x="${x0 + cx - 5}" y="${y0 + 56 - 5}" width="10" height="10" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"/>`);
    parts.push(`<rect x="${x0 + cx - 5}" y="${y0 + h - 56 - 5}" width="10" height="10" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"/>`);
  }

  // Labels
  parts.push(`<g font-family="${FONT_MONO}" font-size="10.5" fill="${INK}" text-anchor="middle">
    <text x="${x0 + 95}" y="${y0 + 198}">FOYER</text>
    <text x="${x0 + 265}" y="${y0 + 198}">GALLERY A</text>
    <text x="${x0 + 445}" y="${y0 + 198}">GALLERY B</text>
    <text x="${x0 + 605}" y="${y0 + 198}">ARCHIVE</text>
  </g>`);

  // Drawing Key legend
  parts.push(`<g transform="translate(240, 650)" font-family="${FONT_MONO}" font-size="10.5" fill="${INK}">
    <text x="0" y="0" fill="${MUTED}" letter-spacing="1.2">INTERVENTION KEY</text>
    <rect x="0" y="16" width="36" height="14" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.1"/>
    <text x="48" y="27">EXISTING MASONRY</text>

    <rect x="210" y="16" width="36" height="14" fill="none" stroke="${MUTED}" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="258" y="27">REMOVED PARTITION</text>

    <rect x="440" y="16" width="36" height="14" fill="${INK}"/>
    <text x="488" y="27">NEW INSERTION</text>
  </g>`);

  parts.push(northArrow(1045, 225, 18));
  parts.push(scaleBar(860, 725, 200, 4, ['0', '2', '4', '8']));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 01',
    title: 'Intervention Plan — Existing Shell & New Insertion',
    category: 'Adaptive Reuse',
    drawingType: 'Floor Plan',
    ratio: '4:3',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function reuse02Section() {
  const parts = [];
  const gy = 695;

  parts.push(`<rect x="130" y="${gy}" width="1340" height="36" fill="url(#hatch-cut)"/>`);
  parts.push(`<line x1="130" y1="${gy}" x2="1470" y2="${gy}" stroke="${INK}" stroke-width="2.4"/>`);

  // Existing shophouse masonry shell (hatched ends)
  parts.push(`<rect x="240" y="280" width="24" height="${gy - 280}" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.6"/>`);
  parts.push(`<rect x="1336" y="280" width="24" height="${gy - 280}" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.6"/>`);

  // Existing timber roof trusses
  parts.push(`<polygon points="230,290 800,175 1370,290" fill="none" stroke="${INK}" stroke-width="2"/>`);
  for (let tx = 360; tx <= 1240; tx += 145) {
    const ry = 290 - ((tx - 230 <= 570 ? tx - 230 : 1370 - tx) / 570) * 115;
    parts.push(`<line x1="${tx}" y1="${ry}" x2="${tx}" y2="290" stroke="${MID}" stroke-width="1.1"/>`);
  }
  parts.push(`<line x1="264" y1="290" x2="1336" y2="290" stroke="${MID}" stroke-width="1.4"/>`);

  // Skylight cut opening
  parts.push(`<rect x="705" y="165" width="190" height="32" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"/>`);
  parts.push(`<g stroke="${MID}" stroke-width="1" stroke-dasharray="6 5">
    <line x1="720" y1="197" x2="640" y2="${gy}"/>
    <line x1="880" y1="197" x2="960" y2="${gy}"/>
  </g>`);

  // Suspended new steel mezzanine deck (detached from existing masonry by shadow gap!)
  parts.push(`<rect x="330" y="470" width="320" height="16" fill="${INK}"/>`);
  parts.push(`<rect x="950" y="470" width="320" height="16" fill="${INK}"/>`);
  // Steel hanger rods from truss chord
  for (const hx of [380, 600, 1000, 1220]) {
    parts.push(`<line x1="${hx}" y1="290" x2="${hx}" y2="470" stroke="${INK}" stroke-width="1.1"/>`);
  }
  // Independent exhibition partition boxes below
  parts.push(`<rect x="360" y="${gy - 190}" width="12" height="190" fill="${INK}"/>`);
  parts.push(`<rect x="1120" y="${gy - 190}" width="12" height="190" fill="${INK}"/>`);

  parts.push(datumTag(140, 175, '+8.40 TRUSS', 'left'));
  parts.push(datumTag(140, 290, '+6.10 TIE', 'left'));
  parts.push(datumTag(140, 470, '+3.40 MEZZ', 'left'));
  parts.push(datumTag(1460, gy, '±0.00 GL', 'right'));

  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}" text-anchor="middle">
    <text x="490" y="445">STEEL MEZZANINE</text>
    <text x="800" y="640">CENTRAL ATRIUM / LIGHT SHAFT</text>
    <text x="1110" y="445">READING LOFT</text>
  </g>`);

  parts.push(scaleBar(1240, 815, 220, 4, ['0', '2', '4', '8']));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 02',
    title: "Longitudinal Section C–C' — Suspended Mezzanine",
    category: 'Adaptive Reuse',
    drawingType: 'Section',
    ratio: '16:10',
    scale: '1:100',
    body: parts.join('\n'),
  });
}

function reuse03Detail() {
  const parts = [];

  // Existing masonry wall vertical section (left)
  parts.push(`<rect x="220" y="135" width="170" height="585" fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.8"/>`);
  // Lime plaster coat
  parts.push(`<rect x="390" y="135" width="14" height="585" fill="${BG_PAPER}" stroke="${MID}" stroke-width="1"/>`);

  // 40 mm shadow gap clearance zone
  parts.push(`<line x1="444" y1="135" x2="444" y2="720" stroke="${FAINT}" stroke-width="0.9" stroke-dasharray="6 4"/>`);

  // New steel I-beam edge profile (detached!)
  parts.push(`<path d="M 444 375 H 555 V 393 H 510 V 497 H 555 V 515 H 444 V 497 H 489 V 393 H 444 Z" fill="${INK}"/>`);

  // New timber floor deck resting on top of flange
  parts.push(`<rect x="444" y="340" width="490" height="35" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"/>`);
  parts.push(`<line x1="444" y1="358" x2="934" y2="358" stroke="${MID}" stroke-width="0.9"/>`);
  for (let tx = 480; tx < 930; tx += 46) {
    parts.push(`<line x1="${tx}" y1="340" x2="${tx}" y2="358" stroke="${MID}" stroke-width="0.9"/>`);
  }
  // Sub-beam extension
  parts.push(`<rect x="555" y="393" width="379" height="104" fill="none" stroke="${INK}" stroke-width="1.3"/>`);
  parts.push(`<line x1="555" y1="497" x2="934" y2="497" stroke="${INK}" stroke-width="1.5"/>`);

  // Steel hanger rod connecting upwards
  parts.push(`<rect x="493" y="135" width="12" height="205" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.3"/>`);

  // Callout leaders
  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}">
    <line x1="300" y1="240" x2="115" y2="240" stroke="${MID}" stroke-width="0.8"/>
    <text x="108" y="234" text-anchor="end">EXISTING</text>
    <text x="108" y="249" text-anchor="end" fill="${MUTED}">BRICK 300 mm</text>

    <line x1="424" y1="600" x2="640" y2="600" stroke="${MID}" stroke-width="0.8"/>
    <text x="648" y="604">40 mm SHADOW GAP (REVERSIBLE)</text>

    <line x1="555" y1="445" x2="640" y2="445" stroke="${MID}" stroke-width="0.8"/>
    <text x="648" y="449">WF 150×150 STEEL EDGE BEAM</text>

    <line x1="720" y1="340" x2="720" y2="245" stroke="${MID}" stroke-width="0.8"/>
    <text x="720" y="232" text-anchor="middle">25 mm TIMBER DECKING</text>

    <line x1="505" y1="190" x2="640" y2="190" stroke="${MID}" stroke-width="0.8"/>
    <text x="648" y="194">Ø16 mm HANGER ROD</text>
  </g>`);

  parts.push(scaleBar(860, 725, 190, 4, ['0', '100', '200', '400'], 'mm'));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 03',
    title: 'Wall-to-Mezzanine Junction Detail (Reversible)',
    category: 'Adaptive Reuse',
    drawingType: 'Detail',
    ratio: '4:3',
    scale: '1:20',
    body: parts.join('\n'),
  });
}

function reuse04Axon() {
  const ox = 720;
  const oy = 320;
  const s = 18;
  const parts = [];

  // Existing outer masonry shell (cutaway)
  parts.push(isoPoly(ox, oy, s, [[0, 0, 0], [22, 0, 0], [22, 10, 0], [0, 10, 0]], `fill="${BG_PAPER}" stroke="${MID}" stroke-width="1"`));
  parts.push(isoPoly(ox, oy, s, [[0, 0, 0], [22, 0, 0], [22, 0, 8], [0, 0, 8]], `fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoPoly(ox, oy, s, [[22, 0, 0], [22, 10, 0], [22, 10, 8], [22, 0, 8]], `fill="url(#hatch-existing)" stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoPoly(ox, oy, s, [[0, 0, 0], [0, 10, 0], [0, 10, 5.5], [0, 0, 5.5]], `fill="none" stroke="${MID}" stroke-width="1" stroke-dasharray="5 4"`));

  // New white/black gallery box inserted cleanly inside
  parts.push(isoPoly(ox, oy, s, [[2, 1.5, 0.2], [9, 1.5, 0.2], [9, 8.2, 0.2], [2, 8.2, 0.2]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.5"`));
  parts.push(isoPoly(ox, oy, s, [[2, 1.5, 4.2], [9, 1.5, 4.2], [9, 8.2, 4.2], [2, 8.2, 4.2]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"`));
  parts.push(isoLine(ox, oy, s, [9, 1.5, 0.2], [9, 1.5, 4.2], `stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoLine(ox, oy, s, [9, 8.2, 0.2], [9, 8.2, 4.2], `stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoLine(ox, oy, s, [2, 8.2, 0.2], [2, 8.2, 4.2], `stroke="${INK}" stroke-width="1.4"`));

  parts.push(isoPoly(ox, oy, s, [[13, 1.5, 0.2], [20, 1.5, 0.2], [20, 8.2, 0.2], [13, 8.2, 0.2]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.5"`));
  parts.push(isoPoly(ox, oy, s, [[13, 1.5, 4.2], [20, 1.5, 4.2], [20, 8.2, 4.2], [13, 8.2, 4.2]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.6"`));
  parts.push(isoLine(ox, oy, s, [20, 1.5, 0.2], [20, 1.5, 4.2], `stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoLine(ox, oy, s, [20, 8.2, 0.2], [20, 8.2, 4.2], `stroke="${INK}" stroke-width="1.4"`));
  parts.push(isoLine(ox, oy, s, [13, 8.2, 0.2], [13, 8.2, 4.2], `stroke="${INK}" stroke-width="1.4"`));

  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}">
    <text x="230" y="250">EXISTING ENVELOPE (HATCHED)</text>
    <text x="230" y="268" fill="${MUTED}">RETAINED PARTY WALLS</text>
    <text x="1040" y="610">INDEPENDENT GALLERY MODULES</text>
    <text x="1040" y="628" fill="${MUTED}">CLEAR 40 mm SHADOW OFFSET</text>
  </g>`);

  parts.push(northArrow(1340, 195, 20));

  return wrapPlate({
    width: 1500,
    height: 1000,
    code: 'PL. 04',
    title: 'Cutaway Axonometric — Shell vs. Insertion',
    category: 'Adaptive Reuse',
    drawingType: 'Axonometric',
    ratio: '3:2',
    scale: '1:150',
    body: parts.join('\n'),
  });
}

// ============================================================
// PROJECT 4: PHYSICAL MODEL (Canopy Study)
// ============================================================
function model01Ortho() {
  const ox = 780;
  const oy = 350;
  const s = 17;
  const parts = [];

  // Camera framing registration box
  parts.push(`<rect x="190" y="150" width="1220" height="635" fill="none" stroke="${FAINT}" stroke-width="1" stroke-dasharray="10 6"/>`);
  parts.push(`<g stroke="${INK}" stroke-width="1.2">
    <path d="M 190 175 V 150 H 215"/><path d="M 1385 150 H 1410 V 175"/>
    <path d="M 190 760 V 785 H 215"/><path d="M 1385 785 H 1410 V 760"/>
  </g>`);
  parts.push(`<text x="800" y="176" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${MUTED}" letter-spacing="1.4">MODEL PHOTOGRAPH FRAME — 600 × 400 mm PLINTH (1:100)</text>`);

  // Raised model plinth base (600 x 400 mm proportional 24 x 16)
  parts.push(isoPoly(ox, oy, s, [[0, 0, 0], [24, 0, 0], [24, 16, 0], [0, 16, 0]], `fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.6"`));
  parts.push(isoPoly(ox, oy, s, [[0, 16, 0], [24, 16, 0], [24, 16, 1.4], [0, 16, 1.4]], `fill="#E2E2DE" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoPoly(ox, oy, s, [[24, 0, 0], [24, 16, 0], [24, 16, 1.4], [24, 0, 1.4]], `fill="#D4D4CF" stroke="${INK}" stroke-width="1.3"`));
  parts.push(isoPoly(ox, oy, s, [[0, 0, 1.4], [24, 0, 1.4], [24, 16, 1.4], [0, 16, 1.4]], `fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.4"`));

  // Column grid & basswood louver canopy wireframe
  for (const [cx, cy] of [[5, 3], [5, 13], [19, 3], [19, 13]]) {
    parts.push(isoLine(ox, oy, s, [cx, cy, 1.4], [cx, cy, 6.4], `stroke="${INK}" stroke-width="1.5"`));
  }
  // Louver ribs across canopy frame
  parts.push(isoPoly(ox, oy, s, [[2, 2, 6.4], [22, 2, 6.4], [22, 14, 6.4], [2, 14, 6.4]], `fill="${BG_SHEET}" fill-opacity="0.7" stroke="${INK}" stroke-width="1.8"`));
  for (let rx = 3; rx <= 21; rx += 1.2) {
    parts.push(isoLine(ox, oy, s, [rx, 2, 6.4], [rx, 14, 6.4], `stroke="${INK}" stroke-width="0.8"`));
  }
  // Projected shadow hatch lines on plinth
  parts.push(isoPoly(ox, oy, s, [[4, 4, 1.4], [23, 4, 1.4], [23, 15, 1.4], [4, 15, 1.4]], `fill="url(#hatch-court)" stroke="none" opacity="0.85"`));

  // Center crosshair
  parts.push(`<g stroke="${MID}" stroke-width="0.9">
    <line x1="785" y1="470" x2="815" y2="470"/><line x1="800" y1="455" x2="800" y2="485"/>
  </g>`);

  parts.push(`<text x="220" y="762" font-family="${FONT_MONO}" font-size="10.5" fill="${MUTED}">MATERIAL SLOT: BASSWOOD / MUSEUM BOARD · 1:100</text>`);
  parts.push(scaleBar(1170, 748, 210, 4, ['0', '100', '200', '400'], 'mm'));

  return wrapPlate({
    width: 1600,
    height: 1000,
    code: 'PL. 01',
    title: 'Model Plinth Framing & Canopy Structure',
    category: 'Physical Model',
    drawingType: 'Model Study',
    ratio: '16:10',
    scale: '1:100',
    slotLabel: 'MODEL PHOTO SLOT — REPLACE WITH STUDIO PHOTO',
    body: parts.join('\n'),
  });
}

function model02Elevation() {
  const parts = [];
  const gy = 650;

  parts.push(`<line x1="150" y1="${gy}" x2="1350" y2="${gy}" stroke="${INK}" stroke-width="2.2"/>`);
  // Plinth base
  parts.push(`<rect x="220" y="${gy - 30}" width="1060" height="30" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1.4"/>`);

  // Twin primary columns
  parts.push(`<rect x="470" y="340" width="20" height="${gy - 30 - 340}" fill="${INK}"/>`);
  parts.push(`<rect x="970" y="340" width="20" height="${gy - 30 - 340}" fill="${INK}"/>`);

  // Long cantilever canopy beam with louver depth ticks
  parts.push(`<rect x="250" y="305" width="990" height="35" fill="${BG_SHEET}" stroke="${INK}" stroke-width="2"/>`);
  for (let bx = 266; bx < 1235; bx += 22) {
    parts.push(`<line x1="${bx}" y1="305" x2="${bx}" y2="340" stroke="${MID}" stroke-width="0.9"/>`);
  }

  // Span & cantilever dimension diagram
  parts.push(`<g stroke="${MID}" stroke-width="0.9" fill="${INK}" font-family="${FONT_MONO}" font-size="11" text-anchor="middle">
    <line x1="250" y1="225" x2="1240" y2="225"/>
    <line x1="250" y1="212" x2="250" y2="240"/>
    <line x1="480" y1="212" x2="480" y2="240"/>
    <line x1="980" y1="212" x2="980" y2="240"/>
    <line x1="1240" y1="212" x2="1240" y2="240"/>
    <text x="365" y="212">L/2.2 CANTILEVER</text>
    <text x="730" y="212">L PRIMARY SPAN</text>
    <text x="1110" y="212">L/2 CANTILEVER</text>
  </g>`);

  parts.push(datumTag(165, 305, '+4.50 TOP', 'left'));
  parts.push(datumTag(165, gy - 30, '+0.30 PLINTH', 'left'));
  parts.push(scaleBar(1080, 750, 220, 4, ['0', '2', '4', '8']));

  return wrapPlate({
    width: 1500,
    height: 1000,
    code: 'PL. 02',
    title: 'Side Elevation — Cantilever Span Test',
    category: 'Physical Model',
    drawingType: 'Elevation',
    ratio: '3:2',
    scale: '1:50',
    body: parts.join('\n'),
  });
}

function model03Shadow() {
  const parts = [];
  const gy = 635;

  // Ground datum
  parts.push(`<line x1="110" y1="${gy}" x2="1090" y2="${gy}" stroke="${INK}" stroke-width="2.2"/>`);
  // Louver array overhead
  parts.push(`<rect x="330" y="275" width="440" height="14" fill="none" stroke="${MID}" stroke-width="1"/>`);
  for (let lx = 345; lx <= 755; lx += 34) {
    parts.push(`<rect x="${lx}" y="275" width="12" height="36" fill="${INK}"/>`);
  }

  // Solar altitude rays (30°, 60°, 75°)
  const rays = [
    { angle: '30°', x1: 140, y1: 195, x2: 900, y2: gy, dash: '10 5' },
    { angle: '60°', x1: 270, y1: 135, x2: 560, y2: gy, dash: '6 4' },
    { angle: '75°', x1: 520, y1: 120, x2: 658, y2: gy, dash: '2 4' },
  ];
  rays.forEach((r) => {
    parts.push(`<line x1="${r.x1}" y1="${r.y1}" x2="${r.x2}" y2="${r.y2}" stroke="${MID}" stroke-width="1.2" stroke-dasharray="${r.dash}"/>`);
    parts.push(`<text x="${r.x1}" y="${r.y1 - 8}" font-family="${FONT_MONO}" font-size="11" fill="${INK}">${r.angle}</text>`);
  });

  // Shadow band strips along datum
  parts.push(`<rect x="360" y="${gy}" width="260" height="12" fill="${INK}" opacity="0.25"/>`);
  parts.push(`<rect x="440" y="${gy + 16}" width="320" height="12" fill="${INK}" opacity="0.5"/>`);
  parts.push(`<rect x="520" y="${gy + 32}" width="380" height="12" fill="${INK}" opacity="0.8"/>`);
  parts.push(`<g font-family="${FONT_MONO}" font-size="10" fill="${MID}">
    <text x="920" y="${gy + 10}">75° NOON</text>
    <text x="920" y="${gy + 26}">60° MID</text>
    <text x="920" y="${gy + 42}">30° LOW</text>
  </g>`);

  parts.push(scaleBar(140, 725, 220, 4, ['0', '1', '2', '4']));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 03',
    title: 'Solar Altitude & Shadow Projection Diagram',
    category: 'Physical Model',
    drawingType: 'Diagram',
    ratio: '4:3',
    scale: '1:50',
    body: parts.join('\n'),
  });
}

function model04Joinery() {
  const parts = [];

  // Exploded column + steel flitch plate + twin timber beams
  // Column bottom (center)
  parts.push(`<rect x="552" y="455" width="96" height="225" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.8"/>`);
  parts.push(`<line x1="600" y1="150" x2="600" y2="700" stroke="${FAINT}" stroke-width="0.9" stroke-dasharray="10 6"/>`);
  // Slot notch in column
  parts.push(`<rect x="592" y="455" width="16" height="90" fill="${BG_PAPER}" stroke="${INK}" stroke-width="1"/>`);

  // Steel knife plate (raised above column)
  parts.push(`<rect x="592" y="255" width="16" height="150" fill="${INK}"/>`);
  parts.push(`<circle cx="600" cy="295" r="4" fill="${BG_SHEET}"/>`);
  parts.push(`<circle cx="600" cy="365" r="4" fill="${BG_SHEET}"/>`);

  // Twin side timber beams (exploded horizontally)
  parts.push(`<rect x="210" y="280" width="285" height="62" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.8"/>`);
  parts.push(`<rect x="705" y="280" width="285" height="62" fill="${BG_SHEET}" stroke="${INK}" stroke-width="1.8"/>`);
  // Dowel axes
  parts.push(`<line x1="415" y1="311" x2="785" y2="311" stroke="${MID}" stroke-width="0.9" stroke-dasharray="6 4"/>`);
  parts.push(`<circle cx="465" cy="311" r="6" fill="none" stroke="${INK}" stroke-width="1.2"/>`);
  parts.push(`<circle cx="735" cy="311" r="6" fill="none" stroke="${INK}" stroke-width="1.2"/>`);

  // Callout labels
  parts.push(`<g font-family="${FONT_MONO}" font-size="11" fill="${INK}">
    <text x="210" y="262">TIMBER BEAM MEMBER A</text>
    <text x="990" y="262" text-anchor="end">TIMBER BEAM MEMBER B</text>
    <text x="635" y="218">STEEL KNIFE PLATE (8 mm)</text>
    <line x1="608" y1="255" x2="628" y2="215" stroke="${MID}" stroke-width="0.8"/>
    <text x="678" y="575">SLOTTED TIMBER COLUMN</text>
    <line x1="648" y1="571" x2="670" y2="571" stroke="${MID}" stroke-width="0.8"/>
    <text x="678" y="593" fill="${MUTED}">100 × 100 mm PROPORTION</text>
  </g>`);

  parts.push(scaleBar(860, 725, 190, 4, ['0', '100', '200', '400'], 'mm'));

  return wrapPlate({
    width: 1200,
    height: 900,
    code: 'PL. 04',
    title: 'Exploded Timber-Steel Joint Assembly',
    category: 'Physical Model',
    drawingType: 'Detail',
    ratio: '4:3',
    scale: '1:20',
    body: parts.join('\n'),
  });
}

const plates = [
  ['civic-01-massing.svg', civic01Massing()],
  ['civic-02-plan.svg', civic02Plan()],
  ['civic-03-section.svg', civic03Section()],
  ['civic-04-elevation.svg', civic04Elevation()],
  ['residential-01-plan.svg', residential01Plan()],
  ['residential-02-section.svg', residential02Section()],
  ['residential-03-elevation.svg', residential03Elevation()],
  ['residential-04-axon.svg', residential04Axon()],
  ['reuse-01-plan.svg', reuse01Plan()],
  ['reuse-02-section.svg', reuse02Section()],
  ['reuse-03-detail.svg', reuse03Detail()],
  ['reuse-04-axon.svg', reuse04Axon()],
  ['model-01-ortho.svg', model01Ortho()],
  ['model-02-elevation.svg', model02Elevation()],
  ['model-03-shadow.svg', model03Shadow()],
  ['model-04-joinery.svg', model04Joinery()],
];

for (const [name, svg] of plates) {
  writeFileSync(join(OUT_DIR, name), svg, 'utf8');
}

console.log(`Generated ${plates.length} monochrome wireframe SVG plates in public/plates/`);
