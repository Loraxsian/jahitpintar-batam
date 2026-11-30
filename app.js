// ==========================================================================
// JahitPintar Batam — Clean Accessible UI Logic (SVG Icons, Zero Emoji)
// ==========================================================================

const STORAGE_KEY = 'jahitpintar_batam_v6';

const SCREEN_META = {
  1: { title: 'JahitPintar', subtitle: 'Masuk Akun', showBack: false, showNav: false },
  2: { title: 'Beranda', subtitle: 'Ringkasan Hari Ini', showBack: false, showNav: true },
  3: { title: 'Terima Jahitan', subtitle: 'Pilih Jenis & Ongkos', showBack: true, showNav: true },
  4: { title: 'Kamera AI', subtitle: 'Inspeksi Sobek / Kain', showBack: true, showNav: true },
  5: { title: 'Status Jahit', subtitle: 'Update Progres', showBack: true, showNav: true },
  6: { title: 'Bot Telegram', subtitle: '@JahitPintar_Bot', showBack: true, showNav: true },
  7: { title: 'Kasir POS', subtitle: 'Pelunasan & Nota', showBack: true, showNav: true },
  8: { title: 'Laporan Usaha', subtitle: 'Stok & Kas Masuk', showBack: true, showNav: true }
};

const DEFAULT_STATE = {
  role: 'Penjahit',
  shopName: 'Jahit & Permak Berkah',
  catalogItems: [
    { tag: 'PERMAK', name: 'Jahit Lubang / Sobek', price: 20000 },
    { tag: 'UKURAN', name: 'Kecilkan / Besarkan', price: 30000 },
    { tag: 'AKSESORIS', name: 'Ganti Resleting', price: 25000 },
    { tag: 'JAHIT BARU', name: 'Jahit Baju Baru', price: 145000 }
  ],
  selectedCatIndex: 0,
  payMethod: 'QRIS',
  currentFilter: 'Semua',
  lastReceipt: null,
  orders: [
    {
      id: 'JP-101',
      customer: 'Bang Dedi',
      telegram: '@dedibatam',
      service: 'Jahit Lubang / Sobek',
      qty: 1,
      total: 20000,
      dp: 0,
      paid: false,
      status: 'Dikerjakan',
      deadline: 'Hari ini',
      notes: 'Tambal celana jeans lutut kanan'
    },
    {
      id: 'JP-102',
      customer: 'Kak Rina',
      telegram: '@rinabtm',
      service: 'Kecilkan / Besarkan',
      qty: 2,
      total: 65000,
      dp: 0,
      paid: false,
      status: 'Antre',
      deadline: 'Besok',
      notes: 'Kecilkan pinggang 3 cm dan potong bawah'
    },
    {
      id: 'JP-103',
      customer: 'Bu Sari',
      telegram: '@saribengkong',
      service: 'Jahit Baju Baru',
      qty: 2,
      total: 290000,
      dp: 150000,
      paid: false,
      status: 'Dikerjakan',
      deadline: '03 Des',
      notes: 'Seragam kerja Uk. L (LD 102 cm)'
    },
    {
      id: 'JP-100',
      customer: 'Pak Hendra',
      telegram: '@hendratiban',
      service: 'Ganti Resleting',
      qty: 1,
      total: 35000,
      dp: 35000,
      paid: true,
      status: 'Selesai',
      deadline: 'Selesai',
      notes: 'Resleting besi celana kerja'
    }
  ],
  stocks: [
    { name: 'Benang Jahit & Obras', qty: 12, unit: 'gulung', min: 5 },
    { name: 'Resleting Celana / Jaket', qty: 4, unit: 'pcs', min: 6 },
    { name: 'Kain Tambal & Keras', qty: 3, unit: 'meter', min: 4 },
    { name: 'Kain Katun Seragam', qty: 16, unit: 'meter', min: 6 }
  ],
  transactions: [
    { id: 'TRX-01', orderId: 'JP-100', customer: 'Pak Hendra', amount: 35000, method: 'Tunai', time: '08:45', type: 'Lunas' },
    { id: 'TRX-02', orderId: 'JP-103', customer: 'Bu Sari', amount: 150000, method: 'QRIS', time: '09:15', type: 'DP' }
  ],
  tgMessages: [
    { sender: 'user', text: '/start', time: '09:10' },
    {
      sender: 'bot',
      text: 'Selamat datang di @JahitPintar_Bot.\nPilih tombol di bawah untuk cek status jahitan atau info ongkos.',
      time: '09:10'
    },
    {
      sender: 'bot',
      text: '[UPDATE #JP-101] Bang Dedi\nJenis Layanan: Jahit Lubang / Sobek\nStatus: SEDANG DIKERJAKAN (Jumlah Tagihan Rp 20.000).',
      time: '09:25'
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Fallback state:', e);
  }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

function formatRp(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function nowTime() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function showToast(msg) {
  const toast = document.getElementById('appToast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function goToScreen(num) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById('screen-' + num);
  if (target) target.classList.add('active');

  const mainEl = document.querySelector('.app-main');
  if (mainEl) mainEl.scrollTop = 0;

  const meta = SCREEN_META[num] || SCREEN_META[2];
  document.getElementById('headerTitle').textContent = meta.title;
  document.getElementById('headerSubtitle').textContent = meta.subtitle;
  document.getElementById('headerBackBtn').style.display = meta.showBack ? 'flex' : 'none';
  document.getElementById('bottomNav').style.display = meta.showNav ? 'grid' : 'none';
  document.getElementById('roleBadge').style.display = meta.showNav ? 'inline-flex' : 'none';

  document.querySelectorAll('#screenJumper .screen-pill').forEach((pill, idx) => {
    pill.classList.toggle('active', idx + 1 === num);
  });

  document.querySelectorAll('#bottomNav .nav-item').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.target) === num);
  });

  renderAll();
}

function selectRole(role) {
  state.role = role;
  document.getElementById('roleTabPenjahit').classList.toggle('active', role === 'Penjahit');
  document.getElementById('roleTabPelanggan').classList.toggle('active', role === 'Pelanggan');
  saveState();
}

function handleLogin() {
  const shop = document.getElementById('loginShopInput').value.trim();
  if (shop) state.shopName = shop;
  saveState();
  showToast('Masuk ke ' + state.shopName);
  goToScreen(2);
}

function renderCatalogGrid() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;
  grid.innerHTML = state.catalogItems.map((item, idx) => `
    <button type="button" class="catalog-item ${state.selectedCatIndex === idx ? 'selected' : ''}"
      onclick="selectCatalogIndex(${idx})">
      <span class="cat-tag">${item.tag}</span>
      <div class="cat-name">${item.name}</div>
      <div class="cat-price">Mulai ${formatRp(item.price)}</div>
    </button>
  `).join('');

  const cur = state.catalogItems[state.selectedCatIndex] || state.catalogItems[0];
  document.getElementById('selectedCatLabel').textContent = cur.name;
  document.getElementById('selectedCatPrice').textContent = formatRp(cur.price);
}

function selectCatalogIndex(idx) {
  state.selectedCatIndex = idx;
  const cur = state.catalogItems[idx];
  document.getElementById('orderUnitPrice').value = cur.price;
  // Jahit baju baru biasanya pakai DP, permak harian biasanya tanpa DP
  document.getElementById('orderDp').value = idx === 3 ? 50000 : 0;
  setDpMode(idx === 3 ? 'dp' : 'none');
  renderCatalogGrid();
}

// Mode pembayaran awal: 'none' = Tanpa DP (bayar saat ambil), 'dp' = Pakai DP
function setDpMode(mode) {
  state.dpMode = mode;
  const useDp = mode === 'dp';
  document.getElementById('dpModeNone').classList.toggle('active', !useDp);
  document.getElementById('dpModeYes').classList.toggle('active', useDp);
  document.getElementById('dpInputGroup').style.display = useDp ? 'block' : 'none';
  document.getElementById('dpHint').textContent = useDp
    ? 'Pelanggan membayar sebagian di awal, sisanya dibayar saat pakaian diambil.'
    : 'Pelanggan membayar seluruh ongkos saat pakaian diambil.';
  recalcOrderPreview();
}

function getOrderDp() {
  if (state.dpMode !== 'dp') return 0;
  return Math.max(0, Number(document.getElementById('orderDp').value || 0));
}

function togglePriceEditor() {
  const box = document.getElementById('priceEditorBox');
  const isHidden = box.style.display === 'none';
  if (isHidden) {
    state.catalogItems.forEach((it, i) => {
      const inp = document.getElementById('basePrice' + i);
      if (inp) inp.value = it.price;
    });
    box.style.display = 'block';
  } else {
    box.style.display = 'none';
  }
}

function saveShopPrices() {
  state.catalogItems.forEach((it, i) => {
    const val = Number(document.getElementById('basePrice' + i).value || it.price);
    if (val > 0) it.price = val;
  });
  const cur = state.catalogItems[state.selectedCatIndex];
  document.getElementById('orderUnitPrice').value = cur.price;
  document.getElementById('priceEditorBox').style.display = 'none';
  saveState();
  renderCatalogGrid();
  recalcOrderPreview();
  showToast('Patokan harga toko disimpan');
}

function openNewOrderStep(stepNum) {
  const isStep1 = stepNum === 1;
  document.getElementById('orderStepTab1').classList.toggle('active', isStep1);
  document.getElementById('orderStepTab2').classList.toggle('active', !isStep1);
  document.getElementById('orderStep1Pane').style.display = isStep1 ? 'block' : 'none';
  document.getElementById('orderStep2Pane').style.display = isStep1 ? 'none' : 'block';
  recalcOrderPreview();
}

function recalcOrderPreview() {
  const unitPrice = Math.max(0, Number(document.getElementById('orderUnitPrice').value || 0));
  const qty = Math.max(1, Number(document.getElementById('orderQty').value || 1));
  const dp = getOrderDp();
  const total = unitPrice * qty;
  const remain = Math.max(0, total - dp);
  document.getElementById('orderTotalPreview').textContent = formatRp(total);
  document.getElementById('orderDpPreview').textContent = dp > 0 ? 'DP ' + formatRp(dp) : 'Tanpa DP';
  document.getElementById('orderRemainPreview').textContent = formatRp(remain);
}

function submitNewOrder() {
  const customerInput = document.getElementById('orderCustomer');
  const customer = customerInput.value.trim() || 'Pelanggan Baru';
  const telegram = document.getElementById('orderTelegram').value.trim() || '@pelanggan';
  const unitPrice = Math.max(5000, Number(document.getElementById('orderUnitPrice').value || 20000));
  const qty = Math.max(1, Number(document.getElementById('orderQty').value || 1));
  const deadline = document.getElementById('orderDeadline').value || 'Besok';
  const notes = document.getElementById('orderNotes').value.trim() || 'Sesuai catatan ukuran';

  const curCat = state.catalogItems[state.selectedCatIndex] || state.catalogItems[0];
  const total = unitPrice * qty;
  const dp = getOrderDp();

  if (state.dpMode === 'dp') {
    if (dp <= 0) {
      showToast('Isi nominal DP atau pilih Tanpa DP');
      return;
    }
    if (dp > total) {
      showToast('DP tidak boleh lebih dari total ongkos');
      return;
    }
  }

  const newId = 'JP-' + (101 + state.orders.length);

  const newOrder = {
    id: newId,
    customer,
    telegram,
    service: curCat.name,
    qty,
    total,
    dp,
    paid: dp >= total,
    status: 'Antre',
    deadline,
    notes
  };

  state.orders.unshift(newOrder);

  if (dp > 0) {
    state.transactions.unshift({
      id: 'TRX-0' + (state.transactions.length + 1),
      orderId: newId,
      customer,
      amount: dp,
      method: 'QRIS',
      time: nowTime(),
      type: dp >= total ? 'Lunas' : 'DP'
    });
  }

  const payInfo = dp >= total
    ? 'Status: LUNAS'
    : dp > 0
      ? `Uang Muka (DP): ${formatRp(dp)} | Jumlah Tagihan: ${formatRp(total - dp)}`
      : `Tanpa DP | Jumlah Tagihan: ${formatRp(total)} (dibayar saat pakaian diambil)`;

  state.tgMessages.push({
    sender: 'bot',
    text: `[RESI #${newId}] ${customer}\nJenis Layanan: ${newOrder.service} (${qty}x)\nTotal Ongkos: ${formatRp(total)}\n${payInfo}`,
    time: nowTime()
  });

  customerInput.value = '';
  document.getElementById('orderNotes').value = '';
  openNewOrderStep(1);
  saveState();
  showToast('Pesanan #' + newId + ' disimpan');
  goToScreen(5);
}

function runFabricScan(mode) {
  const box = document.getElementById('scannerBox');
  const statusLbl = document.getElementById('scanStatusLabel');
  const visual = document.getElementById('fabricVisualContent');
  const desc = document.getElementById('vcsResultDesc');
  const actionArea = document.getElementById('vcsActionArea');

  box.classList.add('scanning');
  statusLbl.textContent = 'Memindai...';
  visual.innerHTML = '<div style="font-size:13px; font-weight:700; color:#E2E8F0;">Menganalisis permukaan kain...</div>';

  setTimeout(() => {
    box.classList.remove('scanning');
    if (mode === 'defect') {
      statusLbl.textContent = 'Sobek Terdeteksi (94%)';
      statusLbl.style.color = '#F87171';
      visual.innerHTML = '<div style="text-align:center;"><div class="defect-bbox">Sobekan / Lubang 2,0 cm</div><div style="font-size:12px; color:#FCA5A5; margin-top:10px;">Rekomendasi: Tambal dalam + obras rapi</div></div>';
      desc.innerHTML = '<span class="badge badge-red">TERDETEKSI LUBANG 2,0 CM</span><div style="margin-top:6px;">Foto kondisi awal pakaian telah disimpan. Estimasi ongkos perbaikan: <strong>Rp 20.000 - Rp 25.000</strong>.</div>';
      actionArea.style.display = 'block';
    } else {
      statusLbl.textContent = 'Layak Potong (98%)';
      statusLbl.style.color = '#34D399';
      visual.innerHTML = '<div class="ok-bbox">Permukaan Kain Normal (98%)</div>';
      desc.innerHTML = '<span class="badge badge-green">BAHAN NORMAL</span><div style="margin-top:6px;">Tidak ditemukan lubang, noda, atau benang tertarik. Bahan siap dikerjakan.</div>';
      actionArea.style.display = 'block';
    }
  }, 500);
}

function confirmFabricToOrder() {
  showToast('Bukti pemeriksaan disimpan');
  goToScreen(5);
}

function filterOrders(status, btnEl) {
  state.currentFilter = status;
  document.querySelectorAll('#orderFilterTabs .screen-pill').forEach((b) => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderOrdersList();
}

function updateOrderStatus(orderId, newStatus) {
  const ord = state.orders.find((o) => o.id === orderId);
  if (!ord) return;
  ord.status = newStatus;

  const extra = newStatus === 'Selesai'
    ? ` Pakaian siap diambil (${ord.paid ? 'Lunas' : 'Jumlah Tagihan ' + formatRp(ord.total - ord.dp)}).`
    : '';

  state.tgMessages.push({
    sender: 'bot',
    text: `[UPDATE #${ord.id}] ${ord.customer}\n${ord.service}: ${newStatus.toUpperCase()}.${extra}`,
    time: nowTime()
  });

  saveState();
  renderAll();
  showToast(`Status #${ord.id} diubah ke ${newStatus}`);
}

function sendTelegramCommand(cmdText) {
  state.tgMessages.push({ sender: 'user', text: cmdText, time: nowTime() });

  let reply = '';
  if (cmdText === '/start') {
    reply = 'Menu Layanan @JahitPintar_Bot:\n1. Cek Status Jahitan\n2. Info Ongkos Permak & Jahit\n3. Alamat & Jam Buka';
  } else if (cmdText.includes('#JP-101')) {
    const o = state.orders.find((x) => x.id === 'JP-101') || state.orders[0];
    reply = `[STATUS #${o.id}] ${o.customer}\nJenis Layanan: ${o.service} (${o.qty}x)\nTahap: ${o.status.toUpperCase()}\nUang Muka (DP): ${o.dp > 0 ? formatRp(o.dp) : 'Tanpa DP'}\nJumlah Tagihan: ${formatRp(o.paid ? 0 : o.total - o.dp)}`;
  } else if (cmdText.includes('Ongkos')) {
    reply = 'Patokan Ongkos Toko:\n' + state.catalogItems.map((c) => `- ${c.name}: mulai ${formatRp(c.price)}`).join('\n');
  } else {
    reply = `Lokasi: ${state.shopName}, Batam (Buka Senin-Sabtu, 08.30-20.00 WIB).`;
  }

  state.tgMessages.push({ sender: 'bot', text: reply, time: nowTime() });
  saveState();
  renderTelegramChat();
}

function selectPayMethod(method) {
  state.payMethod = method;
  document.getElementById('payTabQris').classList.toggle('active', method === 'QRIS');
  document.getElementById('payTabCash').classList.toggle('active', method === 'Tunai');
  document.getElementById('cashCalculatorBox').style.display = method === 'Tunai' ? 'block' : 'none';
  if (method === 'Tunai') calcCashChange();
}

function getSelectedOrder() {
  const select = document.getElementById('posOrderSelect');
  return state.orders.find((o) => o.id === select.value) || null;
}

function getDue(ord) {
  return ord && !ord.paid ? Math.max(0, ord.total - ord.dp) : 0;
}

function updatePosCalculation() {
  const ord = getSelectedOrder() || state.orders[0];
  if (!ord) return;

  const due = getDue(ord);
  const dpEl = document.getElementById('posDpPaid');
  document.getElementById('posServiceName').textContent = `${ord.service} (${ord.qty}x)`;
  document.getElementById('posTotalAmount').textContent = formatRp(ord.total);
  dpEl.textContent = ord.dp > 0 ? formatRp(ord.dp) : 'Tanpa DP';
  dpEl.style.color = ord.dp > 0 ? 'var(--success)' : 'var(--text-muted)';
  document.getElementById('posRemainingDue').textContent = ord.paid ? 'LUNAS' : formatRp(due);
  calcCashChange();
}

function resetCashInput() {
  const input = document.getElementById('cashReceivedInput');
  if (input) input.value = '';
}

function setCashQuick(value) {
  const ord = getSelectedOrder();
  if (!ord) return;
  const due = getDue(ord);
  document.getElementById('cashReceivedInput').value = value === 'pas' ? due : value;
  calcCashChange();
}

function calcCashChange() {
  const ord = getSelectedOrder();
  const box = document.getElementById('cashResultBox');
  const label = document.getElementById('cashChangeLabel');
  const out = document.getElementById('cashChangeOutput');
  if (!ord || !box) return;

  const due = getDue(ord);
  const raw = document.getElementById('cashReceivedInput').value;

  box.classList.remove('ok', 'short');
  if (raw === '') {
    label.textContent = 'Uang Kembalian';
    out.textContent = 'Isi uang diterima';
    return;
  }

  const received = Number(raw);
  const diff = received - due;
  if (diff >= 0) {
    label.textContent = diff === 0 ? 'Uang Pas' : 'Uang Kembalian';
    out.textContent = formatRp(diff);
    box.classList.add('ok');
  } else {
    label.textContent = 'Uang Kurang';
    out.textContent = formatRp(Math.abs(diff));
    box.classList.add('short');
  }
}

function processPosPayment() {
  const ord = getSelectedOrder();
  if (!ord) return;

  if (ord.paid) {
    showToast('Pesanan ini sudah lunas');
    return;
  }

  const due = getDue(ord);
  let received = due;
  let change = 0;

  if (state.payMethod === 'Tunai') {
    const raw = document.getElementById('cashReceivedInput').value;
    if (raw === '') {
      showToast('Isi dulu uang yang diterima dari pelanggan');
      return;
    }
    received = Number(raw);
    if (received < due) {
      showToast('Uang kurang ' + formatRp(due - received));
      return;
    }
    change = received - due;
  }

  // DP asli tetap disimpan agar nota bisa menampilkan DP dan Sisa Tagihan dengan benar
  ord.paid = true;
  state.transactions.unshift({
    id: 'TRX-0' + (state.transactions.length + 1),
    orderId: ord.id,
    customer: ord.customer,
    amount: due,
    method: state.payMethod,
    time: nowTime(),
    type: 'Lunas'
  });

  state.lastReceipt = {
    orderId: ord.id,
    customer: ord.customer,
    service: ord.service,
    qty: ord.qty,
    total: ord.total,
    dp: ord.dp,
    due,
    method: state.payMethod,
    received,
    change
  };

  resetCashInput();
  saveState();
  renderAll();
  openReceiptModal();
}

function openReceiptModal() {
  const r = state.lastReceipt;
  if (!r) return;
  const cashRows = r.method === 'Tunai'
    ? `
    <div class="receipt-row"><span>Uang Diterima</span><strong>${formatRp(r.received)}</strong></div>
    <div class="receipt-row"><span>Uang Kembalian</span><strong style="color:var(--success);">${formatRp(r.change)}</strong></div>`
    : '';
  document.getElementById('receiptShopLabel').textContent = state.shopName + ' - Batam';
  document.getElementById('receiptBody').innerHTML = `
    <div class="receipt-row"><span>Kode Pesanan</span><strong>#${r.orderId}</strong></div>
    <div class="receipt-row"><span>Pelanggan</span><strong>${r.customer}</strong></div>
    <div class="receipt-row"><span>Jenis Layanan</span><span>${r.service} (${r.qty}x)</span></div>
    <div class="receipt-row"><span>Total Ongkos</span><strong>${formatRp(r.total)}</strong></div>
    <div class="receipt-row"><span>Uang Muka (DP)</span><span>${r.dp > 0 ? formatRp(r.dp) : 'Tanpa DP'}</span></div>
    <div class="receipt-row"><span>Jumlah Tagihan</span><strong>${formatRp(r.due)}</strong></div>
    <div class="receipt-row"><span>Metode Bayar</span><span>${r.method}</span></div>${cashRows}
    <div class="receipt-row"><span>Status</span><span class="badge badge-green">LUNAS</span></div>
  `;
  document.getElementById('receiptModal').classList.add('open');
}

function closeReceiptModal() {
  document.getElementById('receiptModal').classList.remove('open');
}

function sendReceiptToTelegram() {
  const r = state.lastReceipt;
  if (r) {
    state.tgMessages.push({
      sender: 'bot',
      text: `[NOTA LUNAS #${r.orderId}] ${r.customer}\nTotal Ongkos: ${formatRp(r.total)} | Uang Muka (DP): ${r.dp > 0 ? formatRp(r.dp) : 'Tanpa DP'}\nJumlah Tagihan: ${formatRp(r.due)} (${r.method})${r.method === 'Tunai' ? `\nUang Diterima: ${formatRp(r.received)} | Uang Kembalian: ${formatRp(r.change)}` : ''}\nStatus: LUNAS`,
      time: nowTime()
    });
    saveState();
  }
  closeReceiptModal();
  showToast('Nota dikirim ke Telegram');
  goToScreen(6);
}

function openReportTab(tab) {
  const isStock = tab === 'stock';
  document.getElementById('repTabStock').classList.toggle('active', isStock);
  document.getElementById('repTabTx').classList.toggle('active', !isStock);
  document.getElementById('stockTabPane').style.display = isStock ? 'block' : 'none';
  document.getElementById('txTabPane').style.display = isStock ? 'none' : 'block';
}

function restockItem(idx) {
  if (!state.stocks[idx]) return;
  state.stocks[idx].qty += 5;
  saveState();
  renderAll();
  showToast('Stok ' + state.stocks[idx].name + ' ditambah +5');
}

function renderDashboard() {
  const activeOrders = state.orders.filter((o) => o.status !== 'Selesai');
  const lowStocks = state.stocks.filter((s) => s.qty <= s.min);
  const totalCash = state.transactions.reduce((acc, t) => acc + t.amount, 0);

  document.getElementById('statActiveOrders').textContent = String(activeOrders.length);
  document.getElementById('statTodayRevenue').textContent = formatRp(totalCash);
  document.getElementById('dashAlertText').textContent =
    `${activeOrders.length} jahitan aktif  •  ${lowStocks.length} stok menipis`;

  const listEl = document.getElementById('dashboardRecentList');
  listEl.innerHTML = activeOrders.slice(0, 2).map((o) => {
    const badgeClass = o.status === 'Dikerjakan' ? 'badge-blue' : 'badge-amber';
    return `
      <div class="card" style="padding:12px 14px; margin-bottom:10px; cursor:pointer;" onclick="goToScreen(5)">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <div class="card-title" style="font-size:14px;">${o.customer}</div>
            <div class="card-sub" style="font-size:12.5px;">${o.service}  •  ${formatRp(o.total)}</div>
          </div>
          <span class="badge ${badgeClass}">${o.status}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderOrdersList() {
  const container = document.getElementById('ordersListContainer');
  const searchEl = document.getElementById('orderSearchInput');
  const q = (searchEl ? searchEl.value : '').trim().toLowerCase();

  const filtered = state.orders.filter((o) => {
    const matchStatus = state.currentFilter === 'Semua' || o.status === state.currentFilter;
    const matchQuery = !q || o.customer.toLowerCase().includes(q) || o.id.toLowerCase().includes(q) || o.service.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    container.innerHTML = '<div class="card"><p class="card-sub">Data jahitan tidak ditemukan.</p></div>';
    return;
  }

  const steps = ['Antre', 'Dikerjakan', 'Selesai'];

  container.innerHTML = filtered.map((o) => {
    const payBadge = o.paid
      ? '<span class="badge badge-green">Lunas</span>'
      : `<span class="badge badge-amber">Jumlah Tagihan ${formatRp(o.total - o.dp)}</span>`;

    return `
      <div class="card" style="padding:13px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div class="card-title" style="font-size:14.5px;">${o.customer} <span style="color:var(--text-muted); font-weight:600; font-size:12px;">#${o.id}</span></div>
            <div class="card-sub" style="font-size:12.5px;">${o.service} (${o.qty}x)</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${o.notes}</div>
          </div>
          ${payBadge}
        </div>
        <div class="step-row">
          ${steps.map((st) => `
            <button type="button" class="step-btn ${o.status === st ? 'active' : ''}"
              onclick="updateOrderStatus('${o.id}', '${st}')">${st}</button>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function renderTelegramChat() {
  const win = document.getElementById('tgChatWindow');
  win.innerHTML = state.tgMessages.map((m) => `
    <div class="tg-bubble ${m.sender === 'bot' ? 'tg-bot' : 'tg-user'}">
      <div style="white-space:pre-line;">${m.text}</div>
      <span class="tg-time">${m.time}</span>
    </div>
  `).join('');
  win.scrollTop = win.scrollHeight;
}

function renderPosSelect() {
  const select = document.getElementById('posOrderSelect');
  const prev = select.value;
  select.innerHTML = state.orders.map((o) => {
    const tag = o.paid ? 'Lunas' : 'Belum Lunas';
    return `<option value="${o.id}">${o.customer} - ${o.service} (${tag})</option>`;
  }).join('');
  if (prev && state.orders.some((o) => o.id === prev)) {
    select.value = prev;
  }
  updatePosCalculation();
}

function renderReportsAndStock() {
  const totalCash = state.transactions.reduce((acc, t) => acc + t.amount, 0);
  const paidCount = state.orders.filter((o) => o.paid).length;
  document.getElementById('reportTotalCash').textContent = formatRp(totalCash);
  document.getElementById('reportPaidCount').textContent = String(paidCount);

  document.getElementById('stockListContainer').innerHTML = state.stocks.map((s, idx) => {
    const isLow = s.qty <= s.min;
    return `
      <div class="card" style="padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div class="card-title" style="font-size:14px;">${s.name}</div>
          <span class="badge ${isLow ? 'badge-red' : 'badge-green'}" style="margin-top:4px;">
            ${isLow ? 'Menipis: ' : 'Aman: '}${s.qty} ${s.unit}
          </span>
        </div>
        <button type="button" class="btn btn-sm btn-outline" onclick="restockItem(${idx})">+5</button>
      </div>
    `;
  }).join('');

  document.getElementById('txHistoryContainer').innerHTML = state.transactions.map((t) => `
    <div class="card" style="padding:11px 14px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div class="card-title" style="font-size:14px;">${t.customer} <span style="color:var(--text-muted); font-weight:600; font-size:12px;">#${t.orderId}</span></div>
        <div class="card-sub" style="font-size:12px;">${t.type}  •  ${t.method}  •  ${t.time}</div>
      </div>
      <strong style="color:var(--success); font-size:14px;">+${formatRp(t.amount)}</strong>
    </div>
  `).join('');
}

function renderAll() {
  renderCatalogGrid();
  renderDashboard();
  recalcOrderPreview();
  renderOrdersList();
  renderTelegramChat();
  renderPosSelect();
  renderReportsAndStock();
}

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  setDpMode('none');
  openNewOrderStep(1);
  openReportTab('stock');
  renderAll();
  goToScreen(1);
  showToast('Data dikembalikan ke awal');
}

function toggleCleanShot() {
  document.body.classList.toggle('clean-shot');
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('clean') === '1') {
    document.body.classList.add('clean-shot');
    if (params.get('zoom') === '2') {
      document.body.classList.add('zoom-2');
    }
  }
  const scr = Number(params.get('screen') || 1);
  renderAll();
  setDpMode(state.dpMode || 'none');
  goToScreen(scr >= 1 && scr <= 8 ? scr : 1);
  if (params.get('step') === '2') {
    openNewOrderStep(2);
  }
  if (params.get('scan') === 'defect') {
    document.getElementById('scanStatusLabel').textContent = 'Sobek Terdeteksi (94%)';
    document.getElementById('scanStatusLabel').style.color = '#F87171';
    document.getElementById('fabricVisualContent').innerHTML = '<div style="text-align:center;"><div class="defect-bbox">Sobekan / Lubang 2,0 cm</div><div style="font-size:12px; color:#FCA5A5; margin-top:10px;">Rekomendasi: Tambal dalam + obras rapi</div></div>';
    document.getElementById('vcsResultDesc').innerHTML = '<span class="badge badge-red">TERDETEKSI LUBANG 2,0 CM</span><div style="margin-top:6px;">Foto kondisi awal pakaian telah disimpan. Estimasi ongkos perbaikan: <strong>Rp 20.000 - Rp 25.000</strong>.</div>';
    document.getElementById('vcsActionArea').style.display = 'block';
  }
  if (params.get('ord')) {
    const sel = document.getElementById('posOrderSelect');
    if (sel) { sel.value = params.get('ord'); updatePosCalculation(); }
  }
  if (params.get('pay') === 'cash') {
    selectPayMethod('Tunai');
    if (params.get('recv')) {
      document.getElementById('cashReceivedInput').value = params.get('recv');
      calcCashChange();
    }
    if (params.get('receipt') === '1') {
      processPosPayment();
    }
  }
});
