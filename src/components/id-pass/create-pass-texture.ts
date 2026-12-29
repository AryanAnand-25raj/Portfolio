import * as THREE from 'three';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawNfcIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  const radii = [9, 17, 25];
  for (const rad of radii) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, -Math.PI / 4, Math.PI / 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEmvChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#e5e7eb');
  grad.addColorStop(0.5, '#9ca3af');
  grad.addColorStop(1, '#4b5563');

  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Etched EMV circuit pads
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, y);
  ctx.lineTo(x + w * 0.34, y + h);
  ctx.moveTo(x + w * 0.66, y);
  ctx.lineTo(x + w * 0.66, y + h);
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w * 0.34, y + h * 0.5);
  ctx.moveTo(x + w * 0.66, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();
  ctx.restore();
}

/**
 * Generates crisp 1024x646 front and back CanvasTextures matching the existing
 * Black Titanium / Porcelain Titanium credit-card style pass.
 */
export function createIdPassCreditCardTextures(
  mode: 'light' | 'dark',
  onReady?: () => void
): {
  frontTexture: THREE.CanvasTexture;
  backTexture: THREE.CanvasTexture;
  dispose: () => void;
} {
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 1024;
  frontCanvas.height = 646;
  const fCtx = frontCanvas.getContext('2d');
  const frontTexture = new THREE.CanvasTexture(frontCanvas);
  frontTexture.colorSpace = THREE.SRGBColorSpace;
  frontTexture.anisotropy = 4;

  const backCanvas = document.createElement('canvas');
  backCanvas.width = 1024;
  backCanvas.height = 646;
  const bCtx = backCanvas.getContext('2d');
  const backTexture = new THREE.CanvasTexture(backCanvas);
  backTexture.colorSpace = THREE.SRGBColorSpace;
  backTexture.anisotropy = 4;

  let avatarImg: HTMLImageElement | null = null;
  let disposed = false;

  const paintFront = () => {
    if (!fCtx || disposed) return;
    const w = frontCanvas.width;
    const h = frontCanvas.height;
    const isDark = mode === 'dark';

    const bgGrad = fCtx.createLinearGradient(0, 0, w, h);
    if (isDark) {
      bgGrad.addColorStop(0, '#14181e');
      bgGrad.addColorStop(0.5, '#1b222a');
      bgGrad.addColorStop(1, '#0d1117');
    } else {
      bgGrad.addColorStop(0, '#ffffff');
      bgGrad.addColorStop(0.5, '#f4f1e8');
      bgGrad.addColorStop(1, '#ebe6da');
    }
    fCtx.fillStyle = bgGrad;
    fCtx.fillRect(0, 0, w, h);

    // Subtle brushed titanium sheen glow
    const glow = fCtx.createRadialGradient(w * 0.72, h * 0.3, 20, w * 0.72, h * 0.3, 420);
    glow.addColorStop(0, isDark ? 'rgba(94, 212, 198, 0.16)' : 'rgba(66, 107, 85, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    fCtx.fillStyle = glow;
    fCtx.fillRect(0, 0, w, h);

    // Diagonal metallic micro grain
    fCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(15, 23, 42, 0.035)';
    fCtx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 14) {
      fCtx.beginPath();
      fCtx.moveTo(i, 0);
      fCtx.lineTo(i - h * 0.55, h);
      fCtx.stroke();
    }

    // Inner hairline frame
    drawRoundedRect(fCtx, 20, 20, w - 40, h - 40, 42);
    fCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(32, 33, 31, 0.14)';
    fCtx.lineWidth = 2.5;
    fCtx.stroke();

    // Lanyard slot notch at top-center
    drawRoundedRect(fCtx, w / 2 - 48, 34, 96, 14, 7);
    fCtx.fillStyle = isDark ? '#06080b' : '#cbd5e1';
    fCtx.fill();

    // Top-left AA monogram + pass tier
    drawRoundedRect(fCtx, 62, 66, 76, 76, 20);
    fCtx.fillStyle = isDark ? '#0e1318' : '#f7f5f0';
    fCtx.fill();
    fCtx.strokeStyle = isDark ? 'rgba(157, 191, 169, 0.35)' : 'rgba(66, 107, 85, 0.35)';
    fCtx.lineWidth = 2;
    fCtx.stroke();

    fCtx.fillStyle = isDark ? '#9dbfa9' : '#426b55';
    fCtx.font = '700 32px ui-monospace, SFMono-Regular, monospace';
    fCtx.textAlign = 'center';
    fCtx.fillText(PORTFOLIO_DATA.personal.monogram, 100, 115);

    fCtx.textAlign = 'left';
    fCtx.fillStyle = isDark ? '#9ca3af' : '#5f5f5b';
    fCtx.font = '600 18px ui-monospace, SFMono-Regular, monospace';
    fCtx.fillText(
      isDark ? 'BLACK TITANIUM PASS' : 'PORCELAIN TITANIUM PASS',
      158,
      96
    );
    fCtx.fillStyle = isDark ? '#f0efea' : '#20211f';
    fCtx.font = '600 24px system-ui, -apple-system, sans-serif';
    fCtx.fillText(PORTFOLIO_DATA.personal.role, 158, 130);

    // Contactless NFC icon top right
    drawNfcIcon(fCtx, w - 92, 102, isDark ? '#9dbfa9' : '#426b55');

    // Middle Row: EMV Metallic Chip + Name & Role + Avatar
    drawEmvChip(fCtx, 62, 272, 118, 86);

    fCtx.fillStyle = isDark ? '#f8fafc' : '#111827';
    fCtx.font = '800 50px system-ui, -apple-system, sans-serif';
    fCtx.fillText('ARYAN ANAND', 208, 306);

    fCtx.fillStyle = isDark ? '#9dbfa9' : '#426b55';
    fCtx.font = '600 24px ui-monospace, SFMono-Regular, monospace';
    fCtx.fillText('B.Tech CSE • Full-Stack & Cloud', 208, 348);

    // Portrait frame on right
    const avSize = 148;
    const avX = w - 64 - avSize;
    const avY = 240;
    fCtx.save();
    drawRoundedRect(fCtx, avX, avY, avSize, avSize, 32);
    fCtx.clip();
    fCtx.fillStyle = isDark ? '#141513' : '#e5e7eb';
    fCtx.fillRect(avX, avY, avSize, avSize);

    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      const imgAspect = avatarImg.naturalWidth / avatarImg.naturalHeight;
      let drawW = avSize;
      let drawH = avSize;
      let drawX = avX;
      let drawY = avY;
      if (imgAspect > 1) {
        drawW = avSize * imgAspect;
        drawX = avX - (drawW - avSize) / 2;
      } else {
        drawH = avSize / imgAspect;
        drawY = avY - (drawH - avSize) * 0.12;
      }
      fCtx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
    }
    fCtx.restore();

    drawRoundedRect(fCtx, avX, avY, avSize, avSize, 32);
    fCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(32, 33, 31, 0.2)';
    fCtx.lineWidth = 3;
    fCtx.stroke();

    // Bottom Row Divider
    fCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(32, 33, 31, 0.12)';
    fCtx.lineWidth = 2;
    fCtx.beginPath();
    fCtx.moveTo(62, h - 134);
    fCtx.lineTo(w - 62, h - 134);
    fCtx.stroke();

    fCtx.fillStyle = isDark ? '#9ca3af' : '#5f5f5b';
    fCtx.font = '600 17px ui-monospace, SFMono-Regular, monospace';
    fCtx.fillText('PORTFOLIO SERIAL', 62, h - 94);

    fCtx.fillStyle = isDark ? '#f0efea' : '#20211f';
    fCtx.font = '700 28px ui-monospace, SFMono-Regular, monospace';
    fCtx.fillText(PORTFOLIO_DATA.personal.card.cardNumber, 62, h - 54);

    // Right status pill
    drawRoundedRect(fCtx, w - 266, h - 98, 204, 48, 24);
    fCtx.fillStyle = isDark ? 'rgba(157, 191, 169, 0.15)' : 'rgba(66, 107, 85, 0.12)';
    fCtx.fill();
    fCtx.strokeStyle = isDark ? 'rgba(157, 191, 169, 0.42)' : 'rgba(66, 107, 85, 0.35)';
    fCtx.lineWidth = 2;
    fCtx.stroke();

    fCtx.fillStyle = isDark ? '#9dbfa9' : '#426b55';
    fCtx.font = '700 18px ui-monospace, SFMono-Regular, monospace';
    fCtx.textAlign = 'center';
    fCtx.fillText('DEVELOPER PASS', w - 164, h - 67);
    fCtx.textAlign = 'left';

    frontTexture.needsUpdate = true;
    onReady?.();
  };

  const paintBack = () => {
    if (!bCtx || disposed) return;
    const w = backCanvas.width;
    const h = backCanvas.height;
    const isDark = mode === 'dark';

    bCtx.fillStyle = isDark ? '#111419' : '#f3f0e8';
    bCtx.fillRect(0, 0, w, h);

    // Magnetic stripe
    bCtx.fillStyle = isDark ? '#050709' : '#1f2937';
    bCtx.fillRect(0, 82, w, 92);

    drawRoundedRect(bCtx, 20, 20, w - 40, h - 40, 42);
    bCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(32, 33, 31, 0.14)';
    bCtx.lineWidth = 2.5;
    bCtx.stroke();

    bCtx.fillStyle = isDark ? '#9ca3af' : '#5f5f5b';
    bCtx.font = '600 22px ui-monospace, SFMono-Regular, monospace';
    bCtx.fillText('INSTITUTION', 64, 274);
    bCtx.fillText('GITHUB', 64, 344);
    bCtx.fillText('LOCATION', 64, 414);

    bCtx.textAlign = 'right';
    bCtx.fillStyle = isDark ? '#f0efea' : '#111827';
    bCtx.fillText('GCET (AKTU) • 2025–2029', w - 64, 274);
    bCtx.fillStyle = isDark ? '#9dbfa9' : '#426b55';
    bCtx.fillText(`@${PORTFOLIO_DATA.personal.handle}`, w - 64, 344);
    bCtx.fillStyle = isDark ? '#f0efea' : '#111827';
    bCtx.fillText('Jammu / Greater Noida, IN', w - 64, 414);
    bCtx.textAlign = 'left';

    bCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(32, 33, 31, 0.12)';
    bCtx.beginPath();
    bCtx.moveTo(64, h - 108);
    bCtx.lineTo(w - 64, h - 108);
    bCtx.stroke();

    bCtx.fillStyle = isDark ? '#9dbfa9' : '#426b55';
    bCtx.font = '600 20px ui-monospace, SFMono-Regular, monospace';
    bCtx.fillText('ARYAN ANAND // PORTFOLIO PASS', 64, h - 56);

    backTexture.needsUpdate = true;
  };

  paintFront();
  paintBack();

  avatarImg = new Image();
  avatarImg.crossOrigin = 'anonymous';
  avatarImg.onload = () => {
    paintFront();
  };
  avatarImg.src = PORTFOLIO_DATA.personal.avatar;

  return {
    frontTexture,
    backTexture,
    dispose: () => {
      disposed = true;
      frontTexture.dispose();
      backTexture.dispose();
    },
  };
}
export function createWovenStrap() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#103c43';
  ctx.fillRect(0, 0, 128, 640);
  for (let y = -128; y < 768; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(64, y + 46);
    ctx.lineTo(128, y);
    ctx.strokeStyle = y % 8 ? '#ace4da45' : '#061d2c99';
    ctx.stroke();
  }
  ctx.fillStyle = '#b5e0d9';
  ctx.fillRect(6, 0, 2, 640);
  ctx.fillRect(120, 0, 2, 640);
  ctx.translate(64, 320);
  ctx.rotate(Math.PI / 2);
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AA // PORTFOLIO', 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

