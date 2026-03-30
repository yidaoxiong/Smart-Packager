import { Product, Pallet, LayerItem, PalletSolution } from './models.js';
import { PalletAlgorithm } from './algorithm.js';
import { drawTopView, drawSideView } from './renderer.js';

const PRESET_PRODUCTS = [
  new Product('L.L104.DE', 77, 55, 48, 17, 4),
  new Product('L.L105.DE', 77, 55, 48, 17, 4),
  new Product('L.L207.DE', 118, 55, 48, 25, 4),
  new Product('L.L208.DE', 118, 55, 48, 25, 4),
  new Product('L.L209.DE', 118, 55, 48, 25, 4),
  new Product('L.L211.DE', 118, 55, 48, 25, 4),
  new Product('L.L312.DE', 159, 55, 48, 36, 4),
  new Product('L.L314.DE', 159, 55, 48, 36, 4),
  new Product('L.M104.AE', 77, 55, 48, 16, 4),
  new Product('L.M104.DE', 80, 55, 48, 16, 4),
  new Product('L.M105.AE', 77, 55, 48, 16, 4),
  new Product('L.M105.DE', 80, 55, 48, 16, 4),
  new Product('L.M107.AE', 77, 55, 48, 16, 4),
  new Product('L.M107.DE', 80, 55, 48, 16, 4),
  new Product('L.M208.DE', 118, 55, 48, 25, 4),
  new Product('L.M209.AE', 118, 55, 48, 25, 4),
  new Product('L.M209.DE', 118, 55, 48, 25, 4),
  new Product('L.M212.AE', 118, 55, 48, 25, 4),
  new Product('L.M212.DE', 118, 55, 48, 25, 4),
  new Product('L.M213.AE', 118, 55, 48, 25, 4),
  new Product('L.M213.DE', 118, 55, 48, 25, 4),
  new Product('L.M314.AE', 159, 55, 48, 36, 4),
  new Product('L.M314.DE', 159, 55, 48, 36, 4),
  new Product('L.M316.AE', 159, 55, 48, 36, 4),
  new Product('L.M316.DE', 159, 55, 48, 36, 4),
  new Product('L.M318.AE', 159, 55, 48, 36, 4),
  new Product('L.M318.DE', 159, 55, 48, 36, 4),
  new Product('L.M420.AE', 198, 55, 48, 45, 4),
  new Product('L.M420.DE', 198, 55, 48, 45, 4),
  new Product('L.M424.AE', 198, 55, 48, 45, 4),
  new Product('L.M424.DE', 198, 55, 48, 45, 4),
  new Product('L5.M208.AE', 118, 55, 48, 25, 4),
  new Product('L5.M208.DE', 118, 55, 48, 25, 4),
];

const hasLocalStorage = (() => {
  try { return typeof localStorage !== 'undefined'; } catch { return false; }
})();

// --- i18n ---
const I18N = {
  zh: {
    title: '打托规划工具', subtitle: '选择产品、输入数量、选择托盘，自动生成最优打托方案',
    product: '产品', quantity: '数量', pallet: '托盘', calc: '计算打托方案',
    addProduct: '添加产品', addPallet: '添加托盘', addRow: '添加产品',
    selectProduct: '— 选择产品 —', selectPallet: '— 选择托盘 —',
    orders: '订单汇总', totalBoxes: '箱', pallets: '托盘数',
    totalHeight: '总高', totalWeight: '总重', utilization: '利用率',
    layer: '层', landscape: '横放', portrait: '竖放',
    noOrders: '请至少添加一个产品及数量', noPallet: '请选择托盘',
    invalidProduct: '有产品未找到，请检查选择',
    viewPallet: '查看托盘', topView: '俯视图', sideView: '侧视图',
    details: '方案明细', emptyPallet: '空托盘',
    ordersTitle: '订单产品', addNewProduct: '手动录入新产品',
    selectPallet: '选择托盘', addCustomPallet: '自定义托盘',
    prodName: '产品名称', palletName: '托盘名称',
    dimL: '长cm', dimW: '宽cm', dimH: '高cm',
    weight: '重量kg', maxStack: '最大层数', maxLoad: '最大载重 kg',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
  },
  en: {
    title: 'Pallet Packing Tool', subtitle: 'Select products, enter quantities and pallet type to generate optimal packing plans',
    product: 'Product', quantity: 'Qty', pallet: 'Pallet', calc: 'Calculate Plan',
    addProduct: 'Add Product', addPallet: 'Add Pallet', addRow: 'Add Product',
    selectProduct: '— Select Product —', selectPallet: '— Select Pallet —',
    orders: 'Order Summary', totalBoxes: 'boxes', pallets: 'Pallets',
    totalHeight: 'Height', totalWeight: 'Weight', utilization: 'Utilization',
    layer: 'Layer', landscape: 'Land.', portrait: 'Port.',
    noOrders: 'Please add at least one product with quantity', noPallet: 'Please select a pallet',
    invalidProduct: 'Product not found, please check selection',
    viewPallet: 'View Pallet', topView: 'Top View', sideView: 'Side View',
    details: 'Plan Details', emptyPallet: 'Empty Pallet',
    ordersTitle: 'Order Products', addNewProduct: 'Add New Product',
    selectPallet: 'Select Pallet', addCustomPallet: 'Custom Pallet',
    prodName: 'Product Name', palletName: 'Pallet Name',
    dimL: 'L (cm)', dimW: 'W (cm)', dimH: 'H (cm)',
    weight: 'Weight (kg)', maxStack: 'Max Stack', maxLoad: 'Max Load (kg)',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
  },
  es: {
    title: 'Herramienta de Empaletado', subtitle: 'Seleccione productos, cantidades y tipo de paleta para generar planes óptimos',
    product: 'Producto', quantity: 'Cant.', pallet: 'Paleta', calc: 'Calcular Plan',
    addProduct: 'Agregar Producto', addPallet: 'Agregar Paleta', addRow: 'Agregar Producto',
    selectProduct: '— Seleccionar —', selectPallet: '— Seleccionar Paleta —',
    orders: 'Resumen del Pedido', totalBoxes: 'cajas', pallets: 'Paletas',
    totalHeight: 'Altura', totalWeight: 'Peso', utilization: 'Utilización',
    layer: 'Nivel', landscape: 'Hor.', portrait: 'Vert.',
    noOrders: 'Agregue al menos un producto con cantidad', noPallet: 'Seleccione una paleta',
    invalidProduct: 'Producto no encontrado, verifique la selección',
    viewPallet: 'Ver Paleta', topView: 'Vista Superior', sideView: 'Vista Lateral',
    details: 'Detalles del Plan', emptyPallet: 'Paleta Vacía',
    ordersTitle: 'Productos del Pedido', addNewProduct: 'Agregar Nuevo Producto',
    selectPallet: 'Seleccionar Paleta', addCustomPallet: 'Paleta Personalizada',
    prodName: 'Nombre del Producto', palletName: 'Nombre de la Paleta',
    dimL: 'Largo (cm)', dimW: 'Ancho (cm)', dimH: 'Alto (cm)',
    weight: 'Peso (kg)', maxStack: 'Capas Máx.', maxLoad: 'Carga Máx. (kg)',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
  },
};

let _currentLang = 'zh';

function applyI18n(lang) {
  _currentLang = lang;
  // textContent
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  // placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (I18N[lang][key]) el.placeholder = I18N[lang][key];
  });
  // 重新渲染所有下拉选项
  populateProducts();
  populatePallets();
  // 刷新已存在订单行的数量输入框 placeholder
  document.querySelectorAll('[id^="order-qty-"]').forEach(input => {
    input.placeholder = I18N[lang].quantity;
  });
  // 统计卡片标签
  const cards = document.querySelectorAll('#resultSection .text-sm.text-gray-500');
  if (cards.length >= 4) {
    cards[0].textContent = I18N[lang].pallets;
    cards[1].textContent = I18N[lang].totalHeight + ' (cm)';
    cards[2].textContent = I18N[lang].totalWeight + ' (kg)';
    cards[3].textContent = I18N[lang].utilization;
  }
}

class ProductLibrary {
  constructor() {
    this.products = [...PRESET_PRODUCTS];
    this.load();
  }
  load() {
    if (!hasLocalStorage) return;
    try {
      const saved = localStorage.getItem('pallet_products');
      if (saved) {
        JSON.parse(saved).forEach(p => this.products.push(new Product(p.name, p.length, p.width, p.height, p.weight, p.maxStack)));
      }
    } catch (e) { /* ignore */ }
  }
  save() {
    if (!hasLocalStorage) return;
    try {
      localStorage.setItem('pallet_products', JSON.stringify(this.products.slice(PRESET_PRODUCTS.length)));
    } catch (e) { /* ignore */ }
  }
  getAll() { return this.products; }
  addProduct(product) { this.products.push(product); this.save(); }
  findByName(name) { return this.products.find(p => p.name === name); }
}

const PRESET_PALLETS = [
  new Pallet('美标 48"×40"', 121.9, 101.6, 15, 1000),
  new Pallet('美标 48"×48"', 121.9, 121.9, 15, 1000),
  new Pallet('欧标 EUR', 120, 80, 15, 1500),
  new Pallet('非标 160×122', 160, 122, 15, 1500),
  new Pallet('非标 198×120', 198, 120, 15, 1500),
];

class PalletLibrary {
  constructor() {
    this.pallets = [...PRESET_PALLETS];
    this.load();
  }
  load() {
    if (!hasLocalStorage) return;
    try {
      const saved = localStorage.getItem('pallet_pallets');
      if (saved) {
        JSON.parse(saved).forEach(p => this.pallets.push(new Pallet(p.name, p.length, p.width, p.height, p.maxLoad)));
      }
    } catch (e) { /* ignore */ }
  }
  save() {
    if (!hasLocalStorage) return;
    try {
      localStorage.setItem('pallet_pallets', JSON.stringify(this.pallets.slice(PRESET_PALLETS.length)));
    } catch (e) { /* ignore */ }
  }
  getAll() { return this.pallets; }
  addPallet(pallet) { this.pallets.push(pallet); this.save(); }
  findByName(name) { return this.pallets.find(p => p.name === name); }
}

let productLib;
let palletLib;
let algo;
let rowCounter = 0;
let _lastSolutions = [];
let _lastPallet = null;

function buildProductOptions(selectedName = '') {
  const u = I18N[_currentLang];
  let html = `<option value="">${u.selectProduct}</option>`;
  productLib.getAll().forEach(p => {
    const sel = p.name === selectedName ? 'selected' : '';
    html += `<option value="${p.name}" ${sel}>${p.name} (${p.length}×${p.width}×${p.height}${u.unitDim}, ${p.weight}${u.unitWeight})</option>`;
  });
  return html;
}

function populateProducts() {
  document.querySelectorAll('.product-select').forEach(sel => {
    const current = sel.value;
    sel.innerHTML = buildProductOptions(current);
  });
}

function addOrderRow(productName = '', quantity = '') {
  const container = document.getElementById('ordersList');
  const id = rowCounter++;
  const row = document.createElement('div');
  row.className = 'flex items-center gap-2 bg-gray-50 rounded-lg p-2';
  row.id = `order-row-${id}`;
  row.innerHTML = `
    <select id="order-prod-${id}" class="flex-1 border rounded-lg px-2 py-1.5 text-sm product-select">
      ${buildProductOptions(productName)}
    </select>
    <input id="order-qty-${id}" type="number" min="1" placeholder="${I18N[_currentLang].quantity}" value="${quantity}" class="w-20 border rounded-lg px-2 py-1.5 text-sm text-center">
    <button class="text-red-400 hover:text-red-600 font-bold px-2" onclick="removeOrderRow(${id})">✕</button>
  `;
  container.appendChild(row);
}

window.removeOrderRow = function(id) {
  const row = document.getElementById(`order-row-${id}`);
  if (row) row.remove();
};

function getOrders() {
  const orders = [];
  document.querySelectorAll('[id^="order-row-"]').forEach(row => {
    const id = row.id.replace('order-row-', '');
    const prodName = document.getElementById(`order-prod-${id}`).value;
    const qty = parseInt(document.getElementById(`order-qty-${id}`).value);
    if (prodName && qty > 0) {
      orders.push({ product: productLib.findByName(prodName), quantity: qty });
    }
  });
  return orders;
}

function init() {
  productLib = new ProductLibrary();
  palletLib = new PalletLibrary();
  algo = new PalletAlgorithm();

  // 初始两行订单
  addOrderRow();
  addOrderRow();

  populatePallets();
  bindEvents();
  applyI18n('zh');
}

function populatePallets() {
  const u = I18N[_currentLang];
  const sel = document.getElementById('palletSelect');
  sel.innerHTML = `<option value="">${u.selectPallet}</option>`;
  palletLib.getAll().forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.name;
    opt.textContent = `${p.name} (${p.length}×${p.width}×${p.height}${u.unitDim}, ≤${p.maxLoad}${u.unitLoad})`;
    sel.appendChild(opt);
  });
}

function refreshAllProductSelects(selectedName = '') {
  document.querySelectorAll('.product-select').forEach(sel => {
    const current = sel.value;
    sel.innerHTML = buildProductOptions(current);
  });
}

function bindEvents() {
  document.getElementById('langSelect').addEventListener('change', (e) => {
    applyI18n(e.target.value);
    populatePallets();
    populateProducts();
  });

  document.getElementById('addRowBtn').addEventListener('click', () => addOrderRow());

  document.getElementById('addProductBtn').addEventListener('click', () => {
    const name = document.getElementById('newName').value.trim();
    const l = parseFloat(document.getElementById('newL').value);
    const w = parseFloat(document.getElementById('newW').value);
    const h = parseFloat(document.getElementById('newH').value);
    const wt = parseFloat(document.getElementById('newWeight').value);
    const ms = parseInt(document.getElementById('newMaxStack').value) || 4;
    if (!name || isNaN(l) || isNaN(w) || isNaN(h) || isNaN(wt)) { alert('请填写完整的产品信息'); return; }
    productLib.addProduct(new Product(name, l, w, h, wt, ms));
    refreshAllProductSelects(name);
    ['newName','newL','newW','newH','newWeight','newMaxStack'].forEach(id => document.getElementById(id).value = '');
  });

  document.getElementById('addPalletBtn').addEventListener('click', () => {
    const name = document.getElementById('palletName').value.trim();
    const l = parseFloat(document.getElementById('palletL').value);
    const w = parseFloat(document.getElementById('palletW').value);
    const h = parseFloat(document.getElementById('palletH').value);
    const ml = parseFloat(document.getElementById('palletMaxLoad').value);
    if (!name || isNaN(l) || isNaN(w) || isNaN(h) || isNaN(ml)) { alert('请填写完整的托盘信息'); return; }
    palletLib.addPallet(new Pallet(name, l, w, h, ml));
    populatePallets();
    document.getElementById('palletSelect').value = name;
    ['palletName','palletL','palletW','palletH','palletMaxLoad'].forEach(id => document.getElementById(id).value = '');
  });

  document.getElementById('calcBtn').addEventListener('click', calculate);
}

function calculate() {
  const errEl = document.getElementById('errorMsg');
  errEl.classList.add('hidden');
  document.getElementById('resultSection').classList.add('hidden');

  const orders = getOrders();
  const palletName = document.getElementById('palletSelect').value;

  if (orders.length === 0) {
    errEl.textContent = '请至少添加一个产品及数量';
    errEl.classList.remove('hidden');
    return;
  }
  if (!palletName) {
    errEl.textContent = '请选择托盘';
    errEl.classList.remove('hidden');
    return;
  }
  if (orders.some(o => !o.product)) {
    errEl.textContent = '有产品未找到，请检查选择';
    errEl.classList.remove('hidden');
    return;
  }

  const pallet = palletLib.findByName(palletName);
  const solutions = algo.pack(orders, pallet, palletLib.getAll());
  _lastSolutions = solutions;
  _lastPallet = pallet;
  showResults(solutions, pallet, orders);
}

function renderPalletView(idx) {
  const sol = _lastSolutions[idx];
  if (!sol) return;
  const pallet = sol.pallet;
  console.log('renderPalletView idx=' + idx + ' pallet=' + pallet.name + ' dims=' + pallet.length + 'x' + pallet.width);
  document.getElementById('resTotalHeight').textContent = sol.totalHeight.toFixed(1);
  document.getElementById('resTotalWeight').textContent = sol.totalWeight.toFixed(1);
  document.getElementById('resUtilization').textContent = sol.utilization.toFixed(1) + '%';
  const topCanvas = document.getElementById('topViewCanvas');
  const sideCanvas = document.getElementById('sideViewCanvas');
  if (sol.layers.length > 0) {
    drawTopView(topCanvas, pallet, sol.layers[0]);
    drawSideView(sideCanvas, pallet, sol);
  }
}

function showResults(solutions, pallet, orders) {
  document.getElementById('resultSection').classList.remove('hidden');
  const first = solutions[0];

  // 托盘选择器
  const sel = document.getElementById('palletViewSelect');
  sel.innerHTML = solutions.map((_, i) => {
    const s = solutions[i];
    return `<option value="${i}">托盘 ${i + 1} — ${s.pallet.name} (${s.pallet.length}×${s.pallet.width}×${s.pallet.height}${I18N[_currentLang].unitDim}) — ${s.totalBoxCount}${I18N[_currentLang].totalBoxes}/${s.layers.length}${I18N[_currentLang].layer}</option>`;
  }).join('');

  // 强制重绑定 onchange
  sel.onchange = null;
  sel.addEventListener('change', function() {
    const idx = parseInt(this.value);
    console.log('切换到托盘 idx=' + idx + ', pallet=' + (_lastSolutions[idx] ? _lastSolutions[idx].pallet.name : 'n/a'));
    renderPalletView(idx);
  });

  // 汇总统计
  document.getElementById('resPalletCount').textContent = solutions.length;
  renderPalletView(0);

  // 明细
  const details = document.getElementById('solutionDetails');
  details.innerHTML = `
    <div class="mb-3 p-3 bg-indigo-50 rounded-lg">
      <strong>📦 订单汇总：</strong>${orders.map(o => `${o.product.name} × ${o.quantity}`).join(' + ')} = <strong>${orders.reduce((s, o) => s + o.quantity, 0)} 箱</strong>
    </div>
    ${solutions.map((sol, i) => `
      <div class="border-b py-3">
        <div class="font-bold text-gray-800">🪵 托盘 ${i + 1}（${sol.pallet.name}）：${sol.totalBoxCount} 箱 | 总高 ${sol.totalHeight.toFixed(1)}cm | 总重 ${sol.totalWeight.toFixed(1)}kg | 利用率 ${sol.utilization.toFixed(1)}%</div>
        <div class="ml-4 mt-1 space-y-1">
          ${sol.layers.map((l, li) => `
            <div class="text-gray-600">
              第${li + 1}层：<span class="text-blue-600 font-medium">${l.count} 箱 × ${l.product.name}</span>
              (${l.orientation === 'landscape' ? '横放' : '竖放'} ${l.itemLength}×${l.itemWidth}cm, 高${l.product.height}cm)
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}
  `;
}

export { ProductLibrary, PalletLibrary };

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
