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
    plannerNav: '方案配置',
    resultsNav: '结果预览',
    heroEyebrow: 'Pallet Studio',
    title: '打托规划工具', subtitle: '选择产品、输入数量、选择托盘，自动生成最优打托方案',
    startPlan: '开始规划',
    viewResults: '查看结果',
    heroPanelEyebrow: '精简工作流',
    heroPanelTitle: '从订单到托盘，一屏完成。',
    heroPanelText: '录入订单、选择托盘、生成可视化方案和明细，保持专注，不被界面打断。',
    heroMetricProducts: '预置产品',
    heroMetricPallets: '预置托盘',
    heroMetricLanguages: '界面语言',
    plannerEyebrow: 'Plan',
    plannerHeadline: '配置订单和托盘',
    plannerIntro: '在浅色画布里完成录入与选择，让决策更专注，信息更清晰。',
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
    ordersHeadline: '按订单录入产品和数量',
    ordersIntro: '每一行代表一个订单项。选择产品并输入数量，系统会根据托盘规格自动计算方案。',
    selectPallet: '选择托盘', addCustomPallet: '自定义托盘',
    palletHeadline: '选择一个承载基准',
    palletIntro: '优先使用常用托盘，也可以补充自定义规格和最大载重。',
    calcEyebrow: 'Calculate',
    calcHeadline: '生成当前订单的打托方案',
    calcIntro: '结果会显示托盘数、总高、总重和可视化摆放示意图。',
    resultsEyebrow: 'Preview',
    resultsHeadline: '打托结果与可视化',
    resultsIntro: '在深色场景里查看方案细节，让关键指标和摆放结构更聚焦。',
    topViewHeadline: '查看单层摆放方式',
    sideViewHeadline: '查看整体堆叠高度',
    detailsHeadline: '逐托盘查看装载摘要',
    prodName: '产品名称', palletName: '托盘名称',
    dimL: '长cm', dimW: '宽cm', dimH: '高cm',
    weight: '重量kg', maxStack: '最大层数', maxLoad: '最大载重 kg',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
    fillProductInfo: '请填写完整的产品信息',
    fillPalletInfo: '请填写完整的托盘信息',
    palletLabel: '托盘',
    orderSummary: '订单汇总',
    totalUnits: '总计',
    perLayer: '每层',
  },
  en: {
    plannerNav: 'Planner',
    resultsNav: 'Results',
    heroEyebrow: 'Pallet Studio',
    title: 'Pallet Packing Tool', subtitle: 'Select products, enter quantities and pallet type to generate optimal packing plans',
    startPlan: 'Start Planning',
    viewResults: 'View Results',
    heroPanelEyebrow: 'Focused Workflow',
    heroPanelTitle: 'From order to pallet, all in one screen.',
    heroPanelText: 'Enter orders, choose a pallet, then review visuals and breakdowns without leaving the workflow.',
    heroMetricProducts: 'Preset Products',
    heroMetricPallets: 'Preset Pallets',
    heroMetricLanguages: 'Languages',
    plannerEyebrow: 'Plan',
    plannerHeadline: 'Configure orders and pallets',
    plannerIntro: 'Use a quiet light canvas for data entry so the packing decision stays clear and focused.',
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
    ordersHeadline: 'Add products and quantities for this order',
    ordersIntro: 'Each row is one order line. Pick a product, enter the quantity, and let the system calculate the best fit.',
    selectPallet: 'Select Pallet', addCustomPallet: 'Custom Pallet',
    palletHeadline: 'Choose a base pallet',
    palletIntro: 'Start with a common pallet type, or add your own dimensions and load limit.',
    calcEyebrow: 'Calculate',
    calcHeadline: 'Generate a packing plan for this order',
    calcIntro: 'Results include pallet count, total height, total weight, and placement visuals.',
    resultsEyebrow: 'Preview',
    resultsHeadline: 'Packing results and visualization',
    resultsIntro: 'Review the solution in a focused dark scene where key metrics and structure stand out.',
    topViewHeadline: 'Inspect the layer layout',
    sideViewHeadline: 'Inspect the stacked height',
    detailsHeadline: 'Review each pallet summary',
    prodName: 'Product Name', palletName: 'Pallet Name',
    dimL: 'L (cm)', dimW: 'W (cm)', dimH: 'H (cm)',
    weight: 'Weight (kg)', maxStack: 'Max Stack', maxLoad: 'Max Load (kg)',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
    fillProductInfo: 'Please complete the product information',
    fillPalletInfo: 'Please complete the pallet information',
    palletLabel: 'Pallet',
    orderSummary: 'Order Summary',
    totalUnits: 'Total',
    perLayer: 'per layer',
  },
  es: {
    plannerNav: 'Plan',
    resultsNav: 'Resultados',
    heroEyebrow: 'Pallet Studio',
    title: 'Herramienta de Empaletado', subtitle: 'Seleccione productos, cantidades y tipo de paleta para generar planes óptimos',
    startPlan: 'Comenzar',
    viewResults: 'Ver Resultados',
    heroPanelEyebrow: 'Flujo Claro',
    heroPanelTitle: 'Del pedido a la paleta, en una sola pantalla.',
    heroPanelText: 'Capture pedidos, seleccione la paleta y revise visuales y detalles sin romper el flujo.',
    heroMetricProducts: 'Productos Base',
    heroMetricPallets: 'Paletas Base',
    heroMetricLanguages: 'Idiomas',
    plannerEyebrow: 'Plan',
    plannerHeadline: 'Configure pedidos y paletas',
    plannerIntro: 'Trabaje sobre una superficie clara para que la captura y la decisión se mantengan enfocadas.',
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
    ordersHeadline: 'Agregue productos y cantidades del pedido',
    ordersIntro: 'Cada fila representa una línea del pedido. Seleccione un producto, ingrese la cantidad y calcule el mejor acomodo.',
    selectPallet: 'Seleccionar Paleta', addCustomPallet: 'Paleta Personalizada',
    palletHeadline: 'Elija una paleta base',
    palletIntro: 'Comience con una paleta común o agregue sus propias dimensiones y carga máxima.',
    calcEyebrow: 'Calcular',
    calcHeadline: 'Generar el plan de empaletado',
    calcIntro: 'El resultado incluye número de paletas, altura total, peso total y visualización de acomodo.',
    resultsEyebrow: 'Vista',
    resultsHeadline: 'Resultados y visualización',
    resultsIntro: 'Revise la solución en un entorno oscuro donde destaquen las métricas y la estructura.',
    topViewHeadline: 'Revise la distribución por nivel',
    sideViewHeadline: 'Revise la altura total apilada',
    detailsHeadline: 'Revise el resumen por paleta',
    prodName: 'Nombre del Producto', palletName: 'Nombre de la Paleta',
    dimL: 'Largo (cm)', dimW: 'Ancho (cm)', dimH: 'Alto (cm)',
    weight: 'Peso (kg)', maxStack: 'Capas Máx.', maxLoad: 'Carga Máx. (kg)',
    unitDim: 'cm', unitWeight: 'kg', unitLoad: 'kg',
    fillProductInfo: 'Complete la información del producto',
    fillPalletInfo: 'Complete la información de la paleta',
    palletLabel: 'Paleta',
    orderSummary: 'Resumen del Pedido',
    totalUnits: 'Total',
    perLayer: 'por nivel',
  },
};

let _currentLang = 'zh';
let _lastOrders = [];

const PRESET_PALLET_LABELS = {
  '美标 48"×40"': {
    zh: '美标 48"×40"',
    en: 'US Standard 48"×40"',
    es: 'Estándar EUA 48"×40"',
  },
  '美标 48"×48"': {
    zh: '美标 48"×48"',
    en: 'US Standard 48"×48"',
    es: 'Estándar EUA 48"×48"',
  },
  '欧标 EUR': {
    zh: '欧标 EUR',
    en: 'Euro EUR',
    es: 'Euro EUR',
  },
  '非标 160×122': {
    zh: '非标 160×122',
    en: 'Custom 160×122',
    es: 'Personalizada 160×122',
  },
  '非标 198×120': {
    zh: '非标 198×120',
    en: 'Custom 198×120',
    es: 'Personalizada 198×120',
  },
};

function t(key) {
  return I18N[_currentLang][key] || key;
}

function displayPalletName(name) {
  return PRESET_PALLET_LABELS[name]?.[_currentLang] || name;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function setTextIfPresent(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function applyI18n(lang) {
  _currentLang = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.title = t('title');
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
  setTextIfPresent('heroPanelEyebrowText', t('heroPanelEyebrow'));
  setTextIfPresent('heroPanelTitleText', t('heroPanelTitle'));
  setTextIfPresent('heroPanelBodyText', t('heroPanelText'));
  setTextIfPresent('heroMetricProductsText', t('heroMetricProducts'));
  setTextIfPresent('heroMetricPalletsText', t('heroMetricPallets'));
  setTextIfPresent('heroMetricLanguagesText', t('heroMetricLanguages'));
  if (_lastSolutions.length && _lastPallet && _lastOrders.length) {
    showResults(_lastSolutions, _lastPallet, _lastOrders);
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
  let html = `<option value="">${escapeHtml(u.selectProduct)}</option>`;
  productLib.getAll().forEach(p => {
    const sel = p.name === selectedName ? 'selected' : '';
    html += `<option value="${escapeHtml(p.name)}" ${sel}>${escapeHtml(p.name)} (${p.length}×${p.width}×${p.height}${u.unitDim}, ${p.weight}${u.unitWeight})</option>`;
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
  row.className = 'order-row';
  row.id = `order-row-${id}`;
  row.innerHTML = `
    <select id="order-prod-${id}" class="field-input field-input-wide product-select">
      ${buildProductOptions(productName)}
    </select>
    <input id="order-qty-${id}" type="number" min="1" placeholder="${escapeHtml(I18N[_currentLang].quantity)}" value="${escapeHtml(quantity)}" class="field-input field-input-center">
    <button class="order-remove" type="button" aria-label="Remove row" onclick="removeOrderRow(${id})">×</button>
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
    opt.textContent = `${displayPalletName(p.name)} (${p.length}×${p.width}×${p.height}${u.unitDim}, ≤${p.maxLoad}${u.unitLoad})`;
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
    if (!name || isNaN(l) || isNaN(w) || isNaN(h) || isNaN(wt)) { alert(t('fillProductInfo')); return; }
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
    if (!name || isNaN(l) || isNaN(w) || isNaN(h) || isNaN(ml)) { alert(t('fillPalletInfo')); return; }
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
    errEl.textContent = t('noOrders');
    errEl.classList.remove('hidden');
    return;
  }
  if (!palletName) {
    errEl.textContent = t('noPallet');
    errEl.classList.remove('hidden');
    return;
  }
  if (orders.some(o => !o.product)) {
    errEl.textContent = t('invalidProduct');
    errEl.classList.remove('hidden');
    return;
  }

  const pallet = palletLib.findByName(palletName);
  const solutions = algo.pack(orders, pallet, palletLib.getAll());
  _lastSolutions = solutions;
  _lastPallet = pallet;
  _lastOrders = orders;
  showResults(solutions, pallet, orders);
  document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPalletView(idx) {
  const sol = _lastSolutions[idx];
  if (!sol) return;
  const pallet = sol.pallet;
  const canvasLabels = {
    emptyPallet: t('emptyPallet'),
    unitDim: t('unitDim'),
    unitWeight: t('unitWeight'),
    totalBoxes: t('totalBoxes'),
    layer: t('layer'),
    landscape: t('landscape'),
    portrait: t('portrait'),
    totalHeight: t('totalHeight'),
    totalWeight: t('totalWeight'),
    palletName: displayPalletName(pallet.name),
  };
  document.getElementById('resTotalHeight').textContent = sol.totalHeight.toFixed(1);
  document.getElementById('resTotalWeight').textContent = sol.totalWeight.toFixed(1);
  document.getElementById('resUtilization').textContent = sol.utilization.toFixed(1) + '%';
  const topCanvas = document.getElementById('topViewCanvas');
  const sideCanvas = document.getElementById('sideViewCanvas');
  drawTopView(topCanvas, pallet, sol.layers[0] || null, canvasLabels);
  drawSideView(sideCanvas, pallet, sol, canvasLabels);
}

function showResults(solutions, pallet, orders) {
  document.getElementById('resultSection').classList.remove('hidden');
  const totalBoxes = orders.reduce((sum, order) => sum + order.quantity, 0);

  // 托盘选择器
  const sel = document.getElementById('palletViewSelect');
  sel.innerHTML = solutions.map((_, i) => {
    const s = solutions[i];
    return `<option value="${i}">${t('palletLabel')} ${i + 1} · ${escapeHtml(displayPalletName(s.pallet.name))} · ${s.totalBoxCount}${t('totalBoxes')} / ${s.layers.length}${t('layer')}</option>`;
  }).join('');

  // 强制重绑定 onchange
  sel.onchange = function() {
    const idx = parseInt(this.value);
    renderPalletView(idx);
  };

  // 汇总统计
  document.getElementById('resPalletCount').textContent = solutions.length;
  renderPalletView(0);

  // 明细
  const details = document.getElementById('solutionDetails');
  details.innerHTML = `
    <div class="solution-summary">
      <strong>${t('orderSummary')}</strong>
      <span>${orders.map(o => `${escapeHtml(o.product.name)} × ${o.quantity}`).join(' + ')}</span>
      <strong>${t('totalUnits')}: ${totalBoxes} ${t('totalBoxes')}</strong>
    </div>
    ${solutions.map((sol, i) => `
      <article class="solution-item">
        <div class="solution-item-header">
          <h4 class="solution-item-title">${t('palletLabel')} ${i + 1} · ${escapeHtml(displayPalletName(sol.pallet.name))}</h4>
          <strong>${sol.totalBoxCount}${t('totalBoxes')}</strong>
        </div>
        <p class="solution-item-meta">${t('totalHeight')} ${sol.totalHeight.toFixed(1)}${t('unitDim')} · ${t('totalWeight')} ${sol.totalWeight.toFixed(1)}${t('unitWeight')} · ${t('utilization')} ${sol.utilization.toFixed(1)}%</p>
        <div class="solution-layers">
          ${sol.layers.map((l, li) => `
            <div class="solution-layer">
              <strong>${t('layer')} ${li + 1}</strong>
              <span>${l.count} ${t('totalBoxes')} × ${escapeHtml(l.product.name)} · ${l.orientation === 'landscape' ? t('landscape') : t('portrait')} · ${l.itemLength}×${l.itemWidth}${t('unitDim')} · ${t('perLayer')}</span>
            </div>
          `).join('')}
        </div>
      </article>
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
