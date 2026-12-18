// =========================================================
// LOGISTIC PLUS - Clean Universal CRUD Patch (No Duplicates)
// =========================================================

(function () {
  const COLLECTION_META = {
    customers:  { title: 'عميل', idPrefix: 'CUS', fields: [
      { k: 'name', l: 'الاسم' }, { k: 'phone', l: 'الهاتف' }, { k: 'city', l: 'المدينة' },
      { k: 'type', l: 'النوع' }, { k: 'status', l: 'الحالة' }
    ]},
    merchants:  { title: 'تاجر', idPrefix: 'MER', fields: [
      { k: 'name', l: 'اسم التاجر' }, { k: 'phone', l: 'الهاتف' }, { k: 'city', l: 'المدينة' },
      { k: 'activity', l: 'النشاط' }, { k: 'status', l: 'الحالة' }
    ]},
    suppliers:  { title: 'مورد', idPrefix: 'SUP', fields: [
      { k: 'name', l: 'اسم المورد' }, { k: 'phone', l: 'الهاتف' }, { k: 'city', l: 'المدينة' },
      { k: 'product', l: 'المنتج' }
    ]},
    factories:  { title: 'مصنع', idPrefix: 'FAC', fields: [
      { k: 'name', l: 'اسم المصنع' }, { k: 'phone', l: 'الهاتف' }, { k: 'city', l: 'المحافظة' },
      { k: 'district', l: 'المديرية' }, { k: 'product', l: 'المنتج' }, { k: 'status', l: 'الحالة' }
    ]},
    drivers:    { title: 'سائق', idPrefix: 'DRV', fields: [
      { k: 'name', l: 'اسم السائق' }, { k: 'phone', l: 'الهاتف' }, { k: 'license', l: 'رقم الرخصة' },
      { k: 'truckId', l: 'معرّف الشاحنة' }, { k: 'status', l: 'الحالة' }
    ]},
    trucks:     { title: 'شاحنة', idPrefix: 'TRK', fields: [
      { k: 'type', l: 'النوع' }, { k: 'plate', l: 'رقم اللوحة' }, { k: 'capacity', l: 'الحمولة' },
      { k: 'route', l: 'المسار' }, { k: 'status', l: 'الحالة' }
    ]},
    warehouses: { title: 'مستودع', idPrefix: 'WHS', fields: [
      { k: 'name', l: 'اسم المستودع' }, { k: 'city', l: 'المدينة' },
      { k: 'totalArea', l: 'المساحة الكلية', t: 'number' }, { k: 'freeArea', l: 'المساحة المتاحة', t: 'number' },
      { k: 'pricePerM2', l: 'السعر/م²', t: 'number' }, { k: 'status', l: 'الحالة' }
    ]},
    orders:     { title: 'طلب', idPrefix: 'ORD', fields: [
      { k: 'customerId', l: 'معرّف العميل' }, { k: 'goods', l: 'البضاعة' },
      { k: 'weight', l: 'الوزن (طن)', t: 'number' }, { k: 'from', l: 'من' }, { k: 'to', l: 'إلى' },
      { k: 'cost', l: 'التكلفة (ر.ي)', t: 'number' }, { k: 'status', l: 'الحالة' }
    ]},
    shipments:  { title: 'شحنة', idPrefix: 'SHP', fields: [
      { k: 'orderId', l: 'رقم الطلب' }, { k: 'driverId', l: 'السائق' }, { k: 'truckId', l: 'الشاحنة' },
      { k: 'from', l: 'من' }, { k: 'to', l: 'إلى' }, { k: 'stageIndex', l: 'المرحلة (0-6)', t: 'number' }
    ]},
   
    invoices:   { title: 'فاتورة', idPrefix: 'INV', fields: [
      { k: 'orderId', l: 'رقم الطلب' }, { k: 'transportCost', l: 'تكلفة النقل', t: 'number' },
      { k: 'storageCost', l: 'تكلفة التخزين', t: 'number' }, { k: 'commission', l: 'العمولة', t: 'number' },
      { k: 'discount', l: 'الخصم', t: 'number' }, { k: 'paid', l: 'المدفوع', t: 'number' },
      { k: 'method', l: 'وسيلة الدفع' }, { k: 'status', l: 'الحالة' }
    ]},
   
  };

  const VIEW_TO_COLLECTION = {
    customers: 'customers', merchants: 'merchants', suppliers: 'suppliers',
    factories: 'factories', drivers: 'drivers', trucks: 'trucks',
    warehouses: 'warehouses', orders: 'orders', shipments: 'shipments',
    inventory: 'inventory', invoices: 'invoices', payments: 'payments'
  };

  function ensureStoreArrays(db) {
    ['merchants', 'factories', 'inventory', 'payments', 'consolidations'].forEach(k => {
      if (!Array.isArray(db[k])) db[k] = [];
    });
    return db;
  }

  function extractIdFromRow(tr) {
    const clickable = tr.querySelector('.clickable-id');
    if (clickable) return clickable.textContent.trim();
    const firstCell = tr.querySelector('td');
    return firstCell ? firstCell.textContent.trim() : '';
  }

  function resolveCollectionForRow(view, id) {
    if (view === 'customers') {
      const db = ensureStoreArrays(getDB());
      return db.merchants.some(m => m.id === id) ? 'merchants' : 'customers';
    }
    return VIEW_TO_COLLECTION[view] || null;
  }

  window.patchOpenAdd = function (collection) {
    const meta = COLLECTION_META[collection];
    if (!meta) return;
    if (collection === 'orders' && typeof openAddOrderModal === 'function') return openAddOrderModal();
    if (collection === 'invoices' && typeof openAddInvoiceModal === 'function') return openAddInvoiceModal();
    if (collection === 'payments' && typeof openAddPaymentModal === 'function') return openAddPaymentModal();
    if (collection === 'factories' && typeof openFactoryModal === 'function') return openFactoryModal();
    if (collection === 'customers' && typeof openAddPartyModal === 'function') return openAddPartyModal('customer');
    if (collection === 'merchants' && typeof openAddPartyModal === 'function') return openAddPartyModal('merchant');

    showModal(`إضافة ${meta.title} جديد`, `
      <div class="form-grid">
        ${meta.fields.map(f => `
          <div class="form-group">
            <label>${f.l}</label>
            <input id="add_${f.k}" type="${f.t || 'text'}" class="form-control" value="${f.t === 'number' ? 0 : ''}">
          </div>`).join('')}
      </div>
      <button class="btn btn-primary" onclick="patchSaveAdd('${collection}')">حفظ</button>
    `);
  };

  window.patchSaveAdd = function (collection) {
    const meta = COLLECTION_META[collection];
    const db = ensureStoreArrays(getDB());
    const rec = { id: `${meta.idPrefix}-${Math.floor(1000 + Math.random() * 9000)}` };
    meta.fields.forEach(f => {
      const el = document.getElementById('add_' + f.k);
      rec[f.k] = f.t === 'number' ? Number(el?.value || 0) : (el?.value || '').trim();
    });
    if (collection === 'invoices') {
      rec.total = Math.max(0, (rec.transportCost || 0) + (rec.storageCost || 0) + (rec.commission || 0) - (rec.discount || 0));
      rec.date = new Date().toISOString().slice(0, 10);
    }
    if (collection === 'payments') rec.date = new Date().toISOString().slice(0, 10);
    db[collection].unshift(rec);
    saveDB(db);
    closeModal();
    if (typeof notifyToast === 'function') notifyToast(`تمت إضافة ${meta.title} ${rec.id}.`);
    renderView(currentView);
  };

  window.patchOpenEdit = function (collection, id) {
    const meta = COLLECTION_META[collection];
    const db = ensureStoreArrays(getDB());
    const item = (db[collection] || []).find(x => x.id === id);
    if (!meta || !item) return;

    showModal(`تعديل ${meta.title} (${id})`, `
      <div class="form-grid">
        ${meta.fields.map(f => `
          <div class="form-group">
            <label>${f.l}</label>
            <input id="ed_${f.k}" type="${f.t || 'text'}" class="form-control" value="${item[f.k] ?? ''}">
          </div>`).join('')}
      </div>
      <button class="btn btn-primary" onclick="patchSaveEdit('${collection}','${id}')">حفظ التعديلات</button>
    `);
  };

  window.patchSaveEdit = function (collection, id) {
    const meta = COLLECTION_META[collection];
    const db = ensureStoreArrays(getDB());
    const idx = (db[collection] || []).findIndex(x => x.id === id);
    if (!meta || idx === -1) return;

    meta.fields.forEach(f => {
      const el = document.getElementById('ed_' + f.k);
      db[collection][idx][f.k] = f.t === 'number' ? Number(el?.value || 0) : (el?.value || '').trim();
    });
    if (collection === 'invoices') {
      const inv = db[collection][idx];
      inv.total = Math.max(0, (inv.transportCost || 0) + (inv.storageCost || 0) + (inv.commission || 0) - (inv.discount || 0));
    }
    saveDB(db);
    closeModal();
    if (typeof notifyToast === 'function') notifyToast(`تم تحديث ${meta.title} ${id}.`);
    renderView(currentView);
  };

  window.patchDelete = function (collection, id) {
    const meta = COLLECTION_META[collection];
    if (!confirm(`هل أنت متأكد من حذف ${meta?.title || 'السجل'} ${id}؟`)) return;
    const db = ensureStoreArrays(getDB());
    db[collection] = (db[collection] || []).filter(x => x.id !== id);
    saveDB(db);
    if (typeof notifyToast === 'function') notifyToast(`تم حذف ${id}.`, 'warning');
    renderView(currentView);
  };

  function cleanDuplicateAddButtons(header) {
    if (!header) return;
    const seen = new Set();
    header.querySelectorAll('button').forEach(btn => {
      const txt = btn.textContent.replace(/\s+/g, ' ').trim();
      if (!txt.includes('إضافة')) return;
      if (seen.has(txt)) {
        btn.remove();
      } else {
        seen.add(txt);
      }
    });
  }

  function normalizeTableActions(table, view) {
    const headerRow = table.querySelector('thead tr') || table.querySelector('tr');
    if (!headerRow) return;

    const actionIndexes = [];
    Array.from(headerRow.children).forEach((th, idx) => {
      if (th.textContent.includes('إجراء')) actionIndexes.push(idx);
    });

    if (actionIndexes.length > 1) {
      actionIndexes.slice(1).reverse().forEach(idx => headerRow.children[idx]?.remove());
    } else if (actionIndexes.length === 0) {
      const th = document.createElement('th');
      th.className = 'no-print';
      th.textContent = 'الإجراءات';
      headerRow.appendChild(th);
    }

    const bodyRows = table.querySelectorAll('tbody tr').length
      ? Array.from(table.querySelectorAll('tbody tr'))
      : Array.from(table.querySelectorAll('tr')).slice(1);

    const keepIdx = actionIndexes.length ? actionIndexes[0] : headerRow.children.length - 1;

    bodyRows.forEach(tr => {
      const cells = Array.from(tr.children);
      if (cells.length > headerRow.children.length) {
        cells.slice(headerRow.children.length).forEach(td => td.remove());
      }

      const id = extractIdFromRow(tr);
      const targetCol = id ? resolveCollectionForRow(view, id) : null;
      if (!targetCol) return;

      let actionTd = tr.children[keepIdx];
      if (!actionTd) {
        actionTd = document.createElement('td');
        actionTd.className = 'no-print';
        tr.appendChild(actionTd);
      }

      actionTd.style.cssText = 'display:flex;gap:6px;align-items:center;white-space:nowrap;';
      actionTd.innerHTML = '';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-outline btn-sm';
      editBtn.title = 'تعديل';
      editBtn.innerHTML = `<i data-lucide="pencil" style="width:14px;height:14px;"></i>`;
      editBtn.onclick = () => patchOpenEdit(targetCol, id);

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.title = 'حذف';
      delBtn.innerHTML = `<i data-lucide="trash-2" style="width:14px;height:14px;"></i>`;
      delBtn.onclick = () => patchDelete(targetCol, id);

      actionTd.append(editBtn, delBtn);
    });
  }

  function injectCrudIntoCurrentView() {
    const col = VIEW_TO_COLLECTION[currentView];
    if (!col) return;

    const container = document.getElementById('viewContainer');
    if (!container) return;

    const header = container.querySelector('.card-header');
    if (header) {
      let actionsWrap = header.querySelector('.no-print');
      if (!actionsWrap) {
        actionsWrap = document.createElement('div');
        actionsWrap.className = 'no-print';
        actionsWrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
        header.appendChild(actionsWrap);
      }

      if (col === 'customers') {
        if (!actionsWrap.textContent.includes('إضافة عميل')) {
          const b1 = document.createElement('button');
          b1.className = 'btn btn-primary btn-sm';
          b1.textContent = '+ إضافة عميل';
          b1.onclick = () => patchOpenAdd('customers');
          actionsWrap.prepend(b1);
        }
        if (!actionsWrap.textContent.includes('إضافة تاجر')) {
          const b2 = document.createElement('button');
          b2.className = 'btn btn-accent btn-sm';
          b2.textContent = '+ إضافة تاجر';
          b2.onclick = () => patchOpenAdd('merchants');
          actionsWrap.prepend(b2);
        }
      } else if (!actionsWrap.textContent.includes('إضافة')) {
        const meta = COLLECTION_META[col];
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary btn-sm';
        btn.textContent = `+ إضافة ${meta.title}`;
        btn.onclick = () => patchOpenAdd(col);
        actionsWrap.prepend(btn);
      }

      cleanDuplicateAddButtons(actionsWrap);
    }

    container.querySelectorAll('table').forEach(table => normalizeTableActions(table, currentView));
    if (window.lucide) lucide.createIcons();
  }

  const _prevRenderView = typeof renderView === 'function' ? renderView : null;
  if (_prevRenderView) {
    renderView = function (view) {
      _prevRenderView(view);
      setTimeout(injectCrudIntoCurrentView, 0);
    };
  }

  setTimeout(injectCrudIntoCurrentView, 50);
})();