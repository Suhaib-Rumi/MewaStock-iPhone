const languages = { en: "English", ur: "اردو", ps: "پښتو" };
let lang = localStorage.language || "en";
const translations = new Map();
const words = `Har Dana, Hisaab Mein.|ہر دانہ، حساب میں۔|هره دانه په حساب کې.
Required|یہ خانہ ضروری ہے|دا ځای ډک کړئ
Install MewaStock|میوا اسٹاک انسٹال کریں|میوا سټاک په موبایل کې واچوئ
Share MewaStock|میوا اسٹاک کا لنک بھیجیں|د میوا سټاک لینک ولېږئ
Close|بند کریں|بند کړئ
How to add to Home Screen|ہوم اسکرین پر کیسے لگائیں؟|د موبایل پر پرده یې څنګه کېږدم؟
How to install MewaStock|میوا اسٹاک کیسے انسٹال کریں؟|میوا سټاک څنګه ولګوم؟
Tap Share in Safari|سفاری میں شیئر دبائیں|په سفاري کې Share ووهئ
If it is hidden, tap ••• first.|اگر نظر نہ آئے تو پہلے ••• دبائیں۔|که نه ښکاري، لومړی ••• ووهئ.
Add to Home Screen|ہوم اسکرین میں شامل کریں|پر پرده یې کېږدئ
Scroll down the Share menu and tap this option.|شیئر میں نیچے جا کر Add to Home Screen دبائیں۔|په Share کې لاندې لاړ شئ او Add to Home Screen ووهئ.
Tap Add|Add دبائیں|Add ووهئ
Add|شامل کریں|زیات کړئ
Leave Open as Web App on if shown.|اگر Open as Web App نظر آئے تو اسے آن رہنے دیں۔|که Open as Web App ښکاري، چالان یې پرېږدئ.
Open MewaStock from your Home Screen before setting up your shop.|دکان بنانے سے پہلے ہوم اسکرین سے میوا اسٹاک کھولیں۔|لومړی د موبایل له پردې میوا سټاک خلاص کړئ، بیا دوکان جوړ کړئ.
Can't see Add to Home Screen?|Add to Home Screen نظر نہیں آ رہا؟|Add to Home Screen نه ښکاري؟
Open the link in Safari. In Share, scroll to Edit Actions and enable Add to Home Screen.|لنک سفاری میں کھولیں۔ شیئر میں نیچے جا کر Edit Actions دبائیں اور Add to Home Screen کو شامل کریں۔|لینک په سفاري کې خلاص کړئ. په Share کې لاندې Edit Actions ووهئ او Add to Home Screen چالان کړئ.
Open this link on your phone to install it. On a computer, check the browser menu for Install app.|انسٹال کرنے کے لیے لنک فون پر کھولیں۔ کمپیوٹر پر براؤزر کے مینو میں Install app دیکھیں۔|لینک په موبایل کې خلاص کړئ. په کمپیوټر کې د براوزر په مینو کې Install app وګورئ.
On Android, open the Chrome menu and tap Install app or Add to Home screen.|اینڈرائیڈ پر کروم کے مینو میں ایپ انسٹال کریں یا ہوم اسکرین میں شامل کریں۔|په انډرایډ کې د کروم مینو خلاص کړئ. Install app یا Add to Home screen ووهئ.
Open the installed app before setting up your shop. Stock stays on this device.|دکان بنانے سے پہلے انسٹال کی ہوئی ایپ کھولیں۔ ریکارڈ اسی فون پر رہتا ہے۔|لومړی اپ له کور پاڼې خلاص کړئ، بیا دوکان جوړ کړئ. حساب په همدې موبایل کې پاتې کېږي.
Unlock with passkey|فیس آئی ڈی یا فنگر پرنٹ سے کھولیں|په مخ یا ګوته یې خلاص کړئ
Set up Face ID or fingerprint|فیس آئی ڈی یا فنگر پرنٹ لگائیں|په مخ یا ګوته ننوتل چالان کړئ
Turn off passkey|پاس کی سے لاگ ان بند کریں|په مخ یا ګوته ننوتل بند کړئ
Passkey unavailable or cancelled. Use your password.|تصدیق نہیں ہوئی۔ پاس ورڈ استعمال کریں۔|تایید ونه شو. پاسورډ وکاروئ.
Connect to the internet for Google sign-in|گوگل کے لیے انٹرنیٹ سے جڑیں|د ګوګل لپاره انټرنېټ چالان کړئ
Open online to finish offline setup|آف لائن استعمال کے لیے انٹرنیٹ کے ساتھ دوبارہ کھولیں|د انټرنېټ پرته کارولو لپاره لومړی انټرنېټ چالان کړئ او اپ بیا خلاص کړئ
Enter a valid email address|درست ای میل درج کریں|سم ایمیل ولیکئ
Enter a valid phone number|درست فون نمبر درج کریں|د موبایل سمه شمېره ولیکئ
Wrong password|پاس ورڈ غلط ہے|پاسورډ سم نه دی
Sign in with Google|گوگل سے لاگ ان کریں|د ګوګل له لارې ننوځئ
Google sign-in needs setup|گوگل لاگ ان ابھی دستیاب نہیں|د ګوګل له لارې ننوتل لا چمتو نه دي
Connect Google|گوگل سے جوڑیں|ګوګل ورسره وتړئ
Disconnect Google|گوگل سے رابطہ ختم کریں|ګوګل ترې لرې کړئ
Choose your shop email|دکان والی ای میل منتخب کریں|د دوکان ایمیل وټاکئ
Connect Google in Settings first|پہلے ترتیبات میں گوگل سے جوڑیں|لومړی ګوګل له خپل دوکان سره وتړئ
Biometric login|فنگر پرنٹ یا چہرے سے لاگ ان کریں|په ګوته یا مخ ننوځئ
Set up biometric login|فنگر پرنٹ یا چہرے سے لاگ ان فعال کریں|په ګوته یا مخ ننوتل فعال کړئ
Turn off biometric login|فنگر پرنٹ یا چہرے سے لاگ ان بند کریں|په ګوته یا مخ ننوتل بند کړئ
Check your phone’s biometric settings|فون میں فنگر پرنٹ یا چہرے کی ترتیبات دیکھیں|په موبایل کې د ګوتې یا مخ ترتیبات وګورئ
Try again|دوبارہ کوشش کریں|بیا هڅه وکړئ
Sign in first. Then open Settings to change your password.|پہلے لاگ ان کریں، پھر ترتیبات سے پاس ورڈ بدلیں۔|لومړی ننوځئ، بیا په ترتیباتو کې پاسورډ بدل کړئ.
Use your linked sign-in method to reset your password. None is set up on this device.|اس فون پر لاگ ان کا دوسرا طریقہ موجود نہیں ہے۔ پاس ورڈ سے لاگ ان کریں۔|په دې موبایل کې د ننوتلو بله لاره نشته. په پاسورډ ننوځئ.
Welcome back|خوش آمدید|ښه راغلاست
Log in to manage your shop.|اپنی دکان سنبھالنے کے لیے لاگ ان کریں۔|خپل دوکان ته ننوځئ.
Email or phone number|ای میل یا فون نمبر|ایمیل یا د موبایل شمېره
Enter email or phone|ای میل یا فون درج کریں|ایمیل یا شمېره ولیکئ
Enter password|پاس ورڈ درج کریں|پاسورډ ولیکئ
Password|پاس ورڈ|پاسورډ
Forgot password?|پاس ورڈ بھول گئے؟|پاسورډ مو هېر شوی؟
Log in|لاگ ان کریں|ننوځئ
or|یا|یا
Explore demo shop|ڈیمو دکان دیکھیں|د تمرین دوکان وګورئ
New here?|پہلی بار آئے ہیں؟|لومړی ځل دی؟
Set up your shop|اپنی دکان بنائیں|خپل دوکان جوړ کړئ
Owner name|مالک کا نام|ستاسو نوم
Shop name|دکان کا نام|د دوکان نوم
Phone number|فون نمبر|د موبایل شمېره
Email|ای میل|ایمیل
City|شہر|ښار
Confirm password|پاس ورڈ کی تصدیق|پاسورډ بیا ولیکئ
Create my shop|میری دکان بنائیں|زما دوکان جوړ کړئ
Use at least 8 characters.|کم از کم ۸ حروف استعمال کریں۔|لږ تر لږه ۸ توري وکاروئ.
Back to login|واپس لاگ ان پر جائیں|بېرته ننوتلو ته
Continue|جاری رکھیں|مخ ته لاړ شئ
Reset password|پاس ورڈ دوبارہ بنائیں|نوی پاسورډ جوړ کړئ
New password|نیا پاس ورڈ|نوی پاسورډ
Current password|موجودہ پاس ورڈ|اوسنی پاسورډ
Passwords do not match|پاس ورڈ ایک جیسے نہیں ہیں|دواړه پاسورډونه یو شان نه دي
Check your details and try again|تفصیلات دیکھ کر دوبارہ کوشش کریں|معلومات وګورئ او بیا هڅه وکړئ
This device already has an owner|اس آلے پر مالک پہلے سے موجود ہے|په دې وسیله مالک شته
Dashboard|ڈیش بورڈ|کور
Inventory|اسٹاک|مال
Purchases|خریداری|پېرودنې
Sales|فروخت|پلور
Reports|رپورٹس|راپورونه
Assalam-o-Alaikum|السلام علیکم|السلام علیکم
Today’s sales|آج کی فروخت|د نن خرڅلاو
Gross profit|مجموعی منافع|ګټه
Sold|فروخت شدہ|خرڅ شوي
Stock alerts|اسٹاک الرٹس|د مال خبرتیاوې
Low stock|کم اسٹاک|لږ پاتې دی
Out of stock|اسٹاک ختم|خلاص شوی
In stock|دستیاب|شته
Total products|کل مصنوعات|ټول توکي
Available stock|دستیاب اسٹاک|شته مال
Purchase value|خریداری کی مالیت|د پېرود ارزښت
Total sales|کل فروخت|ټول پلور
Total profit|کل منافع|ټوله ګټه
Quick actions|فوری کام|څه کوئ؟
Add product|مصنوعات شامل کریں|مال زیات کړئ
Purchase|خریداری|اخیستل
Sale|فروخت|خرڅول
Record sale|فروخت درج کریں|مال خرڅ کړئ
Record purchase|خریداری درج کریں|مال واخلئ
Stock overview|اسٹاک کا جائزہ|د زېرمې لنډیز
View all|سب دیکھیں|ټول وګورئ
Purchased|خریدا گیا|اخیستل شوي
Remaining|باقی|پاتې
Sales overview|فروخت کا جائزہ|د خرڅلاو حساب
Today|آج|نن
This week|اس ہفتے|دا اوونۍ
This month|اس ماہ|دا میاشت
Recent activity|حالیہ سرگرمی|وروستي کارونه
Search products or categories|مصنوعات یا اقسام تلاش کریں|مال یا ډول ولټوئ
All categories|تمام اقسام|ټول ډولونه
New category|نئی قسم|نوی ډول
Category|قسم|ډول
Product name|مصنوعات کا نام|د مال نوم
Description|تفصیل|نور معلومات
Purchase price|خریداری کی قیمت|د اخیستو بیه
Selling price|فروخت کی قیمت|د خرڅولو بیه
Initial stock|ابتدائی اسٹاک|د پیل مال
Unit|اکائی|واحد
Minimum stock|کم از کم اسٹاک|د کم مال حد
Choose image|تصویر منتخب کریں|عکس وټاکئ
Save product|محفوظ کریں|مال ثبت کړئ
Edit product|ترمیم کریں|مال بدل کړئ
Delete product|حذف کریں|مال لرې کړئ
Delete this product? Past transactions will stay in reports.|یہ مصنوعہ حذف کریں؟ سابقہ لین دین رپورٹس میں رہے گا۔|دا مال لرې کړئ؟ پخوانی حساب به په راپور کې پاتې وي.
Cancel|منسوخ|لغوه
Product details|مصنوعات کی تفصیل|د مال معلومات
Average purchase cost|اوسط خریداری لاگت|د اخیستو منځنۍ بیه
Estimated profit|متوقع منافع|اټکلي ګټه
Purchase history|خریداری کی تفصیل|د اخیستو حساب
Sales history|فروخت کی تفصیل|د خرڅلاو حساب
Stock history|اسٹاک کی تفصیل|د مال حساب
Stock adjustment|اسٹاک میں کمی|مال کم کړئ
Stock monitoring|اسٹاک کی نگرانی|د مال حساب
No records yet|ابھی کوئی اندراج نہیں|لا حساب نشته
All time|تمام وقت|ټول وخت
All products|تمام مصنوعات|ټول مال
From|سے|له
To|تک|تر
Product|مصنوعہ|مال
Quantity|مقدار|اندازه
Quantity to remove|نکالی جانے والی مقدار|د کمولو اندازه
Total|مجموعہ|ټول
Cost of goods sold|فروخت شدہ مال کی لاگت|د پلورل شویو توکو لګښت
Date|تاریخ|نېټه
Notes (optional)|نوٹ (اختیاری)|یادښت (اختیاري)
Reason|وجہ|لامل
Damaged stock|خراب مال|خراب مال
Missing stock|گم شدہ مال|ورک مال
Stock after entry|اندراج کے بعد اسٹاک|له ثبت وروسته زېرمه
Not enough stock|اسٹاک ناکافی ہے|دومره مال نشته
Check the quantity and date|مقدار اور تاریخ چیک کریں|اندازه او نېټه وګورئ
Purchase recorded|خریداری درج ہو گئی|اخیستل ثبت شول
Sale recorded|فروخت درج ہو گئی|خرڅلاو ثبت شو
Stock adjusted|اسٹاک درست ہو گیا|مال کم شو
Record another|مزید درج کریں|بل هم ثبت کړئ
Save|محفوظ کریں|خوندي کړئ
Changes saved|تبدیلیاں محفوظ ہوگئیں|بدلونونه خوندي شول
Daily|روزانہ|ورځ
Weekly|ہفتہ وار|اوونۍ
Monthly|ماہانہ|میاشت
Revenue|آمدنی|د خرڅلاو پیسې
Profit margin|شرح منافع|د ګټې سلنه
Stock value|اسٹاک کی مالیت|د زېرمې ارزښت
Profile & settings|پروفائل اور ترتیبات|زما دوکان
Edit profile|پروفائل تبدیل کریں|خپل معلومات بدل کړئ
Change password|پاس ورڈ تبدیل کریں|پاسورډ بدل کړئ
Shop information|دکان کی معلومات|د دوکان معلومات
Currency|کرنسی|پیسې
Language|زبان|ژبه
Dark theme|ڈارک تھیم|تیاره بڼه
Notifications|اطلاعات|خبرتیاوې
Daily sales summary|روزانہ فروخت کا خلاصہ|د ورځني پلور لنډیز
Stock alert settings|اسٹاک الرٹ کی ترتیبات|د کم مال خبرتیا
Alert at minimum level|کم از کم سطح پر اطلاع|په لږه کچه خبرتیا
Help & support|مدد اور رہنمائی|مرسته
Log out|لاگ آؤٹ|وتل
Log out of this shop?|دکان سے لاگ آؤٹ کریں؟|له دوکان څخه وځئ؟
Demo shop|نمونہ دکان|د تمرین دوکان
Back|واپس|شاته
kg|کلو|کیلو
gram|گرام|ګرام
packet|پیکٹ|پاکټ
box|ڈبہ|بکس
Almonds|بادام|بادام
Cashews|کاجو|کاجو
Pistachios|پستہ|پسته
Walnuts|اخروٹ|غوزان
Dates|کھجور|خرما
Figs|انجیر|انځر
Raisins|کشمش|ممیز
Peanuts|مونگ پھلی|ممپلي
Dried apricots|خشک خوبانی|وچ زردالو
Mixed dry fruits|مخلوط خشک میوہ|ګډې وچې مېوې
Other dry fruits|دیگر خشک میوہ جات|نورې وچې مېوې
Available stock equals purchases minus sales and adjustments.|خریداری سے فروخت اور خراب یا گم شدہ مال نکال کر دستیاب اسٹاک بنتا ہے۔|له اخیستل شوي مال نه خرڅ شوی، خراب او ورک مال کم کړئ. پاتې مال ستاسو دی.
Profit is sales minus the weighted average cost of goods sold. Expenses are excluded.|منافع فروخت میں سے مال کی وزنی اوسط لاگت نکال کر بنتا ہے۔ دیگر اخراجات شامل نہیں۔|د خرڅلاو له پیسو د هماغه مال د اخیستو بیه کمه کړئ. پاتې پیسې ګټه ده. نور لګښتونه پکې نه دي کم شوي.
Record each purchase at its actual price. The average cost updates automatically.|ہر خریداری اصل قیمت پر درج کریں۔ اوسط لاگت خود بدلتی ہے۔|مال په هغه بیه ولیکئ چې اخیستی مو دی. منځنۍ بیه پخپله حسابېږي.
Each product keeps its unit after the first transaction.|پہلے لین دین کے بعد اکائی تبدیل نہیں ہو سکتی۔|له لومړي ثبت وروسته د توکي واحد نه بدلېږي.
Shop data stays on this device. Uninstalling deletes it.|ریکارڈ اسی آلے پر رہتا ہے۔ ایپ حذف کرنے سے یہ مٹ جائے گا۔|حساب په دې موبایل کې دی. که اپ لرې کړئ، حساب به هم ورک شي.
Demo changes reset on logout.|لاگ آؤٹ پر ڈیمو کی تبدیلیاں مٹ جائیں گی۔|له دوکان نه چې ووځئ، د تمرین حساب ختمېږي.
Could not save. Check device storage.|محفوظ نہیں ہوا۔ جگہ چیک کریں۔|خوندي نه شو. د وسیلې ځای وګورئ.
Show or hide password|پاس ورڈ دکھائیں یا چھپائیں|پاسورډ ښکاره یا پټ کړئ
Please fill in all required fields|ضروری معلومات درج کریں|اړین معلومات ولیکئ
Stock notifications|اسٹاک کی اطلاعات|د مال خبرتیاوې
Sale price|قیمت فروخت|د پلور بیه
All clear|سب ٹھیک ہے|هر څه سم دي
No matching products|کوئی مصنوعہ نہیں ملی|توکي ونه موندل شول
Buy price|خرید کی قیمت|د اخیستو بیه
Sell price|فروخت کی قیمت|د خرڅولو بیه
Buy|خریدیں|واخلئ
Sell|بیچیں|خرڅ کړئ
Profit|منافع|ګټه
Choose a picture|تصویر چنیں|عکس وټاکئ
Other product|کوئی اور چیز|بل مال
History|پرانا حساب|پخوانی حساب
What did you buy?|کیا خریدا؟|څه مو واخیستل؟
What did you sell?|کیا بیچا؟|څه مو خرڅ کړل؟
Add your first product|پہلے مال شامل کریں|لومړی مال زیات کړئ
Tap − for each unit sold|جتنا بیچا، اتنی بار − دبائیں|د خرڅولو لپاره − کېکاږئ
Tap + to add stock|مال بڑھانے کے لیے + دبائیں|د مال زیاتولو لپاره + کېکاږئ
Sell one more|ایک اور بیچیں|یو بل خرڅ کړئ
One less|ایک کم کریں|یو کم کړئ
Undo one|ایک واپس کریں|یو بېرته زیات کړئ
Add one|ایک بڑھائیں|یو زیات کړئ
Total cost|کل لاگت|د اخیستو پیسې
Money received|کل کتنے روپے ملے؟|څو روپۍ مو واخیستې؟
Save sale|فروخت محفوظ کریں|خرڅلاو ثبت کړئ
Save purchase|خریداری محفوظ کریں|اخیستل ثبت کړئ
Date and notes|تاریخ اور نوٹ|نېټه او یادښت
More options|مزید تفصیل|نور معلومات
Shop report|دکان کا حساب|د دوکان حساب
Purchases, sales and profit|خریداری، فروخت اور منافع|اخیستل، خرڅلاو او ګټه
Download PDF|پی ڈی ایف ڈاؤن لوڈ کریں|PDF واخلئ
Change date|تاریخ بدلیں|نېټه بدله کړئ
Gross profit before expenses|منافع میں سے دوسرے اخراجات نہیں نکالے گئے۔|نور لګښتونه له ګټې نه دي کم شوي.
PDF saved|پی ڈی ایف محفوظ ہو گئی|PDF خوندي شو`;
for (const row of words.split("\n")) {
  const [en, ur, ps] = row.split("|");
  translations.set(en, { en, ur, ps });
}
function t(key) {
  return translations.get(key)?.[lang] ?? key;
}
