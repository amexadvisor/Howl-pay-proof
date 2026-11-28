import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';

let wasmReady = false;
let cachedFont = null;

// Helper to cache font buffer
async function getFontBuffer() {
  if (cachedFont) return cachedFont;
  // Fetch a clean open-source TTF font (Roboto Regular)
  const fontUrl = 'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Regular.ttf';
  const resp = await fetch(fontUrl);
  if (!resp.ok) throw new Error(`Font fetch failed: ${resp.status}`);
  const buf = await resp.arrayBuffer();
  cachedFont = new Uint8Array(buf);
  return cachedFont;
}

// Stylized SVG path for a howling wolf
const howlingWolfSvg = `<path fill="url(#bg)" d="M 0 0 L 1200 0 L 1200 630 L 0 630 Z"/><g transform="translate(950, 130) scale(0.45) rotate(15)"><path fill="#1e3a8a" fill-opacity="0.6" d="M79.9 0C35.8 0 0 35.8 0 79.9v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V79.9C677.6 35.8 641.8 0 597.7 0H79.9zM425.1 358.5c62.6-46.5 145.5-74.4 226.1-74.4 38.9 0 77.7 3.8 115.5 11.4l11.4-34.3c-44.8-8.8-90.5-13.3-136.4-13.3-92.2 0-185.8 31.7-259.1 85.9l-24.1 17.8-16.8-22.7c-42.6-57.8-103.7-98.5-170.7-116.3l-7.9 36.2c73.6 19.5 140.4 64.3 189.5 126.9l9.7 12.4 6.9-15.2c35.9-79.6 102.3-137.1 184.1-155.5l6.8-36.5C374.6 151 299.2 214.9 251.9 302.5l-11.8 21.7 21.4-14.4c108.2-72.8 251.4-76 363-8.4l15.2 9.4-5.1-17.5c-26-89.1-95.3-158.5-183.9-184.6l-5.7-36.6c115.4 35.9 205.3 125.7 241.3 240.9l9.2 29.5 30.7-9.7c73-23.1 149.6-35.3 226.8-35.3 246.3 0 446.3 200 446.3 446.3v246.3C1194.7 971.4 994.7 1171.4 748.4 1171.4H502.1c-246.3 0-446.3-200-446.3-446.3V478.8c0-246.3 200-446.3 446.3-446.3H79.9C35.8 32.5 0 68.3 0 112.4v517.8c0 44.1 35.8 79.9 79.9 79.9h517.8c44.1 0 79.9-35.8 79.9-79.9V112.4C677.6 68.3 641.8 32.5 597.7 32.5H425.1zM547.1 430.2c-10.4 7.9-19.3 17.3-26.8 28.1-7.5 10.8-13.7 23-18.4 36.4-4.7 13.4-7.9 28-9.6 43.6-1.7 15.7-2 32.3-1 50L509 597.6c-1.2-22-0.8-43 1.1-62.9l11.1 2.9c-3.7 19.9-3.1 41.6 1.9 65l32.4 8.6c-0.9-26.1 0.2-52.4 3.3-79l10.3 2.7c-2.9 29.9-3.9 60.4-2.9 91.4l32.2 8.5c-0.9-42.8-0.5-84.7 1.1-125.8l11.3 3c-2.5 44.6-3.3 89.2-2.3 134.1L656 839c-0.9-52.4-0.7-105.7 0.8-159.9l11.7 3.1c-2.2 62.3-2.8 125.3-1.6 189.2l32.4 8.6c-0.8-70.2-1.5-141.1-1.9-212.9L720 678c1.3 78.1 2.5 157.7 3.7 238.9l33.1 8.8c-2.3-86.8-5-176.1-8.1-267.7l11.8 3.1c-3.2 96.5-6.8 195.4-10.7 296.9l33.9 9c-4.1-107.6-8.6-218.6-13.4-333.2l11.9 3.2c-5.2 124.3-10.8 252-16.7 383l34.3 9.1c-6-138.2-12.5-281-19.3-428.8l12 3.2c-7.3 157-15.1 318.7-23.3 485.6l34.6 9.2c-9.2-193.2-18.9-392.6-29-598.8l12.1 3.2c-10.7 217.9-22 443.4-33.6 677.1l34.9 9.3c11.8-238 23.3-467.7 34.7-690.6l12.1 3.2c11.5 234.2 22.6 462.8 33.3 686.8l35 9.4c10.9-230.3 21.4-457 31.7-680.8l12.3 3.3c9.5 206.7 18.7 412.5 27.6 617.4l35.4 9.4c-9.3-215.9-18.8-433.9-28.6-654.3l12.3 3.3c-9.6 219-19.2 440-29 663.4l35.6 9.5c-9.3-214.2-18.8-432.3-28.3-654.7l12.4 3.3c-9.5 217-19.1 438.1-28.7 661.8l35.8 9.5c-9.1-211.5-18.4-429-27.7-652.7l12.5 3.4c-8.5 193.6-17.1 390.1-25.9 589.6l36.1 9.6c-8.8-199.7-17.5-396.5-26.3-590.4l12.6 3.4c-7.9 179.6-16 362.1-24.1 547.7l36.3 9.7c-8.1-185.5-16.2-368.2-24.2-547.9l12.7 3.4c-6.8 156.7-13.8 315.9-20.9 477.7l36.6 9.7c7.1-161.7 14.2-321.1 21.1-477.9l12.8 3.4c-5.8 132.4-11.8 266.8-17.9 403.5l36.9 9.8c6.1-136.6 12.1-271.1 18-403.7l12.9 3.4c-4.9 111.3-10 224.3-15.2 339l37.1 9.9c5.1-114.7 10.2-227.7 15.1-339.1l13 3.5c-4.1 93.2-8.2 187.7-12.3 283.5l37.4 10c4.1-95.8 8.3-190.4 12.4-283.7l13 3.5c-3.3 74.8-6.7 150.5-10 216.9l37.7 10c3.3-66.4 6.8-142.2 10.1-217l13.1 3.5c-2.6 58.3-5.1 117.1-7.6 176.6l37.9 10.1c2.5-59.4 5-118.2 7.7-176.7l13.2 3.5c-1.9 42.5-3.8 85.1-5.6 127.9l38.2 10.2c1.8-42.8 3.8-85.3 5.7-127.9l13.3 3.5c-1.2 26.8-2.4 53.4-3.5 80.1l38.5 10.2c1.1-26.8 2.3-53.4 3.6-80.1l13.3 3.6c-0.6 14.2-1.2 28.4-1.7 42.5l38.7 10.3c0.5-14.1 1.1-28.4 1.8-42.6l13.4 3.6c-0.1 3.5-0.1 7.1-0.2 10.6l39 10.3c0.1-3.5 0.1-7.1 0.2-10.6l13.4 3.6c0 1.7 0.1 3.4 0.1 5.2l39.2 10.4c0-1.7-0.1-3.4-0.1-5.1l13.6 3.6v-0.2l17.9 4.8c-0.4 97.9-0.6 196-0.4 294.4L987 918l37.2 9.9c-0.2-98.5 0-196.8 0.5-294.9L1036 630l37.6 10c-0.5-98.2-0.7-196.7-0.5-295.3l30.2 8.1-1.1-16.9c38.1 2.5 76.1 8.1 113.7 16.9l-9.4 37.3c-36.4-8.6-73.1-14.1-110.2-16.4l-3.9-16.3v-0.2l-18.8-5.1c-0.6-120.4-0.9-241.5-1.1-363.3l-34.5-9.2c0.1 121.9 0.4 243.1 1.1 363.6l-14.9-4v0.2l-26.6-7.1c-0.9-181.9-1.6-366.5-2.3-552.8l-36-9.6c0.7 186.4 1.4 371.1 2.3 553.2l-14.2-3.8v0.2l-37.4-10c-1.7-232.1-3.3-468.9-4.9-707.8l-37.4-10c1.6 238.9 3.3 475.7 5.1 707.9l-10.1-2.7v0.2l-38.4-10.3c-2.8-256.2-5.5-517.6-8.3-781.2l-38.6-10.3c2.8 263.6 5.5 525 8.3 781.5l-6.7-1.8v0.2l-39.3-10.5c-4.1-278.9-8.1-563.7-12.3-851.5l-39.5-10.5c4.1 287.9 8.2 572.7 12.3 851.8l-4.5-1.2v0.2l-40.1-10.7c-5.7-302.4-11.4-611.8-17.3-924.6l-40.2-10.7c5.8 312.8 11.5 622.3 17.2 924.9l-3.2-0.8v0.3l-41-10.9c-7.5-326.8-15-661.6-22.7-999.6l-41.1-11c7.7 338 15.2 672.9 22.7 999.9l-2.6-0.7v0.3l-41.8-11.2c-9.5-352-19-712.9-28.8-1077.3l-42-11.2c9.8 364.6 19.3 725.6 28.8 1077.6l-2.6-0.7v0.3l-42.7-11.4c-11.6-378-23.2-765.9-35.2-1157.9l-42.8-11.4c11.9 392 23.6 779.9 35.2 1158.1l-3.6-1v0.3l-43.6-11.6c-13.8-404.8-27.6-820.3-42.1-1241l-43.8-12.2c14.5 420.8 28.4 836.2 42.3 1241.2l-4.5-1.2v0.3l-44.4-11.9c-16.1-432.5-32.2-876.1-48.9-1326.3L198.6 35l16.5 446.7c4.6 125.9 9.3 253 14.1 381l18.5 501.9l-9.4 21.5-45.2 56.3L113.1 1287c-1.7-42.9-2.9-87.2-3.5-132.8L74.9 276C69.3 195.9 66.6 114.3 66.6 33.4l-35-9.5c0 81 2.7 162.7 8.3 243.3l34.7 938.9c0.6 45.7 1.8 89.9 3.5 132.9l12.3 26.5 20.1 11.3 52.2-65.2l9.8 26.5-26.7 61.1-3.8-2.1-24.5 45.1c102.8-10.8 199-51.3 274.9-112.5l2.2-1.8 1.9 2.2c38.9 45.4 87.1 81.8 141.5 106.4l8.4 37.9c-58-26.5-109-65.1-150-112.6l-1.9-2.2-2.3 2.1c-72.5 63.6-173.8 106-281.2 117l-10.1 0.7 0.8 10.1C115 1381.4 180.2 1423 252.9 1449l0.8 35.4C116 1454.8 16.9 1355.7 1.1 1239.2l0.6-34.9C90.5 1312.4 185 1352.2 257.6 1363l10.1 1.5-0.9-10.1C259.7 1176.6 271.6 789.3 276.2 401L241.3 399c-4.6 388.4-16.5 775.7-28.4 964.2L198 1363l10.1 1.5L188.7 957.2 161.4 246.4l-35.9-9.6c27.3 210.8 54.6 519.8 73.7 943.5l10.4 23.8-8.2-22.2C196.9 1285.6 177.1 1250 157.9 1214.9l34.5 19.1-3.6-20.7C170 1178 150.8 1143 132.1 1108.4l35.1 19.1-3.1-20.7c-18.7-34.8-37.8-69.8-57.6-105L135 1131l-2.6-20.7c-19.8-35.2-39.8-70.2-60.2-105.8l35.7 19-2.6-20.8c-20.4-35.7-41.3-70.7-62.5-106.6L36 979l-2.1-20.8C12.8 922.4-8 887.6-28.8 853.2l36.3 19-2.1-20.9c-20.8-34.4-42.5-69.5-64.3-105.6L-60 828l-1.6-21C-83.5 771.1-105.8 736.3-128 702.3l36.8 19-1.6-21C-150.4 666.6-173.5 631.7-196.7 597L-204.8 779l-15.3 347.5-21.8-0.9 15.3-347.5L-197 597c-2.7-41.1-5.5-81.4-8.3-121.1l35-9.5c2.7 39.7 5.5 80 8.3 121.1L-171.9 779l-15.3 347.6-21.9-0.9 15.3-347.6L-171.9 779l26.5 603.2l-9.4 2.6-26.6-603.2z"/></g>`

export default {
  async fetch(request) {
    try {
      if (!wasmReady) {
        await initWasm(resvgWasm);
        wasmReady = true;
      }

      const fontBuffer = await getFontBuffer();

      const url = new URL(request.url);
      const amount = escapeXml(url.searchParams.get('amount') || '0.0000');
      const currency = escapeXml(url.searchParams.get('currency') || 'USDT');
      const user = escapeXml(url.searchParams.get('user') || 'N/A');
      const rawTx = url.searchParams.get('tx') || '';
      const shortTx = escapeXml(
        rawTx.length > 22 ? `${rawTx.slice(0, 12)}...${rawTx.slice(-8)}` : rawTx || 'Verified On-Chain'
      );

      // The SVG now includes the howling wolf path in the background layer
      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
  </defs>

  <!-- Wolf & Background -->
  ${howlingWolfSvg}
  <rect x="2" y="2" width="1196" height="626" rx="26" fill="none" stroke="#2563eb" stroke-width="4" stroke-opacity="0.6"/>

  <!-- Brand Header -->
  <rect x="56" y="48" width="52" height="52" rx="14" fill="#2563eb"/>
  <text x="82" y="84" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
  <text x="124" y="84" font-family="Roboto, sans-serif" font-size="32" font-weight="bold" fill="#ffffff">Howl Pay</text>

  <!-- Status Badge -->
  <rect x="815" y="48" width="329" height="48" rx="24" fill="#16a34a" fill-opacity="0.22" stroke="#22c55e" stroke-width="2"/>
  <text x="979" y="79" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <!-- Main Paid Amount -->
  <text x="56" y="185" font-family="Roboto, sans-serif" font-size="24" fill="#94a3b8">Total Paid Amount</text>
  <text x="56" y="275" font-family="Roboto, sans-serif" font-size="78" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${56 + amount.length * 44 + 18}" y="275" font-family="Roboto, sans-serif" font-size="38" font-weight="bold" fill="#38bdf8">${currency}</text>

  <!-- Bottom Details Box -->
  <rect x="56" y="355" width="1088" height="210" rx="22" fill="#0f172a" fill-opacity="0.88" stroke="#94a3b8" stroke-opacity="0.25" stroke-width="2"/>

  <text x="96" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Recipient User</text>
  <text x="96" y="458" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#f8fafc">@${user}</text>

  <text x="470" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Network</text>
  <text x="470" y="458" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#38bdf8">BEP-20 (BSC)</text>

  <text x="760" y="415" font-family="Roboto, sans-serif" font-size="20" fill="#94a3b8">Transaction Hash</text>
  <text x="760" y="458" font-family="Roboto, sans-serif" font-size="24" font-weight="bold" fill="#cbd5e1">${shortTx}</text>

  <text x="96" y="530" font-family="Roboto, sans-serif" font-size="18" fill="#64748b">Verified Automated Payout Receipt</text>
</svg>`;

      const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1200 },
        font: {
          fontBuffers: [fontBuffer],
          defaultFontFamily: 'Roboto',
          sansSerifFamily: 'Roboto',
        },
      });
      const pngData = resvg.render();
      const pngBuffer = pngData.asPng();

      return new Response(pngBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } catch (err) {
      return new Response(`Worker error: ${err.message}`, { status: 500 });
    }
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
