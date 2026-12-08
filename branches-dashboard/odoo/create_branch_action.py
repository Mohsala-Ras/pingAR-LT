CODE = r'''
# ينشئ مشروع «تشغيل فرع» من القالب 23 لما يصير الموقع معتمد، مرة وحدة لكل موقع
P = env['project.project'].sudo()
tpl = P.browse(23)
for rec in records:
    if rec.stage_id.id not in (3359, 3360) and not env.context.get('rasees_force'):
        continue
    if P.with_context(active_test=False).search_count([('x_br_source_task', '=', rec.id)]):
        continue
    name = 'فرع %s: %s' % (rec.x_br_city or '', rec.x_br_site or rec.name)
    new = tpl.copy({'name': name, 'is_template': False, 'x_br_source_task': rec.id})
    d = datetime.datetime.combine(datetime.date.today(), datetime.time(12, 0))
    for t in new.task_ids.filtered(lambda t: t.x_br_step).sorted(lambda t: (t.sequence, t.id)):
        d = d + datetime.timedelta(days=t.x_br_planned_days or 1)
        t.write({'date_deadline': d})
    rec.message_post(body='انتقل الموقع للفروع تحت التشغيل: أُنشئ مشروع «%s» بخطواته السبع ومواعيدها.' % new.name, subtype_xmlid='mail.mt_note')
'''
