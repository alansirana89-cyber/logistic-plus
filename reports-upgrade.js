// =========================================================
// LOGISTIC PLUS - Per-Section Live Reports & Print Engine
// =========================================================

(function () {
  const REPORT_DEFS = [
    { key: 'customers', label: 'تقرير العملاء' },
    { key: 'merchants', label: 'تقرير التجار' },
    { key: 'suppliers', label: 'تقرير الموردين' },
    { key: 'factories', label: 'تقرير المصانع' },
    { key: 'drivers', label: 'تقرير السائقين' },
    { key: 'trucks', label: 'تقرير الشاحنات' },
    { key: 'warehouses', label: 'تقرير المستودعات' },
    { key: 'orders', label: 'تقرير الطلبات' },
    { key: 'shipments', label: 'تقرير الشحنات' },
    { key: 'invoices', label: 'تقرير الفواتير' },
    { key: 'payments', label: 'تقرير المدفوعات والمحافظ' },
    { key: 'financial', label: 'التقرير المالي الشامل' }
  ];

  function buildReportDataset(db, key) {
    if (key === 'customers') {
      return {
        cols: ['المعرّف', 'الاسم', 'الهاتف', 'المحافظة', 'الحالة'],
        rows: db.customers.map(c => [c.id, c.name, c.phone, c.city, c.status || 'نشط']),
        total: db.customers.length + ' عميل'
      };
    }
    if (key === 'merchants') {
      const m = db.merchants || [];
      return {
        cols: ['المعرّف', 'التاجر', 'الهاتف', 'المدينة', 'الطلبات المرتبطة'],
        rows: m.map(x => [x.id, x.name, x.phone, x.city, db.orders.filter(o => o.merchantId === x.id).length]),
        total: m.length + ' تاجر'
      };
    }
    if (key === 'suppliers') {
      return {
        cols: ['المعرّف', 'المورد', 'الهاتف', 'المدينة', 'المنتج'],
        rows: db.suppliers.map(s => [s.id, s.name, s.phone, s.city, s.product]),
        total: db.suppliers.length + ' مورد'
      };
    }
    if (key === 'factories') {
      const f = db.factories || [];
      return {
        cols: ['المعرّف', 'المصنع', 'الهاتف', 'المحافظة', 'المنتج'],
        rows: f.map(x => [x.id, x.name, x.phone, x.city, x.product]),
        total: f.length + ' مصنع'
      };
    }
    if (key === 'drivers') {
      return {
        cols: ['المعرّف', 'السائق', 'الهاتف', 'الشاحنة', 'الشحنات المرتبطة'],
        rows: db.drivers.map(d => [d.id, d.name, d.phone, d.truckId || '-', db.shipments.filter(s => s.driverId === d.id).length]),
        total: db.drivers.length + ' سائق'
      };
    }
    if (key === 'trucks') {
      return {
        cols: ['المعرّف', 'النوع', 'اللوحة', 'الحمولة', 'الحالة'],
        rows: db.trucks.map(t => [t.id, t.type, t.plate, t.capacity, t.status]),
        total: db.trucks.length + ' شاحنة'
      };
    }
    if (key === 'warehouses') {
      return {
        cols: ['المعرّف', 'المستودع', 'المدينة', 'المساحة الكلية', 'المتاحة'],
        rows: db.warehouses.map(w => [w.id, w.name, w.city, w.totalArea + ' م²', w.freeArea + ' م²']),
        total: db.warehouses.length + ' مستودع'
      };
    }
    if (key === 'orders') {
      const sum = db.orders.reduce((a, b) => a + (b.cost || 0), 0);
      return {
        cols: ['الطلب', 'العميل', 'المسار', 'الحالة', 'التكلفة'],
        rows: db.orders.map(o => [o.id, o.customerId, `${o.from} ← ${o.to}`, o.status, (o.cost || 0).toLocaleString() + ' ر.ي']),
        total: sum.toLocaleString() + ' ر.ي'
      };
    }
    if (key === 'shipments') {
      return {
        cols: ['الشحنة', 'الطلب', 'السائق', 'المسار', 'المرحلة'],
        rows: db.shipments.map(s => [s.id, s.orderId, s.driverId, `${s.from} ← ${s.to}`, TRACKING_STAGES[s.stageIndex] || '']),
        total: db.shipments.length + ' شحنة'
      };
    }
    if (key === 'invoices') {
      const sum = db.invoices.reduce((a, b) => a + (b.total || 0), 0);
      return {
        cols: ['الفاتورة', 'الطلب', 'الإجمالي', 'المدفوع', 'الحالة'],
        rows: db.invoices.map(i => [i.id, i.orderId, (i.total||0).toLocaleString(), (i.paid||0).toLocaleString(), i.status]),
        total: sum.toLocaleString() + ' ر.ي'
      };
    }
    if (key === 'payments') {
      const pList = db.payments || [];
      const sum = pList.reduce((a, b) => a + (b.amount || 0), 0);
      return {
        cols: ['الدفعة', 'الفاتورة', 'الوسيلة', 'المرجع', 'المبلغ'],
        rows: pList.map(p => [p.id, p.invoiceId, p.method, p.ref, (p.amount||0).toLocaleString() + ' ر.ي']),
        total: sum.toLocaleString() + ' ر.ي'
      };
    }
    // التقرير المالي الشامل
    const rev = db.invoices.reduce((a, b) => a + (b.total || 0), 0);
    const paid = db.invoices.reduce((a, b) => a + (b.paid || 0), 0);
    const comm = db.invoices.reduce((a, b) => a + (b.commission || 0), 0);
    const due = Math.max(0, rev - paid);
    return {
      cols: ['البند المالي', 'القيمة', 'ملاحظات'],
      rows: [
        ['إجمالي الفواتير / الإيرادات', rev.toLocaleString() + ' ر.ي', 'مرتبط بقاعدة البيانات'],
        ['المبالغ المحصّلة', paid.toLocaleString() + ' ر.ي', 'المدفوعات المسجلة'],
        ['المبالغ المستحقة المتبقية', due.toLocaleString() + ' ر.ي', 'بانتظار التحصيل'],
        ['عمولات المنصة', comm.toLocaleString() + ' ر.ي', 'صافي العمولة']
      ],
      total: 'صافي التحصيل: ' + paid.toLocaleString() + ' ر.ي'
    };
  }

  window.renderSectionReportView = function (key = 'orders') {
    const db = getDB();
    const def = REPORT_DEFS.find(r => r.key === key) || REPORT_DEFS[0];
    const data = buildReportDataset(db, def.key);
    const company = db.settings?.companyName || 'LOGISTIC PLUS';
    const today = new Date().toLocaleDateString('ar-YE');

    document.getElementById('printTitle').textContent = def.label;
    document.getElementById('printDate').textContent = today;

    document.getElementById('viewContainer').innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title"><i data-lucide="file-spreadsheet"></i> ${def.label}</h3>
            <small style="color:var(--text-muted);">${company} — تاريخ الإصدار: ${today}</small>
          </div>
          <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="window.print()"><i data-lucide="printer"></i> طباعة / حفظ PDF</button>
          </div>
        </div>

        <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <select class="form-control" style="max-width:240px;" onchange="renderSectionReportView(this.value)">
            ${REPORT_DEFS.map(r => `<option value="${r.key}" ${r.key === def.key ? 'selected' : ''}>${r.label}</option>`).join('')}
          </select>
          <input id="repSearch" class="form-control" style="max-width:260px;" placeholder="بحث في التقرير..." oninput="filterReportRows()">
          <input id="repDate" type="date" class="form-control" style="max-width:170px;" onchange="filterReportRows()">
        </div>

        <div class="table-responsive">
          <table>
            <thead><tr>${data.cols.map(col => `<th>${col}</th>`).join('')}</tr></thead>
            <tbody id="repTbody">
              ${data.rows.map(r => `
                <tr data-txt="${r.join(' ').toLowerCase()}">
                  ${r.map(cell => `<td>${cell}</td>`).join('')}
                </tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;font-weight:800;">
          <span>الإجمالي / الملخص:</span>
          <span style="color:var(--primary);">${data.total}</span>
        </div>
      </div>`;
    if (window.lucide) lucide.createIcons();
  };

  window.filterReportRows = function () {
    const q = (document.getElementById('repSearch')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#repTbody tr').forEach(tr => {
      tr.style.display = !q || (tr.dataset.txt || '').includes(q) ? '' : 'none';
    });
  };

  const _repPrevRenderView = renderView;
  renderView = function (view) {
    if (view === 'reports') {
      renderSectionReportView('orders');
      return;
    }
    _repPrevRenderView(view);
  };
})();