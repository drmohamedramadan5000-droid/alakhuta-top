"use strict";
/* Khuta Pure-JS ISO/IEC 18004 QR Code Generator (Byte mode, ECC-L, Versions 1..6, up to 134 bytes)
   Zero external dependencies. Exposes window.KhutaQR = { matrix(text), drawCanvas(ctx, text, x, y, size, fg, bg), toSVG(text, size, fg, bg) } */
(() => {
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

  function gfMul(a, b) {
    return a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0;
  }
  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }
  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const out = new Uint8Array(data.length + ecLen);
    out.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = out[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return out.slice(data.length);
  }

  // Version table for ECC-L (1..6): [version, size, dataCodewords, ecPerBlock, blocks, alignCenters]
  const VERSIONS = [
    null,
    { v: 1, sz: 21, dc: 19, ec: 7, blk: 1, al: [] },
    { v: 2, sz: 25, dc: 34, ec: 10, blk: 1, al: [6, 18] },
    { v: 3, sz: 29, dc: 55, ec: 15, blk: 1, al: [6, 22] },
    { v: 4, sz: 33, dc: 80, ec: 20, blk: 1, al: [6, 26] },
    { v: 5, sz: 37, dc: 108, ec: 26, blk: 1, al: [6, 30] },
    { v: 6, sz: 41, dc: 136, ec: 18, blk: 2, al: [6, 34] },
  ];

  // Format info strings for ECC-L (level bits 01) and masks 0..7 (pre-computed BCH(15,5) XOR 0x5412)
  const FORMAT_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];

  function makeMatrix(text) {
    const bytes = new TextEncoder().encode(String(text || "https://alakhuta.top"));
    let spec = null;
    for (let v = 1; v <= 6; v++) {
      // 4 bits mode + 8 bits len + 8*N bytes <= dc*8
      if (bytes.length <= VERSIONS[v].dc - 2) { spec = VERSIONS[v]; break; }
    }
    if (!spec) spec = VERSIONS[6];
    const payload = bytes.slice(0, spec.dc - 2);

    // Build bit stream: Byte mode (0100), 8-bit length, payload, terminator, pad bytes
    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    for (const b of payload) pushBits(b, 8);
    const maxBits = spec.dc * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    let padToggle = 0;
    while (bits.length < maxBits) {
      pushBits(padToggle ? 0x11 : 0xec, 8);
      padToggle ^= 1;
    }
    const dataCW = new Uint8Array(spec.dc);
    for (let i = 0; i < spec.dc; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      dataCW[i] = b;
    }

    // Split into blocks & interleave (for v1..v5 blk=1; for v6 blk=2 of 68 bytes each)
    const blkSize = spec.dc / spec.blk;
    const dBlocks = [];
    const eBlocks = [];
    for (let b = 0; b < spec.blk; b++) {
      const slice = dataCW.slice(b * blkSize, (b + 1) * blkSize);
      dBlocks.push(slice);
      eBlocks.push(rsEncode(slice, spec.ec));
    }
    const finalCW = [];
    for (let i = 0; i < blkSize; i++) for (let b = 0; b < spec.blk; b++) finalCW.push(dBlocks[b][i]);
    for (let i = 0; i < spec.ec; i++) for (let b = 0; b < spec.blk; b++) finalCW.push(eBlocks[b][i]);

    const sz = spec.sz;
    const grid = Array.from({ length: sz }, () => new Int8Array(sz)); // 0=unset, 1=black, -1=white
    const isFunc = Array.from({ length: sz }, () => new Uint8Array(sz));

    const setMod = (r, c, dark, fn) => {
      if (r < 0 || c < 0 || r >= sz || c >= sz) return;
      grid[r][c] = dark ? 1 : -1;
      if (fn) isFunc[r][c] = 1;
    };

    // Finder patterns + separators
    const placeFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= sz || c >= sz) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setMod(r, c, dark, true);
        }
      }
    };
    placeFinder(0, 0);
    placeFinder(0, sz - 7);
    placeFinder(sz - 7, 0);

    // Alignment patterns
    for (const r of spec.al) {
      for (const c of spec.al) {
        if (isFunc[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(r + dr, c + dc, dark, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < sz - 8; i++) {
      if (!isFunc[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Reserve format areas + dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }
    for (let i = sz - 8; i < sz; i++) {
      isFunc[8][i] = 1;
      isFunc[i][8] = 1;
    }
    setMod(sz - 8, 8, true, true);

    // Place data bits zig-zag
    let bitIdx = 0;
    const totalBits = finalCW.length * 8;
    let upward = true;
    for (let right = sz - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < sz; vert++) {
        const r = upward ? sz - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (isFunc[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((finalCW[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          setMod(r, c, dark, false);
        }
      }
      upward = !upward;
    }

    // Apply mask 0 ((r + c) % 2 === 0) vs mask 2 (c % 3 === 0) — pick lower balance penalty
    const maskFns = [
      (r, c) => (r + c) % 2 === 0,
      (r, c) => r % 2 === 0,
      (r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
    ];
    let bestMask = 0, bestScore = 1e9, bestGrid = null;
    for (let m = 0; m < maskFns.length; m++) {
      const g = grid.map((row, r) => row.map((v, c) => (!isFunc[r][c] && maskFns[m](r, c)) ? -v : v));
      // Write format bits
      const fmt = FORMAT_L[m];
      for (let i = 0; i < 6; i++) g[8][i] = ((fmt >> (14 - i)) & 1) ? 1 : -1;
      g[8][7] = ((fmt >> 8) & 1) ? 1 : -1;
      g[8][8] = ((fmt >> 7) & 1) ? 1 : -1;
      g[7][8] = ((fmt >> 6) & 1) ? 1 : -1;
      for (let i = 0; i < 6; i++) g[5 - i][8] = ((fmt >> (5 - i)) & 1) ? 1 : -1;
      for (let i = 0; i < 8; i++) g[8][sz - 1 - i] = ((fmt >> i) & 1) ? 1 : -1;
      for (let i = 0; i < 7; i++) g[sz - 1 - i][8] = ((fmt >> (14 - i)) & 1) ? 1 : -1;
      g[sz - 8][8] = 1;

      let darkCnt = 0;
      for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) if (g[r][c] === 1) darkCnt++;
      const score = Math.abs(darkCnt * 2 - sz * sz);
      if (score < bestScore) { bestScore = score; bestMask = m; bestGrid = g; }
    }
    return bestGrid;
  }

  function drawCanvas(ctx, text, x, y, size, fg = "#0d4a3d", bg = "#ffffff") {
    const m = makeMatrix(text);
    const n = m.length;
    const quiet = 2;
    const cell = size / (n + quiet * 2);
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = fg;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (m[r][c] === 1) {
          ctx.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    ctx.restore();
  }

  function toSVG(text, size = 120, fg = "#0d4a3d", bg = "#ffffff") {
    const m = makeMatrix(text);
    const n = m.length;
    const q = 2;
    const total = n + q * 2;
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (m[r][c] === 1) rects += `<rect x="${c + q}" y="${r + q}" width="1" height="1"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" role="img" aria-label="رمز QR"><rect width="${total}" height="${total}" fill="${bg}"/><g fill="${fg}">${rects}</g></svg>`;
  }

  window.KhutaQR = { matrix: makeMatrix, drawCanvas, toSVG };
})();
