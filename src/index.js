import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';

let wasmReady = false;
let cachedFonts = null;

async function getFontBuffers() {
  if (cachedFonts) return cachedFonts;
  const regularUrl =
    'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Regular.ttf';
  const boldUrl =
    'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Bold.ttf';

  const [regResp, boldResp] = await Promise.all([fetch(regularUrl), fetch(boldUrl)]);
  if (!regResp.ok || !boldResp.ok) {
    throw new Error(`Font fetch failed: ${regResp.status} / ${boldResp.status}`);
  }

  const [regBuf, boldBuf] = await Promise.all([
    regResp.arrayBuffer(),
    boldResp.arrayBuffer(),
  ]);

  cachedFonts = [new Uint8Array(regBuf), new Uint8Array(boldBuf)];
  return cachedFonts;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/[\r\n\s]+/g, '');
}

async function getImageDataUri(imgUrl) {
  if (!imgUrl) return null;
  try {
    const resp = await fetch(imgUrl, {
      headers: { 'User-Agent': 'HowlPayProofWorker/1.0' },
    });
    if (!resp.ok) return null;
    const rawMime = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    const mime = rawMime.startsWith('image/') ? rawMime : 'image/jpeg';
    const buf = await resp.arrayBuffer();
    if (!buf.byteLength) return null;
    const b64 = arrayBufferToBase64(buf);
    return `data:${mime};base64,${b64}`;
  } catch {
    return null;
  }
}

// Detailed howling wolf + moon artwork on the right side
const howlingWolfArtwork = `
<g transform="translate(885, 130)">
  <!-- Moon & soft aura -->
  <circle cx="135" cy="48" r="92" fill="#38bdf8" fill-opacity="0.12"/>
  <circle cx="135" cy="48" r="62" fill="#7dd3fc" fill-opacity="0.22"/>
  <circle cx="135" cy="48" r="46" fill="#e0f2fe" fill-opacity="0.35"/>

  <!-- Howl waves -->
  <path d="M 105 -12 C 122 -28, 142 -36, 164 -38" fill="none" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
  <path d="M 116 4 C 134 -10, 154 -16, 176 -18" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" opacity="0.5"/>

  <!-- Howling wolf silhouette -->
  <g fill="#60a5fa" fill-opacity="0.42" stroke="#93c5fd" stroke-width="1.5" stroke-opacity="0.45">
    <!-- Body, haunches, tail & chest -->
    <path d="
      M 18 235
      C 22 190, 38 152, 62 124
      L 54 88
      L 44 52
      L 56 62
      L 66 36
      L 76 58
      L 98 22
      L 106 30
      L 92 62
      L 106 74
      L 94 86
      L 84 116
      C 102 138, 112 168, 114 205
      L 132 235
      L 112 235
      L 102 195
      L 92 235
      L 74 235
      L 76 188
      L 56 235
      L 38 235
      L 44 192
      L 24 235
      Z
    "/>
    <!-- Bushy wolf tail -->
    <path d="
      M 24 185
      C 2 182, -14 198, -18 220
      C -4 216, 10 212, 22 204
      Z
    "/>
  </g>
</g>`;

// Crisp Tether (USDT) emblem
const usdtCoinEmblem = `
<g transform="translate(88, 216)">
  <circle cx="32" cy="32" r="32" fill="#26a17b"/>
  <circle cx="32" cy="32" r="30.5" fill="none" stroke="#6ee7b7" stroke-width="1.5" stroke-opacity="0.7"/>
  <rect x="16" y="15.5" width="32" height="6" rx="3" fill="#ffffff"/>
  <rect x="29" y="20" width="6" height="29" rx="2.5" fill="#ffffff"/>
  <ellipse cx="32" cy="32" rx="19" ry="5.6" fill="none" stroke="#ffffff" stroke-width="3"/>
</g>`;

// Crisp USDT (BEP-20) badge on top-right of hero box
const usdtBep20Badge = `
<g transform="translate(946, 170)">
  <rect x="0" y="0" width="166" height="32" rx="16" fill="#26a17b" fill-opacity="0.22" stroke="#34d399" stroke-width="1.5"/>
  <circle cx="18" cy="16" r="6" fill="#34d399"/>
  <text x="96" y="21" font-family="Roboto, sans-serif" font-size="14" font-weight="bold" fill="#a7f3d0" text-anchor="middle">USDT • BEP-20</text>
</g>`;

// BNB Smart Chain network badge
const bep20NetworkBadge = `
<g transform="translate(470, 414)">
  <rect x="0" y="0" width="222" height="62" rx="14" fill="#0b1220" stroke="#f0b90b" stroke-width="2"/>
  <polygon points="33,14 44,25 39,30 33,24 27,30 22,25" fill="#f0b90b"/>
  <polygon points="33,48 22,37 27,32 33,38 39,32 44,37" fill="#f0b90b"/>
  <polygon points="16,31 22,25 27,30 22,34 27,38 22,43" fill="#f0b90b"/>
  <polygon points="50,31 44,25 39,30 44,34 39,38 44,43" fill="#f0b90b"/>
  <rect x="30" y="28" width="6" height="6" transform="rotate(45 33 31)" fill="#f0b90b"/>
  <text x="64" y="28" font-family="Roboto, sans-serif" font-size="13" font-weight="bold" fill="#f0b90b">BEP-20 NETWORK</text>
  <text x="64" y="48" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#ffffff">BNB Smart Chain</text>
</g>`;

export default {
  async fetch(request) {
    try {
      if (!wasmReady) {
        await initWasm(resvgWasm);
        wasmReady = true;
      }

      const fontBuffers = await getFontBuffers();

      const url = new URL(request.url);
      const amount = escapeXml(url.searchParams.get('amount') || '0.0000');
      const currency = escapeXml(url.searchParams.get('currency') || 'USDT');
      const user = escapeXml(url.searchParams.get('user') || 'N/A');
      const rawTx = url.searchParams.get('tx') || '';
      const shortTx = escapeXml(
        rawTx.length > 22 ? `${rawTx.slice(0, 12)}...${rawTx.slice(-8)}` : rawTx || 'Verified On-Chain'
      );

      const logoUrl = url.searchParams.get('logo') || '';
      const userLogoUrl = url.searchParams.get('user_logo') || '';

      const logoDataUri = await getImageDataUri(logoUrl);
      const userLogoDataUri = await getImageDataUri(userLogoUrl);

      const safeLogoUri = logoDataUri ? escapeXml(logoDataUri) : '';
      const safeUserLogoUri = userLogoDataUri ? escapeXml(userLogoDataUri) : '';
      const userInitial = escapeXml((user.replace(/^@/, '')[0] || 'U').toUpperCase());

      const botAvatarElement = safeLogoUri
        ? `
          <clipPath id="botAvatarClip">
            <circle cx="84" cy="74" r="30"/>
          </clipPath>
          <circle cx="84" cy="74" r="33" fill="#38bdf8" fill-opacity="0.25"/>
          <image href="${safeLogoUri}" xlink:href="${safeLogoUri}" x="54" y="44" width="60" height="60" preserveAspectRatio="xMidYMid slice" clip-path="url(#botAvatarClip)"/>
          <circle cx="84" cy="74" r="30" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        `
        : `
          <circle cx="84" cy="74" r="30" fill="#2563eb" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="84" y="84" font-family="Roboto, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">W</text>
        `;

      const userAvatarElement = safeUserLogoUri
        ? `
          <clipPath id="userAvatarClip">
            <circle cx="118" cy="445" r="24"/>
          </clipPath>
          <image href="${safeUserLogoUri}" xlink:href="${safeUserLogoUri}" x="94" y="421" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#userAvatarClip)"/>
          <circle cx="118" cy="445" r="24" fill="none" stroke="#4ade80" stroke-width="2.5"/>
        `
        : `
          <circle cx="118" cy="445" r="24" fill="#172554" stroke="#60a5fa" stroke-width="2.5"/>
          <text x="118" y="452" font-family="Roboto, sans-serif" font-size="19" font-weight="bold" fill="#93c5fd" text-anchor="middle">${userInitial}</text>
        `;

      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050811"/>
      <stop offset="52%" stop-color="#0b132b"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
    <radialGradient id="glowTopRight" cx="85%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heroCard" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0f172a" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#1e293b" stop-opacity="0.72"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="630" rx="28" fill="url(#glowTopRight)"/>
  ${howlingWolfArtwork}

  <rect x="3" y="3" width="1194" height="624" rx="26" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-opacity="0.5"/>

  <!-- Header -->
  ${botAvatarElement}
  <text x="128" y="79" font-family="Roboto, sans-serif" font-size="34" font-weight="bold" fill="#ffffff">Howl Pay</text>
  <text x="128" y="104" font-family="Roboto, sans-serif" font-size="14" font-weight="bold" fill="#7dd3fc">INSTANT CRYPTO PAYOUT SYSTEM</text>

  <rect x="798" y="48" width="346" height="48" rx="24" fill="#16a34a" fill-opacity="0.2" stroke="#4ade80" stroke-width="2"/>
  <circle cx="828" cy="72" r="11" fill="#22c55e"/>
  <polyline points="823,72 826.5,76 833.5,68" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="982" y="79" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#4ade80" text-anchor="middle">AUTO WITHDRAW SUCCESSFUL</text>

  <!-- Hero Payout Box -->
  <rect x="56" y="146" width="1088" height="172" rx="22" fill="url(#heroCard)" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.35"/>
  <text x="88" y="191" font-family="Roboto, sans-serif" font-size="19" font-weight="bold" fill="#94a3b8">TOTAL PAID AMOUNT</text>
  ${usdtBep20Badge}
  ${usdtCoinEmblem}
  <text x="172" y="274" font-family="Roboto, sans-serif" font-size="72" font-weight="bold" fill="#ffffff">${amount}</text>
  <text x="${172 + amount.length * 42 + 18}" y="274" font-family="Roboto, sans-serif" font-size="36" font-weight="bold" fill="#34d399">${currency}</text>

  <!-- Bottom Details Card -->
  <rect x="56" y="344" width="1088" height="226" rx="22" fill="#090f1d" fill-opacity="0.92" stroke="#94a3b8" stroke-opacity="0.22" stroke-width="1.5"/>

  <text x="94" y="392" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#94a3b8">RECIPIENT USER</text>
  ${userAvatarElement}
  <text x="154" y="453" font-family="Roboto, sans-serif" font-size="27" font-weight="bold" fill="#ffffff">@${user}</text>

  <line x1="440" y1="376" x2="440" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="470" y="392" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#94a3b8">NETWORK</text>
  ${bep20NetworkBadge}

  <line x1="720" y1="376" x2="720" y2="486" stroke="#334155" stroke-width="1.5"/>

  <text x="746" y="392" font-family="Roboto, sans-serif" font-size="18" font-weight="bold" fill="#94a3b8">TRANSACTION HASH</text>
  <text x="746" y="453" font-family="Roboto, sans-serif" font-size="23" font-weight="bold" fill="#e2e8f0">${shortTx}</text>

  <!-- Footer -->
  <line x1="94" y1="512" x2="1106" y2="512" stroke="#1e293b" stroke-width="1.5"/>
  <text x="94" y="544" font-family="Roboto, sans-serif" font-size="17" fill="#64748b">Verified On-Chain Settlement • Howl Pay Proof Engine</text>
  <text x="1106" y="544" font-family="Roboto, sans-serif" font-size="17" font-weight="bold" fill="#38bdf8" text-anchor="end">CONFIRMED</text>
</svg>`;

      const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1200 },
        font: {
          fontBuffers,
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
          'Cache-Control': 'no-store',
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
