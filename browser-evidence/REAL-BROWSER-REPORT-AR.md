# تقرير التحقق الفعلي للمتصفح وWebGL

> **تحديث:** الأقسام أدناه تسجل جولة خط الأساس السابقة قبل إصلاح إلغاء الكاميرا. نتيجة إلغاء المستخدم فيها أصبحت تاريخية؛ أحدث تحقق wheel وdrag بعد الإصلاح موثق في [CAMERA-INPUT-AND-PROVIDER-AUDIT-AR.md](CAMERA-INPUT-AND-PROVIDER-AUDIT-AR.md) و[camera-input-validation.json](camera-input-validation.json). بقية قيود OSM وEllipsoid ما زالت تنطبق على تشغيل المعاينة الحالي.

**الفرع:** `arena/5f304afc-rws2`  
**النطاق:** تشغيل معاينة Vite في Chromium فعلي، والتحقق بصريًا وبرمجيًا من Cesium وWebGL والكاميرا والمشهد. لم يُنفّذ إعادة تصميم أو إضافة ميزة منتج.

## الخلاصة

- **التحقق في Chromium:** نُفّذ باستخدام Chromium headless حقيقي مع Playwright Core وSwiftShader البرمجي.
- **اختبارات المتصفح:** **12 من 13 ناجحة**. الاختبار الوحيد غير الناجح: حركة المؤشر لا تلغي `flyTo` تلقائيًا؛ تتغير وضعية الكاميرا لكن الانتقال يستمر حتى `complete`. واجهة `camera.cancelFlight()` الصريحة ألغت الحركة وأعادت `cancelled` بنجاح.
- **الكرة والسماء وWebGL 2:** نجحت؛ ظهرت الكرة والنجوم/درب التبانة، وأنشأ Cesium Viewer سياق WebGL 2 ولم تُسجّل أخطاء رسم في التشغيل النهائي.
- **صور سطح الأرض:** لم تُحمّل. فشلت **400** محاولة OSM بسبب `net::ERR_CONNECTION_CLOSED` من قيود الشبكة الصادرة في بيئة الاختبار. لذلك اللقطات تُظهر الكرة والسماء، لا خريطة سطحية.
- **التضاريس:** المحرك يعمل على `EllipsoidTerrainProvider`؛ لا توجد بيانات ارتفاع خارجية مفعّلة في هذا التشغيل، لذا لم يُتحقق من تضاريس جبلية فعلية.
- **المشهد:** تم إنشاء مستند v7 وحفظه وإعادة استيراده وتشغيله من البداية عبر مشغّل الطابور العام ومحوّل اختبار مستقل. اكتمل الانتقال والتثبيت.
- **الاستقلالية:** لم تُرصد ملفات قواعد بيانات التطبيق أو واجهات API المستبعدة ضمن موارد المتصفح؛ بيانات النجوم وموارد Cesium محلية.
- **اختبارات المستودع بعد الإصلاحات:** `npm test` **810/810 PASS**، و`npm run build` **PASS** (158 وحدة).

## البيئة والتكلفة

قبل تثبيت أي أداة، فُحصت البيئة: لا Chromium/Chrome/Firefox، ولا Playwright/Puppeteer، ولا أدوات GLX/EGL، ولا `/dev/dri` أو جهاز NVIDIA. لذلك لم يكن ممكنًا استخدام تسريع رسومي عتادي.

بعد معرفة الحجم، ثُبّتت أدوات الاختبار مؤقتًا فقط عبر npm، من دون إضافتها إلى `package.json` أو `package-lock.json`: Chromium `158.0.8127.0` من `@sparticuz/chromium` (ملف npm بحجم **77,870,789 بايت**) و`playwright-core@1.65.2` (**3,232,971 بايت**). استُخدم SwiftShader المضمّن كعارض برمجي. لم يُثبّت Firefox أو X server.

## نتائج التشغيل الفعلي

| الفحص | النتيجة | الدليل |
|---|---|---|
| فتح التطبيق | HTTP 200؛ `document.title` هو Globe Engine؛ لا `pageerror` ولا استيرادات مفقودة في التشغيل النهائي | `validation-results.json` |
| إنشاء Cesium Viewer | نعم؛ renderer=`cesium`، contract=`0`، و43 capability؛ الكرة مرئية | لقطة `01-full-globe.png` |
| دورة الرسم | مستمرة؛ 92 tick و33 إطارًا مرسومًا في لقطة التحقق | `validation-results.json` |
| WebGL | WebGL 2 متاح، لا فقد للسياق، `glError=0`، `MAX_CUBE_MAP_TEXTURE_SIZE=16384` | `validation-results.json` |
| عارض WebGL | `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)` — برمجي، لا GPU عتادي | `validation-results.json` |
| السماء/الإضاءة | atmosphere/stars/sun/moon/fog مفعلة، وMilky Way=`1`. `lighting` كان `false` افتراضيًا؛ اختُبر تفعيله عبر المنفذ وأُعيدت قراءة `true` بلا خطأ رسم | `01-full-globe.png` و`04-heading-pitch.png` |
| صور OSM | غير متاحة في هذا التشغيل؛ كل المحاولات المرصودة إلى `tile.openstreetmap.org` أُغلقت من الشبكة | `console-log.json` |
| التضاريس | Ellipsoid فقط؛ لم يُضبط مصدر ارتفاع خارجي ولم تظهر relief tiles | `validation-results.json` |
| استقلالية المتصفح | لا موارد بيانات/واجهات مستبعدة؛ لا globals خاصة بقواعد التطبيق | `validation-results.json` |

## اختبار الكاميرا بصريًا وبالحالة

1. **العالم إلى صنعاء:** بدأ من `(lon=0, lat≈20, height≈22,000 km)`، ورُصدت عينة أثناء الحركة عند ارتفاع `≈21,738 km`، ثم انتهى إلى `(44.191, 15.3694, 250 km)` بنتيجة `complete`. لقطة الانتقال: `03-flight-transition.png`؛ اللقطة القريبة: `02-close-sanaa.png`.
2. **الاقتراب والابتعاد:** ارتفع الارتفاع من `250 km` إلى `1,100 km` ثم عاد إلى `220 km`؛ انتهى كلا الانتقالين `complete`.
3. **Heading/Pitch:** ضُبطا إلى `1.15` و`-0.48` راديان، وأُعيدت القيم نفسها تقريبًا من حالة الكاميرا. اللقطة: `04-heading-pitch.png`.
4. **Orbit حول نقطة جغرافية:** استُخدم `lookAt` حول إحداثيات صنعاء على ECEF؛ صارت `frameIsIdentity=false`، ثم أُعيد الإطار بـ`release()`.
5. **انتقال بين موقعين:** صنعاء إلى عدن `(45.033, 12.8, 280 km)`؛ رُصدت `flying=true` في منتصف الرحلة ثم اكتملت عند الإحداثيات المطلوبة.
6. **تدخل المستخدم أثناء الحركة:** أُرسل wheel ثم left-drag فعليان من Playwright. تغيّرت وضعية الكاميرا، لكن الرحلة بقيت فعالة ثم انتهت `complete`، وليس `cancelled`. هذا **فشل قبول موثق**؛ لا يُدّعى أن الإلغاء عند تدخل المستخدم متحقق. في اختبار منفصل، استدعاء `camera.cancelFlight()` مباشرة أنهى رحلة جارية بنتيجة `cancelled`.

## اختبار المشاهد والاستقلالية

- المستند محفوظ في `scene-v7.json`، بإصدار 7 ونقطتين (صنعاء/عدن) وshot واحد.
- `durationSec=1.4` و`holdSec=0.3`؛ حُفظ كنص، أُعيد استيراده، وتحقق round-trip.
- شُغّل `buildPlaybackQueue` ثم `playSceneQueue` من البداية؛ النتيجة `{status: completed, completedShots: 1}`، ووصلت الكاميرا إلى عدن.
- استخدم اختبار المتصفح محوّل تشغيل مستقلًا بلا application layers. هذا تحقق للمحرك/الطابور العام، **وليس** واجهة مؤلف المشاهد الأصلية المحذوفة من هذا الاستخراج.
- لم تُحمّل قواعد مدن أو طائرات أو سفن أو أخبار أو صوت أو AI. فحص استقلالية Node موجود أيضًا ضمن مجموعة الاختبارات الخضراء.

## الأخطاء التي ظهرت

### أخطاء اكتُشفت وأُصلحت أثناء التحقق

1. `ReferenceError: cesiumRenderer is not defined` — كان الملف يعيد تصدير plugin من دون ربطه بالاسم المحلي المستخدم داخل `createGlobeEngine`. عولج بربط الاستيراد والتصدير صراحةً.
2. الكرة كانت مخفية لأن Viewer الموروث يبدأ بـ`globe.show=false` لتطبيق upstream. جعلت واجهة المحرك المستقل الكرة مرئية بعد إعداد القاعدة.
3. ظهر `DeveloperError: Width and height ... maximum cube map size (0)` عند إنشاء sky cube map. كشف فحص شجرة npm وجود `@cesium/widgets@14.5.0` مع `@cesium/engine@24.0.0` بجانب محرك Cesium المتوقع `22.3.0`؛ أي نسختين من حالة `ContextLimits`. ثُبّتت override على `@cesium/widgets@14.3.0` و`@cesium/engine@22.3.0`، وبعد إعادة تشغيل Vite لم يظهر خطأ رسم، وعادت النجوم للظهور.

### الأخطاء الباقية في التشغيل النهائي

- **400 خطأ مورد في Console:** `Failed to load resource: net::ERR_CONNECTION_CLOSED`، وكلها طلبات `https://tile.openstreetmap.org/...png`. لا توجد استجابات HTTP 4xx/5xx؛ الاتصال أُغلق قبل الاستجابة. السبب هو قيد egress للبيئة، وليس خطأ import أو WebGL. يلزم تشغيل المعاينة في بيئة تسمح بالاتصال بـ`tile.openstreetmap.org` لإثبات تنزيل الصور ورسمها.
- **لا أخطاء JavaScript أو renderError في التشغيل النهائي.** لا توجد أخطاء استيراد مفقود، ولا فقد WebGL context.
- **إلغاء تلقائي بتدخل المستخدم غير متحقق:** wheel/drag لا يلغيان الرحلة؛ المطلوب تغيير سلوك الإلغاء قبل اعتبار هذا الشرط ناجحًا. لم أضف هذا السلوك لأن المطلوب منع إضافة ميزات، وسجّلت النتيجة كما ظهرت.

## المطلوب لإكمال التحقق غير المكتمل

1. السماح للمتصفح بالوصول الصادر إلى `tile.openstreetmap.org` وإعادة اختبار تنزيل tiles.
2. إن كان المطلوب relief فعليًا، تشغيل `quantizedMesh` أو World Terrain مع مصدر متاح وبيانات اعتماد صالحة؛ الاختبار الحالي يثبت Ellipsoid فقط.
3. تحديد ما إذا كان إلغاء الكاميرا عند wheel/drag مطلوبًا كمتطلب سلوكي؛ التنفيذ الحالي لا يفعله تلقائيًا، رغم نجاح API الإلغاء الصريح.
4. إذا كان القبول يتطلب GPU عتاديًا أو Firefox/Chrome stable بواجهة رسومية، توفير runner يحتوي عليه؛ هذا التشغيل استخدم Chromium headless وSwiftShader فقط.

## الملفات

- [01-full-globe.png](01-full-globe.png) — الكرة كاملة والسماء.
- [02-close-sanaa.png](02-close-sanaa.png) — الاقتراب من صنعاء؛ بلا صور سطح بسبب حظر شبكة OSM.
- [03-flight-transition.png](03-flight-transition.png) — لقطة أثناء الانتقال إلى صنعاء.
- [04-heading-pitch.png](04-heading-pitch.png) — حالة عرض قريبة بعد ضبط الاتجاه/الميل.
- [scene-v7.json](scene-v7.json) — مستند المشهد المحفوظ.
- [validation-results.json](validation-results.json) — قياسات WebGL والكاميرا والمشهد ونتيجة كل check.
- [console-log.json](console-log.json) — Console وأخطاء الطلبات الخام، بما فيها 400 محاولة OSM الفاشلة.
