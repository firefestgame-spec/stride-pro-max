/* ============================================================
   STRIDE PRO MAX — KIT MOCKUP RENDERER  (v3)
   Photographic-style vector mockup: front + back jersey with
   name/number, shorts and socks on a light studio backdrop.
   Fabric grain, soft key light, contact shadows, vignette.
   ============================================================ */

function lum(hex) {
  const h = (hex || '#000').replace('#', '');
  const n = h.length === 3 ? h.split('').map(function (c) { return c + c; }).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function kitArt(o) {
  const base = o.base;
  const acc = o.accent;
  const ink = o.ink || '#FFFFFF';
  const num = o.number || '10';
  const name = o.name || 'STRIDE';
  const L = lum(base) > 0.62;
  const shadeOp = L ? 0.4 : 1;
  const sheenOp = L ? 0.3 : 0.85;
  const cxL = 166;
  const cxR = 454;

  /* ---------- jersey: tapered athletic fit ---------- */
  const jersey = function (cx, dip) {
    const d = dip || 108;
    return 'M' + (cx - 50) + ' 78 ' +
      'C' + (cx - 40) + ' ' + d + ' ' + (cx + 40) + ' ' + d + ' ' + (cx + 50) + ' 78 ' +
      'C' + (cx + 66) + ' 80 ' + (cx + 76) + ' 84 ' + (cx + 82) + ' 94 ' +
      'L' + (cx + 128) + ' 158 L' + (cx + 120) + ' 204 L' + (cx + 78) + ' 192 ' +
      'L' + (cx + 72) + ' 212 ' +
      'C' + (cx + 74) + ' 250 ' + (cx + 76) + ' 292 ' + (cx + 72) + ' 340 ' +
      'Q' + (cx + 72) + ' 348 ' + (cx + 60) + ' 348 ' +
      'L' + (cx - 60) + ' 348 ' +
      'Q' + (cx - 72) + ' 348 ' + (cx - 72) + ' 340 ' +
      'C' + (cx - 76) + ' 292 ' + (cx - 74) + ' 250 ' + (cx - 72) + ' 212 ' +
      'L' + (cx - 78) + ' 192 L' + (cx - 120) + ' 204 L' + (cx - 128) + ' 158 ' +
      'C' + (cx - 76) + ' 84 ' + (cx - 66) + ' 80 ' + (cx - 50) + ' 78 Z';
  };

  const shorts = function (cx, top) {
    return 'M' + (cx - 64) + ' ' + top + ' L' + (cx + 64) + ' ' + top +
      ' L' + (cx + 68) + ' ' + (top + 26) +
      ' C' + (cx + 66) + ' ' + (top + 70) + ' ' + (cx + 62) + ' ' + (top + 110) + ' ' + (cx + 58) + ' ' + (top + 140) +
      ' Q' + (cx + 57) + ' ' + (top + 148) + ' ' + (cx + 46) + ' ' + (top + 148) +
      ' L' + (cx + 24) + ' ' + (top + 148) +
      ' Q' + (cx + 12) + ' ' + (top + 148) + ' ' + (cx + 10) + ' ' + (top + 134) +
      ' L' + (cx + 4) + ' ' + (top + 58) +
      ' L' + (cx - 4) + ' ' + (top + 58) +
      ' L' + (cx - 10) + ' ' + (top + 134) +
      ' Q' + (cx - 12) + ' ' + (top + 148) + ' ' + (cx - 24) + ' ' + (top + 148) +
      ' L' + (cx - 46) + ' ' + (top + 148) +
      ' Q' + (cx - 57) + ' ' + (top + 148) + ' ' + (cx - 58) + ' ' + (top + 140) +
      ' C' + (cx - 62) + ' ' + (top + 110) + ' ' + (cx - 66) + ' ' + (top + 70) + ' ' + (cx - 68) + ' ' + (top + 26) + ' Z';
  };

  const sockPath = 'M0 0 H36 L34 124 Q34 146 18 146 Q2 146 2 124 Z';
  const sock = function (x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="' + sockPath + '" fill="' + base + '"/>' +
      '<path d="' + sockPath + '" fill="url(#kShade)" opacity="' + shadeOp + '"/>' +
      '<path d="' + sockPath + '" fill="url(#kSheen)" opacity="' + (sheenOp * 0.45) + '"/>' +
      '<path d="M0 0 H36 V16 H0 Z" fill="' + acc + '" opacity="' + (L ? 0.85 : 0.95) + '"/>' +
      '<path d="M3 6 H33 M3 11 H33" stroke="#000" stroke-opacity=".18" stroke-width="1"/>' +
      '<path d="M10 23 V120 M18 23 V140 M26 23 V120" stroke="#000" stroke-opacity=".08" stroke-width="1"/>' +
      '<path d="M2 124 Q18 132 34 124" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none"/>' +
      '</g>';
  };

  const front = jersey(cxL, 110);
  const back = jersey(cxR, 96);
  const shF = shorts(cxL, 366);
  const shB = shorts(cxR, 366);

  const shadow = function (cx, cy, rx, ry, op) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#0B0B10" opacity="' + op + '" filter="url(#kSoft)"/>';
  };

  const seamsF = '<g stroke="#000" stroke-opacity=".24" fill="none" stroke-width="1.1">' +
    '<path d="M' + (cxL - 52) + ' 84 C' + (cxL - 62) + ' 120 ' + (cxL - 64) + ' 156 ' + (cxL - 68) + ' 188"/>' +
    '<path d="M' + (cxL + 52) + ' 84 C' + (cxL + 62) + ' 120 ' + (cxL + 64) + ' 156 ' + (cxL + 68) + ' 188"/>' +
    '<path d="M' + (cxL - 120) + ' 202 L' + (cxL - 80) + ' 192"/>' +
    '<path d="M' + (cxL + 80) + ' 192 L' + (cxL + 120) + ' 202"/>' +
    '</g>';

  const seamsB = '<g stroke="#000" stroke-opacity=".24" fill="none" stroke-width="1.1">' +
    '<path d="M' + (cxR - 52) + ' 82 C' + (cxR - 62) + ' 118 ' + (cxR - 64) + ' 154 ' + (cxR - 68) + ' 186"/>' +
    '<path d="M' + (cxR + 52) + ' 82 C' + (cxR + 62) + ' 118 ' + (cxR + 64) + ' 154 ' + (cxR + 68) + ' 186"/>' +
    '</g>';

  const foldsF = '<g filter="url(#kSoft)" fill="none" stroke-linecap="round">' +
    '<path d="M' + (cxL - 42) + ' 216 C' + (cxL - 26) + ' 258 ' + (cxL - 36) + ' 304 ' + (cxL - 28) + ' 338" stroke="#000" stroke-opacity=".13" stroke-width="11"/>' +
    '<path d="M' + (cxL + 36) + ' 226 C' + (cxL + 24) + ' 266 ' + (cxL + 32) + ' 308 ' + (cxL + 26) + ' 338" stroke="#000" stroke-opacity=".12" stroke-width="9"/>' +
    '<path d="M' + (cxL + 4) + ' 238 C' + (cxL + 12) + ' 276 ' + (cxL + 6) + ' 310 ' + (cxL + 10) + ' 336" stroke="#000" stroke-opacity=".1" stroke-width="7"/>' +
    '<path d="M' + (cxL - 18) + ' 200 C' + (cxL - 8) + ' 240 ' + (cxL - 14) + ' 300 ' + (cxL - 12) + ' 336" stroke="#fff" stroke-opacity=".07" stroke-width="9"/>' +
    '</g>';

  const foldsB = '<g filter="url(#kSoft)" fill="none" stroke-linecap="round">' +
    '<path d="M' + (cxR - 44) + ' 218 C' + (cxR - 30) + ' 260 ' + (cxR - 38) + ' 304 ' + (cxR - 30) + ' 338" stroke="#000" stroke-opacity=".13" stroke-width="11"/>' +
    '<path d="M' + (cxR + 38) + ' 228 C' + (cxR + 26) + ' 268 ' + (cxR + 34) + ' 308 ' + (cxR + 28) + ' 338" stroke="#000" stroke-opacity=".11" stroke-width="9"/>' +
    '</g>';

  const foldsShorts = function (cx) {
    return '<g filter="url(#kSoft)" fill="none" stroke-linecap="round">' +
      '<path d="M' + (cx - 32) + ' 400 C' + (cx - 26) + ' 442 ' + (cx - 32) + ' 478 ' + (cx - 28) + ' 506" stroke="#000" stroke-opacity=".12" stroke-width="8"/>' +
      '<path d="M' + (cx + 30) + ' 404 C' + (cx + 24) + ' 444 ' + (cx + 30) + ' 480 ' + (cx + 26) + ' 508" stroke="#000" stroke-opacity=".1" stroke-width="7"/>' +
      '</g>';
  };

  const grain = '<rect width="620" height="780" fill="#fff" filter="url(#kGrain)" opacity=".3" style="mix-blend-mode:overlay"/>';
  const fabricOn = function (d) {
    return '<path d="' + d + '" fill="#fff" filter="url(#kGrain)" opacity=".16" style="mix-blend-mode:overlay"/>';
  };

  return '' +
    '<rect width="620" height="780" fill="url(#kBackdrop)"/>' +
    '<ellipse cx="300" cy="150" rx="310" ry="240" fill="url(#kTopLight)"/>' +
    '<rect width="620" height="780" fill="url(#kVignette)"/>' +
    shadow(cxL, 706, 148, 20, '.14') + shadow(cxR, 706, 148, 20, '.14') +

    /* ---------------- FRONT JERSEY ---------------- */
    '<g>' +
    '<path d="' + front + '" fill="' + base + '"/>' +
    fabricOn(front) +
    '<path d="' + front + '" fill="url(#kShade)" opacity="' + shadeOp + '"/>' +
    '<path d="' + front + '" fill="url(#kSheen)" opacity="' + sheenOp + '"/>' +
    '<path d="M' + (cxL - 72) + ' 214 C' + (cxL - 74) + ' 258 ' + (cxL - 74) + ' 300 ' + (cxL - 70) + ' 338 L' + (cxL - 54) + ' 338 C' + (cxL - 58) + ' 300 ' + (cxL - 58) + ' 256 ' + (cxL - 56) + ' 214 Z" fill="#000" opacity=".1"/>' +
    '<path d="M' + (cxL + 72) + ' 214 C' + (cxL + 74) + ' 258 ' + (cxL + 74) + ' 300 ' + (cxL + 70) + ' 338 L' + (cxL + 54) + ' 338 C' + (cxL + 58) + ' 300 ' + (cxL + 58) + ' 256 ' + (cxL + 56) + ' 214 Z" fill="#000" opacity=".08"/>' +
    seamsF + foldsF +
    '<path d="M' + (cxL - 56) + ' 341 H' + (cxL + 56) + '" stroke="#000" stroke-opacity=".3" stroke-width="1" stroke-dasharray="3 3"/>' +
    '<path d="M' + (cxL - 82) + ' 94 C' + (cxL - 102) + ' 120 ' + (cxL - 118) + ' 140 ' + (cxL - 128) + ' 158" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="10" filter="url(#kSoft)"/>' +
    '<path d="M' + (cxL - 50) + ' 82 C' + (cxL - 40) + ' 114 ' + (cxL + 40) + ' 114 ' + (cxL + 50) + ' 82" fill="none" stroke="#000" stroke-opacity=".34" stroke-width="10" filter="url(#kSoft)"/>' +
    '<path d="M' + (cxL - 50) + ' 78 C' + (cxL - 40) + ' 110 ' + (cxL + 40) + ' 110 ' + (cxL + 50) + ' 78" fill="none" stroke="' + acc + '" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M' + (cxL - 50) + ' 78 C' + (cxL - 40) + ' 110 ' + (cxL + 40) + ' 110 ' + (cxL + 50) + ' 78" fill="none" stroke="#000" stroke-opacity=".32" stroke-width="1.2"/>' +
    '<path d="M' + (cxL - 119) + ' 160 L' + (cxL - 113) + ' 201" stroke="' + acc + '" stroke-width="7" stroke-linecap="round" opacity=".92"/>' +
    '<path d="M' + (cxL + 113) + ' 201 L' + (cxL + 119) + ' 160" stroke="' + acc + '" stroke-width="7" stroke-linecap="round" opacity=".92"/>' +
    '<g opacity=".95">' +
    '<circle cx="' + (cxL + 26) + '" cy="150" r="11" fill="none" stroke="' + ink + '" stroke-width="2.2"/>' +
    '<path d="M' + (cxL + 20) + ' 156 l6 -11 6 11 Z" fill="' + ink + '"/>' +
    '<text x="' + (cxL + 26) + '" y="186" font-family="Anton,Impact,sans-serif" font-size="10" fill="' + ink + '" text-anchor="middle" letter-spacing="1.7">STRIDE</text>' +
    '</g>' +
    '</g>' +

    /* ---------------- BACK JERSEY ---------------- */
    '<g>' +
    '<path d="' + back + '" fill="' + base + '"/>' +
    fabricOn(back) +
    '<path d="' + back + '" fill="url(#kShade)" opacity="' + shadeOp + '"/>' +
    '<path d="' + back + '" fill="url(#kSheen)" opacity="' + (sheenOp * 0.8) + '"/>' +
    seamsB + foldsB +
    '<path d="M' + (cxR - 56) + ' 341 H' + (cxR + 56) + '" stroke="#000" stroke-opacity=".3" stroke-width="1" stroke-dasharray="3 3"/>' +
    '<path d="M' + (cxR - 82) + ' 94 C' + (cxR - 102) + ' 120 ' + (cxR - 118) + ' 140 ' + (cxR - 128) + ' 158" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="10" filter="url(#kSoft)"/>' +
    '<path d="M' + (cxR - 50) + ' 82 C' + (cxR - 40) + ' 100 ' + (cxR + 40) + ' 100 ' + (cxR + 50) + ' 82" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="9" filter="url(#kSoft)"/>' +
    '<path d="M' + (cxR - 50) + ' 78 C' + (cxR - 40) + ' 96 ' + (cxR + 40) + ' 96 ' + (cxR + 50) + ' 78" fill="none" stroke="' + acc + '" stroke-width="9" stroke-linecap="round"/>' +
    '<text x="' + cxR + '" y="146" font-family="Anton,Impact,sans-serif" font-size="15" fill="' + ink + '" text-anchor="middle" letter-spacing="3" opacity=".97">' + name + '</text>' +
    '<text x="' + cxR + '" y="270" font-family="Anton,Impact,sans-serif" font-size="104" fill="' + ink + '" text-anchor="middle" letter-spacing="-1" opacity=".98">' + num + '</text>' +
    '</g>' +

    /* ---------------- SHORTS ---------------- */
    '<g>' +
    '<path d="' + shF + '" fill="' + base + '"/>' +
    fabricOn(shF) +
    '<path d="' + shF + '" fill="url(#kShade)" opacity="' + shadeOp + '"/>' +
    '<path d="' + shF + '" fill="url(#kSheen)" opacity="' + (sheenOp * 0.55) + '"/>' +
    '<path d="M' + (cxL - 64) + ' 366 H' + (cxL + 64) + ' V388 H' + (cxL - 64) + ' Z" fill="#000" opacity=".14"/>' +
    '<path d="M' + (cxL - 61) + ' 370 H' + (cxL + 61) + ' M' + (cxL - 61) + ' 374 H' + (cxL + 61) + '" stroke="#000" stroke-opacity=".18" stroke-width="1"/>' +
    '<path d="M' + (cxL - 64) + ' 392 C' + (cxL - 60) + ' 440 ' + (cxL - 58) + ' 480 ' + (cxL - 57) + ' 508 M' + (cxL + 64) + ' 392 C' + (cxL + 60) + ' 440 ' + (cxL + 58) + ' 480 ' + (cxL + 57) + ' 508" stroke="' + acc + '" stroke-width="5" opacity=".85"/>' +
    foldsShorts(cxL) +
    '<path d="M' + (cxL - 12) + ' 380 C' + (cxL - 4) + ' 390 ' + (cxL + 4) + ' 390 ' + (cxL + 12) + ' 380" fill="none" stroke="' + ink + '" stroke-width="2" opacity=".85"/>' +
    '<path d="M' + (cxL - 16) + ' 382 q-5 9 0 15 M' + (cxL + 16) + ' 382 q5 9 0 15" fill="none" stroke="' + ink + '" stroke-width="1.6" opacity=".7"/>' +
    '</g>' +
    '<g>' +
    '<path d="' + shB + '" fill="' + base + '"/>' +
    fabricOn(shB) +
    '<path d="' + shB + '" fill="url(#kShade)" opacity="' + shadeOp + '"/>' +
    '<path d="M' + (cxR - 64) + ' 366 H' + (cxR + 64) + ' V388 H' + (cxR - 64) + ' Z" fill="#000" opacity=".14"/>' +
    foldsShorts(cxR) +
    '<text x="' + (cxR + 28) + '" y="474" font-family="Anton,Impact,sans-serif" font-size="15" fill="' + ink + '" text-anchor="middle" opacity=".85">' + num + '</text>' +
    '</g>' +

    /* ---------------- SOCKS ---------------- */
    sock(cxL - 84, 552) + sock(cxL - 30, 552) +
    sock(cxR - 84, 552) + sock(cxR - 30, 552) +
    grain;
}

function kitPhoto(o) {
  return '<svg class="kitsvg" viewBox="0 0 620 780" role="img" aria-label="' + (o.label || 'Full kit mockup') + ' — front and back">' +
    kitArt(o) + '</svg>';
}

module.exports = { kitArt, kitPhoto };
