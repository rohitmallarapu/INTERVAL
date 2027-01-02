export type MenuCategory =
  | 'All'
  | 'Hyderabadi Biryanis'
  | 'Mandi'
  | 'Kebabs & Starters'
  | 'Curries'
  | 'Rotis & Breads'
  | 'Global Plates'
  | 'Beverages'
  | 'Desserts';

export type DietaryFilter = 'All' | 'Veg' | 'Non-Veg';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  description: string;
  price: number;
  dietary: 'Veg' | 'Non-Veg';
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy';
  rating: number;
  ratingCount: string;
  bestseller?: boolean;
  signature?: boolean;
  prepTime: string;
  serves: string;
  image: string;
  imageAlt: string;
}

export interface Reservation {
  id: string;
  reference: string;
  guestName: string;
  phone: string;
  email: string;
  date: string;
  timeSlot: string;
  guests: number;
  seating: 'Indoor Dining' | 'Arched Alcove' | 'Courtyard Garden' | 'Private Table';
  occasion?: string;
  notes?: string;
  createdAt: string;
}

export type PaymentMethod = 'online-upi' | 'online-link' | 'pay-at-venue';

export interface PlacedOrder {
  id: string;
  orderNumber: string;
  mode: 'Dine-In' | 'Takeaway';
  tableOrName: string;
  phone?: string;
  pickupTime?: string;
  items: { id: string; name: string; qty: number; price: number; image: string }[];
  subtotal: number;
  packagingFee?: number;
  gst: number;
  total: number;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  notes?: string;
  createdAt: string;
}

export const IMAGES = {
  heroBiryani: '/src/assets/images/hero_hyderabadi_biryani_1798621532987.webp',
  muttonBiryani: '/src/assets/images/dish_mutton_biryani_1798621860849.webp',
  paneerBiryani: '/src/assets/images/dish_paneer_biryani_1798864252463.webp',
  chickenMandi: '/src/assets/images/dish_chicken_mandi_1798864250003.webp',
  muttonMandi: '/src/assets/images/dish_mutton_mandi_1798864252036.webp',
  interior: '/src/assets/images/about_restaurant_interior_1798621533159.webp',
  kebabs: '/src/assets/images/dish_tandoor_kebabs_1798621533253.webp',
  paneerTikka: '/src/assets/images/dish_paneer_tikka_1798621859781.webp',
  apolloFish: '/src/assets/images/dish_apollo_fish_1798621861139.webp',
  curryNaan: '/src/assets/images/dish_butter_curry_naan_1798621534186.webp',
  spicedCurries: '/src/assets/images/dish_spiced_curries_1798864253386.webp',
  dalMakhani: '/src/assets/images/dish_dal_makhani_1798621860918.webp',
  rotisBreads: '/src/assets/images/dish_rotis_breads_1798864251428.webp',
  globalFusion: '/src/assets/images/dish_global_fusion_1798621535001.webp',
  pizza: '/src/assets/images/dish_woodfired_pizza_1798621861230.webp',
  beverages: '/src/assets/images/dish_irani_chai_coldbrew_1798621861260.webp',
  mangoLassiCoolers: '/src/assets/images/dish_mango_lassi_coolers_1798864252811.webp',
  dessert: '/src/assets/images/dish_hyderabadi_dessert_1798621535310.webp',
} as const;

export function toThumbPath(src: string): string {
  return src.replace(/\.webp$/, '_thumb.webp');
}

export const RESTAURANT_INFO = {
  name: 'INTERVAL',
  logo: '/assets/aistudio/interval_logo_compressed_c9053b35.png',
  tagline: 'Good Food. Beautiful Moments.',
  addressLine1: 'Plot 742, Road No. 36, Jubilee Hills',
  addressLine2: 'Hyderabad, Telangana 500033, India',
  phone: '+91 91003 50277',
  mobile: '+91 91003 50277',
  whatsappNumber: '919100350277',
  email: 'interval.in@gmail.com',
  hoursWeekday: '10:00 AM – 11:00 PM (Mon – Thu)',
  hoursWeekend: '10:00 AM – 11:45 PM (Fri – Sun)',
  rating: '4.8',
  ratingCount: '1.4K+ Dining Ratings',
  costForTwo: '₹1,200 for two',
  prepRange: '25–35 mins',
};

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Hyderabadi Biryanis',
  'Mandi',
  'Kebabs & Starters',
  'Curries',
  'Rotis & Breads',
  'Global Plates',
  'Beverages',
  'Desserts',
];

export const CATEGORY_STRIP = [
  { label: 'All', shortLabel: 'All Dishes', image: IMAGES.heroBiryani },
  { label: 'Hyderabadi Biryanis', shortLabel: 'Biryanis', image: IMAGES.muttonBiryani },
  { label: 'Mandi', shortLabel: 'Mandi', image: IMAGES.chickenMandi },
  { label: 'Kebabs & Starters', shortLabel: 'Kebabs', image: IMAGES.kebabs },
  { label: 'Curries', shortLabel: 'Curries', image: IMAGES.spicedCurries },
  { label: 'Rotis & Breads', shortLabel: 'Rotis', image: IMAGES.rotisBreads },
  { label: 'Global Plates', shortLabel: 'Global', image: IMAGES.pizza },
  { label: 'Beverages', shortLabel: 'Drinks', image: IMAGES.mangoLassiCoolers },
  { label: 'Desserts', shortLabel: 'Desserts', image: IMAGES.dessert },
] as const;

export const MENU_ITEMS: MenuItem[] = [
  // Hyderabadi Biryanis
  {
    id: 'hy-1',
    name: 'Nizami Chicken Dum Biryani',
    category: 'Hyderabadi Biryanis',
    description:
      'Marinated chicken layered with aged basmati, Kashmiri saffron milk, caramelised birista, and fresh mint, sealed in a copper handi. Served with mirchi ka salan & cooling raita.',
    price: 540,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.9,
    ratingCount: '428',
    bestseller: true,
    signature: true,
    prepTime: '25 mins',
    serves: 'Serves 1–2',
    image: IMAGES.heroBiryani,
    imageAlt: 'Nizami Chicken Dum Biryani served in a brushed copper handi with salan and raita',
  },
  {
    id: 'hy-2',
    name: 'Zafrani Mutton Kachchi Biryani',
    category: 'Hyderabadi Biryanis',
    description:
      'Tender bone-in goat slow-steamed overnight style with Deccan whole spices, saffron rice, golden shallots, and boiled egg in a traditional copper bowl.',
    price: 660,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.8,
    ratingCount: '312',
    bestseller: true,
    signature: true,
    prepTime: '30 mins',
    serves: 'Serves 1–2',
    image: IMAGES.muttonBiryani,
    imageAlt: 'Zafrani Mutton Kachchi Biryani with saffron basmati rice, fried onions, and boiled egg',
  },
  {
    id: 'hy-3',
    name: 'Royal Paneer Dum Biryani',
    category: 'Hyderabadi Biryanis',
    description:
      'Char-grilled saffron paneer layered with aged basmati, rose water, mint, and crisp shallots, sealed in a clay handi with salan and burhani raita.',
    price: 420,
    dietary: 'Veg',
    spiceLevel: 'Medium',
    rating: 4.8,
    ratingCount: '204',
    bestseller: true,
    prepTime: '22 mins',
    serves: 'Serves 1–2',
    image: IMAGES.paneerBiryani,
    imageAlt: 'Royal Paneer Dum Biryani in a matte clay handi with saffron rice, grilled paneer, salan, and raita',
  },
  {
    id: 'hy-4',
    name: 'Subz Zafrani Dum Biryani',
    category: 'Hyderabadi Biryanis',
    description:
      'Seasonal garden vegetables slow-cooked with Deccan whole spices, caramelised onions, toasted cashews, and saffron milk under flaky dum pastry.',
    price: 380,
    dietary: 'Veg',
    spiceLevel: 'Medium',
    rating: 4.7,
    ratingCount: '165',
    prepTime: '22 mins',
    serves: 'Serves 1–2',
    image: IMAGES.paneerBiryani,
    imageAlt: 'Vegetarian Subz Zafrani Dum Biryani in a clay handi with salan and mint raita',
  },

  // Mandi
  {
    id: 'md-1',
    name: 'Chicken Juicy Mandi',
    category: 'Mandi',
    description:
      'Aromatic Arabian spiced basmati crowned with tender slow-roasted juicy chicken glazed in house spice butter, roasted almonds, raisins, fiery tomato dakous, and creamy toum mayo.',
    price: 699,
    dietary: 'Non-Veg',
    spiceLevel: 'Medium',
    rating: 4.9,
    ratingCount: '382',
    bestseller: true,
    signature: true,
    prepTime: '25 mins',
    serves: 'Serves 2',
    image: IMAGES.chickenMandi,
    imageAlt: 'Chicken Juicy Mandi platter on hammered brass with spiced rice, nuts, dakous salsa, and toum mayo',
  },
  {
    id: 'md-2',
    name: 'Mutton Juicy Mandi',
    category: 'Mandi',
    description:
      'Fall-off-the-bone mutton slow-braised in cardamom, dried lime, and clove broth over smoky mandi rice, finished with fried shallots, cashews, and tangy Arabian salsa.',
    price: 949,
    dietary: 'Non-Veg',
    spiceLevel: 'Medium',
    rating: 4.9,
    ratingCount: '294',
    bestseller: true,
    signature: true,
    prepTime: '30 mins',
    serves: 'Serves 2',
    image: IMAGES.muttonMandi,
    imageAlt: 'Mutton Juicy Mandi with tender braised lamb shanks, saffron rice, roasted nuts, and Arabian dips',
  },
  {
    id: 'md-3',
    name: 'Al Faham Charcoal Chicken Mandi',
    category: 'Mandi',
    description:
      'Charcoal-grilled Al Faham chicken marinated in Emirati baharat and citrus, resting on smoky golden basmati rice with roasted dry fruits, garlic mayo, and spicy chutney.',
    price: 749,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.8,
    ratingCount: '218',
    signature: true,
    prepTime: '25 mins',
    serves: 'Serves 2',
    image: IMAGES.chickenMandi,
    imageAlt: 'Al Faham Charcoal Chicken Mandi served over aromatic basmati rice with dakous and toum',
  },
  {
    id: 'md-4',
    name: 'Special Paneer & Veg Mandi',
    category: 'Mandi',
    description:
      'Char-grilled spice-rubbed paneer and roasted seasonal vegetables over fragrant Arabian basmati rice with caramelised onions, toasted almonds, raisins, and house dips.',
    price: 599,
    dietary: 'Veg',
    spiceLevel: 'Mild',
    rating: 4.7,
    ratingCount: '136',
    prepTime: '20 mins',
    serves: 'Serves 2',
    image: IMAGES.paneerBiryani,
    imageAlt: 'Vegetarian Paneer and Veg rice platter with toasted cashews, caramelised onions, and dips',
  },

  // Kebabs & Starters
  {
    id: 'kb-1',
    name: 'INTERVAL Charcoal Kebab Platter',
    category: 'Kebabs & Starters',
    description:
      'Shared stoneware platter featuring saffron murgh tikka, smoky seekh kebabs, peppered malai skewers, pickled red onions, and velvety mint chutney.',
    price: 680,
    dietary: 'Non-Veg',
    spiceLevel: 'Medium',
    rating: 4.9,
    ratingCount: '286',
    bestseller: true,
    signature: true,
    prepTime: '20 mins',
    serves: 'Serves 2–3',
    image: IMAGES.kebabs,
    imageAlt: 'Assorted charcoal-grilled Indian tandoori kebabs and tikka skewers with mint chutney',
  },
  {
    id: 'kb-2',
    name: 'Zafrani Paneer Tikka',
    category: 'Kebabs & Starters',
    description:
      'Fresh cottage cheese cubes steeped in saffron hung curd, roasted cumin, and crushed pepper, char-grilled with bell peppers and served with house mint dip.',
    price: 420,
    dietary: 'Veg',
    spiceLevel: 'Medium',
    rating: 4.7,
    ratingCount: '198',
    bestseller: true,
    prepTime: '18 mins',
    serves: 'Serves 2',
    image: IMAGES.paneerTikka,
    imageAlt: 'Golden char-grilled Zafrani Paneer Tikka skewers with bell peppers and mint chutney',
  },
  {
    id: 'kb-3',
    name: 'Apollo Fish Jubilee',
    category: 'Kebabs & Starters',
    description:
      'Hyderabad’s iconic crisp boneless sea bass tossed briskly with glossy red masala, crackling curry leaves, slit green chillies, toasted garlic, and fresh lime.',
    price: 520,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.8,
    ratingCount: '245',
    bestseller: true,
    prepTime: '15 mins',
    serves: 'Serves 2',
    image: IMAGES.apolloFish,
    imageAlt: 'Crispy Hyderabadi Apollo Fish garnished with curry leaves, chillies, and fried garlic',
  },
  {
    id: 'kb-4',
    name: 'Hyderabadi Chicken 65',
    category: 'Kebabs & Starters',
    description:
      'Crisp boneless chicken tossed in spiced curd reduction with crackling curry leaves, crushed garlic, green chillies, and toasted coriander.',
    price: 390,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.8,
    ratingCount: '273',
    bestseller: true,
    prepTime: '15 mins',
    serves: 'Serves 2',
    image: IMAGES.apolloFish,
    imageAlt: 'Crispy Hyderabadi Chicken 65 garnished with curry leaves and green chillies',
  },
  {
    id: 'kb-5',
    name: 'Crispy Corn Pepper Salt',
    category: 'Kebabs & Starters',
    description:
      'Golden crisp sweet corn kernels wok-tossed with cracked black pepper, diced bell peppers, garlic, spring onions, and a squeeze of lime.',
    price: 310,
    dietary: 'Veg',
    spiceLevel: 'Medium',
    rating: 4.7,
    ratingCount: '164',
    prepTime: '12 mins',
    serves: 'Serves 2',
    image: IMAGES.paneerTikka,
    imageAlt: 'Crispy Corn Pepper Salt tossed with bell peppers and fresh herbs',
  },

  // Curries
  {
    id: 'cr-1',
    name: 'Smoked Butter Chicken',
    category: 'Curries',
    description:
      'Tandoor-roasted chicken folded into velvety heirloom tomato, cultured butter, kasuri methi, and roasted cashew cream.',
    price: 495,
    dietary: 'Non-Veg',
    spiceLevel: 'Mild',
    rating: 4.9,
    ratingCount: '364',
    bestseller: true,
    signature: true,
    prepTime: '22 mins',
    serves: 'Serves 1–2',
    image: IMAGES.curryNaan,
    imageAlt: 'Rich Smoked Butter Chicken curry in hammered brass bowl',
  },
  {
    id: 'cr-2',
    name: 'Dal INTERVAL (24-Hour Dal Makhani)',
    category: 'Curries',
    description:
      'Whole black urad lentils slow-simmered for 24 hours over embers with white butter, vine tomatoes, cream swirl, and ginger juliennes.',
    price: 395,
    dietary: 'Veg',
    spiceLevel: 'Mild',
    rating: 4.8,
    ratingCount: '219',
    bestseller: true,
    signature: true,
    prepTime: '18 mins',
    serves: 'Serves 1–2',
    image: IMAGES.dalMakhani,
    imageAlt: 'Creamy 24-hour Dal Makhani in hammered brass bowl with butter',
  },
  {
    id: 'cr-3',
    name: 'Paneer Butter Masala',
    category: 'Curries',
    description:
      'Soft cottage cheese simmered in silky char-roasted tomato and cashew makhani gravy scented with cardamom and dried fenugreek.',
    price: 385,
    dietary: 'Veg',
    spiceLevel: 'Mild',
    rating: 4.8,
    ratingCount: '248',
    bestseller: true,
    prepTime: '18 mins',
    serves: 'Serves 1–2',
    image: IMAGES.curryNaan,
    imageAlt: 'Velvety Paneer Butter Masala finished with cream and fenugreek',
  },
  {
    id: 'cr-4',
    name: 'Kadai Chicken Masala',
    category: 'Curries',
    description:
      'Bone-in chicken wok-seared with freshly pounded coriander and Kashmiri chilli masala, chunky bell peppers, onions, and ginger.',
    price: 455,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.7,
    ratingCount: '187',
    prepTime: '20 mins',
    serves: 'Serves 1–2',
    image: IMAGES.spicedCurries,
    imageAlt: 'Spiced Kadai Chicken Masala in hammered brass handi with whole spices and curry leaves',
  },
  {
    id: 'cr-5',
    name: 'Mutton Rogan Josh',
    category: 'Curries',
    description:
      'Slow-braised lamb simmered in aromatic Kashmiri chilli, fennel, dry ginger, and brown onion gravy until deeply rich and tender.',
    price: 565,
    dietary: 'Non-Veg',
    spiceLevel: 'Medium',
    rating: 4.9,
    ratingCount: '201',
    signature: true,
    prepTime: '25 mins',
    serves: 'Serves 1–2',
    image: IMAGES.spicedCurries,
    imageAlt: 'Rich Kashmiri Mutton Rogan Josh in a hammered brass vessel with ginger juliennes and star anise',
  },
  {
    id: 'cr-6',
    name: 'Telangana Kodi Kura',
    category: 'Curries',
    description:
      'Heirloom homestyle chicken curry cooked with roasted poppy seeds, dry coconut, black pepper, fiery Guntur chillies, and fresh curry leaves.',
    price: 440,
    dietary: 'Non-Veg',
    spiceLevel: 'Spicy',
    rating: 4.8,
    ratingCount: '192',
    prepTime: '20 mins',
    serves: 'Serves 1–2',
    image: IMAGES.spicedCurries,
    imageAlt: 'Spicy Telangana Kodi Kura homestyle chicken curry garnished with curry leaves and ginger',
  },

  // Rotis & Breads
  {
    id: 'rt-1',
    name: 'Tandoori Roti',
    category: 'Rotis & Breads',
    description:
      'Whole-wheat flatbread slapped onto the glowing clay walls of our charcoal tandoor for a crisp, smoky finish.',
    price: 45,
    dietary: 'Veg',
    rating: 4.7,
    ratingCount: '312',
    prepTime: '8 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Assorted tandoori bread basket featuring smoky whole-wheat Tandoori Roti',
  },
  {
    id: 'rt-2',
    name: 'Butter Tandoori Roti',
    category: 'Rotis & Breads',
    description:
      'Smoky whole-wheat tandoori roti generously brushed with melted cultured butter while piping hot.',
    price: 55,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '276',
    bestseller: true,
    prepTime: '8 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Warm Butter Tandoori Roti inside a linen-lined bread basket with melted ghee',
  },
  {
    id: 'rt-3',
    name: 'Butter Naan',
    category: 'Rotis & Breads',
    description:
      'Pillow-soft leavened tandoor bread blistered to golden perfection and brushed generously with house butter.',
    price: 70,
    dietary: 'Veg',
    rating: 4.9,
    ratingCount: '405',
    bestseller: true,
    prepTime: '8 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Soft blistered Butter Naan glistening with melted butter in a bread basket',
  },
  {
    id: 'rt-4',
    name: 'Garlic Butter Naan',
    category: 'Rotis & Breads',
    description:
      'Classic tandoori naan topped with freshly minced roasted garlic, chopped coriander, and melted salted butter.',
    price: 85,
    dietary: 'Veg',
    rating: 4.9,
    ratingCount: '442',
    bestseller: true,
    prepTime: '9 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Blistered Garlic Butter Naan topped with roasted garlic, butter, and fresh coriander',
  },
  {
    id: 'rt-5',
    name: 'Rumali Roti',
    category: 'Rotis & Breads',
    description:
      'Paper-thin, hand-stretched handkerchief flatbread cooked lightly on an inverted cast-iron dome — ideal for kebabs and rich gravies.',
    price: 65,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '218',
    prepTime: '8 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Delicate folded paper-thin Rumali Roti in an assorted tandoori bread basket',
  },
  {
    id: 'rt-6',
    name: 'Laccha Paratha',
    category: 'Rotis & Breads',
    description:
      'Multi-layered flaky whole-wheat paratha brushed with cultured ghee and baked crisp in the charcoal tandoor.',
    price: 80,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '189',
    prepTime: '10 mins',
    serves: '1 pc',
    image: IMAGES.rotisBreads,
    imageAlt: 'Flaky golden multi-layered Laccha Paratha served in a warm linen bread basket',
  },

  // Global Plates
  {
    id: 'gl-1',
    name: 'Truffle Wild Mushroom Fettuccine',
    category: 'Global Plates',
    description:
      'Silky handmade ribbon pasta tossed in roasted garlic velouté, porcini butter, aged parmesan shavings, fresh chives, and aromatic black truffle.',
    price: 590,
    dietary: 'Veg',
    spiceLevel: 'Mild',
    rating: 4.8,
    ratingCount: '174',
    signature: true,
    prepTime: '20 mins',
    serves: 'Serves 1',
    image: IMAGES.globalFusion,
    imageAlt: 'Creamy truffle herb fettuccine pasta served in a matte stoneware bowl',
  },
  {
    id: 'gl-2',
    name: 'Wood-Fired Burrata Margherita',
    category: 'Global Plates',
    description:
      '48-hour fermented sourdough crust blistered in our stone oven with San Marzano tomato passata, fresh basil, golden olive oil, and torn creamy burrata.',
    price: 560,
    dietary: 'Veg',
    spiceLevel: 'Mild',
    rating: 4.9,
    ratingCount: '231',
    bestseller: true,
    signature: true,
    prepTime: '16 mins',
    serves: 'Serves 2',
    image: IMAGES.pizza,
    imageAlt: 'Wood-fired sourdough burrata margherita pizza with fresh basil on wooden board',
  },
  {
    id: 'gl-3',
    name: 'Sesame Glazed Asian Chicken Bites',
    category: 'Global Plates',
    description:
      'Crisp double-fried chicken morsels glazed in dark soy, toasted white sesame seeds, wildflower honey, cilantro, and shaved scallions.',
    price: 480,
    dietary: 'Non-Veg',
    spiceLevel: 'Medium',
    rating: 4.7,
    ratingCount: '158',
    prepTime: '15 mins',
    serves: 'Serves 2',
    image: IMAGES.globalFusion,
    imageAlt: 'Sesame-glazed crispy Asian chicken bites with fresh cilantro and scallions',
  },

  // Beverages
  {
    id: 'bv-1',
    name: 'Kesar Badam Cold Brew',
    category: 'Beverages',
    description:
      '18-hour single-estate Chikmagalur cold brew layered gently over chilled saffron almond milk, palm jaggery, and delicate saffron strands.',
    price: 260,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '142',
    bestseller: true,
    prepTime: '8 mins',
    serves: '320 ml',
    image: IMAGES.beverages,
    imageAlt: 'Chilled glass of Kesar Badam Cold Brew coffee on cream linen',
  },
  {
    id: 'bv-2',
    name: 'Irani Dum Chai & Osmania Biscuits',
    category: 'Beverages',
    description:
      'Slow-reduced cardamom milk poured into fragrant Assam tea decoction, served steaming in hammered brass alongside two warm golden Osmania biscuits.',
    price: 195,
    dietary: 'Veg',
    rating: 4.9,
    ratingCount: '310',
    bestseller: true,
    signature: true,
    prepTime: '10 mins',
    serves: 'Serves 1–2',
    image: IMAGES.beverages,
    imageAlt: 'Traditional brass cup of creamy Hyderabadi Irani Dum Chai with Osmania biscuits',
  },
  {
    id: 'bv-3',
    name: 'Creamy Alphonso Mango Lassi',
    category: 'Beverages',
    description:
      'Chilled hand-churned yogurt blended with sweet Ratnagiri Alphonso mango pulp, a pinch of green cardamom, and crushed pistachios.',
    price: 190,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '198',
    bestseller: true,
    prepTime: '7 mins',
    serves: '320 ml',
    image: IMAGES.mangoLassiCoolers,
    imageAlt: 'Chilled golden Creamy Alphonso Mango Lassi topped with pistachios and saffron',
  },
  {
    id: 'bv-4',
    name: 'Fresh Mint Lime Soda',
    category: 'Beverages',
    description:
      'Crushed garden mint, freshly squeezed lime juice, sparkling soda, and a hint of black salt — served sweet, salted, or mixed.',
    price: 140,
    dietary: 'Veg',
    rating: 4.7,
    ratingCount: '164',
    prepTime: '5 mins',
    serves: '350 ml',
    image: IMAGES.mangoLassiCoolers,
    imageAlt: 'Sparkling chilled glass of Fresh Mint Lime Soda with mint leaves and lime wheels',
  },

  // Desserts
  {
    id: 'ds-1',
    name: 'Saffron Pistachio Shahi Tukda',
    category: 'Desserts',
    description:
      'Brioche crisped in cultured ghee, soaked in rose-cardamom syrup, crowned with thick chilled rabri, crushed Iranian pistachios, toasted almonds, and dried rose petals.',
    price: 340,
    dietary: 'Veg',
    rating: 4.9,
    ratingCount: '268',
    bestseller: true,
    signature: true,
    prepTime: '10 mins',
    serves: 'Serves 1–2',
    image: IMAGES.dessert,
    imageAlt: 'Plated saffron pistachio shahi tukda topped with rose petals and cardamom rabri',
  },
  {
    id: 'ds-2',
    name: 'Warm Double Ka Meetha & Rabri',
    category: 'Desserts',
    description:
      'Hyderabad’s heirloom celebration dessert simmered gently with saffron, khoya, roasted nuts, and delicate floral notes, accompanied by cool cardamom cream.',
    price: 310,
    dietary: 'Veg',
    rating: 4.8,
    ratingCount: '189',
    prepTime: '10 mins',
    serves: 'Serves 1–2',
    image: IMAGES.dessert,
    imageAlt: 'Warm Hyderabadi Double Ka Meetha with pistachios, almonds, and rabri cream',
  },
  {
    id: 'ds-3',
    name: 'Qubani Ka Meetha & Vanilla Ice Cream',
    category: 'Desserts',
    description:
      'Hyderabadi slow-stewed apricot compote gently spiced with saffron and cardamom, served warm beside a scoop of artisanal vanilla bean ice cream.',
    price: 325,
    dietary: 'Veg',
    rating: 4.9,
    ratingCount: '227',
    bestseller: true,
    prepTime: '10 mins',
    serves: 'Serves 1–2',
    image: IMAGES.dessert,
    imageAlt: 'Warm Hyderabadi Qubani Ka Meetha paired with creamy vanilla bean ice cream',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'The Copper Handi Ritual',
    category: 'Hyderabadi Kitchen',
    caption: 'Every dum biryani leaves our hearth sealed until the moment it reaches your table.',
    image: IMAGES.heroBiryani,
    imageAlt: 'Hyderabadi Dum Biryani in brushed copper handi',
    span: 'md:col-span-2',
  },
  {
    id: 'gal-2',
    title: 'Arched Dining Salon',
    category: 'Architecture & Ambience',
    caption: 'Lime-washed ivory walls, teakwood tables, and soft afternoon light off Road No. 36.',
    image: IMAGES.interior,
    imageAlt: 'INTERVAL dining room with arched plaster alcoves and teak tables',
    span: 'md:col-span-1',
  },
  {
    id: 'gal-3',
    title: 'Wood-Fired Craft',
    category: 'Global Oven',
    caption: 'Blistered 48-hour sourdough crust crowned with creamy torn burrata.',
    image: IMAGES.pizza,
    imageAlt: 'Wood-fired burrata margherita pizza on teakwood board',
    span: 'md:col-span-1',
  },
  {
    id: 'gal-4',
    title: 'Zafrani Tandoor Skewers',
    category: 'Live Charcoal',
    caption: 'Small-batch marinades finished over glowing embers with fresh mint chutney.',
    image: IMAGES.paneerTikka,
    imageAlt: 'Char-grilled Zafrani Paneer Tikka skewers',
    span: 'md:col-span-1',
  },
  {
    id: 'gal-5',
    title: 'Irani Chai & Cold Brew',
    category: 'Beverage Bar',
    caption: 'Afternoon rituals pairing Osmania biscuits with saffron cold brew.',
    image: IMAGES.beverages,
    imageAlt: 'Kesar Badam Cold Brew beside brass cup of Irani Dum Chai',
    span: 'md:col-span-1',
  },
  {
    id: 'gal-6',
    title: 'Sweet Finales',
    category: 'Pastry & Mithai',
    caption: 'Saffron, rose petals, and toasted nuts closing every gathering gently.',
    image: IMAGES.dessert,
    imageAlt: 'Plated saffron pistachio shahi tukda and rabri',
    span: 'md:col-span-2',
  },
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    quote:
      'We booked an arched alcove table for my parents’ fortieth anniversary. Opening the sealed copper handi felt special without ever being loud, and the Double Ka Meetha tasted just like the family celebrations I grew up attending in Old City.',
    name: 'Ananya Reddy',
    role: 'Architect · Banjara Hills',
    occasion: 'Family Anniversary Dinner',
  },
  {
    id: 't-2',
    quote:
      'Rarely does a Hyderabad restaurant execute both Apollo Fish and wood-fired burrata pizza with the same discipline. My visiting colleagues from Mumbai came expecting just biryani and left talking about the entire table.',
    name: 'Rohan Deshmukh',
    role: 'Product Lead · HITEC City',
    occasion: 'Client Hosting Lunch',
  },
  {
    id: 't-3',
    quote:
      'The daylight inside INTERVAL calms you down immediately. Quiet music, warm stoneware, unhurried service, and Irani chai served with Osmania biscuits make it our go-to Sunday afternoon ritual.',
    name: 'Meera & Siddharth Rao',
    role: 'Regular Guests · Jubilee Hills',
    occasion: 'Weekend Dining',
  },
];

const PAIRING_MAP: Record<string, string[]> = {
  // Biryanis
  'hy-1': ['kb-4', 'bv-3', 'bv-2', 'ds-1'],
  'hy-2': ['kb-1', 'bv-4', 'bv-2', 'ds-3'],
  'hy-3': ['kb-2', 'bv-3', 'bv-2', 'ds-1'],
  'hy-4': ['kb-5', 'bv-4', 'bv-3', 'ds-2'],
  // Mandi
  'md-1': ['bv-4', 'kb-4', 'bv-3', 'ds-2'],
  'md-2': ['bv-4', 'kb-1', 'bv-2', 'ds-1'],
  'md-3': ['bv-4', 'kb-4', 'bv-3', 'ds-3'],
  'md-4': ['bv-4', 'kb-5', 'bv-3', 'ds-2'],
  // Kebabs & Starters
  'kb-1': ['rt-5', 'bv-4', 'md-1', 'hy-1'],
  'kb-2': ['rt-4', 'bv-4', 'hy-3', 'cr-2'],
  'kb-3': ['bv-4', 'hy-1', 'md-1', 'rt-5'],
  'kb-4': ['hy-1', 'bv-4', 'bv-3', 'md-1'],
  'kb-5': ['bv-4', 'bv-3', 'hy-4', 'gl-2'],
  // Curries
  'cr-1': ['rt-4', 'rt-3', 'rt-6', 'bv-3'],
  'cr-2': ['rt-4', 'rt-2', 'rt-6', 'bv-4'],
  'cr-3': ['rt-4', 'rt-3', 'rt-2', 'bv-3'],
  'cr-4': ['rt-4', 'rt-2', 'rt-5', 'bv-4'],
  'cr-5': ['rt-3', 'rt-5', 'rt-6', 'hy-2'],
  'cr-6': ['rt-5', 'rt-2', 'rt-6', 'bv-4'],
  // Rotis & Breads
  'rt-1': ['cr-2', 'cr-3', 'cr-1', 'cr-6'],
  'rt-2': ['cr-2', 'cr-3', 'cr-4', 'cr-1'],
  'rt-3': ['cr-1', 'cr-3', 'cr-5', 'cr-2'],
  'rt-4': ['cr-1', 'cr-3', 'cr-2', 'cr-4'],
  'rt-5': ['kb-1', 'cr-5', 'cr-6', 'kb-2'],
  'rt-6': ['cr-1', 'cr-2', 'cr-5', 'cr-3'],
  // Global Plates
  'gl-1': ['bv-1', 'bv-4', 'gl-2', 'ds-3'],
  'gl-2': ['bv-4', 'bv-1', 'kb-5', 'ds-3'],
  'gl-3': ['bv-4', 'gl-1', 'bv-1', 'ds-1'],
  // Beverages
  'bv-1': ['ds-1', 'gl-2', 'kb-2'],
  'bv-2': ['ds-1', 'ds-2', 'hy-1'],
  'bv-3': ['hy-1', 'md-1', 'cr-3'],
  'bv-4': ['md-1', 'kb-1', 'hy-3'],
  // Desserts
  'ds-1': ['bv-2', 'bv-1', 'hy-1'],
  'ds-2': ['bv-2', 'bv-1', 'md-1'],
  'ds-3': ['bv-2', 'bv-1', 'hy-2'],
};

export function getPairingsForDish(item: MenuItem, max = 3): MenuItem[] {
  const ids = PAIRING_MAP[item.id] ?? [];
  const results: MenuItem[] = [];
  for (const id of ids) {
    const found = MENU_ITEMS.find((m) => m.id === id);
    if (!found) continue;
    // Keep vegetarian dish pairings vegetarian
    if (item.dietary === 'Veg' && found.dietary === 'Non-Veg') continue;
    results.push(found);
    if (results.length >= max) break;
  }
  return results;
}

export function getCartPairings(shortlist: Record<string, number>, max = 3): MenuItem[] {
  const inCartIds = new Set(
    Object.entries(shortlist)
      .filter(([, qty]) => qty > 0)
      .map(([id]) => id)
  );
  if (inCartIds.size === 0) return [];

  const cartItems = MENU_ITEMS.filter((m) => inCartIds.has(m.id));
  const allVegCart = cartItems.every((m) => m.dietary === 'Veg');
  const seen = new Set<string>();
  const results: MenuItem[] = [];

  for (const cartItem of cartItems) {
    const ids = PAIRING_MAP[cartItem.id] ?? [];
    for (const id of ids) {
      if (inCartIds.has(id) || seen.has(id)) continue;
      const candidate = MENU_ITEMS.find((m) => m.id === id);
      if (!candidate) continue;
      if (allVegCart && candidate.dietary === 'Non-Veg') continue;
      seen.add(id);
      results.push(candidate);
      if (results.length >= max) return results;
    }
  }
  return results;
}
