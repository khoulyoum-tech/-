export interface AlgerianMunicipality {
  nameAr: string;
  nameFr: string;
  wilayaId: string;
  wilayaCode: string;
  wilayaNameAr: string;
  lat: number;
  lng: number;
}

interface WilayaSeed {
  id: string;
  code: string;
  ar: string;
  lat: number;
  lng: number;
  communes: [string, string][];
}

// Comprehensive directory of Algerian Wilayas (01-69) and their major Daïras & Municipalities (البلديات)
const WILAYA_COMMUNE_SEEDS: WilayaSeed[] = [
  { id: 'adrar', code: '01', ar: 'أدرار', lat: 27.8742, lng: -0.2939, communes: [['أدرار', 'Adrar'], ['رقان', 'Reggane'], ['أولف', 'Aoulef'], ['تسابيت', 'Tsabit'], ['فنوغيل', 'Fenoughil'], ['زاوية كنتة', 'Zaouiet Kounta']] },
  { id: 'chlef', code: '02', ar: 'الشلف', lat: 36.1653, lng: 1.3345, communes: [['الشلف', 'Chlef'], ['تنس', 'Ténès'], ['وادي الفضة', 'Oued Fodda'], ['بوقادير', 'Boukadir'], ['عين مران', 'Aïn Merane'], ['الشطية', 'Chettia'], ['الكريمية', 'El Karimia']] },
  { id: 'laghouat', code: '03', ar: 'الأغواط', lat: 33.8000, lng: 2.8651, communes: [['الأغواط', 'Laghouat'], ['عين ماضي', 'Aïn Madhi'], ['قصر الحيران', 'Ksar El Hirane'], ['حاسي الرمل', 'Hassi R’Mel'], ['قلتة سيدي سعد', 'Gueltat Sidi Saad']] },
  { id: 'oum-el-bouaghi', code: '04', ar: 'أم البواقي', lat: 35.8754, lng: 7.1135, communes: [['أم البواقي', 'Oum El Bouaghi'], ['عين البيضاء', 'Aïn Beïda'], ['عين مليلة', 'Aïn M’lila'], ['مسكيانة', 'Meskiana'], ['عين فكرون', 'Aïn Fakroun'], ['سيقوس', 'Sigus']] },
  { id: 'batna', code: '05', ar: 'باتنة', lat: 35.5559, lng: 6.1741, communes: [['باتنة', 'Batna'], ['عين التوتة', 'Aïn Touta'], ['أريس', 'Arris'], ['مروانة', 'Merouana'], ['تازولت', 'Tazoult'], ['نقاوس', 'N’Gaous'], ['سريانة', 'Seriana'], ['تيمقاد', 'Timgad']] },
  { id: 'bejaia', code: '06', ar: 'بجاية', lat: 36.7525, lng: 5.0556, communes: [['بجاية', 'Béjaïa'], ['أقبو', 'Akbou'], ['سيدي عيش', 'Sidi Aïch'], ['خراطة', 'Kherrata'], ['أميزور', 'Amizour'], ['القصر', 'El Kseur'], ['تيشي', 'Tichy']] },
  { id: 'biskra', code: '07', ar: 'بسكرة', lat: 34.8481, lng: 5.7248, communes: [['بسكرة', 'Biskra'], ['طولقة', 'Tolga'], ['سيدي عقبة', 'Sidi Okba'], ['زريبة الوادي', 'Zeribet El Oued'], ['أورلال', 'Ourlal'], ['الوطاية', 'El Outaya']] },
  { id: 'bechar', code: '08', ar: 'بشار', lat: 31.6167, lng: -2.2167, communes: [['بشار', 'Béchar'], ['القنادسة', 'Kenadsa'], ['العبادلة', 'Abadla'], ['تاغيت', 'Taghit'], ['بني ونيف', 'Béni Ounif']] },
  { id: 'blida', code: '09', ar: 'البليدة', lat: 36.4700, lng: 2.8277, communes: [['البليدة', 'Blida'], ['بوفاريك', 'Boufarik'], ['الأربعاء', 'Larbaâ'], ['أولاد يعيش', 'Ouled Yaïch'], ['موزاية', 'Mouzaïa'], ['العفرون', 'El Affroun'], ['بوقرة', 'Bougara']] },
  { id: 'bouira', code: '10', ar: 'البويرة', lat: 36.3749, lng: 3.9020, communes: [['البويرة', 'Bouira'], ['سور الغزلان', 'Sour El Ghozlane'], ['الأخضرية', 'Lakhdaria'], ['عين بسام', 'Aïn Bessem'], ['مشدالله', 'M’Chedallah'], ['برج أوخريص', 'Bordj Okhriss']] },
  { id: 'tamanrasset', code: '11', ar: 'تمنراست', lat: 22.7850, lng: 5.5228, communes: [['تمنراست', 'Tamanrasset'], ['سيلت', 'Silet'], ['تاظروك', 'Tazrouk'], ['إدلس', 'Idlès'], ['أبالسة', 'Abalessa']] },
  { id: 'tebessa', code: '12', ar: 'تبسة', lat: 35.4042, lng: 8.1242, communes: [['تبسة', 'Tébessa'], ['الشريعة', 'Cheria'], ['العوينات', 'El Aouinet'], ['الونزة', 'El Ouenza'], ['مرسط', 'Morsott'], ['نقرين', 'Negrine'], ['العقلة', 'El Ogla'], ['بكارية', 'Bekkaria'], ['الحمامات', 'Hammamet'], ['بئر مقدم', 'Bir Mokkadem'], ['بولحاف الدير', 'Boulhaf Dir'], ['سطح قنتيس', 'Stah Guentis'], ['صفصاف الوسرى', 'Safsaf El Ouesra'], ['الماء الأبيض', 'El Ma Labiodh']] },
  { id: 'tlemcen', code: '13', ar: 'تلمسان', lat: 34.8783, lng: -1.3150, communes: [['تلمسان', 'Tlemcen'], ['مغنية', 'Maghnia'], ['الغزوات', 'Ghazaouet'], ['منصورة', 'Mansourah'], ['شتوان', 'Chetouane'], ['رمشي', 'Remchi'], ['سبدو', 'Sebdou'], ['ندرومة', 'Nedroma']] },
  { id: 'tiaret', code: '14', ar: 'تيارت', lat: 35.3710, lng: 1.3170, communes: [['تيارت', 'Tiaret'], ['فرندة', 'Frenda'], ['السوقر', 'Sougueur'], ['مهدية', 'Mahdia'], ['رحوية', 'Rahouia'], ['عين الذهب', 'Aïn Deheb']] },
  { id: 'tizi-ouzou', code: '15', ar: 'تيزي وزو', lat: 36.7118, lng: 4.0459, communes: [['تيزي وزو', 'Tizi Ouzou'], ['عزازقة', 'Azazga'], ['ذراع الميزان', 'Draâ El Mizan'], ['الأربعاء نايث إيراثن', 'Larbaâ Nath Irathen'], ['تيقزيرت', 'Tigzirt'], ['عين الحمام', 'Aïn El Hammam'], ['ذراع بن خدة', 'Draâ Ben Khedda']] },
  { id: 'algiers', code: '16', ar: 'الجزائر العاصمة', lat: 36.7538, lng: 3.0588, communes: [['عين البنيان', 'Aïn Benian'], ['الجزائر الوسطى', 'Alger-Centre'], ['باب الوادي', 'Bab El Oued'], ['حسين داي', 'Hussein Dey'], ['الحراش', 'El Harrach'], ['باب الزوار', 'Bab Ezzouar'], ['بئر مراد رايس', 'Bir Mourad Raïs'], ['بئر خادم', 'Birkhadem'], ['بوزريعة', 'Bouzaréah'], ['درارية', 'Draria'], ['زرالدة', 'Zéralda'], ['سطاوالي', 'Staouéli'], ['الرويبة', 'Rouïba'], ['رغاية', 'Reghaïa'], ['الشراقة', 'Chéraga'], ['دالي إبراهيم', 'Dely Ibrahim'], ['بني مسوس', 'Beni Messous'], ['الأبيار', 'El Biar'], ['حيدرة', 'Hydra'], ['المرادية', 'El Mouradia'], ['المحمدية', 'El Mohammadia'], ['برج الكيفان', 'Bordj El Kiffan'], ['عين طاية', 'Aïn Taya'], ['الحمامات', 'Hammamet'], ['الرايس حميدو', 'Raïs Hamidou'], ['بولوغين', 'Bologhine'], ['سيدي امحمد', 'Sidi M’Hamed'], ['القبة', 'Kouba'], ['براقي', 'Baraki'], ['وادي السمار', 'Oued Smar'], ['جسر قسنطينة', 'Gué de Constantine']] },
  { id: 'djelfa', code: '17', ar: 'الجلفة', lat: 34.6728, lng: 3.2630, communes: [['الجلفة', 'Djelfa'], ['حاسي بحبح', 'Hassi Bahbah'], ['الشارف', 'Charef'], ['الإدريسية', 'El Idrissia'], ['دار الشيوخ', 'Dar Chioukh'], ['فيض البطمة', 'Faidh El Botma']] },
  { id: 'jijel', code: '18', ar: 'جيجل', lat: 36.8205, lng: 5.7667, communes: [['جيجل', 'Jijel'], ['الطاهير', 'Taher'], ['الميلية', 'El Milia'], ['العوانة', 'El Aouana'], ['زيامة منصورية', 'Ziama Mansouriah'], ['الشقفة', 'Chekfa']] },
  { id: 'setif', code: '19', ar: 'سطيف', lat: 36.1911, lng: 5.4137, communes: [['سطيف', 'Sétif'], ['العلمة', 'El Eulma'], ['عين ولمان', 'Aïn Oulmene'], ['بوقاعة', 'Bougaâ'], ['عين الكبيرة', 'Aïn El Kebira'], ['صالح باي', 'Salah Bey'], ['جميلة', 'Djémila']] },
  { id: 'saida', code: '20', ar: 'سعيدة', lat: 34.8303, lng: 0.1517, communes: [['سعيدة', 'Saïda'], ['عين الحجر', 'Aïn El Hadjar'], ['يوب', 'Youb'], ['سيدي بوبكر', 'Sidi Boubekeur'], ['الحساسنة', 'El Hassasna']] },
  { id: 'skikda', code: '21', ar: 'سكيكدة', lat: 36.8762, lng: 6.9092, communes: [['سكيكدة', 'Skikda'], ['عزابة', 'Azzaba'], ['القل', 'Collo'], ['الحروش', 'El Harrouch'], ['تمالوس', 'Tamalous'], ['رمضان جمال', 'Ramdane Djamel']] },
  { id: 'sidi-bel-abbes', code: '22', ar: 'سيدي بلعباس', lat: 35.1899, lng: -0.6309, communes: [['سيدي بلعباس', 'Sidi Bel Abbès'], ['تلاغ', 'Télagh'], ['سفيزف', 'Sfisef'], ['بن باديس', 'Ben Badis'], ['رأس الماء', 'Ras El Ma']] },
  { id: 'annaba', code: '23', ar: 'عنابة', lat: 36.9000, lng: 7.7667, communes: [['عنابة', 'Annaba'], ['البوني', 'El Bouni'], ['الحجار', 'El Hadjar'], ['برحال', 'Berrahal'], ['سيدي عمار', 'Sidi Amar'], ['عين الباردة', 'Aïn Berda'], ['شطايبي', 'Chetaïbi']] },
  { id: 'guelma', code: '24', ar: 'قالمة', lat: 36.4621, lng: 7.4261, communes: [['قالمة', 'Guelma'], ['بوشقوف', 'Bouchegouf'], ['وادي الزناتي', 'Oued Zenati'], ['حمام دباغ', 'Hammam Debagh'], ['هيليوبوليس', 'Héliopolis']] },
  { id: 'constantine', code: '25', ar: 'قسنطينة', lat: 36.3650, lng: 6.6147, communes: [['قسنطينة', 'Constantine'], ['الخروب', 'El Khroub'], ['علي منجلي', 'Ali Mendjeli'], ['ديدوش مراد', 'Didouche Mourad'], ['حامة بوزيان', 'Hamma Bouziane'], ['عين سمارة', 'Aïn Smara'], ['زيغود يوسف', 'Zighoud Youcef']] },
  { id: 'medea', code: '26', ar: 'المدية', lat: 36.2642, lng: 2.7539, communes: [['المدية', 'Médéa'], ['البرواقية', 'Berrouaghia'], ['بني سليمان', 'Béni Slimane'], ['تابلاط', 'Tablat'], ['عين بوسيف', 'Aïn Boucif']] },
  { id: 'mostaganem', code: '27', ar: 'مستغانم', lat: 35.9312, lng: 0.0892, communes: [['مستغانم', 'Mostaganem'], ['عين تادلس', 'Aïn Tédelès'], ['سيدي علي', 'Sidi Ali'], ['ماسرة', 'Mesra'], ['حاسي ماماش', 'Hassi Mamèche']] },
  { id: 'msila', code: '28', ar: 'المسيلة', lat: 35.7058, lng: 4.5419, communes: [['المسيلة', 'M’Sila'], ['سيدي عيسى', 'Sidi Aïssa'], ['مقرة', 'Magra'], ['عين الملح', 'Aïn El Melh'], ['أولاد دراج', 'Ouled Derradj'], ['حمام الضلعة', 'Hammam Dhalaâ']] },
  { id: 'mascara', code: '29', ar: 'معسكر', lat: 35.3966, lng: 0.1403, communes: [['معسكر', 'Mascara'], ['سيق', 'Sig'], ['المحمدية', 'Mohammadia'], ['تيغنيف', 'Tighennif'], ['غريس', 'Ghriss'], ['بوحنيفية', 'Bou Hanifia']] },
  { id: 'ouargla', code: '30', ar: 'ورقلة', lat: 31.9493, lng: 5.3250, communes: [['ورقلة', 'Ouargla'], ['حاسي مسعود', 'Hassi Messaoud'], ['الرويسات', 'Rouissat'], ['سيدي خويلد', 'Sidi Khouiled'], ['انقوسة', 'N’Goussa']] },
  { id: 'oran', code: '31', ar: 'وهران', lat: 35.6969, lng: -0.6331, communes: [['وهران', 'Oran'], ['السانية', 'Es Sénia'], ['بئر الجير', 'Bir El Djir'], ['أرزيو', 'Arzew'], ['عين الترك', 'Aïn El Turk'], ['وادي تليلات', 'Oued Tlélat'], ['بطيوة', 'Bethioua'], ['قديل', 'Gdyel']] },
  { id: 'el-bayadh', code: '32', ar: 'البيض', lat: 33.6832, lng: 1.0193, communes: [['البيض', 'El Bayadh'], ['بوقطب', 'Bougtoub'], ['بريزينة', 'Brezina'], ['بوسمغون', 'Boussemghoun'], ['شلالة', 'Chellala']] },
  { id: 'illizi', code: '33', ar: 'إليزي', lat: 26.5050, lng: 8.4820, communes: [['إليزي', 'Illizi'], ['عين أمناس', 'In Amenas'], ['برج عمر إدريس', 'Bordj Omar Driss'], ['دبداب', 'Debdeb']] },
  { id: 'bordj-bou-arreridj', code: '34', ar: 'برج بوعريريج', lat: 36.0732, lng: 4.7611, communes: [['برج بوعريريج', 'Bordj Bou Arréridj'], ['رأس الوادي', 'Ras El Oued'], ['مجانة', 'Medjana'], ['المنصورة', 'Mansourah'], ['برج زمورة', 'Bordj Zemoura']] },
  { id: 'boumerdes', code: '35', ar: 'بومرداس', lat: 36.7664, lng: 3.4772, communes: [['بومرداس', 'Boumerdès'], ['بودواو', 'Boudouaou'], ['برج منايل', 'Bordj Menaïel'], ['دلس', 'Dellys'], ['الثنية', 'Thénia'], ['خميس الخشنة', 'Khemis El Khechna']] },
  { id: 'el-tarf', code: '36', ar: 'الطارف', lat: 36.7672, lng: 8.3138, communes: [['الطارف', 'El Tarf'], ['القالة', 'El Kala'], ['بن مهيدي', 'Ben M’Hidi'], ['الذرعان', 'Dréan'], ['بوثلجة', 'Boutheldja'], ['بوحجار', 'Bouhadjar']] },
  { id: 'tindouf', code: '37', ar: 'تندوف', lat: 27.6711, lng: -8.1474, communes: [['تندوف', 'Tindouf'], ['أم العسل', 'Oum El Assel']] },
  { id: 'tissemsilt', code: '38', ar: 'تيسمسيلت', lat: 35.6072, lng: 1.8108, communes: [['تيسمسيلت', 'Tissemsilt'], ['ثنية الحد', 'Théniet El Had'], ['برج بونعامة', 'Bordj Bou Naâma'], ['لرجام', 'Lardjem']] },
  { id: 'el-oued', code: '39', ar: 'الوادي', lat: 33.3561, lng: 6.8632, communes: [['الوادي', 'El Oued'], ['قمار', 'Guemar'], ['الرباح', 'Robbah'], ['الرقيبة', 'Reguiba'], ['الدبيلة', 'Debila'], ['طالب العربي', 'Taleb Larbi']] },
  { id: 'khenchela', code: '40', ar: 'خنشلة', lat: 35.4358, lng: 7.1433, communes: [['خنشلة', 'Khenchela'], ['قايس', 'Kaïs'], ['ششار', 'Chechar'], ['بوحمامة', 'Bouhmama'], ['أولاد رشاش', 'Ouled Rechache'], ['بابار', 'Babar']] },
  { id: 'souk-ahras', code: '41', ar: 'سوق أهراس', lat: 36.2864, lng: 7.9511, communes: [['سوق أهراس', 'Souk Ahras'], ['سدراتة', 'Sedrata'], ['مداوروش', 'M’Daourouch'], ['تاورة', 'Taoura'], ['الحدادة', 'Haddada'], ['أم العظائم', 'Oum El Adhaim']] },
  { id: 'tipaza', code: '42', ar: 'تيبازة', lat: 36.5897, lng: 2.4475, communes: [['تيبازة', 'Tipaza'], ['القليعة', 'Koléa'], ['شرشال', 'Cherchell'], ['بوسماعيل', 'Bou Ismaïl'], ['حجوط', 'Hadjout'], ['فوكة', 'Fouka'], ['قوراية', 'Gouraya']] },
  { id: 'mila', code: '43', ar: 'ميلة', lat: 36.4503, lng: 6.2644, communes: [['ميلة', 'Mila'], ['شلغوم العيد', 'Chelghoum Laïd'], ['فرجيوة', 'Ferdjioua'], ['تاجنانت', 'Tadjenanet'], ['قرارم قوقة', 'Grarem Gouga'], ['وادي العثمانية', 'Oued Athmania']] },
  { id: 'ain-defla', code: '44', ar: 'عين الدفلى', lat: 36.2641, lng: 1.9679, communes: [['عين الدفلى', 'Aïn Defla'], ['خميس مليانة', 'Khemis Miliana'], ['مليانة', 'Miliana'], ['العطاف', 'El Attaf'], ['جندل', 'Djendel']] },
  { id: 'naama', code: '45', ar: 'النعامة', lat: 33.2667, lng: -0.3167, communes: [['النعامة', 'Naâma'], ['المشرية', 'Mécheria'], ['عين الصفراء', 'Aïn Sefra'], ['عسلة', 'Asla'], ['صفيصيفة', 'Sfissifa']] },
  { id: 'ain-temouchent', code: '46', ar: 'عين تموشنت', lat: 35.2975, lng: -1.1404, communes: [['عين تموشنت', 'Aïn Témouchent'], ['بني صاف', 'Béni Saf'], ['حمام بوحجر', 'Hammam Bou Hadjar'], ['العامرية', 'El Amria'], ['المالح', 'El Malah']] },
  { id: 'ghardaia', code: '47', ar: 'غرداية', lat: 32.4909, lng: 3.6735, communes: [['غرداية', 'Ghardaïa'], ['متليلي', 'Metlili'], ['القررارة', 'El Guerrara'], ['بريان', 'Berriane'], ['بنورة', 'Bounoura'], ['العطف', 'El Atteuf']] },
  { id: 'relizane', code: '48', ar: 'غليزان', lat: 35.7373, lng: 0.5560, communes: [['غليزان', 'Relizane'], ['وادي رهيو', 'Oued Rhiou'], ['مازونة', 'Mazouna'], ['سيدي امحمد بن علي', 'Sidi M’Hamed Ben Ali'], ['عمي موسى', 'Ammi Moussa']] },
  { id: 'timimoun', code: '49', ar: 'تيميمون', lat: 29.2639, lng: 0.2310, communes: [['تيميمون', 'Timimoun'], ['أوقروت', 'Aougrout'], ['شروين', 'Charouine'], ['تinerkouk', 'Tinerkouk']] },
  { id: 'bordj-badji-mokhtar', code: '50', ar: 'برج باجي مختار', lat: 21.3275, lng: 0.9553, communes: [['برج باجي مختار', 'Bordj Badji Mokhtar'], ['تيمياوين', 'Timiaouine']] },
  { id: 'ouled-djellal', code: '51', ar: 'أولاد جلال', lat: 34.4333, lng: 5.0667, communes: [['أولاد جلال', 'Ouled Djellal'], ['سيدي خالد', 'Sidi Khaled'], ['الدوسن', 'Doucen'], ['الشعيبة', 'Chaïba']] },
  { id: 'beni-abbes', code: '52', ar: 'بني عباس', lat: 30.1322, lng: -2.1667, communes: [['بني عباس', 'Béni Abbès'], ['كرزاز', 'Kerzaz'], ['الوطاء', 'El Ouata'], ['تبلبالة', 'Tabelbala']] },
  { id: 'in-salah', code: '53', ar: 'عين صالح', lat: 27.1935, lng: 2.4607, communes: [['عين صالح', 'In Salah'], ['إن غار', 'In Ghar'], ['فقارة الزوى', 'Foggaret Ezzaouia']] },
  { id: 'in-guezzam', code: '54', ar: 'عين قزام', lat: 19.5720, lng: 5.7689, communes: [['عين قزام', 'In Guezzam'], ['تين زواتين', 'Tin Zaouatine']] },
  { id: 'touggourt', code: '55', ar: 'تقرت', lat: 33.1053, lng: 6.0580, communes: [['تقرت', 'Touggourt'], ['تماسين', 'Témacine'], ['المقارين', 'Mégarine'], ['الطيبات', 'Taïbet'], ['النزلة', 'Nezla']] },
  { id: 'djanet', code: '56', ar: 'جانت', lat: 24.5542, lng: 9.4844, communes: [['جانت', 'Djanet'], ['برج الحواس', 'Bordj El Haouas']] },
  { id: 'el-mghair', code: '57', ar: 'المغير', lat: 33.9506, lng: 5.9242, communes: [['المغير', 'El M’Ghair'], ['جامعة', 'Djamaâ'], ['سيدي خليل', 'Sidi Khellil'], ['أم الطيور', 'Oum Touyour']] },
  { id: 'el-meniaa', code: '58', ar: 'المنيعة', lat: 30.5792, lng: 2.8792, communes: [['المنيعة', 'El Meniaa'], ['حاسي القارة', 'Hassi El Gara'], ['حاسي الفحل', 'Hassi Fehal']] },
  { id: 'aflou', code: '59', ar: 'أفلو', lat: 34.1128, lng: 2.1023, communes: [['أفلو', 'Aflou'], ['وادي مرة', 'Oued Morra'], ['سيدي بوزيد', 'Sidi Bouzid']] },
  { id: 'barika', code: '60', ar: 'بريكة', lat: 35.3890, lng: 5.3658, communes: [['بريكة', 'Barika'], ['الجزار', 'Djezzar'], ['بيطام', 'Bitam'], ['أمدوكال', 'M’Doukel']] },
  { id: 'el-kantara', code: '61', ar: 'القنطرة', lat: 35.2194, lng: 5.7064, communes: [['القنطرة', 'El Kantara'], ['عين زعطوط', 'Aïn Zaatout'], ['جمورة', 'Djemorah']] },
  { id: 'bir-el-ater', code: '62', ar: 'بئر العاتر', lat: 34.7450, lng: 8.0600, communes: [['بئر العاتر', 'Bir El Ater'], ['العقلة المالحة', 'El Ogla El Malha'], ['الشريعة الجنوبية', 'Negrine Nord']] },
  { id: 'el-aricha', code: '63', ar: 'العريشة', lat: 34.2225, lng: -1.2533, communes: [['العريشة', 'El Aricha'], ['القور', 'El Gor'], ['سيدي الجيلالي', 'Sidi Djillali']] },
  { id: 'ksar-chellala', code: '64', ar: 'قصر الشلالة', lat: 35.2122, lng: 2.3189, communes: [['قصر الشلالة', 'Ksar Chellala'], ['سرغين', 'Serghine'], ['زمالة الأمير عبد القادر', 'Zmalet El Emir Abdelkader']] },
  { id: 'ain-oussara', code: '65', ar: 'عين وسارة', lat: 35.4514, lng: 2.9044, communes: [['عين وسارة', 'Aïn Oussara'], ['سيدي لعجال', 'Sidi Ladjel'], ['حاسي فدول', 'Hassi Fedoul'], ['قرنيني', 'Guernini']] },
  { id: 'messaad', code: '66', ar: 'مسعد', lat: 34.1667, lng: 3.5000, communes: [['مسعد', 'Messaad'], ['دلدول', 'Deldoul'], ['فيض البطمة', 'Guettara'], ['سد رحال', 'Sed Rahal']] },
  { id: 'ksar-el-boukhari', code: '67', ar: 'قصر البخاري', lat: 35.8889, lng: 2.7491, communes: [['قصر البخاري', 'Ksar El Boukhari'], ['بوغزول', 'Boughzoul'], ['الشهبونية', 'Chahbounia']] },
  { id: 'bou-saada', code: '68', ar: 'بوسعادة', lat: 35.2092, lng: 4.1817, communes: [['بوسعادة', 'Bou Saâda'], ['سيدي عامر', 'Sidi Ameur'], ['بن سرور', 'Ben Srour'], ['الهامل', 'El Hamel']] },
  { id: 'el-abiodh-sidi-cheikh', code: '69', ar: 'الأبيض سيدي الشيخ', lat: 32.8930, lng: 0.5484, communes: [['الأبيض سيدي الشيخ', 'El Abiodh Sidi Cheikh'], ['عين العراك', 'Aïn El Orak'], ['البنود', 'El Bnoud']] },
];

export const ALGERIA_MUNICIPALITIES: AlgerianMunicipality[] = WILAYA_COMMUNE_SEEDS.flatMap((w) =>
  w.communes.map(([nameAr, nameFr], idx) => ({
    nameAr,
    nameFr,
    wilayaId: w.id,
    wilayaCode: w.code,
    wilayaNameAr: w.ar,
    lat: Number((w.lat + ((idx % 3) - 1) * 0.045).toFixed(4)),
    lng: Number((w.lng + (Math.floor(idx / 3) - 1) * 0.055).toFixed(4)),
  }))
);

export function getMunicipalitiesForWilaya(wilayaId: string): AlgerianMunicipality[] {
  return ALGERIA_MUNICIPALITIES.filter((m) => m.wilayaId === wilayaId);
}
