# لوحة الفروع داخل أودو (rasees.info/branches)

الصفحة تعمل داخل أودو Community 20 (db Live) بدون سيرفر إضافي:
- `ir.ui.view` key `rasees_branches.page` (arch في page-arch.xml) + `website.page` url `/branches` (visibility: connected).
- CSS و JS مرفوعة كمرفقات عامة `rasees_branches.css` / `rasees_branches.js` (مصدرها public/assets/app.css و odoo/branches.js).
- البيانات تُقرأ بجلسة المستخدم نفسه عبر `/web/dataset/call_kw`، والاعتماد يكتب خانة المعتمد مباشرة، وقاعدة الأتمتة 1 تتحقق من الصلاحية وتسجل الاسم.
- الدور يُحدد من حقول المعتمدين في مشروع 22 (x_br_approver_ceo/sales/fin).
- الأتمتة 4 + الإجراء 548 (create_branch_action.py): لما يصير الموقع «معتمد» أو «معتمد بشرط التفاوض» يُنسخ القالب 23 لمشروع تشغيل فرع، بمواعيد الخطوات من اليوم، ومربوط بالموقع في x_br_source_task.

النسخة PHP في public/ و app/ بديل للنشر على سيرفر مستقل إذا احتجناه.
