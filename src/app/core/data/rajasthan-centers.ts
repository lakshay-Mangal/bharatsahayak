export interface DistrictCenter {
  state: string;
  district: string;
  districtHi: string;
  kioskBrand: string;
  portalUrl: string;
  kvkName: string;
  kvkAddress: string;
  agricultureOffice: string;
  mapsQueryEmitra: string;
  mapsQueryKvk: string;
}

export interface HelplineItem {
  name: string;
  nameHi: string;
  number: string;
  state: string;
  description: string;
  descriptionHi: string;
}

export interface SeasonalDeadline {
  id: string;
  schemeId: string;
  title: string;
  titleHi: string;
  season: 'Kharif' | 'Rabi' | 'Year-Round';
  window: string;
  windowHi: string;
  action: string;
  actionHi: string;
}

export const RAJASTHAN_HELPLINES: HelplineItem[] = [
  {
    name: 'Kisan Call Centre (All India)',
    nameHi: 'किसान कॉल सेंटर (अखिल भारतीय)',
    number: '18001801551',
    state: 'All India',
    description: 'Free agricultural, crop disease, seed, and scheme guidance across all Indian states & regional languages',
    descriptionHi: 'देश के सभी राज्यों में खेती, फसल रोग, बीज और सरकारी योजनाओं के लिए निःशुल्क सलाह',
  },
  {
    name: 'PM-KISAN National Helpline',
    nameHi: 'PM-KISAN राष्ट्रीय हेल्पलाइन',
    number: '155261',
    state: 'All India',
    description: 'Installment status, e-KYC, land seeding & Aadhaar bank linkage support',
    descriptionHi: 'किस्त स्थिति, ई-केवाईसी, भूमि सत्यापन और बैंक लिंकिंग सहायता',
  },
  {
    name: 'PM Fasal Bima Yojana (PMFBY)',
    nameHi: 'पीएम फसल बीमा हेल्पलाइन',
    number: '14447',
    state: 'All India',
    description: 'Crop loss intimation within 72 hours & insurance claim status',
    descriptionHi: '72 घंटे के भीतर फसल नुकसान सूचना और बीमा क्लेम स्थिति',
  },
  {
    name: 'Rajasthan & MP Sampark Helpline',
    nameHi: 'राजस्थान व मध्य प्रदेश संपर्क हेल्पलाइन',
    number: '181',
    state: 'Rajasthan / MP',
    description: '24x7 state schemes, Jan Aadhaar, Chiranjeevi, Pensions, Kisan Kalyan & kiosk grievances',
    descriptionHi: '24x7 राज्य योजनाएं, जन आधार, चिरंजीवी, पेंशन और ई-मित्र सहायता',
  },
  {
    name: 'Karnataka Raitha Mitra Helpline',
    nameHi: 'कर्नाटक रैत मित्र हेल्पलाइन',
    number: '18004253553',
    state: 'Karnataka',
    description: 'FRUITS farmer ID, Krishi Bhagya, Yashasvini & Karnataka agriculture support',
    descriptionHi: 'FRUITS किसान आईडी, कृषि भाग्य, यशस्विनी व कर्नाटक कृषि सहायता',
  },
  {
    name: 'Maharashtra Agri / Namo Shetkari Helpline',
    nameHi: 'महाराष्ट्र कृषि / नमो शेतकरी हेल्पलाइन',
    number: '18001208040',
    state: 'Maharashtra',
    description: 'Namo Shetkari installments, MahaDBT farm subsidies & crop advisory',
    descriptionHi: 'नमो शेतकरी किस्त, महाडीबीटी कृषि सब्सिडी और फसल सलाह',
  },
  {
    name: 'Tamil Nadu Uzhavan Agri Helpline',
    nameHi: 'तमिलनाडु उझावन कृषि हेल्पलाइन',
    number: '18004254444',
    state: 'Tamil Nadu',
    description: 'Free farm electricity, 100% micro-irrigation & KAVIADP scheme support',
    descriptionHi: 'मुफ्त कृषि बिजली, सूक्ष्म सिंचाई व तमिलनाडु कृषि योजना सहायता',
  },
  {
    name: 'Andhra Pradesh RBK Farmer Helpline',
    nameHi: 'आंध्र प्रदेश रैतु भरोसा केंद्र (RBK) हेल्पलाइन',
    number: '155251',
    state: 'Andhra Pradesh',
    description: 'Annadata Sukhibhava, e-Crop booking, insurance & zero-interest loans',
    descriptionHi: 'अन्नदाता सुखीभव, ई-क्रॉप बुकिंग, फसल बीमा व शून्य-ब्याज ऋण सहायता',
  },
  {
    name: 'West Bengal Bangla Shasya Bima Helpline',
    nameHi: 'पश्चिम बंगाल बांग्ला शस्य बीमा हेल्पलाइन',
    number: '18001035490',
    state: 'West Bengal',
    description: 'Krishak Bandhu & 100% free Bangla Shasya Bima crop insurance support',
    descriptionHi: 'कृषक बंधु और निःशुल्क बांग्ला शस्य बीमा योजना सहायता',
  },
];

export const SEASONAL_DEADLINES: SeasonalDeadline[] = [
  {
    id: 'pmfby-kharif',
    schemeId: 'pm-fasal-bima',
    title: 'PM Fasal Bima — Kharif Enrollment',
    titleHi: 'पीएम फसल बीमा — खरीफ नामांकन',
    season: 'Kharif',
    window: 'June 15 – July 31',
    windowHi: '15 जून – 31 जुलाई',
    action: 'Insure Paddy, Bajra, Cotton, Moong, Groundnut & Soybean crops (2% premium) via bank or local CSC/e-Mitra.',
    actionHi: 'धान, बाजरा, कपास, मूंग, मूंगफली व सोयाबीन का बीमा (2% प्रीमियम) बैंक या नज़दीकी केंद्र से करवाएं।',
  },
  {
    id: 'pmfby-rabi',
    schemeId: 'pm-fasal-bima',
    title: 'PM Fasal Bima — Rabi Enrollment',
    titleHi: 'पीएम फसल बीमा — रबी नामांकन',
    season: 'Rabi',
    window: 'November 1 – December 31',
    windowHi: '1 नवंबर – 31 दिसंबर',
    action: 'Insure Wheat, Mustard, Gram & Barley crops (1.5% premium) before Dec 31 cut-off.',
    actionHi: 'गेहूं, सरसों, चना व जौ का बीमा (1.5% प्रीमियम) 31 दिसंबर से पहले करवाएं।',
  },
  {
    id: 'pm-kisan-ekyc',
    schemeId: 'pm-kisan',
    title: 'PM-KISAN & State Top-Up (Namo Shetkari / MP Kisan Kalyan) e-KYC',
    titleHi: 'PM-KISAN व राज्य टॉप-अप ई-केवाईसी जांच',
    season: 'Year-Round',
    window: 'Apr–Jul / Aug–Nov / Dec–Mar',
    windowHi: 'अप्रैल–जुलाई / अगस्त–नवंबर / दिसंबर–मार्च',
    action: 'Ensure Aadhaar-seeded DBT bank account & land seeding show "Yes" before each ₹2,000 installment release.',
    actionHi: 'प्रत्येक ₹2,000 किस्त से पहले आधार बैंक सीडिंग और ई-केवाईसी "हां" सुनिश्चित करें।',
  },
  {
    id: 'pm-kusum-window',
    schemeId: 'pm-kusum-solar',
    title: 'PM-KUSUM Solar Pump Subsidy Window',
    titleHi: 'PM-KUSUM सोलर पंप सब्सिडी आवेदन',
    season: 'Year-Round',
    window: 'Open on State Agriculture Portals',
    windowHi: 'राज्य कृषि पोर्टल पर खुला',
    action: 'Apply with updated land record & Aadhaar for 60% subsidy on 3–7.5 HP solar pumps.',
    actionHi: 'अद्यतन भूमि रिकॉर्ड व आधार के साथ 60% सब्सिडी हेतु राज्य कृषि पोर्टल पर आवेदन करें।',
  },
  {
    id: 'kcc-renewal',
    schemeId: 'kisan-credit-card',
    title: 'KCC Timely Repayment (4% Interest Bonus)',
    titleHi: 'KCC समय पर भुगतान (4% ब्याज लाभ)',
    season: 'Rabi',
    window: 'Before March 31 / Due Date',
    windowHi: '31 मार्च / नियत तिथि से पहले',
    action: 'Repay short-term crop loan on time to receive the 3% Prompt Repayment Incentive (effective 4% rate).',
    actionHi: 'समय पर फसल ऋण चुकाकर 3% अतिरिक्त ब्याज छूट (प्रभावी 4% ब्याज) का लाभ लें।',
  },
];

export const RAJASTHAN_CENTERS: DistrictCenter[] = [
  // Rajasthan
  {
    state: 'Rajasthan',
    district: 'Jaipur',
    districtHi: 'जयपुर',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Chomu (Jaipur-I)',
    kvkAddress: 'Tankarda, Chomu, Jaipur, Rajasthan 303702',
    agricultureOffice: 'Pant Krishi Bhawan, Janpath, Jaipur',
    mapsQueryEmitra: 'e-Mitra center near Jaipur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Chomu Jaipur Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Jodhpur',
    districtHi: 'जोधपुर',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, CAZRI Jodhpur',
    kvkAddress: 'ICAR-CAZRI Campus, Light Industrial Area, Jodhpur 342003',
    agricultureOffice: 'Deputy Director Agriculture, Paota, Jodhpur',
    mapsQueryEmitra: 'e-Mitra center near Jodhpur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra CAZRI Jodhpur Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Bhilwara',
    districtHi: 'भीलवाड़ा',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Bhilwara',
    kvkAddress: 'Arjia Farm, Chittor Road, Bhilwara 311001',
    agricultureOffice: 'Krishi Upaj Mandi Road, Bhilwara',
    mapsQueryEmitra: 'e-Mitra center near Bhilwara Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Arjia Bhilwara Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Udaipur',
    districtHi: 'उदयपुर',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Badgaon (MPUAT)',
    kvkAddress: 'Badgaon, Udaipur, Rajasthan 313011',
    agricultureOffice: 'Joint Director Agriculture, Chetak Circle, Udaipur',
    mapsQueryEmitra: 'e-Mitra center near Udaipur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Badgaon Udaipur Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Barmer',
    districtHi: 'बाड़मेर',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Danta (Barmer)',
    kvkAddress: 'Danta, Jaisalmer Road, Barmer 344001',
    agricultureOffice: 'Collectorate Campus, Barmer',
    mapsQueryEmitra: 'e-Mitra center near Barmer Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Danta Barmer Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Kota',
    districtHi: 'कोटा',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Borkhera (Kota)',
    kvkAddress: 'Borkhera Farm, Baran Road, Kota 324001',
    agricultureOffice: 'Joint Director Agriculture, Nayapura, Kota',
    mapsQueryEmitra: 'e-Mitra center near Kota Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Borkhera Kota Rajasthan',
  },
  {
    state: 'Rajasthan',
    district: 'Sri Ganganagar',
    districtHi: 'श्री गंगानगर',
    kioskBrand: 'e-Mitra',
    portalUrl: 'https://emitra.rajasthan.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Padampur',
    kvkAddress: 'Padampur, Sri Ganganagar 335041',
    agricultureOffice: 'Joint Director Agriculture, Sukhadia Nagar, Sri Ganganagar',
    mapsQueryEmitra: 'e-Mitra center near Sri Ganganagar Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Padampur Sri Ganganagar Rajasthan',
  },

  // Gujarat
  {
    state: 'Gujarat',
    district: 'Ahmedabad',
    districtHi: 'अहमदाबाद',
    kioskBrand: 'e-Gram / iKhedut',
    portalUrl: 'https://ikhedut.gujarat.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Arnej (Ahmedabad)',
    kvkAddress: 'Arnej, Taluka Dholka, Ahmedabad, Gujarat 382230',
    agricultureOffice: 'Krishi Bhavan, Sector 10A, Gandhinagar / Ahmedabad',
    mapsQueryEmitra: 'e-Gram CSC center near Ahmedabad Gujarat',
    mapsQueryKvk: 'Krishi Vigyan Kendra Arnej Ahmedabad Gujarat',
  },
  {
    state: 'Gujarat',
    district: 'Rajkot',
    districtHi: 'राजकोट',
    kioskBrand: 'e-Gram / iKhedut',
    portalUrl: 'https://ikhedut.gujarat.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Targhadia (Rajkot)',
    kvkAddress: 'Targhadia, Morbi Highway, Rajkot, Gujarat 360003',
    agricultureOffice: 'District Agriculture Office, Race Course Road, Rajkot',
    mapsQueryEmitra: 'CSC Digital Gujarat center near Rajkot Gujarat',
    mapsQueryKvk: 'Krishi Vigyan Kendra Targhadia Rajkot Gujarat',
  },
  {
    state: 'Gujarat',
    district: 'Surat',
    districtHi: 'सूरत',
    kioskBrand: 'e-Gram / iKhedut',
    portalUrl: 'https://ikhedut.gujarat.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Surat (NAU)',
    kvkAddress: 'Athwa Farm, Ghod Dod Road, Surat, Gujarat 395007',
    agricultureOffice: 'District Panchayat Agriculture Office, Surat',
    mapsQueryEmitra: 'CSC Digital Gujarat center near Surat Gujarat',
    mapsQueryKvk: 'Krishi Vigyan Kendra Athwa Surat Gujarat',
  },

  // Maharashtra
  {
    state: 'Maharashtra',
    district: 'Pune',
    districtHi: 'पुणे',
    kioskBrand: 'Aaple Sarkar / MahaDBT',
    portalUrl: 'https://mahadbt.maharashtra.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Baramati (Pune)',
    kvkAddress: 'Shardanagar, Malegaon Khurd, Baramati, Pune 413115',
    agricultureOffice: 'Commissionerate of Agriculture, Sakhar Sankul, Shivajinagar, Pune',
    mapsQueryEmitra: 'Aaple Sarkar Maha e-Seva Kendra near Pune Maharashtra',
    mapsQueryKvk: 'Krishi Vigyan Kendra Baramati Pune Maharashtra',
  },
  {
    state: 'Maharashtra',
    district: 'Nashik',
    districtHi: 'नाशिक',
    kioskBrand: 'Aaple Sarkar / MahaDBT',
    portalUrl: 'https://mahadbt.maharashtra.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Nashik (YCMOU)',
    kvkAddress: 'Dnyangangotri, Gangapur Dam Road, Nashik 422222',
    agricultureOffice: 'District Superintending Agriculture Officer, Nashik',
    mapsQueryEmitra: 'Maha e-Seva Kendra near Nashik Maharashtra',
    mapsQueryKvk: 'Krishi Vigyan Kendra YCMOU Nashik Maharashtra',
  },
  {
    state: 'Maharashtra',
    district: 'Nagpur',
    districtHi: 'नागपुर',
    kioskBrand: 'Aaple Sarkar / MahaDBT',
    portalUrl: 'https://mahadbt.maharashtra.gov.in',
    kvkName: 'Krishi Vigyan Kendra, CICR Nagpur',
    kvkAddress: 'ICAR-CICR, Panjri, Wardha Road, Nagpur 440010',
    agricultureOffice: 'District Agriculture Office, Civil Lines, Nagpur',
    mapsQueryEmitra: 'Maha e-Seva Kendra near Nagpur Maharashtra',
    mapsQueryKvk: 'Krishi Vigyan Kendra CICR Nagpur Maharashtra',
  },

  // Karnataka
  {
    state: 'Karnataka',
    district: 'Bengaluru Rural',
    districtHi: 'बेंगलुरु ग्रामीण',
    kioskBrand: 'Gram One / RSK',
    portalUrl: 'https://raitamitra.karnataka.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Hadonahalli (UAS Bengaluru)',
    kvkAddress: 'Hadonahalli, Doddaballapura, Bengaluru Rural 561205',
    agricultureOffice: 'Directorate of Agriculture, Seshadri Road, Bengaluru',
    mapsQueryEmitra: 'Gram One Raitha Samparka Kendra near Bengaluru Karnataka',
    mapsQueryKvk: 'Krishi Vigyan Kendra Hadonahalli Bengaluru Rural',
  },
  {
    state: 'Karnataka',
    district: 'Mysuru',
    districtHi: 'मैसूरु',
    kioskBrand: 'Gram One / RSK',
    portalUrl: 'https://raitamitra.karnataka.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Suttur (Mysuru)',
    kvkAddress: 'JSS KVK, Suttur, Nanjangud Taluk, Mysuru 571129',
    agricultureOffice: 'Joint Director of Agriculture, Mysuru',
    mapsQueryEmitra: 'Gram One Raitha Samparka Kendra near Mysuru Karnataka',
    mapsQueryKvk: 'JSS Krishi Vigyan Kendra Suttur Mysuru Karnataka',
  },
  {
    state: 'Karnataka',
    district: 'Belagavi',
    districtHi: 'बेलगावी',
    kioskBrand: 'Gram One / RSK',
    portalUrl: 'https://raitamitra.karnataka.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Tukkanatti (Belagavi)',
    kvkAddress: 'Tukkanatti, Gokak Taluk, Belagavi, Karnataka 591224',
    agricultureOffice: 'Joint Director of Agriculture, Belagavi',
    mapsQueryEmitra: 'Gram One center near Belagavi Karnataka',
    mapsQueryKvk: 'Krishi Vigyan Kendra Tukkanatti Belagavi Karnataka',
  },

  // Madhya Pradesh
  {
    state: 'Madhya Pradesh',
    district: 'Bhopal',
    districtHi: 'भोपाल',
    kioskBrand: 'MP Online / CSC',
    portalUrl: 'https://farmer.mpdage.org',
    kvkName: 'Krishi Vigyan Kendra, CIAE Bhopal',
    kvkAddress: 'ICAR-CIAE Campus, Nabi Bagh, Berasia Road, Bhopal 462038',
    agricultureOffice: 'Vindhyachal Bhawan, Directorate of Agriculture, Bhopal',
    mapsQueryEmitra: 'MP Online CSC center near Bhopal Madhya Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra CIAE Bhopal Madhya Pradesh',
  },
  {
    state: 'Madhya Pradesh',
    district: 'Indore',
    districtHi: 'इंदौर',
    kioskBrand: 'MP Online / CSC',
    portalUrl: 'https://farmer.mpdage.org',
    kvkName: 'Krishi Vigyan Kendra, Kasturbagram (Indore)',
    kvkAddress: 'Kasturbagram, Khandwa Road, Indore 452020',
    agricultureOffice: 'Deputy Director Agriculture, Collectorate, Indore',
    mapsQueryEmitra: 'MP Online CSC center near Indore Madhya Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra Kasturbagram Indore Madhya Pradesh',
  },

  // Uttar Pradesh
  {
    state: 'Uttar Pradesh',
    district: 'Lucknow',
    districtHi: 'लखनऊ',
    kioskBrand: 'Jan Seva Kendra (CSC)',
    portalUrl: 'https://agriculture.up.gov.in',
    kvkName: 'Krishi Vigyan Kendra, IISR Lucknow',
    kvkAddress: 'ICAR-IISR, Rae Bareli Road, Dilkusha, Lucknow 226002',
    agricultureOffice: 'Krishi Bhawan, Madan Mohan Malviya Marg, Lucknow',
    mapsQueryEmitra: 'Jan Seva Kendra CSC near Lucknow Uttar Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra IISR Lucknow Uttar Pradesh',
  },
  {
    state: 'Uttar Pradesh',
    district: 'Varanasi',
    districtHi: 'वाराणसी',
    kioskBrand: 'Jan Seva Kendra (CSC)',
    portalUrl: 'https://agriculture.up.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Kallipur (Varanasi)',
    kvkAddress: 'Kallipur, Mirzamurad, Varanasi 221307',
    agricultureOffice: 'Deputy Director Agriculture, Kachahari, Varanasi',
    mapsQueryEmitra: 'Jan Seva Kendra CSC near Varanasi Uttar Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra Kallipur Varanasi Uttar Pradesh',
  },

  // Punjab
  {
    state: 'Punjab',
    district: 'Ludhiana',
    districtHi: 'लुधियाना',
    kioskBrand: 'Sewa Kendra',
    portalUrl: 'https://agri.punjab.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Samrala (PAU Ludhiana)',
    kvkAddress: 'PAU Campus / Samrala, Ludhiana, Punjab 141004',
    agricultureOffice: 'Chief Agriculture Officer, Ludhiana',
    mapsQueryEmitra: 'Sewa Kendra near Ludhiana Punjab',
    mapsQueryKvk: 'Punjab Agricultural University KVK Ludhiana',
  },
  {
    state: 'Punjab',
    district: 'Amritsar',
    districtHi: 'अमृतसर',
    kioskBrand: 'Sewa Kendra',
    portalUrl: 'https://agri.punjab.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Nag Kalan (Amritsar)',
    kvkAddress: 'Nag Kalan, Majitha Road, Amritsar, Punjab 143601',
    agricultureOffice: 'Chief Agriculture Officer, Ranjit Avenue, Amritsar',
    mapsQueryEmitra: 'Sewa Kendra near Amritsar Punjab',
    mapsQueryKvk: 'Krishi Vigyan Kendra Nag Kalan Amritsar Punjab',
  },

  // Tamil Nadu
  {
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    districtHi: 'कोयंबटूर',
    kioskBrand: 'e-Sevai / Uzhavan',
    portalUrl: 'https://tnagrisnet.tn.gov.in',
    kvkName: 'Krishi Vigyan Kendra, TNAU Coimbatore',
    kvkAddress: 'TNAU Campus, Lawley Road, Coimbatore 641003',
    agricultureOffice: 'Joint Director of Agriculture, Thadagam Road, Coimbatore',
    mapsQueryEmitra: 'e-Sevai center near Coimbatore Tamil Nadu',
    mapsQueryKvk: 'TNAU Krishi Vigyan Kendra Coimbatore Tamil Nadu',
  },
  {
    state: 'Tamil Nadu',
    district: 'Madurai',
    districtHi: 'मदुरै',
    kioskBrand: 'e-Sevai / Uzhavan',
    portalUrl: 'https://tnagrisnet.tn.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Madurai (TNAU)',
    kvkAddress: 'Agricultural College & Research Institute, Madurai 625104',
    agricultureOffice: 'Joint Director of Agriculture, Tallakulam, Madurai',
    mapsQueryEmitra: 'e-Sevai center near Madurai Tamil Nadu',
    mapsQueryKvk: 'Krishi Vigyan Kendra TNAU Madurai Tamil Nadu',
  },

  // Andhra Pradesh
  {
    state: 'Andhra Pradesh',
    district: 'Guntur',
    districtHi: 'गुंटूर',
    kioskBrand: 'Rythu Bharosa Kendra (RBK)',
    portalUrl: 'https://apagrisnet.gov.in',
    kvkName: 'Krishi Vigyan Kendra, Lam (ANGRAU Guntur)',
    kvkAddress: 'RARS Lam Farm, Amaravathi Road, Guntur 522034',
    agricultureOffice: 'Commissioner of Agriculture, Chuttugunta, Guntur',
    mapsQueryEmitra: 'Rythu Bharosa Kendra near Guntur Andhra Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra Lam Guntur Andhra Pradesh',
  },
  {
    state: 'Andhra Pradesh',
    district: 'Visakhapatnam',
    districtHi: 'विशाखापत्तनम',
    kioskBrand: 'Rythu Bharosa Kendra (RBK)',
    portalUrl: 'https://apagrisnet.gov.in',
    kvkName: 'Krishi Vigyan Kendra, BCT Kondakerla (Visakhapatnam)',
    kvkAddress: 'Haripuram, Rambilli, Visakhapatnam 531061',
    agricultureOffice: 'Joint Director of Agriculture, Visakhapatnam',
    mapsQueryEmitra: 'Rythu Bharosa Kendra near Visakhapatnam Andhra Pradesh',
    mapsQueryKvk: 'Krishi Vigyan Kendra Visakhapatnam Andhra Pradesh',
  },

  // West Bengal
  {
    state: 'West Bengal',
    district: 'Bardhaman (Purba)',
    districtHi: 'पूर्व बर्धमान',
    kioskBrand: 'Bangla Sahayata Kendra (BSK)',
    portalUrl: 'https://krishakbandhu.net',
    kvkName: 'Krishi Vigyan Kendra, Bud Bud (Purba Bardhaman)',
    kvkAddress: 'CRIJAF KVK, Bud Bud, Purba Bardhaman 713403',
    agricultureOffice: 'Deputy Director of Agriculture, Court Compound, Bardhaman',
    mapsQueryEmitra: 'Bangla Sahayata Kendra near Bardhaman West Bengal',
    mapsQueryKvk: 'Krishi Vigyan Kendra Bud Bud Bardhaman West Bengal',
  },
  {
    state: 'West Bengal',
    district: 'Hooghly',
    districtHi: 'हुगली',
    kioskBrand: 'Bangla Sahayata Kendra (BSK)',
    portalUrl: 'https://krishakbandhu.net',
    kvkName: 'Krishi Vigyan Kendra, Chinsurah (Hooghly)',
    kvkAddress: 'Chinsurah Rice Research Station, Hooghly 712102',
    agricultureOffice: 'Deputy Director of Agriculture, Chinsurah, Hooghly',
    mapsQueryEmitra: 'Bangla Sahayata Kendra near Hooghly West Bengal',
    mapsQueryKvk: 'Krishi Vigyan Kendra Chinsurah Hooghly West Bengal',
  },
];

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
