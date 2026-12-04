import dumyaImg from '../assets/images/dumya_doll_1796341825809.jpg';

export interface Syllable {
  order: number;
  title: string;
  text: string;
  audioText: string;
  audioUrl: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  accentColor: string;
}

export interface LetterShapeItem {
  position: 'initial' | 'medial' | 'final' | 'isolated';
  title: string;
  text: string;
  audioUrl?: string;
}

export interface LetterItem {
  id: string;
  letter: string;
  letterAudioUrl: string;
  name: string;
  title: string;
  shapes: {
    initial: LetterShapeItem;
    medial: LetterShapeItem;
    final: LetterShapeItem;
    finalMarbuta?: LetterShapeItem;
    isolated: LetterShapeItem;
  };
  shortVowels: {
    fatha: { title: string; text: string; haraka: string; audioText: string; audioUrl: string; phoneticRule: string };
    damma: { title: string; text: string; haraka: string; audioText: string; audioUrl: string; phoneticRule: string };
    kasra: { title: string; text: string; haraka: string; audioText: string; audioUrl: string; phoneticRule: string };
  };
  longVowels: {
    alif: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
    waw: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
    yaa: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
  };
  tanwin: {
    fath: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
    damm: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
    kasr: { title: string; text: string; audioText: string; audioUrl: string; phoneticRule: string };
  };
  wordAssembly: {
    word: string;
    cleanWord: string;
    wordAudio: string;
    wordAudioUrl: string;
    meaning: string;
    imageUrl: string;
    imageAlt: string;
    syllables: Syllable[];
  };
}

export const ALL_ARABIC_ALPHABET: string[] = [
  'أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 
  'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 
  'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 
  'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'
];

export const LETTER_SLUGS: Record<string, string> = {
  'أ': 'alif',
  'ا': 'alif',
  'ب': 'baa',
  'ت': 'taa',
  'ث': 'thaa',
  'ج': 'jeem',
  'ح': 'haa',
  'خ': 'khaa',
  'د': 'dal',
  'ذ': 'dhal',
  'ر': 'raa',
  'ز': 'zay',
  'س': 'seen',
  'ش': 'sheen',
  'ص': 'sad',
  'ض': 'dad',
  'ط': 'tah',
  'ظ': 'zah',
  'ع': 'ain',
  'غ': 'ghain',
  'ف': 'faa',
  'ق': 'qaf',
  'ك': 'kaf',
  'ل': 'lam',
  'م': 'meem',
  'ن': 'noon',
  'هـ': 'ha',
  'ه': 'ha',
  'و': 'waw',
  'ي': 'yaa',
};

export const LETTER_NAME_AUDIO_URLS: Record<string, string> = {
  'أ': '/assets/aistudio/1x1_b86d142d.mp3',
  'ا': '/assets/aistudio/1x1_b86d142d.mp3',
  'ب': '/assets/aistudio/2x1_2750f3e5.mp3',
  'ت': '/assets/aistudio/3x1_5440e1a0.mp3',
  'ث': '/assets/aistudio/4x1_d419eef6.mp3',
  'ج': '/assets/aistudio/5x1_7089e19f.mp3',
  'ح': '/assets/aistudio/6x1_2dad1e7e.mp3',
  'خ': '/assets/aistudio/7x1_08b21088.mp3',
  'د': '/assets/aistudio/8x1_1b682bc5.mp3',
  'ذ': '/assets/aistudio/9x1_e10d253e.mp3',
  'ر': '/assets/aistudio/10x1_18adc40f.mp3',
  'ز': '/assets/aistudio/11x1_baed715e.mp3',
  'س': '/assets/aistudio/12x1_5218e058.mp3',
  'ش': '/assets/aistudio/13x1_798b0985.mp3',
  'ص': '/assets/aistudio/14x1_63ac8527.mp3',
  'ض': '/assets/aistudio/15x1_dbff78ee.mp3',
  'ط': '/assets/aistudio/16x1_c0a57863.mp3',
  'ظ': '/assets/aistudio/17x1_53f9e62e.mp3',
  'ع': '/assets/aistudio/18x1_86e2521b.mp3',
  'غ': '/assets/aistudio/19x1_dda0d1fe.mp3',
  'ف': '/assets/aistudio/20x1_bf5e3614.mp3',
  'ق': '/assets/aistudio/21x1_ac1362a8.mp3',
  'ك': '/assets/aistudio/22x1_522e5030.mp3',
  'ل': '/assets/aistudio/23x1_36afc190.mp3',
  'م': '/assets/aistudio/24x1_e62ec53b.mp3',
  'ن': '/assets/aistudio/25x1_a0c4d25c.mp3',
  'هـ': '/assets/aistudio/26x1_8f138f23.mp3',
  'ه': '/assets/aistudio/26x1_8f138f23.mp3',
  'و': '/assets/aistudio/27x1_ea74d783.mp3',
  'ي': '/assets/aistudio/28x1_33d2606c.mp3',
};

export const NON_CONNECTING_LETTERS = new Set(['أ', 'ا', 'د', 'ذ', 'ر', 'ز', 'و']);

export interface AlphabetMetaEntry {
  name: string;
  word: string;
  s1: string;
  s2: string;
  s3?: string;
  s4?: string;
  s1Audio: string;
  s2Audio: string;
  s3Audio?: string;
  s4Audio?: string;
  wordAudioUrl: string;
  meaning: string;
  img: string;
}

export const ALPHABET_META: Record<string, AlphabetMetaEntry> = {
  'أ': {
    name: 'الألف',
    word: 'أَرْنَبٌ',
    s1: 'أَرْ',
    s2: 'نَـ',
    s3: 'بٌ',
    s1Audio: '/audio/syllables/ar.mp3',
    s2Audio: '/audio/vowels/noon_fatha.mp3',
    s3Audio: '/audio/vowels/baa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/alif.mp3',
    meaning: 'حيوان أليف يحب الجزر',
    img: '/assets/aistudio/1796342332097_448b30a5.jpg',
  },
  'ب': {
    name: 'الباء',
    word: 'بَطَّةٌ',
    s1: 'بَطْ',
    s2: 'طَـ',
    s3: 'ةٌ',
    s1Audio: '/audio/syllables/bat.mp3',
    s2Audio: '/audio/vowels/tah_fatha.mp3',
    s3Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/baa.mp3',
    meaning: 'طائر مائي جميل',
    img: '/assets/aistudio/1796342588260_7fb3b1c5.jpg',
  },
  'ت': {
    name: 'التاء',
    word: 'تُفَّاحٌ',
    s1: 'تُفْ',
    s2: 'فَـا',
    s3: 'حٌ',
    s1Audio: '/audio/syllables/tuf.mp3',
    s2Audio: '/audio/vowels/faa_alif.mp3',
    s3Audio: '/audio/vowels/haa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/taa.mp3',
    meaning: 'فاكهة حمراء لذيذة ومفيدة',
    img: '/assets/aistudio/1796342344379_f9eb736c.jpg',
  },
  'ث': {
    name: 'الثاء',
    word: 'ثَعْلَبٌ',
    s1: 'ثَعْ',
    s2: 'لَـ',
    s3: 'بٌ',
    s1Audio: '/audio/syllables/tha.mp3',
    s2Audio: '/audio/vowels/lam_fatha.mp3',
    s3Audio: '/audio/vowels/baa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/thaa.mp3',
    meaning: 'حيوان ذكي وماكر',
    img: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=800&q=80',
  },
  'ج': {
    name: 'الجيم',
    word: 'جَمَلٌ',
    s1: 'جَـ',
    s2: 'مَـ',
    s3: 'لٌ',
    s1Audio: '/audio/vowels/jeem_fatha.mp3',
    s2Audio: '/audio/vowels/meem_fatha.mp3',
    s3Audio: '/audio/vowels/lam_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/jeem.mp3',
    meaning: 'سفينة الصحراء',
    img: '/assets/aistudio/1796342601196_48f798da.jpg',
  },
  'ح': {
    name: 'الحاء',
    word: 'حَلِيبٌ',
    s1: 'حَـ',
    s2: 'لِي',
    s3: 'بٌ',
    s1Audio: '/audio/vowels/haa_fatha.mp3',
    s2Audio: '/audio/vowels/lam_yaa.mp3',
    s3Audio: '/audio/vowels/baa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/haa.mp3',
    meaning: 'غذاء صحي ولذيذ',
    img: '/assets/aistudio/1796342606759_682ac22f.jpg',
  },
  'خ': {
    name: 'الخاء',
    word: 'خَاتَمٌ',
    s1: 'خَا',
    s2: 'تَـ',
    s3: 'مٌ',
    s1Audio: '/audio/vowels/khaa_alif.mp3',
    s2Audio: '/audio/vowels/taa_fatha.mp3',
    s3Audio: '/audio/vowels/meem_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/khaa.mp3',
    meaning: 'حلية جميلة للأصابع',
    img: '/assets/aistudio/1796342614478_5eb41129.jpg',
  },
  'د': {
    name: 'الدال',
    word: 'دُمْيَةٌ',
    s1: 'دُمْ',
    s2: 'يَـ',
    s3: 'ـةٌ',
    s1Audio: '/audio/syllables/dum.mp3',
    s2Audio: '/audio/vowels/yaa_fatha.mp3',
    s3Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/dumya.mp3',
    meaning: 'لعبة جميلة للأطفال',
    img: dumyaImg,
  },
  'ذ': {
    name: 'الذال',
    word: 'ذُرَةٌ',
    s1: 'ذُ',
    s2: 'رَ',
    s3: 'ةٌ',
    s1Audio: '/audio/vowels/dhal_damma.mp3',
    s2Audio: '/audio/vowels/raa_fatha.mp3',
    s3Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/dhal.mp3',
    meaning: 'نبات أصفر لذيذ ومغذي',
    img: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80',
  },
  'ر': {
    name: 'الراء',
    word: 'رُمَّانٌ',
    s1: 'رُمْ',
    s2: 'مَـا',
    s3: 'نٌ',
    s1Audio: '/audio/syllables/rum.mp3',
    s2Audio: '/audio/vowels/meem_alif.mp3',
    s3Audio: '/audio/vowels/noon_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/raa.mp3',
    meaning: 'فاكهة حمراء حلوة المذاق',
    img: '/assets/aistudio/file_0000000076a482438e4d39b8cc717316_6c0db452.png',
  },
  'ز': {
    name: 'الزاي',
    word: 'زَرَافَةٌ',
    s1: 'زَ',
    s2: 'رَا',
    s3: 'فَـ',
    s4: 'ـةٌ',
    s1Audio: '/audio/vowels/zay_fatha.mp3',
    s2Audio: '/audio/vowels/raa_alif.mp3',
    s3Audio: '/audio/vowels/faa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/zay.mp3',
    meaning: 'أطول الحيوانات في الغابة',
    img: '/assets/aistudio/file_00000000f9a4821085c2eec150115b3b_21cc358d.png',
  },
  'س': {
    name: 'السين',
    word: 'سَيَّارَةٌ',
    s1: 'سَيْ',
    s2: 'يَـا',
    s3: 'رَ',
    s4: 'ةٌ',
    s1Audio: '/audio/syllables/say.mp3',
    s2Audio: '/audio/vowels/yaa_alif.mp3',
    s3Audio: '/audio/vowels/raa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/seen.mp3',
    meaning: 'مركبة مريحة للتنقل',
    img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
  },
  'ش': {
    name: 'الشين',
    word: 'شَجَرَةٌ',
    s1: 'شَـ',
    s2: 'جَـ',
    s3: 'رَ',
    s4: 'ةٌ',
    s1Audio: '/audio/vowels/sheen_fatha.mp3',
    s2Audio: '/audio/vowels/jeem_fatha.mp3',
    s3Audio: '/audio/vowels/raa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/sheen.mp3',
    meaning: 'نبات مورق ومثمر في الطبيعة',
    img: '/assets/aistudio/Arbre_solitaire_dans_la_prairie_ensoleill_e_ba317329.png',
  },
  'ص': {
    name: 'الصاد',
    word: 'صُنْدُوقٌ',
    s1: 'صُنْ',
    s2: 'دُو',
    s3: 'قٌ',
    s1Audio: '/audio/syllables/sun.mp3',
    s2Audio: '/audio/vowels/dal_waw.mp3',
    s3Audio: '/audio/vowels/qaf_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/sad.mp3',
    meaning: 'وعاء لحفظ الأشياء الجميلة',
    img: '/assets/aistudio/Bo_te_en_carton_ouverte_et_vide_bcf18a01.png',
  },
  'ض': {
    name: 'الضاد',
    word: 'ضِفْدَعٌ',
    s1: 'ضِفْ',
    s2: 'دَ',
    s3: 'عٌ',
    s1Audio: '/audio/syllables/dif.mp3',
    s2Audio: '/audio/vowels/dal_fatha.mp3',
    s3Audio: '/audio/vowels/ain_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/dad.mp3',
    meaning: 'حيوان برمائي يقفز ببراعة',
    img: '/assets/aistudio/Grenouille_arboricole_aux_yeux_dor_s_9072f533.png',
  },
  'ط': {
    name: 'الطاء',
    word: 'طَائِرَةٌ',
    s1: 'طَا',
    s2: 'ئِـ',
    s3: 'رَ',
    s4: 'ةٌ',
    s1Audio: '/audio/vowels/tah_alif.mp3',
    s2Audio: '/audio/vowels/alif_kasra.mp3',
    s3Audio: '/audio/vowels/raa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/tah.mp3',
    meaning: 'مركبة جوية تطير في السماء',
    img: '/assets/aistudio/Avion_de_ligne_dans_les_nuages_59e5683b.png',
  },
  'ظ': {
    name: 'الظاء',
    word: 'ظُفْرٌ',
    s1: 'ظُفْ',
    s2: 'رٌ',
    s1Audio: '/audio/syllables/zuf.mp3',
    s2Audio: '/audio/vowels/raa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/zah.mp3',
    meaning: 'جزء صلب يحمي أطراف الأصابع',
    img: '/assets/aistudio/Illustration__ducative_d_un_ongle_du_pouce_30d9b3b9.png',
  },
  'ع': {
    name: 'العين',
    word: 'عَصِيرٌ',
    s1: 'عَـ',
    s2: 'صِي',
    s3: 'رٌ',
    s1Audio: '/audio/vowels/ain_fatha.mp3',
    s2Audio: '/audio/vowels/sad_yaa.mp3',
    s3Audio: '/audio/vowels/raa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/ain.mp3',
    meaning: 'شراب فواكه طازج ومنعش',
    img: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80',
  },
  'غ': {
    name: 'الغين',
    word: 'غَزَالٌ',
    s1: 'غَـ',
    s2: 'زَا',
    s3: 'لٌ',
    s1Audio: '/audio/vowels/ghain_fatha.mp3',
    s2Audio: '/audio/vowels/zay_alif.mp3',
    s3Audio: '/audio/vowels/lam_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/ghain.mp3',
    meaning: 'حيوان بري رشيق وسريع',
    img: '/assets/aistudio/Gazelle_alerte_dans_un_pr__ensoleill__28d2833f.png',
  },
  'ف': {
    name: 'الفاء',
    word: 'فَرَاشَةٌ',
    s1: 'فَـ',
    s2: 'رَا',
    s3: 'شَـ',
    s4: 'ـةٌ',
    s1Audio: '/audio/vowels/faa_fatha.mp3',
    s2Audio: '/audio/vowels/raa_alif.mp3',
    s3Audio: '/audio/vowels/sheen_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/faa.mp3',
    meaning: 'حشرة زاهية الألوان',
    img: '/assets/aistudio/Papillon_monarque_sur_zinnia_rose_509369ed.png',
  },
  'ق': {
    name: 'القاف',
    word: 'قَلَمٌ',
    s1: 'قَـ',
    s2: 'لَـ',
    s3: 'مٌ',
    s1Audio: '/audio/vowels/qaf_fatha.mp3',
    s2Audio: '/audio/vowels/lam_fatha.mp3',
    s3Audio: '/audio/vowels/meem_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/qaf.mp3',
    meaning: 'أداة الكتابة ورسم الأفكار',
    img: '/assets/aistudio/Stylo___bille_bleu_transparent_sur_fond_blanc_d82a609e.png',
  },
  'ك': {
    name: 'الكاف',
    word: 'كِتَابٌ',
    s1: 'كِـ',
    s2: 'تَا',
    s3: 'بٌ',
    s1Audio: '/audio/vowels/kaf_kasra.mp3',
    s2Audio: '/audio/vowels/taa_alif.mp3',
    s3Audio: '/audio/vowels/baa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/kaf.mp3',
    meaning: 'منهل العلم والمعرفة',
    img: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  },
  'ل': {
    name: 'اللام',
    word: 'لَيْمُونٌ',
    s1: 'لَيْ',
    s2: 'مُو',
    s3: 'نٌ',
    s1Audio: '/audio/syllables/lay.mp3',
    s2Audio: '/audio/vowels/meem_waw.mp3',
    s3Audio: '/audio/vowels/noon_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/lam.mp3',
    meaning: 'ثمار حمضية منعشة ومفيدة',
    img: '/assets/aistudio/Composition_fra_che_de_citrons_et_feuilles_vertes_b70053d7.png',
  },
  'م': {
    name: 'الميم',
    word: 'مَكْتَبٌ',
    s1: 'مَكْ',
    s2: 'تَـ',
    s3: 'بٌ',
    s1Audio: '/audio/syllables/mak.mp3',
    s2Audio: '/audio/vowels/taa_fatha.mp3',
    s3Audio: '/audio/vowels/baa_tanwin_damm.mp3',
    wordAudioUrl: '/audio/words/maktab.mp3',
    meaning: 'طاولة للدراسة والقراءة والكتابة',
    img: '/assets/aistudio/1796342325599_8dbc874f.jpg',
  },
  'ن': {
    name: 'النون',
    word: 'نَجْمَةٌ',
    s1: 'نَجْ',
    s2: 'مَـ',
    s3: 'ـةٌ',
    s1Audio: '/audio/syllables/naj.mp3',
    s2Audio: '/audio/vowels/meem_fatha.mp3',
    s3Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/noon.mp3',
    meaning: 'جرم سماوي لامع في الفضاء',
    img: '/assets/aistudio/_toile_dor_e_brillante_en_3D_84a3dd89.png',
  },
  'هـ': {
    name: 'الهاء',
    word: 'هَدِيَّةٌ',
    s1: 'هَـ',
    s2: 'دِي',
    s3: 'يَـ',
    s4: 'ـةٌ',
    s1Audio: '/audio/vowels/ha_fatha.mp3',
    s2Audio: '/audio/vowels/dal_yaa.mp3',
    s3Audio: '/audio/vowels/yaa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/ha.mp3',
    meaning: 'رمز المحبة والسرور',
    img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
  },
  'ه': {
    name: 'الهاء',
    word: 'هَدِيَّةٌ',
    s1: 'هَـ',
    s2: 'دِي',
    s3: 'يَـ',
    s4: 'ـةٌ',
    s1Audio: '/audio/vowels/ha_fatha.mp3',
    s2Audio: '/audio/vowels/dal_yaa.mp3',
    s3Audio: '/audio/vowels/yaa_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/ha.mp3',
    meaning: 'رمز المحبة والسرور',
    img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
  },
  'و': {
    name: 'الواو',
    word: 'وَرْدَةٌ',
    s1: 'وَرْ',
    s2: 'دَ',
    s3: 'ةٌ',
    s1Audio: '/audio/syllables/war.mp3',
    s2Audio: '/audio/vowels/dal_fatha.mp3',
    s3Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/waw.mp3',
    meaning: 'زهرة ذات عطر وشذى فواح',
    img: '/assets/aistudio/Rose_rouge_perl_e_de_ros_e_a99f3f19.png',
  },
  'ي': {
    name: 'الياء',
    word: 'يَمَامَةٌ',
    s1: 'يَـ',
    s2: 'مَـا',
    s3: 'مَـ',
    s4: 'ـةٌ',
    s1Audio: '/audio/vowels/yaa_fatha.mp3',
    s2Audio: '/audio/vowels/meem_alif.mp3',
    s3Audio: '/audio/vowels/meem_fatha.mp3',
    s4Audio: '/audio/vowels/ta_marbuta.mp3',
    wordAudioUrl: '/audio/words/yaa.mp3',
    meaning: 'طائر وديع وجميل',
    img: '/assets/aistudio/Colombe_blanche_portant_un_rameau_d_olivier_ec52bb33.png',
  },
};

export function createLetterItem(targetChar: string): LetterItem {
  const c = targetChar.trim();
  const slug = LETTER_SLUGS[c] || 'meem';
  const meta = ALPHABET_META[c] || ALPHABET_META[c === 'هـ' ? 'ه' : c] || ALPHABET_META['م'];

  const isNonConnecting = NON_CONNECTING_LETTERS.has(c);
  const isAlif = c === 'أ' || c === 'ا';
  const isLaam = c === 'ل';
  const isHaa = c === 'هـ' || c === 'ه';

  // 1. Short Vowels (الحركات القصيرة)
  let fathaText = `${c}َـ`;
  let dammaText = `${c}ُـ`;
  let kasraText = `${c}ِـ`;
  let fathaAudio = `${c}َ`;
  let dammaAudio = `${c}ُ`;
  let kasraAudio = `${c}ِ`;

  if (isAlif) {
    fathaText = 'أَ';
    dammaText = 'أُ';
    kasraText = 'إِ';
    fathaAudio = 'أَ';
    dammaAudio = 'أُ';
    kasraAudio = 'إِ';
  } else if (isHaa) {
    fathaText = 'هَـ';
    dammaText = 'هُـ';
    kasraText = 'هِـ';
    fathaAudio = 'هَ';
    dammaAudio = 'هُ';
    kasraAudio = 'هِ';
  } else if (isNonConnecting) {
    fathaText = `${c}َ`;
    dammaText = `${c}ُ`;
    kasraText = `${c}ِ`;
  }

  // 2. Long Vowels (المدود)
  let alifText = `${c}ـا`;
  let wawText = `${c}ـو`;
  let yaaText = `${c}ـي`;
  let alifAudio = `${c}َا`;
  let wawAudio = `${c}ُو`;
  let yaaAudio = `${c}ِي`;

  if (isAlif) {
    alifText = 'آ';
    wawText = 'أو';
    yaaText = 'إي';
    alifAudio = 'آ';
    wawAudio = 'أُو';
    yaaAudio = 'إِي';
  } else if (isLaam) {
    alifText = 'لا';
    wawText = 'لـو';
    yaaText = 'لـي';
    alifAudio = 'لَا';
    wawAudio = 'لُو';
    yaaAudio = 'لِي';
  } else if (isHaa) {
    alifText = 'هـا';
    wawText = 'هـو';
    yaaText = 'هـي';
    alifAudio = 'هَا';
    wawAudio = 'هُو';
    yaaAudio = 'هِي';
  } else if (isNonConnecting) {
    alifText = `${c}ا`;
    wawText = `${c}و`;
    yaaText = `${c}ي`;
  }

  // 3. Tanwin (التنوين)
  let tanwinFath = `${c}ـاً`;
  let tanwinDamm = `${c}ٌ`;
  let tanwinKasr = `${c}ٍ`;
  let tanwinFathAudio = `${c}َنْ`;
  let tanwinDammAudio = `${c}ُنْ`;
  let tanwinKasrAudio = `${c}ِنْ`;

  if (isAlif) {
    tanwinFath = 'أً';
    tanwinDamm = 'أٌ';
    tanwinKasr = 'إٍ';
    tanwinFathAudio = 'أَنْ';
    tanwinDammAudio = 'أُنْ';
    tanwinKasrAudio = 'إِنْ';
  } else if (isLaam) {
    tanwinFath = 'لاً';
    tanwinDamm = 'لٌ';
    tanwinKasr = 'لٍ';
    tanwinFathAudio = 'لَنْ';
    tanwinDammAudio = 'لُنْ';
    tanwinKasrAudio = 'لِنْ';
  } else if (isHaa) {
    tanwinFath = 'هـاً';
    tanwinDamm = 'هٌ';
    tanwinKasr = 'هٍ';
    tanwinFathAudio = 'هَنْ';
    tanwinDammAudio = 'هُنْ';
    tanwinKasrAudio = 'هِنْ';
  } else if (isNonConnecting) {
    tanwinFath = `${c}اً`;
    tanwinDamm = `${c}ٌ`;
    tanwinKasr = `${c}ٍ`;
  }

  // 4. Letter Shapes (أشكال الحرف في الكلمة)
  let shapeInitial = `${c}ـ`;
  let shapeMedial = `ـ${c}ـ`;
  let shapeFinal = `ـ${c}`;
  let shapeIsolated = `${c}`;

  if (isAlif) {
    shapeInitial = 'أ';
    shapeMedial = 'ـأ';
    shapeFinal = 'ـأ';
    shapeIsolated = 'أ';
  } else if (isHaa) {
    shapeInitial = 'هـ';
    shapeMedial = 'ـهـ';
    shapeFinal = 'ـه';
    shapeIsolated = 'ه';
  } else if (isLaam) {
    shapeInitial = 'لـ';
    shapeMedial = 'ـلـ';
    shapeFinal = 'ـل';
    shapeIsolated = 'ل';
  } else if (isNonConnecting) {
    shapeInitial = `${c}`;
    shapeMedial = `ـ${c}`;
    shapeFinal = `ـ${c}`;
    shapeIsolated = `${c}`;
  }

  const baseAudioUrl = `/audio/vowels/${slug}_fatha.mp3`;

  return {
    id: `letter-${c}`,
    letter: c,
    letterAudioUrl: LETTER_NAME_AUDIO_URLS[c] || `حرف ${meta.name}`,
    name: meta.name,
    title: `حرف ${meta.name} مع الحركات والمدود`,
    shapes: {
      initial: { position: 'initial', title: 'أول الكلمة', text: shapeInitial, audioUrl: baseAudioUrl },
      medial: { position: 'medial', title: 'وسط الكلمة', text: shapeMedial, audioUrl: baseAudioUrl },
      final: { position: 'final', title: c === 'ت' ? 'تاء مبسوطة' : 'آخر الكلمة', text: shapeFinal, audioUrl: baseAudioUrl },
      ...(c === 'ت' ? { finalMarbuta: { position: 'final' as const, title: 'تاء مربوطة', text: 'ـة', audioUrl: '/audio/vowels/ta_marbuta.mp3' } } : {}),
      isolated: { position: 'isolated', title: 'منفصل', text: shapeIsolated, audioUrl: baseAudioUrl },
    },
    shortVowels: {
      fatha: { title: 'الفتحة', text: fathaText, haraka: 'َ', audioText: fathaAudio, audioUrl: `/audio/vowels/${slug}_fatha.mp3`, phoneticRule: 'حركة قصيرة بالفتح' },
      damma: { title: 'الضمة', text: dammaText, haraka: 'ُ', audioText: dammaAudio, audioUrl: `/audio/vowels/${slug}_damma.mp3`, phoneticRule: 'حركة قصيرة بالضم' },
      kasra: { title: 'الكسرة', text: kasraText, haraka: 'ِ', audioText: kasraAudio, audioUrl: `/audio/vowels/${slug}_kasra.mp3`, phoneticRule: 'حركة قصيرة بالكسر' },
    },
    longVowels: {
      alif: { title: 'الألف المدية', text: alifText, audioText: alifAudio, audioUrl: `/audio/vowels/${slug}_alif.mp3`, phoneticRule: 'مد طويل بالألف' },
      waw: { title: 'الواو المدية', text: wawText, audioText: wawAudio, audioUrl: `/audio/vowels/${slug}_waw.mp3`, phoneticRule: 'مد طويل بالواو' },
      yaa: { title: 'الياء المدية', text: yaaText, audioText: yaaAudio, audioUrl: `/audio/vowels/${slug}_yaa.mp3`, phoneticRule: 'مد طويل بالياء' },
    },
    tanwin: {
      fath: { title: 'تنوين الفتح', text: tanwinFath, audioText: tanwinFathAudio, audioUrl: `/audio/vowels/${slug}_tanwin_fath.mp3`, phoneticRule: 'تنوين الفتح' },
      damm: { title: 'تنوين الضم', text: tanwinDamm, audioText: tanwinDammAudio, audioUrl: `/audio/vowels/${slug}_tanwin_damm.mp3`, phoneticRule: 'تنوين الضم' },
      kasr: { title: 'تنوين الكسر', text: tanwinKasr, audioText: tanwinKasrAudio, audioUrl: `/audio/vowels/${slug}_tanwin_kasr.mp3`, phoneticRule: 'تنوين الكسر' },
    },
    wordAssembly: {
      word: meta.word,
      cleanWord: meta.word.replace(/[ًٌٍَُِّْٰ]/g, ''),
      wordAudio: meta.word,
      wordAudioUrl: meta.wordAudioUrl,
      meaning: meta.meaning,
      imageUrl: meta.img,
      imageAlt: meta.meaning,
      syllables: [
        {
          order: 1,
          title: 'المقطع الأول',
          text: meta.s1,
          audioText: meta.s1,
          audioUrl: meta.s1Audio,
          badgeBg: 'bg-rose-500',
          badgeText: 'text-white',
          borderColor: 'border-rose-400',
          accentColor: 'text-rose-600',
        },
        {
          order: 2,
          title: 'المقطع الثاني',
          text: meta.s2,
          audioText: meta.s2,
          audioUrl: meta.s2Audio,
          badgeBg: 'bg-sky-500',
          badgeText: 'text-white',
          borderColor: 'border-sky-400',
          accentColor: 'text-sky-600',
        },
        ...(meta.s3 && meta.s3Audio
          ? [
              {
                order: 3,
                title: 'المقطع الثالث',
                text: meta.s3,
                audioText: meta.s3,
                audioUrl: meta.s3Audio,
                badgeBg: 'bg-emerald-500',
                badgeText: 'text-white',
                borderColor: 'border-emerald-400',
                accentColor: 'text-emerald-600',
              },
            ]
          : []),
        ...(meta.s4 && meta.s4Audio
          ? [
              {
                order: 4,
                title: 'المقطع الرابع',
                text: meta.s4,
                audioText: meta.s4,
                audioUrl: meta.s4Audio,
                badgeBg: 'bg-amber-500',
                badgeText: 'text-white',
                borderColor: 'border-amber-400',
                accentColor: 'text-amber-600',
              },
            ]
          : []),
      ],
    },
  };
}

export const ARABIC_LETTERS: LetterItem[] = ALL_ARABIC_ALPHABET.map(createLetterItem);

export function getLetterData(targetLetterOrId: string): LetterItem {
  const clean = targetLetterOrId.replace(/^letter-/, '').trim();
  const matched = ALL_ARABIC_ALPHABET.find(a => a === clean);
  return createLetterItem(matched || clean || 'م');
}
