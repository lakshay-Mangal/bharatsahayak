export interface DistrictCenter {
  district: string;
  districtHi: string;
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
    name: 'Rajasthan Sampark Helpline',
    nameHi: 'राजस्थान संपर्क हेल्पलाइन',
    number: '181',
    description: '24x7 Rajasthan state schemes, Jan Aadhaar, Chiranjeevi, Pensions & e-Mitra grievances',
    descriptionHi: '24x7 राजस्थान योजनाएं, जन आधार, चिरंजीवी, पेंशन और ई-मित्र शिकायत सहायता',
  },
  {
    name: 'PM-KISAN Helpline',
    nameHi: 'PM-KISAN हेल्पलाइन',
    number: '155261',
    description: 'Installment status, e-KYC, land seeding & Aadhaar bank linkage support',
    descriptionHi: 'किस्त स्थिति, ई-केवाईसी, भूमि सत्यापन और बैंक लिंकिंग सहायता',
  },
  {
    name: 'Kisan Call Centre (KCC)',
    nameHi: 'किसान कॉल सेंटर',
    number: '18001801551',
    description: 'Free agricultural, crop disease, seed, and scheme guidance in Hindi & regional dialects',
    descriptionHi: 'खेती, फसल रोग, बीज और सरकारी योजनाओं के लिए निःशुल्क सलाह',
  },
  {
    name: 'PM Fasal Bima Yojana (PMFBY)',
    nameHi: 'पीएम फसल बीमा हेल्पलाइन',
    number: '14447',
    description: 'Crop loss intimation within 72 hours & insurance claim status',
    descriptionHi: '72 घंटे के भीतर फसल नुकसान सूचना और बीमा क्लेम स्थिति',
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
    action: 'Insure Bajra, Cotton, Moong, Groundnut & Soybean crops (2% premium) via bank or e-Mitra.',
    actionHi: 'बाजरा, कपास, मूंग, मूंगफली व सोयाबीन का बीमा (2% प्रीमियम) बैंक या ई-मित्र से करवाएं।',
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
    title: 'PM-KISAN Installment & e-KYC Check',
    titleHi: 'PM-KISAN किस्त और ई-केवाईसी जांच',
    season: 'Year-Round',
    window: 'Apr–Jul / Aug–Nov / Dec–Mar',
    windowHi: 'अप्रैल–जुलाई / अगस्त–नवंबर / दिसंबर–मार्च',
    action: 'Ensure Aadhaar-seeded DBT bank account & land seeding show "Yes" before each ₹2,000 release.',
    actionHi: 'प्रत्येक ₹2,000 किस्त से पहले आधार बैंक सीडिंग और ई-केवाईसी "हां" सुनिश्चित करें।',
  },
  {
    id: 'pm-kusum-window',
    schemeId: 'pm-kusum-solar',
    title: 'PM-KUSUM Solar Pump Subsidy Window',
    titleHi: 'PM-KUSUM सोलर पंप सब्सिडी आवेदन',
    season: 'Year-Round',
    window: 'Open on RajKisan Sathi Portal',
    windowHi: 'राजकिसान साथी पोर्टल पर खुला',
    action: 'Apply with Jamabandi (<6 months old) & Jan Aadhaar for 60% subsidy on 3–7.5 HP solar pumps.',
    actionHi: '6 माह से नई जमाबंदी व जन आधार के साथ 60% सब्सिडी हेतु राजकिसान साथी पर आवेदन करें।',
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
  {
    district: 'Jaipur',
    districtHi: 'जयपुर',
    kvkName: 'Krishi Vigyan Kendra, Chomu (Jaipur-I)',
    kvkAddress: 'Tankarda, Chomu, Jaipur, Rajasthan 303702',
    agricultureOffice: 'Pant Krishi Bhawan, Janpath, Jaipur',
    mapsQueryEmitra: 'e-Mitra center near Jaipur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Chomu Jaipur Rajasthan',
  },
  {
    district: 'Jodhpur',
    districtHi: 'जोधपुर',
    kvkName: 'Krishi Vigyan Kendra, CAZRI Jodhpur',
    kvkAddress: 'ICAR-CAZRI Campus, Light Industrial Area, Jodhpur 342003',
    agricultureOffice: 'Deputy Director Agriculture, Paota, Jodhpur',
    mapsQueryEmitra: 'e-Mitra center near Jodhpur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra CAZRI Jodhpur Rajasthan',
  },
  {
    district: 'Bhilwara',
    districtHi: 'भीलवाड़ा',
    kvkName: 'Krishi Vigyan Kendra, Bhilwara',
    kvkAddress: 'Arjia Farm, Chittor Road, Bhilwara 311001',
    agricultureOffice: 'Krishi Upaj Mandi Road, Bhilwara',
    mapsQueryEmitra: 'e-Mitra center near Bhilwara Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Arjia Bhilwara Rajasthan',
  },
  {
    district: 'Udaipur',
    districtHi: 'उदयपुर',
    kvkName: 'Krishi Vigyan Kendra, Badgaon (MPUAT)',
    kvkAddress: 'Badgaon, Udaipur, Rajasthan 313011',
    agricultureOffice: 'Joint Director Agriculture, Chetak Circle, Udaipur',
    mapsQueryEmitra: 'e-Mitra center near Udaipur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Badgaon Udaipur Rajasthan',
  },
  {
    district: 'Barmer',
    districtHi: 'बाड़मेर',
    kvkName: 'Krishi Vigyan Kendra, Danta (Barmer)',
    kvkAddress: 'Danta, Jaisalmer Road, Barmer 344001',
    agricultureOffice: 'Collectorate Campus, Barmer',
    mapsQueryEmitra: 'e-Mitra center near Barmer Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Danta Barmer Rajasthan',
  },
  {
    district: 'Kota',
    districtHi: 'कोटा',
    kvkName: 'Krishi Vigyan Kendra, Borkhera (Kota)',
    kvkAddress: 'Borkhera Farm, Baran Road, Kota 324001',
    agricultureOffice: 'Joint Director Agriculture, Nayapura, Kota',
    mapsQueryEmitra: 'e-Mitra center near Kota Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Borkhera Kota Rajasthan',
  },
  {
    district: 'Bikaner',
    districtHi: 'बीकानेर',
    kvkName: 'Krishi Vigyan Kendra, Beechwal (SKRAU)',
    kvkAddress: 'SKRAU Campus, Sri Ganganagar Road, Bikaner 334006',
    agricultureOffice: 'Krishi Bhawan, Rani Bazar, Bikaner',
    mapsQueryEmitra: 'e-Mitra center near Bikaner Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Beechwal Bikaner Rajasthan',
  },
  {
    district: 'Ajmer',
    districtHi: 'अजमेर',
    kvkName: 'Krishi Vigyan Kendra, Tabiji (Ajmer)',
    kvkAddress: 'NH-8, Tabiji Farm, Ajmer 305206',
    agricultureOffice: 'Deputy Director Agriculture, Civil Lines, Ajmer',
    mapsQueryEmitra: 'e-Mitra center near Ajmer Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Tabiji Ajmer Rajasthan',
  },
  {
    district: 'Alwar',
    districtHi: 'अलवर',
    kvkName: 'Krishi Vigyan Kendra, Navgaon (Alwar)',
    kvkAddress: 'Navgaon, Ramgarh Road, Alwar 301025',
    agricultureOffice: 'Krishi Bhawan, Moti Doongri, Alwar',
    mapsQueryEmitra: 'e-Mitra center near Alwar Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Navgaon Alwar Rajasthan',
  },
  {
    district: 'Sri Ganganagar',
    districtHi: 'श्री गंगानगर',
    kvkName: 'Krishi Vigyan Kendra, Padampur',
    kvkAddress: 'Padampur, Sri Ganganagar 335041',
    agricultureOffice: 'Joint Director Agriculture, Sukhadia Nagar, Sri Ganganagar',
    mapsQueryEmitra: 'e-Mitra center near Sri Ganganagar Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Padampur Sri Ganganagar Rajasthan',
  },
  {
    district: 'Hanumangarh',
    districtHi: 'हनुमानगढ़',
    kvkName: 'Krishi Vigyan Kendra, Sangaria',
    kvkAddress: 'Gramotthan Vidyapeeth, Sangaria, Hanumangarh 335063',
    agricultureOffice: 'Collectorate Road, Hanumangarh Junction',
    mapsQueryEmitra: 'e-Mitra center near Hanumangarh Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Sangaria Hanumangarh Rajasthan',
  },
  {
    district: 'Sikar',
    districtHi: 'सीकर',
    kvkName: 'Krishi Vigyan Kendra, Fatehpur-Shekhawati',
    kvkAddress: 'Fatehpur-Shekhawati, Sikar 332301',
    agricultureOffice: 'Deputy Director Agriculture, Collectorate Road, Sikar',
    mapsQueryEmitra: 'e-Mitra center near Sikar Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Fatehpur Sikar Rajasthan',
  },
  {
    district: 'Nagaur',
    districtHi: 'नागौर',
    kvkName: 'Krishi Vigyan Kendra, Athiyasan (Nagaur)',
    kvkAddress: 'Athiyasan, Bikaner Road, Nagaur 341001',
    agricultureOffice: 'Deputy Director Agriculture, Collectorate, Nagaur',
    mapsQueryEmitra: 'e-Mitra center near Nagaur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Athiyasan Nagaur Rajasthan',
  },
  {
    district: 'Pali',
    districtHi: 'पाली',
    kvkName: 'Krishi Vigyan Kendra, CAZRI Pali',
    kvkAddress: 'Jodhpur Road, Pali-Marwar 306401',
    agricultureOffice: 'Deputy Director Agriculture, Mandia Road, Pali',
    mapsQueryEmitra: 'e-Mitra center near Pali Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra CAZRI Pali Rajasthan',
  },
  {
    district: 'Chittorgarh',
    districtHi: 'चित्तौड़गढ़',
    kvkName: 'Krishi Vigyan Kendra, Bojunda (Chittorgarh)',
    kvkAddress: 'Bojunda, Udaipur Road, Chittorgarh 312001',
    agricultureOffice: 'Deputy Director Agriculture, Collectorate, Chittorgarh',
    mapsQueryEmitra: 'e-Mitra center near Chittorgarh Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Bojunda Chittorgarh Rajasthan',
  },
  {
    district: 'Bharatpur',
    districtHi: 'भरतपुर',
    kvkName: 'Krishi Vigyan Kendra, Kumher (Bharatpur)',
    kvkAddress: 'Kumher, Bharatpur 321201',
    agricultureOffice: 'Joint Director Agriculture, Sewar Road, Bharatpur',
    mapsQueryEmitra: 'e-Mitra center near Bharatpur Rajasthan',
    mapsQueryKvk: 'Krishi Vigyan Kendra Kumher Bharatpur Rajasthan',
  },
];

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
