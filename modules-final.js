// =========================================================
// LOGISTIC PLUS - Final Patch (Edit, Quotes, POD Photo, Invoice Detail)
// =========================================================

// 1. تعديل مباشر لأي سجل في أي مجموعة
function openEditModal(collection, id) {
  const db = getDB();
  const item = (db[collection] || []).find(x => x.id === id);
  if (!item) return;

  if (collection === 'customers') {
    showModal(`تعديل العميل ${id}`, `
      <div class="form-group"><label>الاسم</label><input id="edName" class="form-control" value="${item.name}"></div>
      <div class="form-grid">
        <div class="form-group"><label>الهاتف</label><input id="edPhone" class="form-control" value="${item.phone}"></div>
        <div class="form-group"><label>المدينة</label><input id="edCity" class="form-control" value="${item.city}"></div>
      </div>
      <div class="form-group"><label>الحالة</label><select id="edStatus" class="form-control"><option ${item.status==='نشط'?'selected':''}>نشط</option><option ${item.status==='معلق'?'selected':''}>معلق</option></select></div>
      <button class="btn btn-primary" onclick="saveEdit('customers','${id}',{name:edName.value,phone:edPhone.value,city:edCity.value,status:edStatus.value})">حفظ التعديلات</button>`);
  } else if (collection === 'orders') {
    showModal(`تعديل الطلب ${id}`, `
      <div class="form-group"><label>البضاعة</label><input id="edGoods" class="form-control" value="${item.goods}"></div>
      <div class="form-grid">
        <div class="form-group"><label>التكلفة (ر.ي)</label><input id="edCost" type="number" class="form-control" value="${item.cost}"></div>
        <div class="form-group"><label>الحالة</label><select id="edStatus" class="form-control"><option ${item.status==='قيد المراجعة'?'selected':''}>قيد المراجعة</option><option ${item.status==='معتمد'?'selected':''}>معتمد</option><option ${item.status==='مكتمل'?'selected':''}>مكتمل</option></select></div>
      </div>
      <button class="btn btn-primary" onclick="saveEdit('orders','${id}',{goods:edGoods.value,cost:+edCost.value,status:edStatus.value})">حفظ التعديلات</button>`);
  } else if (collection === 'trucks') {
    showModal(`تعديل الشاحنة ${id}`, `
      <div class="form-grid">
        <div class="form-group"><label>رقم اللوحة</label><input id="edPlate" class="form-control" value="${item.plate}"></div>
        <div class="form-group"><label>المسار</label><input id="edRoute" class="form-control" value="${item.route}"></div>
        <div class="form-group"><label>الحالة</label><select id="edStatus" class="form-control"><option ${item.status==='متاحة'?'selected':''}>متاحة</option><option ${item.status==='مشغولة'?'selected':''}>مشغولة</option></select></div>
      </div>
      <button class="btn btn-primary" onclick="saveEdit('trucks','${id}',{plate:edPlate.value,route:edRoute.value,status:edStatus.value})">حفظ التعديلات</button>`);
  } else if (collection === 'invoices') {
    showModal(`تحديث دفع الفاتورة ${id}`, `
      <div class="form-grid">
        <div class="form-group"><label>المبلغ المدفوع (ر.ي)</label><input id="edPaid" type="number" class="form-control" value="${item.paid}"></div>
        <div class="form-group"><label>حالة الدفع</label><select id="edStatus" class="form-control"><option ${item.status==='مدفوعة بالكامل'?'selected':''}>مدفوعة بالكامل</option><option ${item.status==='مدفوعة جزئياً'?'selected':''}>مدفوعة جزئياً</option><option ${item.status==='بانتظار الاعتماد'?'selected':''}>بانتظار الاعتماد</option></select></div>
      </div>
      <button class="btn btn-primary" onclick="saveEdit('invoices','${id}',{paid:+edPaid.value,status:edStatus.value})">حفظ التحديث</button>`);
  }
}

function saveEdit(collection, id, patch) {
  const db = getDB();
  const idx = (db[collection] || []).findIndex(x => x.id === id);
  if (idx === -1) return;
  db[collection][idx] = { ...db[collection][idx], ...patch };
  saveDB(db);
  closeModal();
  renderView(currentView);
  lucide.createIcons();
}

// 2. قبول أو رفض عروض الأسعار وتحديث الطلب
function decideQuote(quoteId, decision) {
  const db = getDB();
  const q = db.quotes.find(x => x.id === quoteId);
  if (!q) return;
  q.status = decision === 'accept' ? 'مقبول' : 'مرفوض';
  if (decision === 'accept') {
    const ord = db.orders.find(o => o.id === q.orderId);
    if (ord) { ord.status = 'معتمد'; ord.cost = q.price; }
  }
  saveDB(db);
  renderView('quotes');
  lucide.createIcons();
}

// 3. رفع صورة إثبات التسليم وحفظها كـ Base64 في LocalStorage
function handlePodPhotoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    window._podPhotoBase64 = reader.result;
    const prev = document.getElementById('podPreview');
    if (prev) { prev.src = reader.result; prev.style.display = 'block'; }
  };
  reader.readAsDataURL(file);
}

// 4. صفحة تفاصيل الفاتورة المنسقة + أزرار العروض في جدول المقارنة
const _origOpenDetail = openDetail;
openDetail = function(type, id) {
  if (type === 'invoice') {
    const db = getDB();
    const inv = db.invoices.find(x => x.id === id);
    if (!inv) return;
    const remaining = Math.max(0, inv.total - inv.paid);
    document.getElementById('viewContainer').innerHTML = `
      <button class="btn btn-outline btn-sm no-print" onclick="goBack()" style="margin-bottom:14px;"><i data-lucide="arrow-right"></i> رجوع</button>
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">فاتورة إلكترونية: ${inv.id}</h3>
            <small style="color:var(--text-muted);">تاريخ الإصدار: ${inv.date}</small>
          </div>
          <div class="no-print" style="display:flex;gap:8px;">
            <button class="btn btn-outline btn-sm" onclick="openEditModal('invoices','${inv.id}')">تحديث الدفع</button>
            <button class="btn btn-primary btn-sm" onclick="window.print()">طباعة الفاتورة</button>
          </div>
        </div>
        <p><strong>الطلب:</strong> <span class="clickable-id" onclick="openDetail('order','${inv.orderId}')">${inv.orderId}</span> | <strong>العميل:</strong> <span class="clickable-id" onclick="openDetail('customer','${inv.customerId}')">${inv.customerId}</span></p>
        <div class="table-responsive" style="margin-top:14px;">
          <table>
            <tr><th>تكلفة النقل</th><th>تكلفة التخزين</th><th>عمولة المنصة</th><th>الخصومات</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th></tr>
            <tr>
              <td>${inv.transportCost.toLocaleString()} ر.ي</td>
              <td>${inv.storageCost.toLocaleString()} ر.ي</td>
              <td>${inv.commission.toLocaleString()} ر.ي</td>
              <td>${inv.discount.toLocaleString()} ر.ي</td>
              <td><strong>${inv.total.toLocaleString()} ر.ي</strong></td>
              <td style="color:#059669;font-weight:700;">${inv.paid.toLocaleString()} ر.ي</td>
              <td style="color:var(--accent);font-weight:700;">${remaining.toLocaleString()} ر.ي</td>
            </tr>
          </table>
        </div>
        <p style="margin-top:12px;"><strong>وسيلة الدفع:</strong> ${inv.method} — <strong>مرجع:</strong> ${inv.ref} — <span class="badge badge-primary">${inv.status}</span></p>
      </div>`;
    lucide.createIcons();
    return;
  }
  _origOpenDetail(type, id);
};

// 5. ترقية عرض الفواتير والعروض وإضافة حقل رفع الصورة لإثبات التسليم
const _origRenderView = renderView;
renderView = function(view) {
  _origRenderView(view);
  const db = getDB();
  const c = document.getElementById('viewContainer');

  if (view === 'invoices' || view === 'payments') {
    c.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="file-text"></i> الفواتير والمدفوعات</h3>
          <button class="btn btn-outline btn-sm no-print" onclick="window.print()">طباعة A4</button>
        </div>
        <div class="table-responsive">
          <table>
            <tr><th>الفاتورة</th><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>المدفوع</th><th>الحالة</th><th class="no-print">إجراء</th></tr>
            ${db.invoices.map(i => `
              <tr>
                <td><span class="clickable-id" onclick="openDetail('invoice','${i.id}')">${i.id}</span></td>
                <td><span class="clickable-id" onclick="openDetail('order','${i.orderId}')">${i.orderId}</span></td>
                <td><span class="clickable-id" onclick="openDetail('customer','${i.customerId}')">${i.customerId}</span></td>
                <td>${i.total.toLocaleString()} ر.ي</td><td>${i.paid.toLocaleString()} ر.ي</td>
                <td><span class="badge badge-warning">${i.status}</span></td>
                <td class="no-print"><button class="btn btn-outline btn-sm" onclick="openEditModal('invoices','${i.id}')">تعديل</button></td>
              </tr>`).join('')}
          </table>
        </div>
      </div>`;
  } else if (view === 'quotes') {
    c.innerHTML = `
      <div class="card">
        <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="scale"></i> مقارنة عروض الأسعار</h3>
        <div class="table-responsive">
          <table>
            <tr><th>العرض</th><th>الطلب</th><th>المزود</th><th>السعر</th><th>المدة</th><th>الحالة</th><th class="no-print">قرار</th></tr>
            ${db.quotes.map(q => `
              <tr>
                <td>${q.id}</td>
                <td><span class="clickable-id" onclick="openDetail('order','${q.orderId}')">${q.orderId}</span></td>
                <td>${q.provider}</td><td>${q.price.toLocaleString()} ر.ي</td><td>${q.duration}</td>
                <td><span class="badge ${q.status==='مقبول'?'badge-success':q.status==='مرفوض'?'badge-warning':'badge-primary'}">${q.status}</span></td>
                <td class="no-print" style="display:flex;gap:6px;">
                  <button class="btn btn-primary btn-sm" onclick="decideQuote('${q.id}','accept')">قبول</button>
                  <button class="btn btn-outline btn-sm" onclick="decideQuote('${q.id}','reject')">رفض</button>
                </td>
              </tr>`).join('')}
          </table>
        </div>
      </div>`;
  } else if (view === 'pod') {
    const extra = document.createElement('div');
    extra.className = 'card';
    extra.innerHTML = `
      <h4 class="card-title" style="margin-bottom:10px;">إرفاق صورة إثبات الاستلام</h4>
      <input type="file" accept="image/*" class="form-control" onchange="handlePodPhotoUpload(this)">
      <img id="podPreview" alt="معاينة الإثبات" style="display:none;max-width:260px;margin-top:12px;border-radius:12px;border:1px solid var(--border-color);">`;
    c.appendChild(extra);
  }
  lucide.createIcons();
};