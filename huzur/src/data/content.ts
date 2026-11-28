import type { GradientName } from '../theme';

export type SoundId = 'rain' | 'ocean' | 'forest' | 'night' | 'fire' | 'bowl';

export const soundFiles: Record<SoundId | 'bell', number> = {
  rain: require('../../assets/sounds/rain.m4a'),
  ocean: require('../../assets/sounds/ocean.m4a'),
  forest: require('../../assets/sounds/forest.m4a'),
  night: require('../../assets/sounds/night.m4a'),
  fire: require('../../assets/sounds/fire.m4a'),
  bowl: require('../../assets/sounds/bowl.m4a'),
  bell: require('../../assets/sounds/bell.m4a'),
};

export type Sound = {
  id: SoundId;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
  gradient: GradientName;
  premium: boolean;
};

export const sounds: Sound[] = [
  { id: 'rain', title: 'Yağmur', subtitle: 'Cama vuran yumuşak damlalar', icon: 'rainy-outline', gradient: 'calm', premium: false },
  { id: 'ocean', title: 'Okyanus', subtitle: 'Kıyıya vuran dalgalar', icon: 'water-outline', gradient: 'calm', premium: false },
  { id: 'forest', title: 'Orman', subtitle: 'Rüzgar, yapraklar ve kuşlar', icon: 'leaf-outline', gradient: 'forest', premium: true },
  { id: 'night', title: 'Yaz Gecesi', subtitle: 'Cırcır böcekleri ve serin hava', icon: 'moon-outline', gradient: 'night', premium: true },
  { id: 'fire', title: 'Şömine', subtitle: 'Çıtırdayan sıcak ateş', icon: 'flame-outline', gradient: 'ember', premium: true },
  { id: 'bowl', title: 'Tibet Çanağı', subtitle: 'Derin, titreşen bir dron', icon: 'radio-button-on-outline', gradient: 'dawn', premium: true },
];

export type Category = 'all' | 'calm' | 'sleep' | 'spirit' | 'focus';

export const categories: { id: Category; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'calm', label: 'Sakinlik' },
  { id: 'spirit', label: 'Ruhani' },
  { id: 'sleep', label: 'Uyku' },
  { id: 'focus', label: 'Odak' },
];

export type Meditation = {
  id: string;
  title: string;
  description: string;
  minutes: number;
  category: Exclude<Category, 'all'>;
  gradient: GradientName;
  icon: string;
  premium: boolean;
  backgroundSound: SoundId;
  /** Guidance cues. `at` is a fraction (0–1) of the session length. */
  cues: { at: number; text: string }[];
};

export const meditations: Meditation[] = [
  {
    id: 'breath-return',
    title: 'Nefese Dönüş',
    description: 'Zihni sakinleştirmek ve şimdiki ana dönmek için kısa, temel bir pratik.',
    minutes: 5,
    category: 'calm',
    gradient: 'calm',
    icon: 'cloud-outline',
    premium: false,
    backgroundSound: 'bowl',
    cues: [
      { at: 0, text: 'Rahat bir pozisyon bul. Sırtın dik ama gergin olmasın.' },
      { at: 0.08, text: 'Gözlerini nazikçe kapat ve birkaç derin nefes al.' },
      { at: 0.2, text: 'Şimdi nefesini doğal hâline bırak. Sadece izle.' },
      { at: 0.35, text: 'Havanın burnundan girişini ve çıkışını hisset.' },
      { at: 0.5, text: 'Zihnin dağılırsa sorun değil. Nazikçe nefese geri dön.' },
      { at: 0.7, text: 'Her nefes verişte bedenin biraz daha yumuşasın.' },
      { at: 0.88, text: 'Farkındalığını yavaşça odaya geri getir.' },
      { at: 0.96, text: 'Hazır olduğunda gözlerini aç. Teşekkürler.' },
    ],
  },
  {
    id: 'morning-intention',
    title: 'Sabah Niyeti',
    description: 'Güne berrak bir zihin ve kalpten bir niyetle başla.',
    minutes: 7,
    category: 'spirit',
    gradient: 'dawn',
    icon: 'sunny-outline',
    premium: false,
    backgroundSound: 'forest',
    cues: [
      { at: 0, text: 'Yeni bir gün. Uyanık olduğun için bir an şükret.' },
      { at: 0.1, text: 'Üç derin nefes al; her birinde bedeni uyandır.' },
      { at: 0.25, text: 'Kendine sor: Bugün nasıl biri olmak istiyorum?' },
      { at: 0.4, text: 'Aklına gelen tek bir kelimeyi niyetin olarak seç.' },
      { at: 0.55, text: 'Bu kelimeyi her nefes alışta içinde tekrarla.' },
      { at: 0.75, text: 'Gün boyunca bu niyetin seni taşıdığını hayal et.' },
      { at: 0.92, text: 'Niyetini kalbine yerleştir ve gözlerini aç.' },
    ],
  },
  {
    id: 'body-scan',
    title: 'Beden Taraması',
    description: 'Baştan ayağa dikkatle gezinerek gerginlikleri fark et ve bırak.',
    minutes: 10,
    category: 'calm',
    gradient: 'night',
    icon: 'body-outline',
    premium: false,
    backgroundSound: 'rain',
    cues: [
      { at: 0, text: 'Uzan ya da rahatça otur. Kollarını gevşet.' },
      { at: 0.07, text: 'Dikkatini başının tepesine getir.' },
      { at: 0.17, text: 'Alnını, gözlerini ve çeneni yumuşat.' },
      { at: 0.28, text: 'Omuzlarına in. Taşıdığın yükü bırak.' },
      { at: 0.4, text: 'Göğsün ve karnın: nefesle yükselip alçalıyor.' },
      { at: 0.52, text: 'Kollarına ve ellerine doğru sıcaklığın yayıldığını hisset.' },
      { at: 0.64, text: 'Kalçaların, bacakların... ağır ve güvende.' },
      { at: 0.76, text: 'Ayak tabanlarına kadar in. Yere bağlan.' },
      { at: 0.86, text: 'Şimdi tüm bedenini tek bir bütün olarak hisset.' },
      { at: 0.95, text: 'Parmaklarını hafifçe oynat ve geri dön.' },
    ],
  },
  {
    id: 'gratitude',
    title: 'Şükran Meditasyonu',
    description: 'Hayatındaki güzellikleri fark ederek kalbini aç.',
    minutes: 8,
    category: 'spirit',
    gradient: 'gold',
    icon: 'heart-outline',
    premium: true,
    backgroundSound: 'bowl',
    cues: [
      { at: 0, text: 'Elini kalbinin üzerine koy ve yavaşça nefes al.' },
      { at: 0.12, text: 'Bugün sahip olduğun basit bir şeyi düşün.' },
      { at: 0.28, text: 'Hayatına dokunmuş bir insanı hatırla.' },
      { at: 0.44, text: 'Ona içinden teşekkür et. Sıcaklığı hisset.' },
      { at: 0.6, text: 'Bedenine şükret: seni her gün taşıyor.' },
      { at: 0.76, text: 'Bu anın kendisine şükret. Şu an, buradasın.' },
      { at: 0.92, text: 'Bu şükran duygusunu gün boyu yanında taşı.' },
    ],
  },
  {
    id: 'metta',
    title: 'Sevgi ve Şefkat',
    description: 'Kendine ve başkalarına sevgi dolu iyilik dileklerini gönder.',
    minutes: 12,
    category: 'spirit',
    gradient: 'ember',
    icon: 'flower-outline',
    premium: true,
    backgroundSound: 'bowl',
    cues: [
      { at: 0, text: 'Rahatça yerleş. Kalp bölgende yumuşak bir ışık hayal et.' },
      { at: 0.1, text: 'Kendine tekrarla: Mutlu olayım. Huzurlu olayım.' },
      { at: 0.25, text: 'Sağlıklı olayım. Kolaylıkla yaşayayım.' },
      { at: 0.38, text: 'Şimdi sevdiğin birini düşün ve aynı dilekleri ona gönder.' },
      { at: 0.52, text: 'Tanıdığın ama yakın olmadığın birini düşün. Ona da iyilik dile.' },
      { at: 0.66, text: 'Zorlandığın birini hatırla. Elinden geldiğince ona da şefkat gönder.' },
      { at: 0.8, text: 'Işığın genişlesin; tüm canlıları kucaklasın.' },
      { at: 0.93, text: 'Tüm varlıklar mutlu ve huzurlu olsun.' },
    ],
  },
  {
    id: 'let-go-anxiety',
    title: 'Kaygıyı Bırakmak',
    description: 'Düşünceleri gökyüzündeki bulutlar gibi izlemeyi öğren.',
    minutes: 10,
    category: 'calm',
    gradient: 'calm',
    icon: 'leaf-outline',
    premium: true,
    backgroundSound: 'ocean',
    cues: [
      { at: 0, text: 'Bu ana geldiğin için kendini takdir et.' },
      { at: 0.1, text: 'Nefesini uzat: dörde kadar al, altıya kadar ver.' },
      { at: 0.25, text: 'Zihnini geniş, mavi bir gökyüzü olarak hayal et.' },
      { at: 0.4, text: 'Düşünceler bulutlar gibi gelip geçiyor. Sen gökyüzüsün.' },
      { at: 0.55, text: 'Bir düşünceye takılırsan, sadece "düşünce" de ve bırak.' },
      { at: 0.7, text: 'Kaygı da bir bulut. Gelir, değişir ve gider.' },
      { at: 0.85, text: 'Bedenindeki sakinliği fark et. Bu her zaman burada.' },
      { at: 0.95, text: 'Bu genişliği yanına alarak yavaşça dön.' },
    ],
  },
  {
    id: 'deep-sleep',
    title: 'Derin Uyku Yolculuğu',
    description: 'Bedeni ve zihni uykuya hazırlayan yavaş bir rahatlama.',
    minutes: 15,
    category: 'sleep',
    gradient: 'night',
    icon: 'moon-outline',
    premium: true,
    backgroundSound: 'night',
    cues: [
      { at: 0, text: 'Yatağına uzan. Bugün yeterince çabaladın.' },
      { at: 0.08, text: 'Her nefes verişte yatağa biraz daha göm.' },
      { at: 0.2, text: 'Göz kapakların ağırlaşıyor. Bırak kapansınlar.' },
      { at: 0.35, text: 'Sessiz bir göl kenarında olduğunu hayal et.' },
      { at: 0.5, text: 'Su durgun. Ay ışığı yüzeyde süzülüyor.' },
      { at: 0.65, text: 'Düşüncelerin suya düşen yapraklar gibi uzaklaşıyor.' },
      { at: 0.8, text: 'Hiçbir şey yapmana gerek yok. Sadece dinlen.' },
      { at: 0.92, text: 'Uykuya teslim ol... iyi geceler.' },
    ],
  },
  {
    id: 'inner-light',
    title: 'İç Işık',
    description: 'İçindeki sessiz ve parlak merkezle bağlantı kur.',
    minutes: 12,
    category: 'spirit',
    gradient: 'dawn',
    icon: 'sparkles-outline',
    premium: true,
    backgroundSound: 'bowl',
    cues: [
      { at: 0, text: 'Omurganı dik tut, sanki yukarıdan bir iple çekiliyormuşsun.' },
      { at: 0.1, text: 'Kalbinin merkezinde küçük, altın bir ışık hayal et.' },
      { at: 0.25, text: 'Her nefes alışta ışık biraz daha büyüyor.' },
      { at: 0.4, text: 'Işık göğsünü, kollarını ve bütün bedenini dolduruyor.' },
      { at: 0.55, text: 'Bu ışık senin özün: sakin, bilge ve sevgi dolu.' },
      { at: 0.7, text: 'Işığın bedeninin sınırlarını aşıp odayı doldurduğunu hisset.' },
      { at: 0.85, text: 'Hiçbir şey eksik değil. Her şey olması gerektiği gibi.' },
      { at: 0.95, text: 'Işığı kalbinde tutarak gözlerini aç.' },
    ],
  },
  {
    id: 'deep-focus',
    title: 'Derin Odak',
    description: 'Çalışmaya başlamadan önce zihni toparla ve netleştir.',
    minutes: 6,
    category: 'focus',
    gradient: 'forest',
    icon: 'locate-outline',
    premium: true,
    backgroundSound: 'rain',
    cues: [
      { at: 0, text: 'Masandan bir an uzaklaş ve gözlerini kapat.' },
      { at: 0.12, text: 'Dikkatini tek bir noktaya: burun ucundaki nefese getir.' },
      { at: 0.3, text: 'Nefesleri say: bir... iki... ona kadar, sonra başa dön.' },
      { at: 0.55, text: 'Sayıyı kaybedersen gülümse ve birden başla.' },
      { at: 0.75, text: 'Şimdi yapacağın tek işi zihninde canlandır.' },
      { at: 0.92, text: 'Bu netlikle gözlerini aç ve başla.' },
    ],
  },
  {
    id: 'forgiveness',
    title: 'Bağışlama',
    description: 'Geçmişin yükünü bırakıp kalbe yer aç.',
    minutes: 10,
    category: 'spirit',
    gradient: 'ember',
    icon: 'infinite-outline',
    premium: true,
    backgroundSound: 'ocean',
    cues: [
      { at: 0, text: 'Kendine güvenli bir alan yarat. Burada her şey kabul edilir.' },
      { at: 0.12, text: 'Kalbinde taşıdığın küçük bir kırgınlığı fark et.' },
      { at: 0.28, text: 'Onu yargılamadan, sadece bir duygu olarak izle.' },
      { at: 0.44, text: 'İçinden de: Seni bırakıyorum, kendimi özgürleştiriyorum.' },
      { at: 0.6, text: 'Şimdi kendine dön: Kendimi de bağışlıyorum.' },
      { at: 0.78, text: 'Kalbinde açılan boşluğa şefkat dolsun.' },
      { at: 0.93, text: 'Hafiflemiş bir kalple geri dön.' },
    ],
  },
];

export type BreathPattern = {
  id: string;
  title: string;
  description: string;
  premium: boolean;
  gradient: GradientName;
  /** seconds: inhale, hold, exhale, hold */
  phases: [number, number, number, number];
};

export const breathPatterns: BreathPattern[] = [
  {
    id: 'calm',
    title: 'Sakinleştirici Nefes',
    description: '4 saniye al, 6 saniye ver. Sinir sistemini yatıştırır.',
    premium: false,
    gradient: 'calm',
    phases: [4, 0, 6, 0],
  },
  {
    id: 'box',
    title: 'Kutu Nefesi',
    description: '4-4-4-4. Stres anında dengeyi geri getirir.',
    premium: false,
    gradient: 'forest',
    phases: [4, 4, 4, 4],
  },
  {
    id: '478',
    title: '4-7-8 Uyku Nefesi',
    description: 'Uykuya dalmayı kolaylaştıran klasik teknik.',
    premium: true,
    gradient: 'night',
    phases: [4, 7, 8, 0],
  },
  {
    id: 'coherent',
    title: 'Kalp Uyumu',
    description: 'Dakikada ~5.5 nefes. Kalp ritmini dengeler.',
    premium: true,
    gradient: 'ember',
    phases: [5.5, 0, 5.5, 0],
  },
];

const dailyQuotes = [
  'Huzur dışarıda aranmaz; içeride bulunur.',
  'Nefes, beden ile ruh arasındaki köprüdür.',
  'Şimdi, sahip olduğun tek andır. Onu nazikçe kucakla.',
  'Sessizlik, kalbin konuştuğu dildir.',
  'Bırakmak, kaybetmek değil; yer açmaktır.',
  'Her nefes yeni bir başlangıçtır.',
  'Dalgaları durduramazsın ama sörf yapmayı öğrenebilirsin.',
];

export function quoteOfTheDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0).getTime();
  const day = Math.floor((date.getTime() - start) / 86400000);
  return dailyQuotes[day % dailyQuotes.length];
}

export const findMeditation = (id: string) => meditations.find((m) => m.id === id);
export const findBreath = (id: string) => breathPatterns.find((b) => b.id === id);
export const findSound = (id: string) => sounds.find((s) => s.id === id);
