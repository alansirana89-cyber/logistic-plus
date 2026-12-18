// =========================================================
// LOGISTIC PLUS - Core Upgrade (CRUD, Notifications, Profile, Settings, Wallets)
// =========================================================

(function () {
  function ensureUpgradedDB() {
    const db = getDB();
    let changed = false;

    if (!Array.isArray(db.merchants)) { db.merchants = []; changed = true; }
    if (!Array.isArray(db.factories)) {
      db.factories = [
        { id: 'FAC-801', name: 'مصنع سبأ للأسمنت والتغليف', phone: '772001122', city: 'صنعاء', district: 'سنحان', product: 'مواد بناء وتغليف', status: 'نشط' }
      ];
      changed = true;
    }
    if (!Array.isArray(db.consolidations)) {
      db.consolidations = [
        { id: 'CND-901', title: 'تجميع مواد غذائية - صنعاء', route: 'الحديدة ← صنعاء', orders: ['ORD-1001'], individualCost: 450000, groupedCost: 315000, savings: 135000, status: 'قيد التجميع' }
      ];
      changed = true;
    }
    if (!Array.isArray(db.payments)) {
      db.payments = [
        { id: 'PAY-7001', invoiceId: 'INV-5001', orderId: 'ORD-1001', customerId: 'CUS-101', amount: 300000, method: 'محفظة جيب', provider: 'جيب', ref: 'JW-882910', date: '2026-12-18', status: 'معتمد' }
      ];
      changed = true;
    }
    if (!Array.isArray(db.notifications)) {
      db.notifications = [
        { id: 'NTF-1', title: 'فاتورة مستحقة للمتابعة', message: 'الفاتورة INV-5001 عليها رصيد متبقٍ 180,000 ر.ي', target: 'invoices', date: '2026-12-18', read: false },
        { id: 'NTF-2', title: 'شحنة قيد الطريق', message: 'الشحنة SHP-2001 في المرحلة السادسة', target: 'shipments', date: '2026-12-18', read: false }
      ];
      changed = true;
    }
    if (!db.settings) {
      db.settings = {
        companyName: 'LOGISTIC PLUS للخدمات اللوجستية',
        systemName: 'LOGISTIC PLUS',
        phone: '777000111',
        email: 'info@logisticplus.ye',
        governorate: 'صنعاء',
        district: 'شعوب',
        currency: 'ر.ي',
        taxRate: 5
      };
      changed = true;
    }
    if (!db.profile) {
      db.profile = {
        name: session?.name || 'الباشمهندسة رنا',
        username: session?.username || 'admin',
        role: session?.role || 'admin',
        phone: '777123999',
        email: 'rana@logisticplus.ye',
        governorate: 'صنعاء',
        district: 'شعوب'
      };
      changed = true;
    }

    if (changed) saveDB(db);
    return db;
  }

  // رسائل نجاح / تنبيه فورية (Toast)
  window.notifyToast = function (msg, type = 'success') {
    let wrap = document.getElementById('lpToastWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'lpToastWrap';
      wrap.className = 'no-print';
      wrap.style.cssText = 'position:fixed;bottom:82px;left:20px;z-index:2000;display:flex;flex-direction:column;gap:8px;max-width:340px;';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    const bg = type === 'danger' ? '#DC2626' : type === 'warning' ? '#F57C00' : '#7A1228';
    el.style.cssText = `background:${bg};color:#fff;padding:11px 15px;border-radius:12px;font-size:0.84rem;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,0.22);`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  };

  window.pushNotification = function (title, message, target = 'dashboard') {
    const db = ensureUpgradedDB();
    db.notifications.unshift({
      id: 'NTF-' + Date.now().toString().slice(-5),
      title,
      message,
      target,
      date: new Date().toISOString().slice(0, 10),
      read: false
    });
    saveDB(db);
    renderNotificationsUI();
  };

  window.renderNotificationsUI = function () {
    const db = ensureUpgradedDB();
    const unread = db.notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notifBadge');
    const list = document.getElementById('notifList');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'inline-block' : 'none';
    }
    if (!list) return;

    // تنبيه تلقائي للفواتير المتبقية غير المسددة
    const dueInvoices = db.invoices.filter(i => (i.total - i.paid) > 0);
    const dueHtml = dueInvoices.length
      ? `<div style="background:rgba(245,124,0,0.12);border-right:3px solid #F57C00;padding:8px 10px;border-radius:8px;margin-bottom:10px;font-size:0.78rem;cursor:pointer;" onclick="toggleNotifDrawer();navigate('invoices');">
           <strong>تنبيه مستحقات:</strong> يوجد ${dueInvoices.length} فاتورة عليها رصيد متبقٍ.
         </div>`
      : '';

    list.innerHTML = dueHtml + (db.notifications.length
      ? db.notifications.slice(0, 15).map(n => `
          <div style="padding:9px 10px;border-bottom:1px solid var(--border-color);cursor:pointer;opacity:${n.read ? 0.65 : 1};"
               onclick="openNotifTarget('${n.id}','${n.target}')">
            <div style="display:flex;justify-content:space-between;gap:6px;">
              <strong style="font-size:0.82rem;color:var(--primary);">${n.title}</strong>
              <small style="color:var(--text-muted);">${n.date}</small>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${n.message}</div>
          </div>`).join('')
      : `<p style="font-size:0.8rem;color:var(--text-muted);">لا توجد إشعارات.</p>`);
  };

  window.toggleNotifDrawer = function () {
    const p = document.getElementById('notifPanel');
    if (!p) return;
    p.style.display = p.style.display === 'none' || !p.style.display ? 'block' : 'none';
    renderNotificationsUI();
  };

  window.openNotifTarget = function (id, target) {
    const db = ensureUpgradedDB();
    const n = db.notifications.find(x => x.id === id);
    if (n) n.read = true;
    saveDB(db);
    toggleNotifDrawer();
    navigate(target || 'dashboard');
  };

  window.markAllNotifsRead = function () {
    const db = ensureUpgradedDB();
    db.notifications.forEach(n => { n.read = true; });
    saveDB(db);
    renderNotificationsUI();
    notifyToast('تم تعليم جميع الإشعارات كمقروءة.');
  };

  // تحديث ترويسة الطباعة باسم الشركة من الإعدادات
  function syncPrintCompanyHeader() {
    const db = ensureUpgradedDB();
    const h1 = document.querySelector('.print-header-info h1');
    if (h1 && db.settings?.companyName) h1.textContent = db.settings.companyName;
  }

  // إضافة أصحاب المصانع إلى القائمة الجانبية دون حذف أي عنصر
  const _origRenderNav = renderNav;
  renderNav = function () {
    _origRenderNav();
    const nav = document.getElementById('sidebarNav');
    if (nav && session.role === 'admin' && !nav.querySelector('[data-nav="factories"]')) {
      const supEl = Array.from(nav.children).find(el => el.textContent.includes('الموردون'));
      const item = document.createElement('div');
      item.className = `nav-item ${currentView === 'factories' ? 'active' : ''}`;
      item.setAttribute('data-nav', 'factories');
      item.innerHTML = `<i data-lucide="building-2"></i><span>أصحاب المصانع</span>`;
      item.onclick = () => navigate('factories');
      if (supEl && supEl.nextSibling) nav.insertBefore(item, supEl.nextSibling);
      else nav.appendChild(item);
      if (window.lucide) lucide.createIcons();
    }
  };

  // تفعيل CRUD كامل للموردين، المصانع، السائقين، الشاحنات، المستودعات، الطلبات، الفواتير، التجميع، المدفوعات، الإعدادات، الملف الشخصي
  window.openUniversalEdit = function (collection, id) {
    const db = ensureUpgradedDB();
    const item = (db[collection] || []).find(x => x.id === id);
    if (!item) return;

    const mapFields = {
      suppliers: [
        { k: 'name', l: 'اسم المورد' }, { k: 'phone', l: 'الهاتف' },
        { k: 'city', l: 'المدينة' }, { k: 'product', l: 'المنتج' }
      ],
      factories: [
        { k: 'name', l: 'اسم المصنع' }, { k: 'phone', l: 'الهاتف' },
        { k: 'city', l: 'المحافظة' }, { k: 'district', l: 'المديرية' },
        { k: 'product', l: 'المنتج' }, { k: 'status', l: 'الحالة' }
      ],
      drivers: [
        { k: 'name', l: 'اسم السائق' }, { k: 'phone', l: 'الهاتف' },
        { k: 'license', l: 'رقم الرخصة' }, { k: 'status', l: 'الحالة' }
      ],
      trucks: [
        { k: 'type', l: 'النوع' }, { k: 'plate', l: 'رقم اللوحة' },
        { k: 'capacity', l: 'الحمولة' }, { k: 'route', l: 'المسار' }, { k: 'status', l: 'الحالة' }
      ],
      warehouses: [
        { k: 'name', l: 'اسم المستودع' }, { k: 'city', l: 'المدينة' },
        { k: 'totalArea', l: 'المساحة الكلية', t: 'number' }, { k: 'freeArea', l: 'المساحة المتاحة', t: 'number' },
        { k: 'pricePerM2', l: 'السعر/م²', t: 'number' }, { k: 'status', l: 'الحالة' }
      ],
      orders: [
        { k: 'goods', l: 'البضاعة' }, { k: 'weight', l: 'الوزن (طن)', t: 'number' },
        { k: 'from', l: 'من' }, { k: 'to', l: 'إلى' },
        { k: 'cost', l: 'التكلفة (ر.ي)', t: 'number' }, { k: 'status', l: 'الحالة' }
      ],
      invoices: [
        { k: 'transportCost', l: 'تكلفة النقل', t: 'number' },
        { k: 'storageCost', l: 'تكلفة التخزين', t: 'number' },
        { k: 'commission', l: 'العمولة', t: 'number' },
        { k: 'discount', l: 'الخصم', t: 'number' },
        { k: 'paid', l: 'المدفوع', t: 'number' },
        { k: 'status', l: 'حالة الدفع' }
      ],
      consolidations: [
        { k: 'title', l: 'عنوان التجميع' }, { k: 'route', l: 'المسار' },
        { k: 'individualCost', l: 'التكلفة الفردية', t: 'number' },
        { k: 'groupedCost', l: 'التكلفة بعد التجميع', t: 'number' },
        { k: 'status', l: 'الحالة' }
      ]
    };

    const fields = mapFields[collection];
    if (!fields) return openEditModal(collection, id);

    showModal(`تعديل ${id}`, `
      <div class="form-grid">
        ${fields.map(f => `
          <div class="form-group">
            <label>${f.l}</label>
            <input id="ue_${f.k}" type="${f.t || 'text'}" class="form-control" value="${item[f.k] ?? ''}">
          </div>`).join('')}
      </div>
      <button class="btn btn-primary" onclick="saveUniversalEdit('${collection}','${id}')">حفظ التعديلات</button>
    `);
  };

  window.saveUniversalEdit = function (collection, id) {
    const db = ensureUpgradedDB();
    const list = db[collection] || [];
    const idx = list.findIndex(x => x.id === id);
    if (idx === -1) return;

    document.querySelectorAll('[id^="ue_"]').forEach(inp => {
      const k = inp.id.replace('ue_', '');
      list[idx][k] = inp.type === 'number' ? Number(inp.value) : inp.value.trim();
    });

    if (collection === 'invoices') {
      const i = list[idx];
      i.total = Math.max(0, (i.transportCost || 0) + (i.storageCost || 0) + (i.commission || 0) - (i.discount || 0));
    }
    if (collection === 'consolidations') {
      const c = list[idx];
      c.savings = Math.max(0, (c.individualCost || 0) - (c.groupedCost || 0));
    }

    saveDB(db);
    closeModal();
    notifyToast(`تم تحديث السجل ${id} بنجاح.`);
    pushNotification('تحديث سجل', `تم تعديل بيانات ${id}`, collection === 'invoices' ? 'invoices' : 'dashboard');
    renderView(currentView);
  };

  window.confirmDeleteUniversal = function (collection, id) {
    if (!confirm(`هل أنت متأكد من حذف السجل ${id}؟`)) return;
    const db = ensureUpgradedDB();
    db[collection] = (db[collection] || []).filter(x => x.id !== id);
    saveDB(db);
    notifyToast(`تم حذف السجل ${id}.`, 'warning');
    renderView(currentView);
  };

  // إضافة فاتورة جديدة
  window.openAddInvoiceModal = function () {
    const db = ensureUpgradedDB();
    showModal('إصدار فاتورة إلكترونية جديدة', `
      <div class="form-grid">
        <div class="form-group"><label>الطلب</label><select id="invOrdSel" class="form-control">${db.orders.map(o => `<option value="${o.id}">${o.id}</option>`).join('')}</select></div>
        <div class="form-group"><label>العميل</label><select id="invCusSel" class="form-control">${db.customers.map(c => `<option value="${c.id}">${c.id} - ${c.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>تكلفة النقل</label><input id="invTr" type="number" class="form-control" value="300000"></div>
        <div class="form-group"><label>تكلفة التخزين</label><input id="invSt" type="number" class="form-control" value="0"></div>
        <div class="form-group"><label>عمولة المنصة</label><input id="invCm" type="number" class="form-control" value="15000"></div>
        <div class="form-group"><label>الخصم</label><input id="invDs" type="number" class="form-control" value="0"></div>
        <div class="form-group"><label>المدفوع</label><input id="invPd" type="number" class="form-control" value="0"></div>
        <div class="form-group"><label>وسيلة الدفع</label><select id="invMt" class="form-control"><option>محفظة جيب</option><option>الدفع عند الاستلام</option><option>حوالة بنكية</option><option>الكريمي</option></select></div>
      </div>
      <button class="btn btn-primary" onclick="saveNewInvoice()">حفظ الفاتورة</button>
    `);
  };

  window.saveNewInvoice = function () {
    const db = ensureUpgradedDB();
    const tr = +document.getElementById('invTr').value || 0;
    const st = +document.getElementById('invSt').value || 0;
    const cm = +document.getElementById('invCm').value || 0;
    const ds = +document.getElementById('invDs').value || 0;
    const pd = +document.getElementById('invPd').value || 0;
    const total = Math.max(0, tr + st + cm - ds);
    const id = 'INV-' + Math.floor(1000 + Math.random() * 9000);
    db.invoices.unshift({
      id,
      orderId: document.getElementById('invOrdSel').value,
      customerId: document.getElementById('invCusSel').value,
      transportCost: tr, storageCost: st, commission: cm, discount: ds, total, paid: pd,
      method: document.getElementById('invMt').value,
      ref: 'REF-' + Math.floor(10000 + Math.random() * 90000),
      status: pd >= total ? 'مدفوعة بالكامل' : pd > 0 ? 'مدفوعة جزئياً' : 'بانتظار الاعتماد',
      date: new Date().toISOString().slice(0, 10)
    });
    saveDB(db);
    closeModal();
    notifyToast(`تم إصدار الفاتورة ${id}.`);
    pushNotification('فاتورة جديدة', `تم إصدار الفاتورة ${id} بقيمة ${total.toLocaleString()} ر.ي`, 'invoices');
    renderView('invoices');
  };

  // تسجيل دفعة مالية جديدة
  window.openAddPaymentModal = function () {
    const db = ensureUpgradedDB();
    showModal('تسجيل دفعة مالية / حوالة', `
      <div class="form-grid">
        <div class="form-group"><label>الفاتورة</label><select id="payInv" class="form-control">${db.invoices.map(i => `<option value="${i.id}">${i.id}</option>`).join('')}</select></div>
        <div class="form-group"><label>المبلغ (ر.ي)</label><input id="payAmt" type="number" class="form-control" value="100000"></div>
        <div class="form-group"><label>الوسيلة</label><select id="payMet" class="form-control"><option>محفظة جيب</option><option>حوالة</option><option>الدفع عند الاستلام</option></select></div>
        <div class="form-group"><label>مرجع العملية</label><input id="payRef" class="form-control" value="JW-${Math.floor(100000 + Math.random() * 899999)}"></div>
      </div>
      <button class="btn btn-primary" onclick="saveNewPayment()">تسجيل الدفعة</button>
    `);
  };

  window.saveNewPayment = function () {
    const db = ensureUpgradedDB();
    const invId = document.getElementById('payInv').value;
    const amt = +document.getElementById('payAmt').value || 0;
    const inv = db.invoices.find(x => x.id === invId);
    const id = 'PAY-' + Math.floor(1000 + Math.random() * 9000);
    db.payments.unshift({
      id, invoiceId: invId, orderId: inv?.orderId || '', customerId: inv?.customerId || '',
      amount: amt, method: document.getElementById('payMet').value,
      provider: document.getElementById('payMet').value, ref: document.getElementById('payRef').value,
      date: new Date().toISOString().slice(0, 10), status: 'بانتظار الاعتماد'
    });
    if (inv) {
      inv.paid = (inv.paid || 0) + amt;
      inv.status = inv.paid >= inv.total ? 'مدفوعة بالكامل' : 'مدفوعة جزئياً';
    }
    saveDB(db);
    closeModal();
    notifyToast(`تم تسجيل الدفعة ${id}.`);
    pushNotification('دفعة مالية جديدة', `تم تسجيل دفعة ${amt.toLocaleString()} ر.ي على الفاتورة ${invId}`, 'payments');
    renderView('payments');
  };

  // إضافة / تعديل / حذف تجميع الشحنات
  window.openConsolidationModal = function () {
    const db = ensureUpgradedDB();
    showModal('إضافة تجميع شحنات جديد', `
      <div class="form-group"><label>عنوان التجميع</label><input id="cndTitle" class="form-control" placeholder="مثال: تجميع شحنات صنعاء"></div>
      <div class="form-grid">
        <div class="form-group"><label>المسار</label><input id="cndRoute" class="form-control" value="الحديدة ← صنعاء"></div>
        <div class="form-group"><label>التكلفة الفردية (ر.ي)</label><input id="cndInd" type="number" class="form-control" value="400000"></div>
        <div class="form-group"><label>التكلفة بعد التجميع (ر.ي)</label><input id="cndGrp" type="number" class="form-control" value="280000"></div>
      </div>
      <button class="btn btn-primary" onclick="saveConsolidation()">حفظ التجميع</button>
    `);
  };

  window.saveConsolidation = function () {
    const db = ensureUpgradedDB();
    const ind = +document.getElementById('cndInd').value || 0;
    const grp = +document.getElementById('cndGrp').value || 0;
    const id = 'CND-' + Math.floor(100 + Math.random() * 900);
    db.consolidations.unshift({
      id,
      title: document.getElementById('cndTitle').value || 'تجميع جديد',
      route: document.getElementById('cndRoute').value,
      orders: db.orders.slice(0, 1).map(o => o.id),
      individualCost: ind, groupedCost: grp, savings: Math.max(0, ind - grp),
      status: 'قيد التجميع'
    });
    saveDB(db);
    closeModal();
    notifyToast(`تم إنشاء التجميع ${id}.`);
    pushNotification('تجميع شحنات', `تم إنشاء تجميع جديد ${id}`, 'consolidation');
    renderView('consolidation');
  };

  // إضافة مصنع
  window.openFactoryModal = function () {
    showModal('إضافة مصنع جديد', `
      <div class="form-group"><label>اسم المصنع</label><input id="facName" class="form-control"></div>
      <div class="form-grid">
        <div class="form-group"><label>الهاتف</label><input id="facPhone" class="form-control" value="77"></div>
        <div class="form-group"><label>المحافظة</label><input id="facCity" class="form-control" value="صنعاء"></div>
        <div class="form-group"><label>المديرية</label><input id="facDist" class="form-control" value="شعوب"></div>
        <div class="form-group"><label>المنتج</label><input id="facProd" class="form-control"></div>
      </div>
      <button class="btn btn-primary" onclick="saveFactory()">حفظ المصنع</button>
    `);
  };

  window.saveFactory = function () {
    const db = ensureUpgradedDB();
    const id = 'FAC-' + Math.floor(100 + Math.random() * 900);
    db.factories.unshift({
      id,
      name: document.getElementById('facName').value || 'مصنع جديد',
      phone: document.getElementById('facPhone').value,
      city: document.getElementById('facCity').value,
      district: document.getElementById('facDist').value,
      product: document.getElementById('facProd').value || 'عام',
      status: 'نشط'
    });
    saveDB(db);
    closeModal();
    notifyToast(`تمت إضافة المصنع ${id}.`);
    renderView('factories');
  };

  // ترقية renderView للأقسام المطلوبة دون كسر الباقي
  const _corePrevRenderView = renderView;
  renderView = function (view) {
    const db = ensureUpgradedDB();
    syncPrintCompanyHeader();
    renderNotificationsUI();
    const c = document.getElementById('viewContainer');

    if (view === 'factories') {
      c.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title"><i data-lucide="building-2"></i> أصحاب المصانع</h3>
            <button class="btn btn-primary btn-sm no-print" onclick="openFactoryModal()">+ إضافة مصنع</button>
          </div>
          <div class="table-responsive"><table>
            <tr><th>المعرّف</th><th>المصنع</th><th>الهاتف</th><th>المحافظة</th><th>المديرية</th><th>المنتج</th><th class="no-print">إجراءات</th></tr>
            ${db.factories.map(f => `
              <tr>
                <td><span class="clickable-id" onclick="openGenericDetail('factories','${f.id}','تفاصيل المصنع')">${f.id}</span></td>
                <td>${f.name}</td><td>${f.phone}</td><td>${f.city}</td><td>${f.district || '-'}</td><td>${f.product}</td>
                <td class="no-print" style="display:flex;gap:6px;">
                  <button class="btn btn-outline btn-sm" onclick="openUniversalEdit('factories','${f.id}')"><i data-lucide="pencil" style="width:14px;height:14px;"></i></button>
                  <button class="btn btn-danger btn-sm" onclick="confirmDeleteUniversal('factories','${f.id}')"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                </td>
              </tr>`).join('')}
          </table></div>
        </div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    if (view === 'consolidation') {
      c.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title"><i data-lucide="layers"></i> تجميع الشحنات</h3>
            <button class="btn btn-primary btn-sm no-print" onclick="openConsolidationModal()">+ إضافة تجميع</button>
          </div>
          <div class="table-responsive"><table>
            <tr><th>المعرّف</th><th>العنوان</th><th>المسار</th><th>الفردي</th><th>بعد التجميع</th><th>التوفير</th><th class="no-print">إجراءات</th></tr>
            ${db.consolidations.map(x => `
              <tr>
                <td><span class="clickable-id" onclick="openGenericDetail('consolidations','${x.id}','تفاصيل التجميع')">${x.id}</span></td>
                <td>${x.title}</td><td>${x.route}</td><td>${(x.individualCost||0).toLocaleString()} ر.ي</td>
                <td><strong>${(x.groupedCost||0).toLocaleString()} ر.ي</strong></td>
                <td><span class="badge badge-success">${(x.savings||0).toLocaleString()} ر.ي</span></td>
                <td class="no-print" style="display:flex;gap:6px;">
                  <button class="btn btn-outline btn-sm" onclick="openUniversalEdit('consolidations','${x.id}')"><i data-lucide="pencil" style="width:14px;height:14px;"></i></button>
                  <button class="btn btn-danger btn-sm" onclick="confirmDeleteUniversal('consolidations','${x.id}')"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                </td>
              </tr>`).join('')}
          </table></div>
        </div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    if (view === 'payments') {
      const totalPaid = db.payments.reduce((a, b) => a + (b.amount || 0), 0);
      const totalDue = db.invoices.reduce((a, b) => a + Math.max(0, (b.total || 0) - (b.paid || 0)), 0);
      c.innerHTML = `
        <div class="stats-grid">
          <div class="stat-card hero"><div><div class="stat-label">إجمالي المحافظ والمدفوعات</div><div class="stat-value">${totalPaid.toLocaleString()} ${db.settings.currency}</div></div></div>
          <div class="stat-card"><div><div class="stat-label">المبالغ المستحقة المتبقية</div><div class="stat-value">${totalDue.toLocaleString()} ${db.settings.currency}</div></div></div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title"><i data-lucide="wallet"></i> العمليات المالية والمحافظ</h3>
            <button class="btn btn-primary btn-sm no-print" onclick="openAddPaymentModal()">+ تسجيل دفعة</button>
          </div>
          <div class="no-print" style="margin-bottom:12px;">
            <input id="paySearch" class="form-control" style="max-width:300px;" placeholder="ابحث برقم الدفعة أو الفاتورة أو المرجع..." oninput="filterPaymentsTable()">
          </div>
          <div class="table-responsive"><table>
            <tr><th>الدفعة</th><th>الفاتورة</th><th>العميل</th><th>المبلغ</th><th>الوسيلة</th><th>المرجع</th><th>الحالة</th></tr>
            <tbody id="payTbody">
              ${db.payments.map(p => `
                <tr data-s="${(p.id+' '+p.invoiceId+' '+p.ref+' '+p.method).toLowerCase()}">
                  <td>${p.id}</td>
                  <td><span class="clickable-id" onclick="openDetail('invoice','${p.invoiceId}')">${p.invoiceId}</span></td>
                  <td>${p.customerId ? `<span class="clickable-id" onclick="openDetail('customer','${p.customerId}')">${p.customerId}</span>` : '-'}</td>
                  <td>${(p.amount||0).toLocaleString()} ${db.settings.currency}</td>
                  <td>${p.method}</td><td>${p.ref}</td>
                  <td><span class="badge badge-success">${p.status}</span></td>
                </tr>`).join('')}
            </tbody>
          </table></div>
        </div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    if (view === 'settings') {
      const s = db.settings;
      const p = db.profile;
      c.innerHTML = `
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="settings"></i> إعدادات النظام والشركة</h3>
          <div class="form-grid">
            <div class="form-group"><label>اسم الشركة</label><input id="stCompany" class="form-control" value="${s.companyName}"></div>
            <div class="form-group"><label>اسم النظام</label><input id="stSystem" class="form-control" value="${s.systemName}"></div>
            <div class="form-group"><label>رقم الهاتف الأساسي</label><input id="stPhone" class="form-control" value="${s.phone}"></div>
            <div class="form-group"><label>البريد الإلكتروني</label><input id="stEmail" class="form-control" value="${s.email}"></div>
            <div class="form-group"><label>المحافظة</label><input id="stGov" class="form-control" value="${s.governorate}"></div>
            <div class="form-group"><label>المديرية</label><input id="stDist" class="form-control" value="${s.district}"></div>
            <div class="form-group"><label>العملة المستخدمة</label><input id="stCurr" class="form-control" value="${s.currency}"></div>
            <div class="form-group"><label>نسبة الضريبة (%)</label><input id="stTax" type="number" class="form-control" value="${s.taxRate}"></div>
          </div>
          <button class="btn btn-primary" onclick="saveFullSettings()">حفظ الإعدادات</button>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="user"></i> الملف الشخصي للمستخدم</h3>
          <div class="form-grid">
            <div class="form-group"><label>الاسم الكامل</label><input id="prName" class="form-control" value="${p.name}"></div>
            <div class="form-group"><label>رقم الهاتف</label><input id="prPhone" class="form-control" value="${p.phone}"></div>
            <div class="form-group"><label>البريد الإلكتروني</label><input id="prEmail" class="form-control" value="${p.email}"></div>
            <div class="form-group"><label>المحافظة</label><input id="prGov" class="form-control" value="${p.governorate}"></div>
            <div class="form-group"><label>المديرية</label><input id="prDist" class="form-control" value="${p.district}"></div>
          </div>
          <button class="btn btn-accent" onclick="saveUserProfile()">حفظ الملف الشخصي</button>
        </div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    _corePrevRenderView(view);
  };

  window.filterPaymentsTable = function () {
    const q = (document.getElementById('paySearch')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#payTbody tr').forEach(tr => {
      tr.style.display = !q || (tr.dataset.s || '').includes(q) ? '' : 'none';
    });
  };

  window.saveFullSettings = function () {
    const db = ensureUpgradedDB();
    db.settings = {
      companyName: document.getElementById('stCompany').value.trim(),
      systemName: document.getElementById('stSystem').value.trim(),
      phone: document.getElementById('stPhone').value.trim(),
      email: document.getElementById('stEmail').value.trim(),
      governorate: document.getElementById('stGov').value.trim(),
      district: document.getElementById('stDist').value.trim(),
      currency: document.getElementById('stCurr').value.trim() || 'ر.ي',
      taxRate: Number(document.getElementById('stTax').value) || 0
    };
    saveDB(db);
    syncPrintCompanyHeader();
    notifyToast('تم حفظ إعدادات النظام وتحديث الترويسة.');
  };

  window.saveUserProfile = function () {
    const db = ensureUpgradedDB();
    db.profile = {
      ...db.profile,
      name: document.getElementById('prName').value.trim(),
      phone: document.getElementById('prPhone').value.trim(),
      email: document.getElementById('prEmail').value.trim(),
      governorate: document.getElementById('prGov').value.trim(),
      district: document.getElementById('prDist').value.trim()
    };
    saveDB(db);
    const s = JSON.parse(localStorage.getItem('lp_session') || '{}');
    s.name = db.profile.name;
    localStorage.setItem('lp_session', JSON.stringify(s));
    document.getElementById('welcomeUser').textContent = `مرحباً، ${s.name}`;
    notifyToast('تم حفظ بيانات الملف الشخصي.');
  };

  // إشعار تلقائي عند إضافة طلب جديد
  const _origSaveOrder = typeof saveNewOrder === 'function' ? saveNewOrder : null;
  if (_origSaveOrder) {
    saveNewOrder = function () {
      _origSaveOrder();
      pushNotification('طلب جديد', 'تمت إضافة طلب نقل جديد إلى النظام.', 'orders');
      notifyToast('تمت إضافة الطلب وحفظه.');
    };
  }

  renderNotificationsUI();
  syncPrintCompanyHeader();
})();

// بحث فوري مع ربط مباشر لكل اقتراح بصفه في الجدول (بدون الشحنات والتتبع)
(function () {
  if (window.__lpSearchV7) return;
  window.__lpSearchV7 = true;

  const EXCLUDED_VIEWS = [
    'shipments', 'tracking', 'shipment-tracking', 'shipments-tracking'
  ];

  const TITLES = [
    'العملاء', 'التجار', 'الموردون', 'الموردين', 'المصانع',
    'السائقون', 'السائقين', 'الشاحنات', 'الأسطول', 'المركبات',
    'المستودعات', 'الطلبات', 'تجميع', 'تجميع الشحنات',
    'الأسعار', 'الاسعار', 'المقارنة', 'المخزون',
    'الفواتير', 'المدفوعات', 'المحافظ'
  ];

  const KNOWN_VIEWS = [
    'customers', 'merchants', 'suppliers', 'factories',
    'drivers', 'trucks', 'vehicles', 'fleet',
    'warehouses', 'orders',
    'consolidations', 'consolidation', 'grouping', 'groupage',
    'quotes', 'quotations', 'comparison', 'inventory',
    'invoices', 'e-invoices'
  ];

  const SEARCH_SVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
         fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
         stroke-linejoin="round" style="opacity:.75;flex:0 0 auto;">
      <circle cx="11" cy="11" r="8"></circle>
      <path d="m21 21-4.3-4.3"></path>
    </svg>`;

  let selectedRowRef = null;
  let lastQuery = '';

  function normalizeText(str) {
    return String(str || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function isDarkModeActive() {
    if (document.body.classList.contains('dark-mode') ||
        document.body.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark') {
      return true;
    }
    const bg = getComputedStyle(document.body).backgroundColor || '';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return false;
    return (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) < 140;
  }

  function applyThemeColors(bar, input, dropdown) {
    const dark = isDarkModeActive();
    bar.style.background = dark ? '#1e293b' : '#ffffff';
    bar.style.borderColor = dark ? 'rgba(255,255,255,0.22)' : '#cbd5e1';
    bar.style.color = dark ? '#ffffff' : '#111827';
    input.style.setProperty('color', dark ? '#ffffff' : '#111827', 'important');
    input.style.setProperty('caret-color', dark ? '#ffffff' : '#111827', 'important');
    dropdown.style.background = dark ? '#1e293b' : '#ffffff';
    dropdown.style.borderColor = dark ? 'rgba(255,255,255,0.22)' : '#cbd5e1';
    dropdown.style.color = dark ? '#ffffff' : '#111827';
  }

  function isExcludedView() {
    const viewName = (typeof currentView !== 'undefined' ? String(currentView) : '').toLowerCase();
    if (EXCLUDED_VIEWS.includes(viewName)) return true;
    const headerText = (
      document.querySelector('h1, h2, .page-title, .section-title, .topbar-title')?.textContent || ''
    );
    return headerText.includes('الشحنات والتتبع') || headerText.includes('التتبع');
  }

  function shouldShowSearch(container) {
    if (isExcludedView()) return false;
    const viewName = (typeof currentView !== 'undefined' ? String(currentView) : '').toLowerCase();
    if (KNOWN_VIEWS.includes(viewName)) return true;
    const headerText = (
      document.querySelector('h1, h2, .page-title, .section-title')?.textContent || ''
    );
    return TITLES.some(t => headerText.includes(t)) && Boolean(container.querySelector('table'));
  }

  function collectRows(container) {
    return Array.from(container.querySelectorAll('table tbody tr')).filter(
      tr => !tr.querySelector('td[colspan]')
    );
  }

  function showOnlyRow(container, targetRow) {
    const rows = collectRows(container);
    rows.forEach(tr => {
      const match = tr === targetRow;
      tr.style.setProperty('display', match ? 'table-row' : 'none', 'important');
    });
  }

  function applySearch(container, text) {
    selectedRowRef = null;
    const q = normalizeText(text);
    const rows = collectRows(container);
    rows.forEach(tr => {
      const hit = !q || normalizeText(tr.textContent).includes(q);
      tr.style.setProperty('display', hit ? 'table-row' : 'none', 'important');
    });
  }

  function getSuggestions(container, query) {
    const q = normalizeText(query);
    if (q.length < 2) return [];

    const seen = new Set();
    const results = [];

    collectRows(container).forEach(tr => {
      const cells = Array.from(tr.querySelectorAll('td'));
      cells.slice(0, Math.max(1, cells.length - 1)).forEach(td => {
        const clean = td.textContent.replace(/\s+/g, ' ').trim();
        const norm = clean.toLowerCase();
        if (!clean || clean.length < 2) return;
        if (norm.includes(q) && !seen.has(norm)) {
          seen.add(norm);
          results.push({ label: clean, row: tr });
        }
      });
    });

    return results.slice(0, 8);
  }

  function inject() {
    const container = document.getElementById('viewContainer');
    if (!container) return;

    if (isExcludedView()) {
      container.querySelectorAll('.lp-search-wrap').forEach(el => el.remove());
      selectedRowRef = null;
      lastQuery = '';
      return;
    }

    if (!shouldShowSearch(container)) return;
    if (container.querySelector('.lp-search-wrap')) return;

    const wrap = document.createElement('div');
    wrap.className = 'lp-search-wrap no-print';
    wrap.style.cssText = 'position:relative;margin:0 0 14px 0;';

    const bar = document.createElement('div');
    bar.className = 'lp-search-bar';
    bar.style.cssText =
      'display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;border:1px solid #cbd5e1;';

    const iconWrap = document.createElement('span');
    iconWrap.style.cssText = 'display:inline-flex;align-items:center;color:inherit;';
    iconWrap.innerHTML = SEARCH_SVG;

    const input = document.createElement('input');
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = 'ابحث هنا (اكتب حرفين لظهور الاقتراحات)...';
    input.style.cssText = 'flex:1;border:none;outline:none;background:transparent;font-size:14px;';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-outline btn-sm';
    clearBtn.textContent = 'مسح';
    clearBtn.style.display = 'none';

    const dropdown = document.createElement('div');
    dropdown.className = 'lp-search-suggestions';
    dropdown.style.cssText = [
      'display:none',
      'position:absolute',
      'top:calc(100% + 4px)',
      'inset-inline:0',
      'z-index:999',
      'max-height:240px',
      'overflow-y:auto',
      'border-radius:10px',
      'border:1px solid #cbd5e1',
      'box-shadow:0 8px 24px rgba(0,0,0,0.18)'
    ].join(';');

    applyThemeColors(bar, input, dropdown);

    function pickSuggestion(item) {
      input.value = item.label;
      lastQuery = item.label;
      selectedRowRef = item.row;
      clearBtn.style.display = 'inline-flex';
      dropdown.style.display = 'none';

      if (item.row && item.row.isConnected) {
        showOnlyRow(container, item.row);
      } else {
        applySearch(container, item.label);
      }
    }

    function renderSuggestions(list) {
      dropdown.innerHTML = '';
      if (!list.length) {
        dropdown.style.display = 'none';
        return;
      }
      list.forEach(item => {
        const opt = document.createElement('div');
        opt.className = 'lp-search-option';
        opt.textContent = item.label;
        opt.style.cssText =
          'padding:10px 14px;cursor:pointer;font-size:13px;border-bottom:1px solid rgba(128,128,128,0.15);';

        const onSelect = e => {
          e.preventDefault();
          e.stopPropagation();
          pickSuggestion(item);
        };
        opt.addEventListener('pointerdown', onSelect);
        opt.addEventListener('click', onSelect);
        dropdown.appendChild(opt);
      });
      dropdown.style.display = 'block';
    }

    input.addEventListener('input', () => {
      applyThemeColors(bar, input, dropdown);
      lastQuery = input.value;
      clearBtn.style.display = input.value ? 'inline-flex' : 'none';
      applySearch(container, input.value);
      renderSuggestions(getSuggestions(container, input.value));
    });

    input.addEventListener('focus', () => {
      applyThemeColors(bar, input, dropdown);
      if (input.value.trim().length >= 2) {
        renderSuggestions(getSuggestions(container, input.value));
      }
    });

    document.addEventListener('pointerdown', e => {
      if (!wrap.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    });

    clearBtn.addEventListener('click', () => {
      input.value = '';
      lastQuery = '';
      selectedRowRef = null;
      clearBtn.style.display = 'none';
      dropdown.style.display = 'none';
      applySearch(container, '');
      input.focus();
    });

    bar.append(iconWrap, input, clearBtn);
    wrap.append(bar, dropdown);

    const tableWrap = container.querySelector('.table-responsive, table');
    if (tableWrap && tableWrap.parentNode) {
      tableWrap.parentNode.insertBefore(wrap, tableWrap);
    } else {
      container.prepend(wrap);
    }

    if (selectedRowRef && selectedRowRef.isConnected) {
      showOnlyRow(container, selectedRowRef);
    } else if (lastQuery) {
      input.value = lastQuery;
      clearBtn.style.display = 'inline-flex';
      applySearch(container, lastQuery);
    }
  }

  function start() {
    inject();
    const container = document.getElementById('viewContainer');
    if (container) {
      new MutationObserver(() => setTimeout(inject, 60))
        .observe(container, { childList: true, subtree: true });
    }
    if (typeof renderView === 'function') {
      const oldRender = renderView;
      renderView = function (v) {
        selectedRowRef = null;
        lastQuery = '';
        oldRender(v);
        setTimeout(inject, 60);
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
