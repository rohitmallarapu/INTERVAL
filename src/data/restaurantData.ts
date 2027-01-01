export type MenuCategory =
  | 'All'
  | 'Hyderabadi Biryanis'
  | 'Kebabs & Starters'
  | 'Curries & Breads'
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
  interior: '/src/assets/images/about_restaurant_interior_1798621533159.webp',
  kebabs: '/src/assets/images/dish_tandoor_kebabs_1798621533253.webp',
  paneerTikka: '/src/assets/images/dish_paneer_tikka_1798621859781.webp',
  apolloFish: '/src/assets/images/dish_apollo_fish_1798621861139.webp',
  curryNaan: '/src/assets/images/dish_butter_curry_naan_1798621534186.webp',
  dalMakhani: '/src/assets/images/dish_dal_makhani_1798621860918.webp',
  globalFusion: '/src/assets/images/dish_global_fusion_1798621535001.webp',
  pizza: '/src/assets/images/dish_woodfired_pizza_1798621861230.webp',
  beverages: '/src/assets/images/dish_irani_chai_coldbrew_1798621861260.webp',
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
  'Kebabs & Starters',
  'Curries & Breads',
  'Global Plates',
  'Beverages',
  'Desserts',
];

export const CATEGORY_STRIP = [
  { label: 'All', shortLabel: 'All Dishes', image: IMAGES.heroBiryani },
  { label: 'Hyderabadi Biryanis', shortLabel: 'Biryanis', image: IMAGES.muttonBiryani },
  { label: 'Kebabs & Starters', shortLabel: 'Kebabs', image: IMAGES.kebabs },
  { label: 'Curries & Breads', shortLabel: 'Curries', image: IMAGES.curryNaan },
  { label: 'Global Plates', shortLabel: 'Global', image: IMAGES.pizza },
  { label: 'Beverages', shortLabel: 'Drinks', image: IMAGES.beverages },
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

  // Curries & Breads
  {
    id: 'cr-1',
    name: 'Smoked Butter Chicken & Garlic Naan',
    category: 'Curries & Breads',
    description:
      'Tandoor-roasted chicken folded into velvety heirloom tomato, cultured butter, and roasted cashew cream, paired with blistered ghee garlic naan.',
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
    imageAlt: 'Rich spiced butter masala curry in hammered brass beside blistered garlic naan',
  },
  {
    id: 'cr-2',
    name: 'Dal INTERVAL (24-Hour Dal Makhani)',
    category: 'Curries & Breads',
    description:
      'Whole black urad lentils slow-simmered for 24 hours over embers with white butter, vine tomatoes, cream swirl, and ginger juliennes. Served with crisp naan corner.',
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
    imageAlt: 'Creamy 24-hour Dal Makhani in hammered brass bowl with butter and garlic naan',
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
