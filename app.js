const session = JSON.parse(localStorage.getItem('lp_session') || 'null');
if (!session) window.location.href = 'login.html';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'لوحة التحكم الرئيسية', icon: 'layout-dashboard', roles: ['admin','merchant','provider'] },
  { id: 'customers', label: 'العملاء والتجار', icon: 'users', roles: ['admin'] },
  { id: 'suppliers', label: 'الموردون وأصحاب المصانع', icon: 'factory', roles: ['admin'] },
  { id: 'drivers', label: 'السائقون', icon: 'user-check', roles: ['admin','provider'] },
  { id: 'trucks', label: 'الشاحنات', icon: 'truck', roles: ['admin','provider'] },
  { id: 'warehouses', label: 'المستودعات', icon: 'warehouse', roles: ['admin','provider'] },
  { id: 'orders', label: 'الطلبات', icon: 'clipboard-list', roles: ['admin','merchant','provider'] },
  { id: 'shipments', label: 'الشحنات والتتبع', icon: 'map-pin', roles: ['admin','merchant','provider'] },
  { id: 'consolidation', label: 'تجميع الشحنات', icon: 'layers', roles: ['admin','merchant'] },
  { id: 'quotes', label: 'عروض الأسعار والمقارنة', icon: 'scale', roles: ['admin','merchant','provider'] },
  { id: 'calculator', label: 'حاسبة تكلفة النقل', icon: 'calculator', roles: ['admin','merchant','provider'] },
  { id: 'schedule', label: 'جدولة الشحنات', icon: 'calendar', roles: ['admin','provider'] },
  { id: 'inventory', label: 'إدارة المخزون', icon: 'boxes', roles: ['admin','provider'] },
  { id: 'pod', label: 'إثبات التسليم الإلكتروني', icon: 'check-square', roles: ['admin','merchant','provider'] },
  { id: 'ratings', label: 'تقييم الخدمات', icon: 'star', roles: ['admin','merchant'] },
  { id: 'invoices', label: 'الفواتير الإلكترونية', icon: 'file-text', roles: ['admin','merchant','provider'] },
  { id: 'payments', label: 'المدفوعات والمحافظ', icon: 'wallet', roles: ['admin','merchant','provider'] },
  { id: 'tickets', label: 'الدعم الفني والشكاوى', icon: 'headphones', roles: ['admin','merchant','provider'] },
  { id: 'reports', label: 'التقارير والطباعة', icon: 'bar-chart-3', roles: ['admin'] },
  { id: 'settings', label: 'الإعدادات والملف الشخصي', icon: 'settings', roles: ['admin','merchant','provider'] }
];

let historyStack = [];
let currentView = 'dashboard';

// تطبيق الوضع الليلي المحفوظ
const savedTheme = localStorage.getItem('lp_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

document.getElementById('themeToggle').onclick = () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('lp_theme', next);
  if (currentView === 'dashboard') renderView('dashboard');
  if (window.lucide) lucide.createIcons();
};

document.getElementById('logoutBtn').onclick = () => {
  localStorage.removeItem('lp_session');
  window.location.href = 'login.html';
};

if (window.innerWidth <= 992) document.getElementById('menuBtn').style.display = 'inline-flex';
document.getElementById('menuBtn').onclick = () => document.getElementById('sidebar').classList.toggle('open');

document.getElementById('welcomeUser').textContent = `مرحباً، ${session.name}`;
document.getElementById('roleBadge').textContent = session.role === 'admin' ? 'مدير النظام' : session.role === 'merchant' ? 'تاجر / مستورد' : 'مزود خدمة';
document.getElementById('printDate').textContent = new Date().toLocaleDateString('ar-YE');

function renderNav() {
  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = NAV_ITEMS.filter(i => i.roles.includes(session.role)).map(i => `
    <div class="nav-item ${currentView === i.id ? 'active' : ''}" onclick="navigate('${i.id}')">
      <i data-lucide="${i.icon}"></i><span>${i.label}</span>
    </div>
  `).join('');
  lucide.createIcons();
}

function navigate(view, pushHistory = true) {
  if (pushHistory && currentView !== view) historyStack.push(currentView);
  currentView = view;
  document.getElementById('sidebar').classList.remove('open');
  const item = NAV_ITEMS.find(i => i.id === view);
  document.getElementById('pageTitle').textContent = item ? item.label : 'تفاصيل السجل';
  document.getElementById('printTitle').textContent = item ? item.label : 'تفاصيل السجل';
  renderNav();
  renderView(view);
  lucide.createIcons();
}

function goBack() {
  const prev = historyStack.pop() || 'dashboard';
  navigate(prev, false);
}

// عرض التفاصيل عند النقر على أي معرّف (Clickable IDs)
function openDetail(type, id) {
  const db = getDB();
  const c = document.getElementById('viewContainer');
  let html = `<button class="btn btn-outline btn-sm no-print" onclick="goBack()" style="margin-bottom:14px;"><i data-lucide="arrow-right"></i> رجوع</button>`;

  if (type === 'customer') {
    const r = db.customers.find(x => x.id === id);
    const orders = db.orders.filter(o => o.customerId === id);
    html += `<div class="card"><div class="card-header"><h3 class="card-title">ملف العميل: ${r.id}</h3><button class="btn btn-outline btn-sm" onclick="window.print()">طباعة</button></div>
      <p><strong>الاسم:</strong> ${r.name} | <strong>الهاتف:</strong> ${r.phone} | <strong>المدينة:</strong> ${r.city} | <strong>النوع:</strong> ${r.type}</p></div>
      <div class="card"><h4 class="card-title" style="margin-bottom:10px;">الطلبات المرتبطة (${orders.length})</h4>
      <div class="table-responsive"><table><tr><th>رقم الطلب</th><th>البضاعة</th><th>المسار</th><th>التكلفة</th></tr>
      ${orders.map(o => `<tr><td><span class="clickable-id" onclick="openDetail('order','${o.id}')">${o.id}</span></td><td>${o.goods}</td><td>${o.from} ← ${o.to}</td><td>${o.cost.toLocaleString()} ر.ي</td></tr>`).join('')}</table></div></div>`;
  } else if (type === 'order') {
    const r = db.orders.find(x => x.id === id);
    const shp = db.shipments.find(s => s.orderId === id);
    html += `<div class="card"><div class="card-header"><h3 class="card-title">تفاصيل الطلب: ${r.id}</h3><span class="badge badge-primary">${r.status}</span></div>
      <p><strong>العميل:</strong> <span class="clickable-id" onclick="openDetail('customer','${r.customerId}')">${r.customerId}</span> | <strong>البضاعة:</strong> ${r.goods}</p>
      <p style="margin-top:8px;"><strong>الوزن:</strong> ${r.weight} طن | <strong>المسار:</strong> ${r.from} إلى ${r.to} | <strong>التكلفة:</strong> ${r.cost.toLocaleString()} ر.ي</p>
      ${shp ? `<p style="margin-top:8px;"><strong>الشحنة المرتبطة:</strong> <span class="clickable-id" onclick="openDetail('shipment','${shp.id}')">${shp.id}</span></p>` : ''}</div>`;
  } else if (type === 'shipment') {
    const s = db.shipments.find(x => x.id === id);
    html += `<div class="card"><div class="card-header"><h3 class="card-title">تتبع الشحنة: ${s.id}</h3><span class="badge badge-warning">${TRACKING_STAGES[s.stageIndex]}</span></div>
      <p><strong>الطلب:</strong> <span class="clickable-id" onclick="openDetail('order','${s.orderId}')">${s.orderId}</span> | <strong>السائق:</strong> <span class="clickable-id" onclick="openDetail('driver','${s.driverId}')">${s.driverId}</span> | <strong>الشاحنة:</strong> <span class="clickable-id" onclick="openDetail('truck','${s.truckId}')">${s.truckId}</span></p>
      <div class="stepper">${TRACKING_STAGES.map((st, idx) => `<div class="step ${idx < s.stageIndex ? 'done' : idx === s.stageIndex ? 'active' : ''}"><div class="step-dot">${idx+1}</div><div class="step-label">${st}</div></div>`).join('')}</div>
      ${session.role !== 'merchant' ? `<button class="btn btn-primary btn-sm no-print" onclick="advanceShipment('${s.id}')">تحديث للمرحلة التالية</button>` : ''}</div>`;
  } else if (type === 'driver' || type === 'truck' || type === 'warehouse') {
    const map = { driver: db.drivers, truck: db.trucks, warehouse: db.warehouses };
    const r = map[type].find(x => x.id === id);
    html += `<div class="card"><h3 class="card-title">تفاصيل ${id}</h3><pre style="margin-top:12px; font-family:inherit; background:var(--bg-input); padding:14px; border-radius:10px;">${JSON.stringify(r, null, 2)}</pre></div>`;
  }
  c.innerHTML = html;
  lucide.createIcons();
}

function advanceShipment(id) {
  const db = getDB();
  const s = db.shipments.find(x => x.id === id);
  if (s && s.stageIndex < TRACKING_STAGES.length - 1) { s.stageIndex++; saveDB(db); openDetail('shipment', id); }
}

// الرسم البياني للإحصائيات + مؤشر التحصيل المالي في لوحة التحكم
function renderDashboardCharts(db) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? '#2A2F3A' : '#E5E7EB';
  const textColor = isDark ? '#D1D5DB' : '#374151';

  const metrics = [
    { label: 'العملاء', value: db.customers.length, color: '#7A1228' },
    { label: 'التجار', value: db.merchants.length, color: '#9E1C38' },
    { label: 'الطلبات', value: db.orders.length, color: '#F57C00' },
    { label: 'الشحنات', value: db.shipments.length, color: '#374151' },
    { label: 'الشاحنات', value: db.trucks.length, color: '#540A1A' },
    { label: 'المستودعات', value: db.warehouses.length, color: '#6B7280' }
  ];

  const maxVal = Math.max(...metrics.map(m => m.value), 1);

  const barsHtml = metrics.map(m => {
    const heightPct = Math.max(12, Math.round((m.value / maxVal) * 100));
    return `
      <div style="flex:1;min-width:68px;display:flex;flex-direction:column;align-items:center;gap:8px;">
        <span style="font-size:0.85rem;font-weight:800;color:${textColor};">${m.value}</span>
        <div style="width:100%;max-width:54px;height:190px;background:var(--bg-input);border:1px solid ${gridColor};border-radius:14px;display:flex;align-items:flex-end;overflow:hidden;padding:4px;">
          <div style="width:100%;height:${heightPct}%;background:${m.color};border-radius:10px;transition:height 0.35s ease;"></div>
        </div>
        <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);text-align:center;">${m.label}</span>
      </div>`;
  }).join('');

  const totalOrdersCost = db.orders.reduce((s, o) => s + (o.cost || 0), 0);
  const totalPaid = db.invoices.reduce((s, i) => s + (i.paid || 0), 0);
  const totalCommission = db.invoices.reduce((s, i) => s + (i.commission || 0), 0);
  const paidRatio = totalOrdersCost > 0 ? Math.min(100, Math.round((totalPaid / totalOrdersCost) * 100)) : 0;

  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
      <div class="card" style="margin-bottom:0;">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="bar-chart-2"></i> الرسم البياني لإحصائيات النظام</h3>
          <button class="btn btn-primary btn-sm no-print" onclick="openAddOrderModal()">+ طلب جديد</button>
        </div>
        <div style="display:flex;align-items:flex-end;gap:12px;padding-top:10px;overflow-x:auto;">
          ${barsHtml}
        </div>
      </div>

      <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
        <div class="card-header" style="margin-bottom:0;">
          <h3 class="card-title"><i data-lucide="pie-chart"></i> مؤشر التحصيل المالي</h3>
          <span class="badge badge-warning">${paidRatio}% محصّل</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;padding:8px 0;">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="62" fill="none" stroke="${gridColor}" stroke-width="16"></circle>
            <circle cx="80" cy="80" r="62" fill="none" stroke="#7A1228" stroke-width="16"
              stroke-dasharray="${(paidRatio / 100) * 389.5} 389.5"
              stroke-linecap="round" transform="rotate(-90 80 80)"></circle>
            <text x="80" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="${textColor}">${paidRatio}%</text>
            <text x="80" y="98" text-anchor="middle" font-size="11" fill="#6B7280">نسبة التحصيل</text>
          </svg>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.82rem;">
          <div style="background:var(--bg-input);padding:10px 12px;border-radius:12px;">
            <div style="color:var(--text-muted);">المبالغ المحصّلة</div>
            <div style="font-weight:800;margin-top:2px;">${totalPaid.toLocaleString()} ر.ي</div>
          </div>
          <div style="background:var(--bg-input);padding:10px 12px;border-radius:12px;">
            <div style="color:var(--text-muted);">عمولة المنصة</div>
            <div style="font-weight:800;color:var(--accent);margin-top:2px;">${totalCommission.toLocaleString()} ر.ي</div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderView(view) {
  const db = getDB();
  const c = document.getElementById('viewContainer');

  if (view === 'dashboard') {
    const totalRev = db.invoices.reduce((a, b) => a + b.total, 0);
    c.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card hero"><div><div class="stat-label">إجمالي العمليات المالية</div><div class="stat-value">${totalRev.toLocaleString()} ر.ي</div></div><div class="stat-icon"><i data-lucide="wallet"></i></div></div>
        <div class="stat-card"><div><div class="stat-label">العملاء والتجار</div><div class="stat-value">${db.customers.length}</div></div><div class="stat-icon"><i data-lucide="users"></i></div></div>
        <div class="stat-card"><div><div class="stat-label">إجمالي الطلبات</div><div class="stat-value">${db.orders.length}</div></div><div class="stat-icon"><i data-lucide="package"></i></div></div>
        <div class="stat-card"><div><div class="stat-label">الشحنات النشطة</div><div class="stat-value">${db.shipments.length}</div></div><div class="stat-icon"><i data-lucide="truck"></i></div></div>
      </div>
      ${renderDashboardCharts(db)}`;
  } else if (view === 'calculator') {
    c.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:16px;">حاسبة تكلفة النقل التقديرية</h3>
      <div class="form-grid">
        <div class="form-group"><label>المسافة (كم)</label><input type="number" id="calcKm" class="form-control" value="230"></div>
        <div class="form-group"><label>الوزن (طن)</label><input type="number" id="calcTon" class="form-control" value="10"></div>
        <div class="form-group"><label>نوع الشاحنة</label><select id="calcType" class="form-control"><option value="1">دينا</option><option value="1.5">تريلا مقطورة</option></select></div>
      </div>
      <button class="btn btn-primary" onclick="const t=(+calcKm.value*${db.rates.basePerKm} + +calcTon.value*${db.rates.perTon})*+calcType.value; calcRes.textContent=t.toLocaleString()+' ريال يمني (سعر تقديري)';">احسب التكلفة</button>
      <div id="calcRes" style="margin-top:16px; font-size:1.3rem; font-weight:800; color:var(--primary);"></div></div>`;
  } else if (view === 'orders') {
    c.innerHTML = `<div class="card"><div class="card-header"><h3 class="card-title">إدارة الطلبات</h3><button class="btn btn-primary btn-sm no-print" onclick="openAddOrderModal()">+ إضافة طلب</button></div>
      <div class="table-responsive"><table><tr><th>رقم الطلب</th><th>العميل</th><th>البضاعة</th><th>الوزن</th><th>المسار</th><th>إجراء</th></tr>
      ${db.orders.map(o => `<tr><td><span class="clickable-id" onclick="openDetail('order','${o.id}')">${o.id}</span></td><td><span class="clickable-id" onclick="openDetail('customer','${o.customerId}')">${o.customerId}</span></td><td>${o.goods}</td><td>${o.weight} طن</td><td>${o.from} ← ${o.to}</td><td><button class="btn btn-danger btn-sm no-print" onclick="deleteItem('orders','${o.id}')">حذف</button></td></tr>`).join('')}</table></div></div>`;
  } else if (view === 'shipments') {
    c.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:14px;">الشحنات والتتبع</h3><div class="table-responsive"><table><tr><th>الشحنة</th><th>الطلب</th><th>السائق</th><th>الشاحنة</th><th>المرحلة الحالية</th></tr>
      ${db.shipments.map(s => `<tr><td><span class="clickable-id" onclick="openDetail('shipment','${s.id}')">${s.id}</span></td><td><span class="clickable-id" onclick="openDetail('order','${s.orderId}')">${s.orderId}</span></td><td><span class="clickable-id" onclick="openDetail('driver','${s.driverId}')">${s.driverId}</span></td><td><span class="clickable-id" onclick="openDetail('truck','${s.truckId}')">${s.truckId}</span></td><td><span class="badge badge-primary">${TRACKING_STAGES[s.stageIndex]}</span></td></tr>`).join('')}</table></div></div>`;
  } else if (view === 'customers') {
    c.innerHTML = `<div class="card"><div class="card-header"><h3 class="card-title">العملاء والتجار</h3></div><div class="table-responsive"><table><tr><th>المعرف</th><th>الاسم</th><th>الهاتف</th><th>المدينة</th><th>النوع</th></tr>
      ${db.customers.map(x => `<tr><td><span class="clickable-id" onclick="openDetail('customer','${x.id}')">${x.id}</span></td><td>${x.name}</td><td>${x.phone}</td><td>${x.city}</td><td>${x.type}</td></tr>`).join('')}</table></div></div>`;
  } else if (view === 'quotes') {
    c.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:14px;">مقارنة عروض الأسعار</h3><div class="table-responsive"><table><tr><th>رقم العرض</th><th>الطلب</th><th>المزود</th><th>السعر</th><th>المدة</th><th>التقييم</th></tr>
      ${db.quotes.map(q => `<tr><td>${q.id}</td><td><span class="clickable-id" onclick="openDetail('order','${q.orderId}')">${q.orderId}</span></td><td>${q.provider}</td><td>${q.price.toLocaleString()} ر.ي</td><td>${q.duration}</td><td>${q.rating} / 5</td></tr>`).join('')}</table></div></div>`;
  } else if (view === 'invoices' || view === 'payments') {
    c.innerHTML = `<div class="card"><div class="card-header"><h3 class="card-title">الفواتير والمدفوعات</h3><button class="btn btn-outline btn-sm no-print" onclick="window.print()">طباعة التقرير</button></div>
      <div class="table-responsive"><table><tr><th>رقم الفاتورة</th><th>الطلب</th><th>الإجمالي</th><th>المدفوع</th><th>الوسيلة</th><th>الحالة</th></tr>
      ${db.invoices.map(i => `<tr><td>${i.id}</td><td><span class="clickable-id" onclick="openDetail('order','${i.orderId}')">${i.orderId}</span></td><td>${i.total.toLocaleString()} ر.ي</td><td>${i.paid.toLocaleString()} ر.ي</td><td>${i.method} (${i.ref})</td><td><span class="badge badge-warning">${i.status}</span></td></tr>`).join('')}</table></div></div>`;
  } else {
    c.innerHTML = `<div class="card"><h3 class="card-title">${NAV_ITEMS.find(i=>i.id===view)?.label || view}</h3><p style="color:var(--text-muted); margin-top:10px;">هذا القسم مربوط بقاعدة بيانات <code>LocalStorage</code> وجاهز للعرض والطباعة الرسمية بصيغة A4 مع شعار المنصة.</p></div>`;
  }
}

function deleteItem(collection, id) {
  if (!confirm('هل أنت متأكد من حذف هذا السجل؟')) return;
  const db = getDB();
  db[collection] = db[collection].filter(x => x.id !== id);
  saveDB(db);
  renderView(currentView);
  lucide.createIcons();
}

function openAddOrderModal() {
  document.getElementById('modalTitle').textContent = 'إضافة طلب نقل جديد';
  document.getElementById('modalBody').innerHTML = `
    <div class="form-group"><label>نوع البضاعة</label><input id="mGoods" class="form-control" placeholder="مثال: مواد بناء"></div>
    <div class="form-grid">
      <div class="form-group"><label>الوزن (طن)</label><input id="mWeight" type="number" class="form-control" value="5"></div>
      <div class="form-group"><label>التكلفة التقديرية (ر.ي)</label><input id="mCost" type="number" class="form-control" value="250000"></div>
      <div class="form-group"><label>من</label><input id="mFrom" class="form-control" value="صنعاء"></div>
      <div class="form-group"><label>إلى</label><input id="mTo" class="form-control" value="عدن"></div>
    </div>
    <button class="btn btn-primary" onclick="saveNewOrder()">حفظ الطلب</button>`;
  document.getElementById('modalOverlay').classList.add('open');
}

function saveNewOrder() {
  const db = getDB();
  const id = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
  db.orders.unshift({
    id,
    customerId: 'CUS-101',
    merchantId: 'MER-201',
    goods: document.getElementById('mGoods').value || 'بضاعة عامة',
    weight: +document.getElementById('mWeight').value,
    volume: 10,
    from: document.getElementById('mFrom').value,
    to: document.getElementById('mTo').value,
    date: new Date().toISOString().slice(0,10),
    cost: +document.getElementById('mCost').value,
    status: 'قيد المراجعة'
  });
  saveDB(db);
  closeModal();
  navigate('orders');
}

function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }
navigate('dashboard');