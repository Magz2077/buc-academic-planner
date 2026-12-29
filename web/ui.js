;(()=>{
 const ar={
 'Same courses':'نفس المقررات','Other times':'مواعيد أخرى','Next timetable':'الجدول التالي','Earlier core courses':'مقررات أساسية سابقة','Mark checked reviewed':'تسجيل مراجعة الخطط المحددة','I reviewed this plan and its exceptions':'راجعت هذه الخطة واستثناءاتها','Only Apply to draft changes the saved plan. Options stay in this tab.':'تُحفظ الخطة عند تطبيقها على المسودة فقط. تبقى الخيارات في علامة التبويب الحالية.',
 'Plan together':'تخطيط مع الطالب','Draft trial':'تجربة الخطة','Retakes first':'الإعادات أولاً','Core first':'المقررات الأساسية أولاً','Keep course':'الاحتفاظ بالمقرر','Refill around kept courses':'استكمال الخطة مع الاحتفاظ بالمقررات','Compare':'مقارنة','Quick review':'مراجعة سريعة','Combined packet':'ملف الإرشاد والجدول','Group planning':'تخطيط المجموعة','Apply to draft':'تطبيق على المسودة','Undo trial':'تراجع عن التجربة','Current term core':'مقررات الفصل الأساسية','Find options':'بحث عن بدائل','Other selected':'مقررات أخرى مختارة','Campus routes':'مسارات الجامعة','Change group':'تغيير المجموعة','Location checks':'مراجعة الأماكن','Assigned group':'المجموعة المخصصة','Review existing plans':'مراجعة الخطط الحالية','Generate drafts':'إنشاء مسودات','Reset options':'إعادة ضبط الخيارات','Open appointment':'فتح جلسة الإرشاد','Retakes scheduled':'تمت جدولة الإعادات',
 'Student details':'بيانات الطالب','Hide details':'إخفاء البيانات','Missing':'غير مدرج','Scheduled':'مجدول','Add':'إضافة','Gap hours':'ساعات الانتظار','Preview addition':'معاينة الإضافة','Allow':'السماح',
 'All levels':'كل المستويات','First level':'المستوى الأول','Second level':'المستوى الثاني','Third level':'المستوى الثالث','Fourth level':'المستوى الرابع','Fifth level':'المستوى الخامس',
 'Resume':'متابعة','Undo':'تراجع','Compare options':'مقارنة الخطط','Exclusions':'المقررات المستبعدة','Focus':'وضع التركيز','Exit focus':'إنهاء التركيز','Best timetable':'أفضل جدول','Use this plan':'اختيار الخطة','Add retake':'إضافة مقرر الإعادة','Missing retakes':'إعادات غير مدرجة','Unused credits':'ساعات متبقية','Group exceptions':'استثناءات المجموعات','No timetable':'بدون جدول','Preview replacement':'معاينة الاستبدال','Apply changes':'تطبيق التعديلات','Allow':'السماح','Week':'الأسبوع','Days':'الأيام','Recommended':'الخطة المقترحة','Overload decisions':'قرارات زيادة الساعات',
 'Planning modes':'طرق التخطيط','Auto plan':'تخطيط تلقائي','Save draft':'حفظ المسودة','Draft saved':'تم حفظ المسودة',
 'Finalize & next':'اعتماد والتالي','Finalize, print & next':'اعتماد وطباعة والتالي','Next unfinished':'الخطة التالية',
 'Needs attention':'تحتاج إلى تصحيح','Needs decision':'تحتاج إلى قرار','Ready to finalize':'جاهزة للاعتماد',
 'Empty or invalid plans':'خطط فارغة أو غير صالحة','Review load, retakes or exceptions':'مراجعة الساعات والإعادات والاستثناءات','Awaiting your final check':'بانتظار المراجعة النهائية',
 'Selected':'المقررات المحددة','All courses':'كل المقررات','Name or code':'الاسم أو الكود','Find replacement':'ابحث عن بديل','Apply solution':'تطبيق الحل',
 'Change lecture':'تغيير المحاضرة','Change section / lab':'تغيير السكشن والمعمل','Lock course':'تثبيت المقرر','Unlock course':'إلغاء تثبيت المقرر',
 'Replace course':'استبدال المقرر','Remove course':'حذف المقرر','Compatible groups':'المجموعات المتوافقة','Find compatible groups':'البحث عن مجموعات متوافقة','Apply group':'تطبيق المجموعة',
 'Final checks':'المراجعة النهائية','Prerequisites and corequisites':'المتطلبات السابقة والمتزامنة','Elective eligibility':'شروط المقررات الاختيارية','Timetable conflicts':'تعارضات الجدول',
 'Required lectures, sections and labs':'المحاضرات والسكاشن والمعامل المطلوبة','Overload approval':'موافقة زيادة الساعات','Plan and semester review':'مراجعة الخطة والفصل الدراسي',
 'I reviewed the exceptions and course load.':'راجعت الاستثناءات وعدد الساعات.','Review results':'مراجعة النتائج','Batch results':'نتائج التخطيط الجماعي','Retake review':'مراجعة الإعادات',
 'Conflict avoided':'تم تفادي التعارض','Preferred unavailable':'المجموعة المفضلة غير متاحة','Overlapping meetings':'مواعيد متعارضة',
 'Ask planner':'اسأل المخطط','Student or profile':'الطالب أو الملف','Clear':'مسح','Send':'إرسال','Ask about a course or plan':'اسأل عن مقرر أو خطة','Local lookup only. Closing clears this chat.':'بحث محلي فقط. تُمسح المحادثة عند الإغلاق.',
 'Review next student':'مراجعة الطالب التالي','Approvals':'الموافقات','Recovery planner':'خطة التعافي الأكاديمي','Why this plan?':'لماذا هذه الخطة؟','Course demand':'الطلب على المقررات','Semester rollover':'الانتقال للفصل التالي','Recycle bin':'سلة المحذوفات','Advising report':'تقرير الإرشاد الأكاديمي','Balanced':'متوازن','Graduation priority':'أولوية التخرج','Academic recovery':'التعافي الأكاديمي','Maximum credits':'أقصى عدد ساعات','Semester history':'سجل الفصول الدراسية',
 'Overview':'نظرة عامة','Course planning':'تخطيط المقررات','Timetable':'الجدول','Academic progress':'التقدم الأكاديمي','Documents':'المستندات','Semester overview':'ملخص الفصل','Previous':'السابق','Selected courses':'المقررات المختارة','Campus days':'أيام الحضور','Adjust courses':'تعديل المقررات','In current plan':'ضمن الخطة الحالية','Available to add':'متاح للإضافة','No failed courses in the catalog.':'لا توجد مقررات رسوب في الدليل.','Current plan':'الخطة الحالية','Private advisor notes':'ملاحظات المرشد الخاصة','View timetable':'عرض الجدول','Check backup':'فحص النسخة الاحتياطية','Encrypted backup':'نسخة احتياطية مشفرة','Verify record':'مراجعة البيانات','Update from PDF':'تحديث من ملف PDF','Advising form':'نموذج الإرشاد','Advising package':'ملف الإرشاد الكامل','Timetables ZIP':'جداول مضغوطة','Packages ZIP':'ملفات الإرشاد مضغوطة','Finalize selected':'اعتماد المحدد','Edit course map':'تعديل خريطة المقررات','Publish map':'نشر الخريطة','Add to map':'إضافة للخريطة','New credits':'الساعات','New title':'اسم المقرر','New code':'كود المقرر','Prerequisite':'المتطلب السابق','Remove':'إزالة','Discard':'تجاهل','Graduation risk':'خطر تأخر التخرج','Underloaded':'عبء دراسي منخفض','Review unused credits':'مراجعة الساعات المتاحة','Downloads':'التنزيلات',

 'Review plan':'مراجعة الخطة','Check plan':'فحص الخطة','Within preferences':'ضمن التفضيلات','Group conflicts show overlaps avoided by changing groups. Missing CGPA history is counted separately from active warnings. Scheduled plans still need advisor review.':'تعرض تعارضات المجموعات المواعيد التي تفاديناها بتغيير المجموعة. يُحسب نقص بيانات المعدل منفصلًا عن الإنذارات. يجب مراجعة الخطط قبل اعتمادها.','Empty or invalid plans':'خطط فارغة أو غير صالحة','courses':'مقررات','active':'نشط','failed':'رسوب','with a timetable':'لديهم جدول','outside preferences':'خارج التفضيلات','missing CGPA history':'سجل المعدلات غير مكتمل','Estimated path':'المسار المتوقع','Within the ten-term map':'ضمن الفصول العشرة','Completion date unresolved':'لم يتحدد موعد التخرج','Estimated':'تقديري','Saved offerings':'مقررات مجدولة','Course credits and prerequisites':'الساعات والمتطلبات السابقة','Standard load CGPA':'معدل العبء العادي','Reduced CH':'الساعات المخفضة','Standard CH':'الساعات العادية','Overload CGPA':'معدل طلب الزيادة','Requested CH':'الساعات المطلوبة','Warning CGPA':'حد الإنذار','Summer recovery clears warnings':'تحسن المعدل في الصيف يلغي الإنذارات','Edit student':'تعديل بيانات الطالب','Review statement':'مراجعة بيان الدرجات','Upload one or more BUC transcripts or enter details below':'ارفع بيان درجات واحدًا أو أكثر أو أدخل البيانات يدويًا','Advisor name for form (optional)':'اسم المرشد في النموذج (اختياري)','Semester courses':'مقررات الفصل الحالي','Failed courses (retakes)':'مقررات الإعادة','Course history':'سجل المقررات','Check results before saving. Unrecorded prerequisites remain blocked.':'راجع النتائج قبل الحفظ. لا تتاح المقررات التي لم تُسجل متطلباتها السابقة.','Choose a department to load its course map.':'اختر القسم لعرض خريطة المقررات.','Other failed codes, separated by commas':'أكواد مقررات أخرى رسب فيها الطالب، مفصولة بفواصل إنجليزية','Save and plan':'حفظ وتخطيط','Delete record':'حذف السجل','Upload statements':'رفع بيانات الدرجات','Choose one PDF per student. Original PDFs stay in this browser when you save records.':'اختر ملف PDF لكل طالب. تُحفظ الملفات الأصلية في هذا المتصفح.','Filter by advisor':'تصفية حسب المرشد','All advisors':'كل المرشدين','Filter by group':'تصفية حسب المجموعة','All groups':'كل المجموعات','Select all visible':'تحديد كل الظاهر','Clear':'إلغاء التحديد','Apply saved defaults':'تطبيق الإعدادات المحفوظة','Delete selected':'حذف المحدد','Group preference':'تفضيل المجموعة','Generate plans':'إنشاء الخطط','Combined PDF':'ملف PDF مجمع','Compare timetables':'مقارنة الجداول','Plan, review and finalize a semester':'تخطيط الفصل ومراجعته واعتماده','Open local planner':'فتح المخطط المحلي','Attach PDF':'إرفاق PDF','Retake':'إعادة','No students match these filters.':'لا يوجد طلاب مطابقون.',

 'BUC Planner':'مخطط الإرشاد','BUC Academic Planner':'الإرشاد الأكاديمي','Open local profile':'فتح الملف المحلي','Advisor name':'اسم المرشد','Profile password':'كلمة المرور','Unlock':'فتح','Create profile':'إنشاء ملف','Restore backup':'استعادة نسخة احتياطية','Create local profile':'إنشاء ملف محلي','Restore encrypted backup':'استعادة نسخة مشفرة','Confirm password':'تأكيد كلمة المرور','Back to unlock':'العودة لتسجيل الدخول','Admin · Sign in with GitHub':'دخول المسؤول عبر GitHub','View semester schedule':'عرض جدول الفصل الدراسي','At least 12 characters':'١٢ حرفًا على الأقل','Your plans stay encrypted in this browser. Everyone uses the shared semester schedule.':'تُحفظ الخطط مشفرة في هذا المتصفح ويستخدم الجميع جدول الفصل المشترك.','Use a trusted browser. Clearing site data removes local profiles. Save encrypted backups regularly. Lost passwords cannot be recovered.':'استخدم متصفحًا موثوقًا واحفظ نسخة مشفرة دوريًا. مسح بيانات الموقع يحذف الملفات المحلية ولا يمكن استعادة كلمة المرور المفقودة.',
 'Admin':'المسؤول','Advisor':'المرشد','Dashboard':'لوحة المتابعة','Course planner':'تخطيط المقررات','Students':'الطلاب','Course map':'خريطة المقررات','Schedules':'الجداول','Groups':'المجموعات','Advising rules':'قواعد الإرشاد','How to use':'دليل الاستخدام','Open planner':'فتح المخطط','Upload defaults':'إعدادات الرفع','Batch plans':'التخطيط الجماعي','＋ Add student':'＋ إضافة طالب','Print plan':'طباعة الخطة','Generate plan':'إنشاء الخطة','Not planned':'بلا خطة','Draft':'مسودة','Reviewed':'تمت المراجعة','Finalized':'نهائية','Mark reviewed':'تمت المراجعة','Finalize':'اعتماد الخطة','Reopen':'إعادة فتح','Plan history':'سجل الخطط','Preferences & locks':'التفضيلات والتثبيت','Course options':'خيارات المقررات','Graduation progress':'التقدم نحو التخرج','Future terms':'الفصول القادمة','CGPA':'المعدل التراكمي','Passed hours':'الساعات المجتازة','Credit hours':'الساعات المعتمدة','Warnings':'الإنذارات','Edit record':'تعديل البيانات','Planning limit':'حد الساعات','Course selection':'اختيار المقررات','Weekly timetable':'الجدول الأسبوعي','Preview':'معاينة','Download PDF':'تنزيل PDF','Choose groups':'اختيار المجموعات','Compare plans':'مقارنة الخطط','Group details':'تفاصيل المجموعات','Clear plan':'مسح الخطة','Retakes':'مقررات الإعادة','University electives':'اختياري الجامعة','Specialization electives':'اختياري التخصص','Passed':'ناجح','Failed':'راسب','Remaining':'متبقي','Planned':'مخطط','Blocked':'غير متاح','Progress':'التقدم','Course dependency map':'متطلبات المقررات','Clear selection':'إلغاء التحديد','Full curriculum':'الخطة الدراسية الكاملة','Select a course to trace prerequisites and the requirements it unlocks.':'اختر مقررًا لعرض متطلباته والمقررات التي يتيحها.','Future semesters':'الفصول المستقبلية','Completed CH':'الساعات المكتملة','Remaining courses':'المقررات المتبقية','Mapped credits':'نسبة الإنجاز','First priority':'الأولوية الأولى','Preferred groups':'المجموعات المفضلة','Fewest campus days':'أقل أيام حضور','Fewest gaps':'أقل فترات انتظار','Avoid days':'تجنب أيام','Avoid 8:30 lectures':'تجنب محاضرات ٨:٣٠','Apply preferences':'تطبيق التفضيلات','Avoidance comes first, then your priority. Preferences are best effort. Locked courses keep their meetings.':'تُراعى الأوقات المستبعدة أولًا ثم الأولوية حسب الإمكان. لا تتغير مواعيد المقررات المثبتة.',
 'Advisor dashboard':'لوحة المرشد','Plans to review':'خطط للمراجعة','Active warnings':'إنذارات نشطة','Group conflicts':'تعارض المجموعات','Excel summary':'ملخص Excel','All students':'كل الطلاب','At risk':'معرض للخطر','No preference':'بلا تفضيل','Student':'الطالب','Plan':'الخطة','Group check':'فحص المجموعة','Actions':'إجراءات','Open':'فتح','Review':'مراجعة','Search name, ID or group':'بحث بالاسم أو الرقم أو المجموعة','Schedule changed':'تغير الجدول','Failed courses':'المقررات الراسب فيها','Scheduled':'تمت الجدولة','Outside group':'خارج المجموعة','Missing CGPAs':'معدلات مفقودة','Admin dashboard':'لوحة المسؤول','Manage schedules':'إدارة الجداول','Rules & announcements':'القواعد والإعلانات','Announcement':'الإعلان','Publish settings':'نشر الإعدادات','Course credits and prerequisites':'الساعات والمتطلبات السابقة','Compare':'مقارنة','Compare schedules':'مقارنة الجداول','Make active':'تفعيل','New schedule':'جدول جديد','Active':'نشط','Edit a copy':'تعديل نسخة','Schedule versions':'إصدارات الجدول','Plan students':'تخطيط الطلاب','Shared schedule':'الجدول المشترك','Browse groups':'تصفح المجموعات','How to use the planner':'دليل استخدام المخطط','Back to course planner':'العودة للتخطيط','Quick start':'البدء السريع','Cancel':'إلغاء','Save':'حفظ','Add':'إضافة','Restore':'استعادة','Close':'إغلاق','View PDF':'عرض PDF','Next':'التالي','Back':'السابق','Skip tour':'تخطي الجولة','Finish':'إنهاء','Day':'اليوم','Sat':'السبت','Sun':'الأحد','Mon':'الاثنين','Tue':'الثلاثاء','Wed':'الأربعاء','Thu':'الخميس','Lecture':'محاضرة','Section':'تمارين','Lab':'معمل','Planning assumptions':'افتراضات التخطيط','New student':'طالب جديد','Add student':'إضافة طالب','Student name':'اسم الطالب','Student ID':'رقم الطالب','Department':'القسم','Level':'المستوى','Save student':'حفظ الطالب','Upload PDF':'رفع PDF','Academic warnings':'الإنذارات الأكاديمية','Low CGPA':'معدل منخفض','Delay risk':'احتمال تأخر التخرج','Repeated failure':'رسوب متكرر','Multiple failed courses':'رسوب في عدة مقررات','Fall':'الخريف','Spring':'الربيع','Summer':'الصيف','Future courses available early':'مقررات الفصول القادمة المتاحة الآن','Available early':'متاح مبكرًا','Fits now':'متاح الآن','Credit limit exceeded':'يتجاوز حد الساعات','No conflict-free group':'لا توجد مجموعة بلا تعارض','No verified section this semester':'لا توجد مجموعة مؤكدة هذا الفصل','Automatic groups':'مجموعات تلقائية','Manual groups':'اختيار يدوي','Term':'الفصل','Student plans':'خطط الطلاب','CH remaining':'ساعة متبقية','selected':'محدد','Saved on this device':'محفوظ على هذا الجهاز'
 }
 const lang=document.createElement('button'),theme=document.createElement('button'),box=document.createElement('div')
 box.id='appearance';box.append(lang,theme)
 let arabic=localStorage.bucLanguage==='ar',dark=localStorage.bucTheme==='dark'
 Object.assign(ar,{
  "Filters and tools": "الفلاتر والأدوات",
  "Department": "القسم",
  "Level": "المستوى",
  "Warning count": "عدد الإنذارات",
  "Failed course": "المقرر الراسب فيه",
  "Statement": "كشف الدرجات",
  "Last modified": "آخر تعديل",
  "Missing PDF": "كشف غير مرفق",
  "Earlier or unknown term": "فصل سابق أو غير معروف",
  "Current term": "الفصل الحالي",
  "Newest first": "الأحدث أولاً",
  "Oldest first": "الأقدم أولاً",
  "No preference": "دون تفضيل",
  "Sample advisor": "مرشد تجريبي",
  "Sample plans": "خطط تجريبية",
  "Changes last only in this tab": "التغييرات مؤقتة في هذه الصفحة",
  "Active warnings": "إنذارات نشطة",
  "Overload decisions": "قرارات زيادة الساعات",
  "Semester review": "مراجعة الفصل",
  "Underloaded": "أقل من الحد المتاح",
  "Graduation risk": "خطر تأخر التخرج",
  "Overload eligible": "مؤهل لزيادة الساعات",
  "Students with warnings": "طلاب لديهم إنذارات",
  "Drafts, empty or invalid": "مسودات أو خطط فارغة أو غير صالحة",
  "Locked plans": "خطط معتمدة",
  "Below planning limit": "أقل من حد الساعات",
  "Estimated delay": "تأخير متوقع",
  "Request available": "يمكن تقديم طلب",
  "At risk": "بحاجة للمتابعة",
  "Schedule changed": "تغير الجدول",
  "Outside group": "خارج المجموعة",
  "Missing CGPAs": "معدلات غير مسجلة",
  "Failed courses": "مقررات الرسوب",
  "Above standard limit": "فوق الحد المعتاد",
  "Scheduled": "لديه جدول",
  "All students": "كل الطلاب",
  "Student plans": "خطط الطلاب",
  "Warnings": "الإنذارات",
  "Plan": "الخطة",
  "Group check": "مراجعة المجموعة",
  "Actions": "الإجراءات",
  "Name, ID, course or group": "الاسم أو الرقم أو المقرر أو المجموعة",
  "Open": "فتح",
  "Compare": "مقارنة",
  "Review": "مراجعة",
  "Clear filters": "مسح الفلاتر",
  "No matches.": "لا توجد نتائج.",
  "Finalized": "معتمدة",
  "Draft": "مسودة",
  "Reviewed": "تمت المراجعة",
  "Not planned": "بلا خطة",
  "Ready": "جاهز",
  "Check semester": "راجع الفصل",
  "Check plan": "راجع الخطة",
  "Missing history": "سجل غير مكتمل",
  "Low CGPA": "معدل منخفض",
  "Multiple failed courses": "رسوب في عدة مقررات",
  "Repeated failure": "رسوب متكرر",
  "Delay risk": "خطر التأخير",
  "Review CGPAs": "راجع المعدلات",
  "Review changes and mark the plan reviewed first": "راجع التغييرات ثم حدد أن الخطة تمت مراجعتها",
  "No planned courses": "لا توجد مقررات مخططة",
  "Choose groups": "اختيار المجموعات",
  "Course options": "خيارات المقررات",
  "Academic progress": "التقدم الأكاديمي",
  "Documents": "المستندات",
  "Electives manager": "إدارة المقررات الاختيارية",
  "Add elective": "إضافة مقرر اختياري",
  "Edit elective": "تعديل مقرر اختياري",
  "Restore elective": "استعادة مقرر اختياري",
  "Requirements by department": "متطلبات كل قسم",
  "Search electives": "بحث في المقررات الاختيارية",
  "University electives": "اختياري الجامعة",
  "Specialization electives": "اختياري التخصص",
  "University": "اختياري الجامعة",
  "Specialization 300": "اختياري تخصص ٣٠٠",
  "Specialization 400": "اختياري تخصص ٤٠٠",
  "Original schedule": "الجدول الأصلي",
  "Course code": "كود المقرر",
  "Course title": "اسم المقرر",
  "Category": "الفئة",
  "Credit hours": "الساعات المعتمدة",
  "Prerequisite": "متطلب سابق",
  "Eligible terms": "الفصول المسموح بها",
  "Follow schedule": "حسب الجدول",
  "Online LMS": "عبر منصة التعلم",
  "On campus": "داخل الجامعة",
  "No scheduled group": "لا توجد مجموعة مجدولة",
  "Unavailable this semester": "غير متاح هذا الفصل",
  "Publish elective": "نشر المقرر",
  "Publish requirements": "نشر المتطلبات",
  "Remove": "إزالة",
  "Removed": "تمت الإزالة",
  "Restore": "استعادة",
  "Edit": "تعديل",
  "Back": "رجوع",
  "None": "لا يوجد",
  "Academic rules changed": "تغيرت القواعد الأكاديمية",
  "Pending": "قيد الانتظار",
  "Approved": "مقبول",
  "Denied": "مرفوض",
  "Submitted": "تم التقديم",
  "Save decision": "حفظ القرار",
  "Approval record": "سجل الموافقات",
  "Student package & calendar": "ملفات الطالب والتقويم",
  "Graduation scenarios": "سيناريوهات التخرج",
  "Advanced eligibility": "شروط التسجيل المتقدمة",
  "Group capacities": "سعة المجموعات",
  "Edit course map": "تعديل خريطة المقررات",
  "Rules & announcements": "القواعد والإعلانات",
  "Admin dashboard": "لوحة المسؤول",
  "Select at least one eligible term.": "اختر فصلاً واحدًا على الأقل.",
  "Each required slot allows one elective. Choose the maximum count per category and a term for each slot. Reducing the count removes the last slots first.": "كل خانة تسمح بمقرر اختياري واحد. اختر العدد لكل فئة والفصل لكل خانة. عند تقليل العدد تحذف الخانات الأخيرة أولًا.",
  "Campus courses need verified meetings in Schedules. LMS courses use no campus time. Offering changes apply to this schedule only. Other edits apply across schedules.": "تحتاج المقررات الحضورية إلى مواعيد مؤكدة في الجدول. مقررات المنصة لا تشغل وقتًا في الجامعة. تغيير الطرح يخص الجدول الحالي فقط وباقي التعديلات تشمل جميع الجداول.",
  "Program requirements also follow the term of each elective slot. Use Advanced eligibility for additional prerequisites.": "تتبع متطلبات التخصص أيضًا فصل كل خانة اختيارية. استخدم شروط التسجيل المتقدمة للمتطلبات الإضافية."
})
 Object.assign(ar,{
  'Changes last only in this tab':'التغييرات مؤقتة في هذه الصفحة','No campus time':'خارج أوقات الجامعة','Review unused credits':'مراجعة الساعات المتبقية',
  'No verified section this semester':'لا توجد مجموعة مؤكدة هذا الفصل','Outside current course map':'خارج الخريطة الدراسية','Removed elective':'مقرر اختياري محذوف',
  'Elective requirement filled':'اكتمل العدد المطلوب لهذه الفئة','Credit limit exceeded':'تجاوز الحد الأقصى للساعات','No conflict-free group':'لا توجد مجموعة دون تعارض',
  'Program electives':'اختياري التخصص','Passed courses':'المقررات التي تم اجتيازها','Other online courses':'مقررات أخرى عبر المنصة',
  'Fall':'الخريف','Spring':'الربيع','Close':'إغلاق','Close chat':'إغلاق المحادثة','Question':'السؤال','Toggle navigation':'إظهار أو إخفاء القائمة',
  'Eligible terms':'الفصول المسموحة','Group details':'تفاصيل المجموعات','Review changes':'مراجعة التغييرات','Private advisor notes':'ملاحظات خاصة بالمرشد',
  'No matches.':'لا توجد نتائج.','Search dashboard':'بحث في لوحة المرشد','Filter dashboard':'تصفية لوحة المرشد','Whole profile':'كل الطلاب',
  'No matches':'لا توجد نتائج','Overload':'زيادة الساعات','University approval required before registration.':'موافقة الجامعة مطلوبة قبل التسجيل.',
  'Overview':'نظرة عامة','Generate plan':'إنشاء خطة','Mark reviewed':'تأكيد المراجعة','Finalize':'اعتماد الخطة','Reopen':'إعادة فتح','No verified offering':'غير مطروح',
  'Review changes and mark the plan reviewed first':'راجع التغييرات وأكد مراجعة الخطة أولاً','Review semester details first':'راجع بيانات الفصل أولاً'
 })
 const originals=new WeakMap()
 const convert=t=>ar[t]||t.split(' · ').map(x=>{
  if(ar[x])return ar[x]
  if(ar[x.trim()])return ar[x.trim()]
  if(x.endsWith(' ·')&&ar[x.slice(0,-2)])return ar[x.slice(0,-2)]+' ·'
  if(/^\d+ \/ \d+ CH$/.test(x))return x.replace('CH','ساعة')
  if(/^\d+ of \d+ passed$/.test(x))return x.replace('of','من').replace('passed','مجتازة')
  if(/^\d+ planned$/.test(x))return x.replace('planned','مخطط لها')
  if(x.startsWith('Program elective from term '))return x.replace('Program elective from term ','اختياري تخصص بدءًا من الفصل ')
  if(x.startsWith('Available from term '))return x.replace('Available from term ','متاح من الفصل ')
  const suffix=x.match(/^(.+?) (\(?\d+\)?)$/)
  if(suffix&&ar[suffix[1]])return ar[suffix[1]]+' '+suffix[2]
  const phrases={'active':'نشط','courses':'مقررات','failed':'رسوب','with a timetable':'لديهم جدول','outside preferences':'خارج التفضيلات','missing CGPA history':'سجلات ناقصة','selected':'محدد','CH remaining':'ساعة متبقية','with conflicts':'بتعارض','outside group':'خارج المجموعة','CH':'ساعة معتمدة'}
  return x.replace(/^(\d+) (.*)$/,(_,n,a)=>n+' '+(phrases[a]||a))
   .replace(/^(\d+)% finalized$/,'$1% معتمدة').replace(/^Eligible for (\d+) CH/,'مؤهل لطلب $1 ساعة')
   .replace(/^Semester (\d+)/,'الفصل الدراسي $1').replace(/^Term (\d+)/,'الفصل $1').replace(/^Slot (\d+)/,'الخانة $1')
   .replace(/^Level (\d+)/,'المستوى $1').replace(/^(\d+) warnings?$/,'$1 إنذار').replace(/^(\d+) (خارج المجموعة) \(\d+\)$/,'$1 $2')
 }).join(' · ')
 function translate(root){
  if(root.nodeType===3){
   const el=root.parentElement
   if(!el||el.closest('script,style,svg,textarea,.chatLog,#appearance,#paper,#announcement,.person,.dashLine>div:first-child>b,option:not([value])'))return
   let orig=originals.get(root)
   if(!orig||orig.translated!==root.data)orig={text:root.data}
   const value=orig.text.trim()
   if(!value)return
   const target=arabic?orig.text.replace(value,()=>convert(value)):orig.text
   if(target!==root.data){orig.translated=target;originals.set(root,orig);root.data=target}
  }else if(root.nodeType===1){
   if(root.hasAttribute('aria-label')){root.dataset.enLabel??=root.getAttribute('aria-label');root.setAttribute('aria-label',arabic?convert(root.dataset.enLabel):root.dataset.enLabel)}
   if(root.placeholder){root.dataset.enPlaceholder??=root.placeholder;root.placeholder=arabic?convert(root.dataset.enPlaceholder):root.dataset.enPlaceholder}
   for(const node of root.childNodes)translate(node)
  }
 }
 function update(){
  const html=document.documentElement
  html.lang=arabic?'ar':'en';html.dir=arabic?'rtl':'ltr';html.classList.toggle('night',dark)
  lang.textContent=arabic?'English':'العربية'
  theme.textContent=arabic?(dark?'فاتح':'داكن'):(dark?'Light mode':'Dark mode')
  translate(document.body)
 }
 lang.onclick=()=>{arabic=!arabic;localStorage.bucLanguage=arabic?'ar':'en';update()}
 theme.onclick=()=>{dark=!dark;localStorage.bucTheme=dark?'dark':'light';update()}
 function mount(){const target=document.body.matches('.waiting,.publicSchedule')?document.body:document.querySelector('.bar');if(box.parentNode!==target)target.append(box)}
 mount();update()
 new MutationObserver(mutations=>{
  mount()
  if(arabic)for(const m of mutations)for(const n of m.addedNodes)translate(n)
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})
})()
