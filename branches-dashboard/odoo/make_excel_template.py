from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter as L
wb=Workbook();ws=wb.active;ws.title='المواقع';ws.sheet_view.rightToLeft=True
cols=[('البراند*',12,'رسيس',['رسيس','بلوار','مروم','وايا']),('المدينة*',14,'الرياض',None),('نوع الموقع*',14,'على الشارع',['مجمع','مول','على الشارع']),('اسم الموقع / العنوان*',34,'طريق الأمير محمد بن سعد، الملقا',None),('التصنيف',12,'A',['A','B','C']),('الأولوية (1-4)',12,1,['1','2','3','4']),('عدد المنافسين',14,'4',['لا يوجد','1','2','3','4','5 أو أكثر']),('أسماء المنافسين',34,'السليمان للعود، حرف العود',None),('المساحة م²',12,144,'num'),('الإيجار المطلوب (سنوي)*',18,220000,'num'),('الإيجار المستهدف',16,200000,'num'),('الضريبة',16,'غير محدد',['شامل الضريبة','بدون الضريبة','غير محدد']),('فترة السماح',14,'شهرين',None),('جوال المالك / المعلن',18,'05xxxxxxxx',None),('رابط الخريطة',30,'https://maps.google.com/...',None),('ملاحظات',30,'سطر مثال: امسحه أو اكتب فوقه',None)]
H=PatternFill('solid',fgColor='28423A');G=PatternFill('solid',fgColor='EEF2F0');thin=Side(style='thin',color='D5DDD9')
for i,(h,w,ex,v) in enumerate(cols,1):
    c=ws.cell(1,i,h);c.font=Font(bold=True,color='FFFFFF');c.fill=H;c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True)
    ws.column_dimensions[L(i)].width=w
    e=ws.cell(2,i,ex);e.fill=G;e.font=Font(italic=True,color='5D6B66')
    col=L(i)
    if isinstance(v,list):
        d=DataValidation(type='list',formula1='"'+','.join(v)+'"',allow_blank=True,showErrorMessage=True,error='اختر من القائمة');d.add(f'{col}2:{col}202');ws.add_data_validation(d)
    elif v=='num':
        d=DataValidation(type='decimal',operator='greaterThanOrEqual',formula1='0',allow_blank=True,showErrorMessage=True,error='اكتب رقم فقط بدون كلمات');d.add(f'{col}2:{col}202');ws.add_data_validation(d)
        for r in range(2,203): ws[f'{col}{r}'].number_format='#,##0'
ws.row_dimensions[1].height=34;ws.freeze_panes='A2'
for r in range(1,203):
    for i in range(1,len(cols)+1): ws.cell(r,i).border=Border(top=thin,bottom=thin,left=thin,right=thin)
s=wb.create_sheet('طريقة التعبئة');s.sheet_view.rightToLeft=True;s.column_dimensions['A'].width=110
T=['طريقة التعبئة','','• كل سطر = موقع مقترح واحد. الخانات اللي عليها * إلزامية، ومنها البراند ونوع الموقع.','• السطر الرمادي مثال: امسحه أو اكتب فوقه.','• البراند: رسيس، بلوار، مروم، وايا. نوع الموقع: مجمع، مول، على الشارع. (اختر من القائمة)','• التصنيف: A ممتاز (حركة عالية، منافسة مقبولة، إيجار مناسب) · B جيد (فيه ملاحظة: إيجار عالي أو منافسين كثير، يحتاج تفاوض) · C ضعيف (موقع احتياطي، يُرفض غالباً).','• الأولوية: ترتيب البدء داخل نفس التصنيف، 1 = أول مرحلة، إلى 4.','• عدد المنافسين والضريبة: اختر من القائمة.','• الإيجار والمساحة: أرقام فقط بدون "ألف" أو "ريال". الإيجار سنوي.','• الصور والفيديو ما تنحط في الإكسل: أرفقها في بطاقة الموقع في أودو بعد الرفع.','','بعد التعبئة: أرسل الملف لتقنية المعلومات، وكل سطر يصير بطاقة في مشروع «الفروع المقترحة» في مرحلة «مقترح».','المواقع ما تظهر في لوحة الإدارة إلا بعد اعتماد مدير المشاريع (ناصر).']
for i,t in enumerate(T,1):
    c=s.cell(i,1,t);c.alignment=Alignment(wrap_text=True,vertical='top')
    if i==1:c.font=Font(bold=True,size=14,color='28423A')
wb.save('/mnt/project-files/department-projects/branches/قالب-رفع-المواقع-المقترحة.xlsx');print('ok')
