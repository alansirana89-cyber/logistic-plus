const TRACKING_STAGES = [
  'تم إنشاء الطلب', 'بانتظار مراجعة الإدارة', 'تم اعتماد الطلب', 'تم تحديد مزود الخدمة',
  'تم تحديد موعد التحميل', 'تم تحميل البضاعة', 'الشحنة في الطريق', 'وصلت إلى الوجهة',
  'تم التسليم', 'اكتملت العملية'
];

const defaultDB = {
  customers: [
    { id: 'CUS-101', name: 'مؤسسة الحميري للتجارة', phone: '777123456', city: 'صنعاء - السبعين', type: 'تاجر جملة', status: 'نشط' },
    { id: 'CUS-102', name: 'شركة سبأ للاستيراد', phone: '771987654', city: 'عدن - كريتر', type: 'مستورد', status: 'نشط' }
  ],
  merchants: [
    { id: 'MER-201', name: 'مجموعة هائل التجارية', phone: '733555444', city: 'تعز', activity: 'مواد غذائية', status: 'معتمد' }
  ],
  suppliers: [
    { id: 'SUP-301', name: 'مصنع الأمل للبلاستيك', phone: '770111222', city: 'صنعاء - دار سلم', product: 'عبوات ومواد تغليف' }
  ],
  drivers: [
    { id: 'DRV-401', name: 'أحمد محمد الصالحي', phone: '774333222', license: 'YN-8841', truckId: 'TRK-501', status: 'متاح' },
    { id: 'DRV-402', name: 'خالد علي اليافعي', phone: '711222333', license: 'YN-7730', truckId: 'TRK-502', status: 'في رحلة' }
  ],
  trucks: [
    { id: 'TRK-501', type: 'تريلا مقطورة', plate: '1-44582 صنعاء', color: 'أبيض', capacity: '30 طن', driverId: 'DRV-401', route: 'صنعاء - عدن', status: 'متاحة' },
    { id: 'TRK-502', type: 'دينا مبردة', plate: '2-99104 صنعاء', color: 'فضي', capacity: '10 طن', driverId: 'DRV-402', route: 'صنعاء - الحديدة', status: 'مشغولة' }
  ],
  warehouses: [
    { id: 'WH-601', name: 'مستودع السبعين المركزي', city: 'صنعاء', totalArea: 2000, freeArea: 850, goodsType: 'جافة وغذائية', pricePerM2: 1500, status: 'نشط' }
  ],
  orders: [
    { id: 'ORD-1001', customerId: 'CUS-101', merchantId: 'MER-201', goods: 'مواد غذائية معلبة', weight: 12, volume: 18, from: 'الحديدة', to: 'صنعاء', date: '2026-12-20', cost: 450000, status: 'معتمد' },
    { id: 'ORD-1002', customerId: 'CUS-102', merchantId: 'MER-201', goods: 'أجهزة كهربائية', weight: 6, volume: 10, from: 'عدن', to: 'صنعاء', date: '2026-12-22', cost: 320000, status: 'قيد المراجعة' }
  ],
  shipments: [
    { id: 'SHP-2001', orderId: 'ORD-1001', driverId: 'DRV-401', truckId: 'TRK-501', warehouseId: 'WH-601', from: 'الحديدة', to: 'صنعاء', stageIndex: 6, eta: '2026-12-21', cost: 450000 }
  ],
  quotes: [
    { id: 'QUT-3001', orderId: 'ORD-1002', provider: 'مؤسسة النقل الحديث', price: 310000, truckType: 'دينا', duration: '18 ساعة', rating: 4.8, status: 'معلق' },
    { id: 'QUT-3002', orderId: 'ORD-1002', provider: 'أسطول اليمن السريع', price: 345000, truckType: 'شاحنة مغلقة', duration: '14 ساعة', rating: 4.9, status: 'معلق' }
  ],
  inventory: [
    { id: 'INV-4001', warehouseId: 'WH-601', orderId: 'ORD-1001', item: 'كراتين مواد غذائية', inQty: 500, outQty: 120, date: '2026-12-18', manager: 'سالم عبدالله' }
  ],
  invoices: [
    { id: 'INV-5001', orderId: 'ORD-1001', customerId: 'CUS-101', transportCost: 450000, storageCost: 30000, commission: 24000, discount: 0, total: 480000, paid: 300000, method: 'محفظة جيب', ref: 'JW-882910', status: 'مدفوعة جزئياً', date: '2026-12-18' }
  ],
  tickets: [
    { id: 'TCK-6001', sender: 'مؤسسة الحميري للتجارة', subject: 'تعديل موعد التسليم', type: 'تعديل طلب', status: 'مفتوحة', reply: '' }
  ],
  ratings: [
    { id: 'RAT-7001', target: 'DRV-401', driverScore: 5, timeScore: 5, comment: 'التزام ممتاز بالموعد وتعامل راقٍ.' }
  ],
  rates: { basePerKm: 180, perTon: 12000, commissionPct: 5 }
};

function getDB() {
  const saved = localStorage.getItem('lp_database');
  if (!saved) { localStorage.setItem('lp_database', JSON.stringify(defaultDB)); return defaultDB; }
  return JSON.parse(saved);
}
function saveDB(db) { localStorage.setItem('lp_database', JSON.stringify(db)); }