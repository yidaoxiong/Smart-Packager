import { Product, Pallet } from './models.js';

/**
 * 绘制打托方案可视化
 */

const COLORS = [
  '#0071E3', '#2997FF', '#5AC8FA', '#0A84FF',
  '#7DC2FF', '#64D2FF', '#40C8E0', '#9BD6FF',
];

const CANVAS_TEXT = '#F5F5F7';
const CANVAS_MUTED = 'rgba(245, 245, 247, 0.72)';
const CANVAS_SURFACE = '#1D1D1F';
const CANVAS_PALLET = '#D2D2D7';
const CANVAS_STROKE = 'rgba(255, 255, 255, 0.16)';

function drawTopView(canvas, pallet, layerItem, labels = {}) {
  const text = {
    emptyPallet: labels.emptyPallet || '空托盘',
    unitDim: labels.unitDim || 'cm',
    totalBoxes: labels.totalBoxes || '箱',
    layer: labels.layer || '层',
    landscape: labels.landscape || '横放',
    portrait: labels.portrait || '竖放',
  };
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (!pallet || typeof pallet.length !== 'number' || typeof pallet.width !== 'number') {
    ctx.fillStyle = CANVAS_MUTED;
    ctx.font = '12px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Invalid pallet data', 10, 20);
    return;
  }

  // 缩放
  const padding = 20;
  const availW = w - padding * 2;
  const availH = h - padding * 2;
  const s = Math.min(availW / pallet.length, availH / pallet.width);

  const drawL = pallet.length * s;
  const drawW = pallet.width * s;
  const offsetX = (w - drawL) / 2;
  const offsetY = (h - drawW) / 2;

  // 托盘底板
  ctx.fillStyle = CANVAS_PALLET;
  ctx.fillRect(offsetX, offsetY, drawL, drawW);
  ctx.strokeStyle = CANVAS_STROKE;
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX, offsetY, drawL, drawW);

  if (!layerItem || layerItem.count === 0) {
    ctx.fillStyle = CANVAS_MUTED;
    ctx.font = '14px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text.emptyPallet, w / 2, h / 2);
    return;
  }

  // 箱子尺寸
  const boxL = layerItem.itemLength * s;
  const boxW = layerItem.itemWidth * s;
  const color = COLORS[0];
  const count = layerItem.count;

  // 绘制箱子
  let placed = 0;
  let y = offsetY;
  while (y + boxW <= offsetY + drawW + 0.5 && placed < count) {
    let x = offsetX;
    while (x + boxL <= offsetX + drawL + 0.5 && placed < count) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, boxL - 1, boxW - 1);
      ctx.strokeStyle = CANVAS_SURFACE;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, boxL - 1, boxW - 1);
      if (boxL > 30 && boxW > 20) {
        ctx.fillStyle = '#fff';
        ctx.font = '10px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${layerItem.product.length}×${layerItem.product.width}`, x + boxL / 2, y + boxW / 2 + 4);
      }
      x += boxL;
      placed++;
    }
    y += boxW;
  }

  // 标注托盘尺寸
  ctx.fillStyle = CANVAS_TEXT;
  ctx.font = '600 12px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${pallet.length}×${pallet.width} ${text.unitDim}`, offsetX, offsetY - 5);
  ctx.textAlign = 'right';
  ctx.fillText(`${layerItem.count} ${text.totalBoxes}/${text.layer} · ${layerItem.orientation === 'landscape' ? text.landscape : text.portrait}`, offsetX + drawL, offsetY - 5);
}

function drawSideView(canvas, pallet, solution, labels = {}) {
  const text = {
    totalHeight: labels.totalHeight || '总高',
    totalWeight: labels.totalWeight || '总重',
    unitDim: labels.unitDim || 'cm',
    unitWeight: labels.unitWeight || 'kg',
    palletName: labels.palletName || pallet.name,
  };
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (!pallet || !solution || typeof solution.totalHeight !== 'number') {
    ctx.fillStyle = CANVAS_MUTED;
    ctx.font = '12px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Invalid data', 10, 20);
    return;
  }

  const padding = 20;
  const availW = w - padding * 2;
  const availH = h - padding * 2;

  // 缩放：确保全部内容（托盘+所有层）都在画布内
  // 用托盘宽度和总高度分别算，取保守值
  const s = Math.min(availW / pallet.length, availH / solution.totalHeight);

  // 托盘：底边对齐
  const drawPalletW = pallet.length * s;
  const drawPalletH = pallet.height * s;
  const drawPalletX = (w - drawPalletW) / 2;
  const palletBottomY = h - padding;
  const palletTopY = palletBottomY - drawPalletH;

  // 托盘底板
  ctx.fillStyle = CANVAS_PALLET;
  ctx.fillRect(drawPalletX, palletTopY, drawPalletW, drawPalletH);
  ctx.strokeStyle = CANVAS_STROKE;
  ctx.lineWidth = 2;
  ctx.strokeRect(drawPalletX, palletTopY, drawPalletW, drawPalletH);

  // 托盘标注
  ctx.fillStyle = CANVAS_MUTED;
  ctx.font = '10px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${text.palletName} ${pallet.length}×${pallet.width}×${pallet.height}${text.unitDim}`, drawPalletX + drawPalletW / 2, palletTopY - 4);

  // 画箱子层（从托盘顶部往上堆）
  let currentTopY = palletTopY;

  solution.layers.forEach((layer, idx) => {
    const boxH = layer.product.height * s;
    const boxesPerRow = Math.max(1, Math.floor(drawPalletW / (layer.itemLength * s)));
    const boxW = (drawPalletW - 4) / boxesPerRow;
    const rows = Math.ceil(layer.count / boxesPerRow);

    // 当前层顶部 = 当前已堆到的高度 - 本层总高
    const layerTopY = currentTopY - rows * boxH;

    for (let i = 0; i < layer.count; i++) {
      const row = Math.floor(i / boxesPerRow);
      const col = i % boxesPerRow;
      const bx = drawPalletX + 2 + col * boxW;
      const by = currentTopY - (row + 1) * boxH;

      ctx.fillStyle = COLORS[idx % COLORS.length];
      ctx.fillRect(bx, by, boxW - 1, boxH - 1);
      ctx.strokeStyle = CANVAS_SURFACE;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, boxW - 1, boxH - 1);
    }

    currentTopY = layerTopY;
  });

  // 标注
  ctx.fillStyle = CANVAS_TEXT;
  ctx.font = '600 12px "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${text.totalHeight}: ${solution.totalHeight.toFixed(0)} ${text.unitDim}`, padding, padding + 12);
  ctx.fillText(`${text.totalWeight}: ${solution.totalWeight.toFixed(1)} ${text.unitWeight}`, padding, padding + 26);
}

function maxBoxesPerLayer(itemL, itemW, palletL, palletW) {
  let count = 0;
  let y = 0;
  while (y + itemW <= palletW + 0.01) {
    let x = 0;
    while (x + itemL <= palletL + 0.01) { x += itemL; count++; }
    y += itemW;
  }
  return count;
}

export { drawTopView, drawSideView };
