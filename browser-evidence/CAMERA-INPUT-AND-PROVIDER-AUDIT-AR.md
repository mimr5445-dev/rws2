# تقرير إصلاح إلغاء رحلة الكاميرا وتدقيق موفري الخرائط

**الفرع:** `arena/5f304afc-rws2`  
**النطاق:** إلغاء رحلة Cesium النشطة عند wheel أو سحب حقيقي موثوق من المتصفح، واختبارات Regression؛ تدقيق ساكن لمصادر الصور والتضاريس من دون تعديلها.

## النتيجة

- أصبح wheel على لوحة Cesium وسحب المؤشر بمقدار **4 CSS px أو أكثر** بعد بدء الضغط يستدعيان `scene.camera.cancelFlight()`، أي آلية Cesium الأصلية. السحب يظل مرصودًا إذا خرج المؤشر من اللوحة بعد أن بدأ داخلها.
- لا تُلغى الرحلات بسبب أوامر الكاميرا البرمجية: الربط يستمع إلى DOM input على اللوحة، ولا يربط الإلغاء بأوامر منفذ الكاميرا أو تغيّر الوضعية.
- الرحلة الملغاة تنتهي `cancelled` وتبقى وضعية الكاميرا ثابتة بعد ذلك؛ لم يعد Cesium يستأنف tween الرحلة.
- لا تدخل فعليًا يحافظ على الرحلات؛ شُغّل مشهد ذو لقطتين متتاليتين حتى `completed`.
- `dispose()` يزيل مستمعات document/canvas. اختُبر أن event بعد التخلص لا يلغي رحلة برمجية جديدة.
- **لم تُغيّر ملفات الصور أو التضاريس**؛ التدقيق أدناه وصف للتنفيذ الحالي، وليس حكمًا على توفر الخدمات من هذه البيئة.

## التغييرات المحدودة

- `src/render/cesium/input.js`: رصد wheel والبدء/الحركة/النهاية لمؤشر أو فأرة أو لمس، ثم الإلغاء الأصلي عند wheel أو اجتياز عتبة السحب. المسار محصور بحدث يبدأ على canvas؛ لا يستند إلى حركة كاميرا داخلية. مستمعات DOM تقع ضمن قائمة التنظيف القائمة في `dispose()`.
- `src/render/cesium/inputFlightCancellation.test.mjs`: خمس حالات Regression تشمل wheel، السحب، حركة دون العتبة، تجاهل DOM event غير موثوق، ولقطتين بلا تدخل مع فحص تنظيف المستمعات. تختبر إلغاء الرحلة وعدم تغيّر الوضعية بعد الإلغاء.

## التحقق الذي نُفّذ بعد الإصلاح

| التحقق | النتيجة الفعلية |
|---|---|
| اختبارات Regression الجديدة | 5/5 PASS |
| مجموعة المستودع | `npm test`: 815/815 PASS، 0 فشل (أُعيد تشغيل الملف المتأثر منفردًا بعد تعديل حالة اختبار المشهد) |
| البناء | `npm run build`: PASS؛ Vite حوّل 158 وحدة |
| Chromium / wheel فعلي عبر Playwright | رحلة عاملة انتهت `cancelled`؛ تغيّرت الوضعية بتدخل wheel؛ 0 أخطاء JavaScript أو `renderError` |
| Chromium / left-drag فعلي عبر Playwright | رحلة عاملة انتهت `cancelled`؛ تغيّرت الوضعية؛ `flying=false` بعدها؛ 0 أخطاء JavaScript |
| WebGL في جولة المتصفح | WebGL 2، SwiftShader، لا فقد للسياق، دورة رسم فعالة |
| صور السطح | لم تُحمّل في هذه البيئة: 387 طلب OSM فشل بـ`net::ERR_CONNECTION_CLOSED`؛ لا أعتبر HTTP 200 أو وجود canvas دليلًا على تحميل البلاطات |
| التضاريس | الجولة استخدمت `EllipsoidTerrainProvider`؛ لم تختبر ارتفاعات فعلية |

تفاصيل نتائج المتصفح: `camera-input-validation.json` و`validation-results.json` و`console-log.json`. صور الجولة السابقة مرفقة تحت `browser-evidence/`. لا توجد لقطة منفصلة لاختبار السحب.

## تدقيق مصادر الصور والتضاريس — التنفيذ الحالي فقط

### صور الأساس ومصادر الصور

1. **OpenStreetMap raster**: `https://tile.openstreetmap.org/` في مزود Cesium، أو قالب XYZ في `globeEngine`. لا مفتاح مطلوب في الكود؛ يتطلب اتصالًا خارجيًا. الاعتماد ينص على `© OpenStreetMap contributors` وODbL وسياسة استخدام البلاطات (`THIRD_PARTY_NOTICES.md`).
2. **Esri World Imagery**: ArcGIS World Imagery في مسار Cesium المباشر، أو XYZ/`fetchTile` في مسار `globeEngine`. لا مفتاح مطلوب في هذا التنفيذ؛ يحتاج اتصالًا. سطر Esri الائتماني معرف في `maps/attribution.js`، وشروط المزود تظل سارية بحسب `THIRD_PARTY_NOTICES.md`.
3. **Bing Aerial وAerial with Labels عبر Cesium ion**: كتالوج المشاهد يربط `bing-aerial` و`bing-labels` بأصول ion ذات النمطين 2 و3. يُطلب endpoint من `api.cesium.com` ثم يستخدم مزود Bing؛ يلزم `worldDataToken` صالح واتصال. اعتمادات endpoint ومزود Bing تُضاف إلى الخريطة.
4. **Google Photorealistic 3D Tiles**: قاعدة فوتوغرافية اختيارية، وليست طبقة سطح افتراضية. المسارات البرمجية: Google API key، أو Google session tokens، ثم مسار Google عبر ion عند توافر token له؛ من دون اعتماد متاح تكون النتيجة `route: none` ويُظهر المحرك الكرة بدل ترك قاعدة فارغة. توجد آليات تجديد token قصيرة العمر وإعادة محاولة واحدة عند 401/403 في مسار tokens. يلزم الاتصال واعتمادات Google/ion؛ الإشعار الثالث يذكر شروط Google Maps Platform.

`MAP_STACKS` يسجل هذه المعرفات الخمسة: `photoreal`, `bing-aerial`, `bing-labels`, `esri-imagery`, `osm`. الواجهات تعرض مصانع مزودين، ولا تُضيف مفتاحًا تلقائيًا. `startupRoute.js` يختار Google direct عند وجود المفتاح، وGoogle ion عند وجود token ion، وإلا OSM كبداية. يمكن التبديل باختيار stack/إعادة تركيب طبقات عبر Map Engine؛ الصور والتضاريس منفصلتان، وتبديل إحداهما لا يفرض تبديل الأخرى.

### مصادر التضاريس

- **Ellipsoid**: سطح WGS84 مسطح بلا ارتفاعات، وهو المزود الظاهر في اختبار المتصفح.
- **Cesium World Terrain عبر ion**: Quantized mesh/تضاريس عالمية؛ يتطلب token ion واتصالًا. طلب المزود لا يستبدل الحالي إلا بعد إنشاء المزود بنجاح. عند فشل World Terrain لا يوجد في مصنعه fallback تلقائي إلى Re:Earth؛ يُرفض الطلب ويبقى المزود السابق.
- **Re:Earth/Mapterhorn keyless quantized mesh**: `https://terrain.reearth.land/cesium-mesh/ellipsoid`؛ لا مفتاح في الكود، لكن يلزم اتصال، والاعتماد يذكر CC BY 4.0. يُستخدم `layer.json` وملفات `{z}/{x}/{y}.terrain`.
- **مصدر Quantized mesh مخصص**: منفذ التضاريس يقبل URL و`fetchTile` اختياريًا؛ هو امتداد caller-supplied وليس موفرًا إضافيًا في كتالوج map stack.

### Retry، الفشل، وما يظهر للمستخدم

- سياسة `terrainRetry.js` المطبقة على موارد quantized-mesh تعيد **429 و502 و503 و504 فقط**، حتى 3 محاولات لكل مورد، بتأخير أسي يبدأ 750 ms، مع نافذة cooldown مشتركة وjitter وامتداد `Retry-After`، وبحد 15 ثانية. الطلب الملغى لا يعاد. لا يعيد هذا المسار تلقائيًا أخطاء الشبكة التي لا تحمل status أو 404.
- `createKeylessTerrain()` عند فشل إنشاء المزود يحذر ويعيد `EllipsoidTerrainProvider` مع `fallback: true`. مسار `globeEngine` يفحص `layer.json` أولًا؛ إذا فشل الفحص يعيد spec ellipsoid. لا يوجد في هذه المصانع نفسها مؤقت يعيد التبديل تلقائيًا من ellipsoid إلى الخدمة لاحقًا.
- لا يظهر retry مخصص عام لانقطاع شبكة صور OSM/Esri/ion. `retryStatuses` في صور XYZ المخصصة يعيد status المسمى حتى 3 مرات؛ و`retrySoon` في طبقة الصور هو إعادة طلب مؤجلة لإتاحة/ميزانية الطلب أو frame لاحق، وليس retry عامًا لفشل HTTP. بعض مزودي Cesium القياسيين قد يملكون سلوكهم الداخلي؛ لا أخلطه مع retry مخصص في التطبيق.
- أخطاء صور البلاطات تُعرَض كـ`tileError` عند الاستماع إليها؛ فشل بناء مزود غير متزامن يُعرض كخطأ للبلاطة الجذرية. طبقة الصور لا تتحول تلقائيًا إلى OSM/Esri لمجرد فشل tiles وفق المسار المفحوص. في Esri custom fetch، البلاطة المعروفة كصورة «لا توجد بيانات» تُعامل كـmissing ويُرسم الأب؛ أما رفض الشبكة فيصير tile failure.
- فشل إعداد Re:Earth الكلي يعطي ellipsoid مسطحًا؛ فشل بلاطة منفردة يترك تمثيل الأب/سطحًا أخشن وفق سلوك quantized mesh. لا توجد واجهة خطأ مخصصة لمصدر البلاطات في مصانع المزودين؛ توجد تحذيرات Console وإشعارات `tileError`، بينما `renderFailureNotice` مخصص لتوقف حلقة الرسم أو فقد WebGL وليس خطأ tile عاديًا.

### شروط وحدود هذا التدقيق

هذه خلاصة من الكود والملفات التوثيقية المحلية (`THIRD_PARTY_NOTICES.md`, `maps/attribution.js`, `maps/catalog.js`, مزودات Cesium). لم أجرِ بحثًا خارجيًا أو مراجعة قانونية لشروط المزودين. كما لم أختبر تنزيل tiles أو ارتفاعات فعلية لأن اتصال البيئة إلى OSM كان مغلقًا، ولم تُضبط بيانات اعتماد World Terrain في جولة المتصفح.
