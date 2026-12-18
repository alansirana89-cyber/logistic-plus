// =========================================================
// LOGISTIC PLUS - Modules Engine (Full CRUD + LocalStorage)
// =========================================================

function showModal(title, bodyHtml) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalOverlay').classList.add('open');
  if (window.lucide) lucide.createIcons();
}

function genId(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// ---------- 1. الموردون وأصحاب المصانع ----------
function renderSuppliers(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="factory"></i> الموردون وأصحاب المصانع</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openSupplierModal()">+ إضافة مورد</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>المعرف</th><th>اسم المصنع / المورد</th><th>الهاتف</th><th>المدينة</th><th>المنتج الأساسي</th><th class="no-print">إجراء</th></tr>
          ${db.suppliers.map(s => `
            <tr>
              <td><span class="clickable-id" onclick="openGenericDetail('suppliers','${s.id}','تفاصيل المورد')">${s.id}</span></td>
              <td>${s.name}</td><td>${s.phone}</td><td>${s.city}</td><td>${s.product}</td>
              <td class="no-print"><button class="btn btn-danger btn-sm" onclick="deleteItem('suppliers','${s.id}')">حذف</button></td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openSupplierModal() {
  showModal('إضافة مورد / مصنع', `
    <div class="form-group"><label>اسم المورد أو المصنع</label><input id="supName" class="form-control" required></div>
    <div class="form-grid">
      <div class="form-group"><label>الهاتف</label><input id="supPhone" class="form-control" value="77"></div>
      <div class="form-group"><label>المدينة</label><input id="supCity" class="form-control" value="صنعاء"></div>
    </div>
    <div class="form-group"><label>نوع المنتج</label><input id="supProd" class="form-control"></div>
    <button class="btn btn-primary" onclick="saveSupplier()">حفظ المورد</button>`);
}

function saveSupplier() {
  const db = getDB();
  db.suppliers.unshift({
    id: genId('SUP'),
    name: document.getElementById('supName').value.trim() || 'مورد جديد',
    phone: document.getElementById('supPhone').value.trim(),
    city: document.getElementById('supCity').value.trim(),
    product: document.getElementById('supProd').value.trim() || 'عام'
  });
  saveDB(db); closeModal(); navigate('suppliers', false);
}

// ---------- 2. السائقون ----------
function renderDrivers(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="user-check"></i> إدارة السائقين</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openDriverModal()">+ إضافة سائق</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>المعرف</th><th>الاسم</th><th>الهاتف</th><th>رقم الرخصة</th><th>الشاحنة</th><th>الحالة</th><th class="no-print">إجراء</th></tr>
          ${db.drivers.map(d => `
            <tr>
              <td><span class="clickable-id" onclick="openDetail('driver','${d.id}')">${d.id}</span></td>
              <td>${d.name}</td><td>${d.phone}</td><td>${d.license}</td>
              <td><span class="clickable-id" onclick="openDetail('truck','${d.truckId}')">${d.truckId}</span></td>
              <td><span class="badge ${d.status === 'متاح' ? 'badge-success' : 'badge-warning'}">${d.status}</span></td>
              <td class="no-print"><button class="btn btn-danger btn-sm" onclick="deleteItem('drivers','${d.id}')">حذف</button></td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openDriverModal() {
  const db = getDB();
  showModal('إضافة سائق جديد', `
    <div class="form-group"><label>اسم السائق</label><input id="drvName" class="form-control"></div>
    <div class="form-grid">
      <div class="form-group"><label>الهاتف</label><input id="drvPhone" class="form-control" value="77"></div>
      <div class="form-group"><label>رقم الرخصة</label><input id="drvLic" class="form-control" value="YN-"></div>
      <div class="form-group"><label>الشاحنة المسندة</label>
        <select id="drvTruck" class="form-control">${db.trucks.map(t => `<option value="${t.id}">${t.id} - ${t.type}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>الحالة</label>
        <select id="drvStatus" class="form-control"><option>متاح</option><option>في رحلة</option><option>إجازة</option></select>
      </div>
    </div>
    <button class="btn btn-primary" onclick="saveDriver()">حفظ السائق</button>`);
}

function saveDriver() {
  const db = getDB();
  db.drivers.unshift({
    id: genId('DRV'),
    name: document.getElementById('drvName').value.trim() || 'سائق جديد',
    phone: document.getElementById('drvPhone').value.trim(),
    license: document.getElementById('drvLic').value.trim(),
    truckId: document.getElementById('drvTruck').value,
    status: document.getElementById('drvStatus').value
  });
  saveDB(db); closeModal(); navigate('drivers', false);
}

// ---------- 3. الشاحنات ----------
function renderTrucks(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="truck"></i> إدارة الشاحنات</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openTruckModal()">+ إضافة شاحنة</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>المعرف</th><th>النوع</th><th>اللوحة</th><th>الحمولة</th><th>المسار</th><th>الحالة</th><th class="no-print">إجراء</th></tr>
          ${db.trucks.map(t => `
            <tr>
              <td><span class="clickable-id" onclick="openDetail('truck','${t.id}')">${t.id}</span></td>
              <td>${t.type}</td><td>${t.plate}</td><td>${t.capacity}</td><td>${t.route}</td>
              <td><span class="badge ${t.status === 'متاحة' ? 'badge-success' : 'badge-warning'}">${t.status}</span></td>
              <td class="no-print"><button class="btn btn-danger btn-sm" onclick="deleteItem('trucks','${t.id}')">حذف</button></td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openTruckModal() {
  showModal('إضافة شاحنة جديدة', `
    <div class="form-grid">
      <div class="form-group"><label>نوع الشاحنة</label><input id="trkType" class="form-control" value="تريلا مقطورة"></div>
      <div class="form-group"><label>رقم اللوحة</label><input id="trkPlate" class="form-control" placeholder="1-12345 صنعاء"></div>
      <div class="form-group"><label>الحمولة القصوى</label><input id="trkCap" class="form-control" value="25 طن"></div>
      <div class="form-group"><label>المسار المتاح</label><input id="trkRoute" class="form-control" value="صنعاء - عدن"></div>
    </div>
    <button class="btn btn-primary" onclick="saveTruck()">حفظ الشاحنة</button>`);
}

function saveTruck() {
  const db = getDB();
  db.trucks.unshift({
    id: genId('TRK'),
    type: document.getElementById('trkType').value,
    plate: document.getElementById('trkPlate').value || 'بدون لوحة',
    color: 'أبيض',
    capacity: document.getElementById('trkCap').value,
    driverId: db.drivers[0]?.id || '',
    route: document.getElementById('trkRoute').value,
    status: 'متاحة'
  });
  saveDB(db); closeModal(); navigate('trucks', false);
}

// ---------- 4. المستودعات ----------
function renderWarehouses(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="warehouse"></i> إدارة المستودعات</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openWarehouseModal()">+ إضافة مستودع</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>المعرف</th><th>اسم المستودع</th><th>المدينة</th><th>المساحة الكلية</th><th>المتاحة</th><th>السعر / م²</th><th class="no-print">إجراء</th></tr>
          ${db.warehouses.map(w => `
            <tr>
              <td><span class="clickable-id" onclick="openDetail('warehouse','${w.id}')">${w.id}</span></td>
              <td>${w.name}</td><td>${w.city}</td><td>${w.totalArea} م²</td><td>${w.freeArea} م²</td><td>${w.pricePerM2.toLocaleString()} ر.ي</td>
              <td class="no-print"><button class="btn btn-danger btn-sm" onclick="deleteItem('warehouses','${w.id}')">حذف</button></td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openWarehouseModal() {
  showModal('إضافة مستودع جديد', `
    <div class="form-group"><label>اسم المستودع</label><input id="whName" class="form-control"></div>
    <div class="form-grid">
      <div class="form-group"><label>المدينة</label><input id="whCity" class="form-control" value="صنعاء"></div>
      <div class="form-group"><label>المساحة الكلية (م²)</label><input id="whTotal" type="number" class="form-control" value="1000"></div>
      <div class="form-group"><label>المساحة المتاحة (م²)</label><input id="whFree" type="number" class="form-control" value="1000"></div>
      <div class="form-group"><label>سعر المتر شهرياً (ر.ي)</label><input id="whPrice" type="number" class="form-control" value="1500"></div>
    </div>
    <button class="btn btn-primary" onclick="saveWarehouse()">حفظ المستودع</button>`);
}

function saveWarehouse() {
  const db = getDB();
  db.warehouses.unshift({
    id: genId('WH'),
    name: document.getElementById('whName').value || 'مستودع جديد',
    city: document.getElementById('whCity').value,
    totalArea: +document.getElementById('whTotal').value,
    freeArea: +document.getElementById('whFree').value,
    goodsType: 'متعددة',
    pricePerM2: +document.getElementById('whPrice').value,
    status: 'نشط'
  });
  saveDB(db); closeModal(); navigate('warehouses', false);
}

// ---------- 5. تجميع الشحنات (Consolidation) ----------
function renderConsolidation(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <h3 class="card-title" style="margin-bottom:12px;"><i data-lucide="layers"></i> تجميع الشحنات وتقليل التكلفة</h3>
      <p style="color:var(--text-muted);font-size:0.86rem;margin-bottom:16px;">قارن تكلفة الشحن الفردي مقابل الشحن المجمّع على نفس المسار لمعرفة نسبة التوفير المتوقعة.</p>
      <div class="table-responsive">
        <table>
          <tr><th>رقم الطلب</th><th>المسار</th><th>الوزن</th><th>الشحن الفردي</th><th>بعد التجميع (توفير 30%)</th><th>مقدار التوفير</th></tr>
          ${db.orders.map(o => {
            const grouped = Math.round(o.cost * 0.7);
            const save = o.cost - grouped;
            return `<tr>
              <td><span class="clickable-id" onclick="openDetail('order','${o.id}')">${o.id}</span></td>
              <td>${o.from} ← ${o.to}</td><td>${o.weight} طن</td>
              <td>${o.cost.toLocaleString()} ر.ي</td>
              <td><strong style="color:var(--primary);">${grouped.toLocaleString()} ر.ي</strong></td>
              <td><span class="badge badge-success">توفير ${save.toLocaleString()} ر.ي</span></td>
            </tr>`;
          }).join('')}
        </table>
      </div>
    </div>`;
}

// ---------- 6. جدولة الشحنات ----------
function renderSchedule(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="calendar"></i> الجدول الزمني للشحنات</h3>
      <div class="table-responsive">
        <table>
          <tr><th>الشحنة</th><th>الطلب</th><th>المسار</th><th>تاريخ التسليم المتوقع</th><th>المرحلة</th></tr>
          ${db.shipments.map(s => `
            <tr>
              <td><span class="clickable-id" onclick="openDetail('shipment','${s.id}')">${s.id}</span></td>
              <td><span class="clickable-id" onclick="openDetail('order','${s.orderId}')">${s.orderId}</span></td>
              <td>${s.from} ← ${s.to}</td><td>${s.eta}</td>
              <td><span class="badge badge-primary">${TRACKING_STAGES[s.stageIndex]}</span></td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

// ---------- 7. إدارة المخزون ----------
function renderInventory(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="boxes"></i> حركة مخزون المستودعات</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openInventoryModal()">+ تسجيل حركة مخزون</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>رقم الحركة</th><th>المستودع</th><th>الطلب</th><th>الصنف</th><th>الداخل</th><th>الخارج</th><th>المتبقي</th><th>المسؤول</th></tr>
          ${db.inventory.map(i => `
            <tr>
              <td>${i.id}</td>
              <td><span class="clickable-id" onclick="openDetail('warehouse','${i.warehouseId}')">${i.warehouseId}</span></td>
              <td><span class="clickable-id" onclick="openDetail('order','${i.orderId}')">${i.orderId}</span></td>
              <td>${i.item}</td><td>${i.inQty}</td><td>${i.outQty}</td>
              <td><strong>${i.inQty - i.outQty}</strong></td><td>${i.manager}</td>
            </tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openInventoryModal() {
  const db = getDB();
  showModal('تسجيل حركة مخزون', `
    <div class="form-group"><label>اسم الصنف</label><input id="invItem" class="form-control"></div>
    <div class="form-grid">
      <div class="form-group"><label>المستودع</label><select id="invWh" class="form-control">${db.warehouses.map(w => `<option value="${w.id}">${w.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>رقم الطلب</label><select id="invOrd" class="form-control">${db.orders.map(o => `<option value="${o.id}">${o.id}</option>`).join('')}</select></div>
      <div class="form-group"><label>الكمية الداخلة</label><input id="invIn" type="number" class="form-control" value="100"></div>
      <div class="form-group"><label>الكمية الخارجة</label><input id="invOut" type="number" class="form-control" value="0"></div>
    </div>
    <div class="form-group"><label>المسؤول</label><input id="invMgr" class="form-control" value="مسؤول المستودع"></div>
    <button class="btn btn-primary" onclick="saveInventory()">حفظ الحركة</button>`);
}

function saveInventory() {
  const db = getDB();
  db.inventory.unshift({
    id: genId('INV'),
    warehouseId: document.getElementById('invWh').value,
    orderId: document.getElementById('invOrd').value,
    item: document.getElementById('invItem').value || 'بضاعة عامة',
    inQty: +document.getElementById('invIn').value,
    outQty: +document.getElementById('invOut').value,
    date: new Date().toISOString().slice(0,10),
    manager: document.getElementById('invMgr').value
  });
  saveDB(db); closeModal(); navigate('inventory', false);
}

// ---------- 8. إثبات التسليم الإلكتروني (POD) ----------
function renderPOD(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="check-square"></i> إثبات التسليم الإلكتروني</h3>
      <div class="form-grid">
        <div class="form-group"><label>رقم الشحنة</label><select id="podShp" class="form-control">${db.shipments.map(s => `<option value="${s.id}">${s.id}</option>`).join('')}</select></div>
        <div class="form-group"><label>اسم المستلم</label><input id="podName" class="form-control" placeholder="الاسم الرباعي"></div>
        <div class="form-group"><label>حالة البضاعة</label><select id="podState" class="form-control"><option>سليمة بالكامل</option><option>نقص جزئي</option><option>تضرر طفيف</option></select></div>
      </div>
      <div class="form-group"><label>ملاحظات التسليم</label><textarea id="podNotes" class="form-control" rows="2"></textarea></div>
      <button class="btn btn-primary" onclick="confirmPOD()">تأكيد الاستلام الإلكتروني</button>
      <p id="podMsg" style="margin-top:12px;font-weight:700;color:#059669;"></p>
    </div>`;
}

function confirmPOD() {
  const db = getDB();
  const id = document.getElementById('podShp').value;
  const s = db.shipments.find(x => x.id === id);
  if (s) { s.stageIndex = TRACKING_STAGES.length - 1; saveDB(db); }
  document.getElementById('podMsg').textContent = `تم توثيق استلام الشحنة ${id} بنجاح وتحديث حالتها إلى "اكتملت العملية".`;
}

// ---------- 9. تقييم الخدمات ----------
function renderRatings(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="star"></i> تقييم الخدمات والسائقين</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openRatingModal()">+ إضافة تقييم</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>المعرف</th><th>الجهة المقيّمة</th><th>تقييم السائق</th><th>الالتزام بالوقت</th><th>التعليق</th></tr>
          ${db.ratings.map(r => `<tr><td>${r.id}</td><td>${r.target}</td><td>${r.driverScore} / 5</td><td>${r.timeScore} / 5</td><td>${r.comment}</td></tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openRatingModal() {
  const db = getDB();
  showModal('إضافة تقييم خدمة', `
    <div class="form-group"><label>السائق</label><select id="ratTarget" class="form-control">${db.drivers.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}</select></div>
    <div class="form-grid">
      <div class="form-group"><label>تقييم السائق (1-5)</label><input id="ratDrv" type="number" min="1" max="5" value="5" class="form-control"></div>
      <div class="form-group"><label>الالتزام بالوقت (1-5)</label><input id="ratTime" type="number" min="1" max="5" value="5" class="form-control"></div>
    </div>
    <div class="form-group"><label>تعليق</label><textarea id="ratComment" class="form-control"></textarea></div>
    <button class="btn btn-primary" onclick="saveRating()">حفظ التقييم</button>`);
}

function saveRating() {
  const db = getDB();
  db.ratings.unshift({
    id: genId('RAT'),
    target: document.getElementById('ratTarget').value,
    driverScore: +document.getElementById('ratDrv').value,
    timeScore: +document.getElementById('ratTime').value,
    comment: document.getElementById('ratComment').value || 'خدمة جيدة'
  });
  saveDB(db); closeModal(); navigate('ratings', false);
}

// ---------- 10. الدعم الفني والشكاوى ----------
function renderTickets(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="headphones"></i> الدعم الفني والشكاوى</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="openTicketModal()">+ إرسال شكوى / استفسار</button>
      </div>
      <div class="table-responsive">
        <table>
          <tr><th>رقم التذكرة</th><th>المرسل</th><th>العنوان</th><th>النوع</th><th>الحالة</th></tr>
          ${db.tickets.map(t => `<tr><td>${t.id}</td><td>${t.sender}</td><td>${t.subject}</td><td>${t.type}</td><td><span class="badge badge-warning">${t.status}</span></td></tr>`).join('')}
        </table>
      </div>
    </div>`;
}

function openTicketModal() {
  showModal('تقديم شكوى أو استفسار', `
    <div class="form-group"><label>العنوان</label><input id="tckSub" class="form-control"></div>
    <div class="form-group"><label>النوع</label><select id="tckType" class="form-control"><option>استفسار</option><option>تعديل طلب</option><option>شكوى</option></select></div>
    <button class="btn btn-primary" onclick="saveTicket()">إرسال</button>`);
}

function saveTicket() {
  const db = getDB();
  db.tickets.unshift({
    id: genId('TCK'),
    sender: session.name,
    subject: document.getElementById('tckSub').value || 'استفسار عام',
    type: document.getElementById('tckType').value,
    status: 'مفتوحة',
    reply: ''
  });
  saveDB(db); closeModal(); navigate('tickets', false);
}

// ---------- 11. التقارير الرسمية ----------
function renderReports(c) {
  const db = getDB();
  const totalOrders = db.orders.reduce((a, b) => a + b.cost, 0);
  const totalPaid = db.invoices.reduce((a, b) => a + b.paid, 0);
  const totalComm = db.invoices.reduce((a, b) => a + b.commission, 0);
  c.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="bar-chart-3"></i> التقارير الشاملة (جاهزة للطباعة A4)</h3>
        <button class="btn btn-primary btn-sm no-print" onclick="window.print()"><i data-lucide="printer"></i> طباعة التقرير بالشعار</button>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div><div class="stat-label">إجمالي قيمة الطلبات</div><div class="stat-value">${totalOrders.toLocaleString()} ر.ي</div></div></div>
        <div class="stat-card"><div><div class="stat-label">إجمالي المحصّل</div><div class="stat-value">${totalPaid.toLocaleString()} ر.ي</div></div></div>
        <div class="stat-card"><div><div class="stat-label">صافي عمولة المنصة</div><div class="stat-value">${totalComm.toLocaleString()} ر.ي</div></div></div>
      </div>
      <p style="font-size:0.86rem;color:var(--text-muted);">عند الضغط على "طباعة التقرير بالشعار"، يظهر شعار <code>assets/logo.png</code> في رأس الصفحة بتنسيق A4 الرسمي مع إخفاء جميع القوائم والأزرار.</p>
    </div>`;
}

// ---------- 12. الإعدادات ----------
function renderSettings(c) {
  const db = getDB();
  c.innerHTML = `
    <div class="card">
      <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="settings"></i> إعدادات المنصة والأسعار</h3>
      <div class="form-grid">
        <div class="form-group"><label>سعر الكيلومتر (ر.ي)</label><input id="setKm" type="number" class="form-control" value="${db.rates.basePerKm}"></div>
        <div class="form-group"><label>سعر الطن (ر.ي)</label><input id="setTon" type="number" class="form-control" value="${db.rates.perTon}"></div>
        <div class="form-group"><label>نسبة عمولة المنصة (%)</label><input id="setCom" type="number" class="form-control" value="${db.rates.commissionPct}"></div>
      </div>
      <button class="btn btn-primary" onclick="saveSettings()">حفظ الإعدادات</button>
      <p id="setMsg" style="margin-top:10px;color:#059669;font-weight:700;"></p>
    </div>`;
}

function saveSettings() {
  const db = getDB();
  db.rates.basePerKm = +document.getElementById('setKm').value;
  db.rates.perTon = +document.getElementById('setTon').value;
  db.rates.commissionPct = +document.getElementById('setCom').value;
  saveDB(db);
  document.getElementById('setMsg').textContent = 'تم حفظ إعدادات التسعير بنجاح.';
}

function openGenericDetail(collection, id, title) {
  const db = getDB();
  const r = db[collection].find(x => x.id === id);
  document.getElementById('viewContainer').innerHTML = `
    <button class="btn btn-outline btn-sm no-print" onclick="goBack()" style="margin-bottom:14px;"><i data-lucide="arrow-right"></i> رجوع</button>
    <div class="card">
      <h3 class="card-title">${title}: ${id}</h3>
      <pre style="margin-top:12px;font-family:inherit;background:var(--bg-input);padding:14px;border-radius:10px;">${JSON.stringify(r, null, 2)}</pre>
    </div>`;
  lucide.createIcons();
}

// ربط تلقائي بدالة renderView الموجودة في app.js
const _baseRenderView = renderView;
renderView = function(view) {
  const c = document.getElementById('viewContainer');
  const handlers = {
    suppliers: renderSuppliers,
    drivers: renderDrivers,
    trucks: renderTrucks,
    warehouses: renderWarehouses,
    consolidation: renderConsolidation,
    schedule: renderSchedule,
    inventory: renderInventory,
    pod: renderPOD,
    ratings: renderRatings,
    tickets: renderTickets,
    reports: renderReports,
    settings: renderSettings
  };
  if (handlers[view]) handlers[view](c);
  else _baseRenderView(view);
};