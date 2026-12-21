export type SeedCategory = {
  id: number;
  en: string;
  am: string;
  drink: boolean;
};

export type SeedMenuItem = {
  id: string;
  en: string;
  am: string;
  category: number;
  staff: number | null;
  student: number | null;
  photo: string;
  description: string;
  available: boolean;
  popular: boolean;
};

export const initialCategories: SeedCategory[] = [
  ["Traditional", "ባህላዊ"],
  ["Breakfast", "ቁርስ"],
  ["Pasta & Rice", "ፓስታ እና ሩዝ"],
  ["Light Bites", "ቀላል ምግቦች"],
  ["Hot Drinks", "ትኩስ መጠጦች"],
  ["Cold Drinks", "ቀዝቃዛ መጠጦች"],
].map(([en, am], i) => ({ id: i + 1, en, am, drink: i >= 4 }));

const rows: [
  string,
  string,
  string,
  number,
  number | null,
  number | null,
  string?,
  boolean?,
  string?,
][] = [
  // Category 1: Traditional (ባህላዊ)
  ["beef", "Harena Special", "ሐረና እስፔሻል", 1, 250, null],
  [
    "shiro",
    "Shiro Wot",
    "ሽሮ",
    1,
    120,
    100,
    "Smooth chickpea stew with Ethiopian spices and injera.",
    true,
  ],
  ["vegshiro", "Vegetable Shiro", "ሽሮ በአትክልት", 1, 120, 100],
  [
    "firfir",
    "Injera Firfir",
    "እንጀራ ፍርፍር",
    1,
    110,
    100,
    "Pieces of injera tossed in a warm, spiced sauce.",
  ],
  ["egginjera", "Special Injera Firfir", "እስፔሻል እንጀራ ፍርፍር", 1, 130, 130],
  ["potato", "Key Dinich Wot", "ቀይ ድንች ወጥ", 1, null, 100],
  [
    "beyaynetu",
    "Beyaynetu",
    "በየአይነት",
    1,
    120,
    100,
    "A colorful selection of Ethiopian stews served on fresh injera.",
  ],
  ["tegabino", "Tegabino", "ተጋቢኖ", 1, 140, 140],
  ["tomato", "Tomato Salsa", "ቲማቲም ሰልሳ", 1, 100, 100],
  ["gomen", "Gomen with Injera", "ጎመን በእንጀራ", 1, 120, 120],
  
  // Category 2: Breakfast (ቁርስ)
  ["chechebsa", "Chechebsa", "ኖርማል ጨጨብሳ", 2, 150, null],
  ["eggchechebsa", "Special Chechebsa", "እስፔሻል ጨጨብሳ", 2, 250, null],
  ["fetira", "Fetira", "ኖርማል ፈጢራ", 2, 150, null],
  ["eggfetira", "Special Fetira", "እስፔሻል ፈጢራ", 2, 200, null],
  ["ful", "Ful", "ኖርማል ፉል", 2, 110, 100],
  [
    "special",
    "Special Ful",
    "እስፔሻል ፉል",
    2,
    130,
    130,
    "Warm fava beans with fresh tomatoes, onion and egg.",
    true,
  ],
  ["eggful", "Egg Firfir", "እንቁላል ፍርፍር", 2, 150, 150],
  
  // Category 3: Pasta & Rice (ፓስታ እና ሩዝ)
  [
    "pasta",
    "Vegetable Pasta",
    "ፓስታ በአትክልት",
    3,
    120,
    100,
    "Spaghetti tossed with vegetables and tomato sauce.",
  ],
  ["eggpasta", "Pasta with Egg", "ፓስታ በእንቁላል", 3, 150, 150],
  ["macaroni", "Macaroni with Sauce", "ማካሮኒ በስጎ", 3, 120, 100],
  [
    "rice",
    "Vegetable Rice",
    "ሩዝ በአትክልት",
    3,
    120,
    100,
    "Seasoned rice tossed with colorful vegetables.",
  ],
  ["eggrice", "Rice with Egg", "ሩዝ በእንቁላል", 3, 150, 150],
  
  // Category 4: Light Bites (ቀላል ምግቦች)
  ["salad", "Salad", "ሰላጣ", 4, 50, 50],
  ["soup", "Soup", "ሾርባ", 4, 50, 50],
  ["sambusa", "Soup with Sambusa", "ሾርባ በሳንቡሳ", 4, 100, 100],
  ["timatim", "Timatim Kurt", "ቲማቲም ቁርጥ", 4, 100, 100],
  ["veg", "Vegetables with Bread", "አትክልት በዳቦ", 4, null, 80, "", false, "salad"],
  [
    "sandwich",
    "Egg Sandwich",
    "እንቁላል ሳንዱች",
    4,
    150,
    150,
    "Egg and fresh vegetables served in toasted bread.",
  ],
  
  // Category 5: Hot Drinks (ትኩስ መጠጦች)
  ["macchiato", "Macchiato", "ማኪያቶ", 5, 50, 50, "Espresso topped with creamy milk foam.", true],
  ["mango", "Mango Tea", "ማንጎ ሻይ", 5, 50, 50],
  ["milk", "Hot Milk", "ኦሬ (ወተት)", 5, 50, 50],
  ["peanut", "Peanut Tea", "ለውዝ ሻይ", 5, 50, 50],
  ["citrus", "Special Tea", "ስፕሪስ", 5, 30, 30],
  ["tea", "Tea", "ሻይ", 5, 15, 15],
  ["cinnamon", "Spiced Tea", "ቅመም ሻይ", 5, 30, 30],
  ["latte", "Coffee with Milk", "ቡና (በወተት)", 5, 40, 40],
  ["coffee", "Black Coffee", "ቡና (ጥቁር)", 5, 30, 30],
  ["orange", "Orange Tea", "ብርቱካን ሻይ", 5, 50, 50],
  ["pineapple", "Pineapple Tea", "አናናስ ሻይ", 5, 50, 50],
  
  // Category 6: Cold Drinks (ቀዝቃዛ መጠጦች)
  ["soft", "Soft Drink", "ለስላሳ", 6, 50, 50],
  ["water", "Water · 0.6 L", "ውሃ (0.6 ሊትር)", 6, 30, 30],
  ["liter", "Water · 1 L", "ውሃ (1 ሊትር)", 6, 40, 40, "", false, "water"],
  ["large", "Water · 2 L", "ውሃ (2 ሊትር)", 6, 55, 55, "", false, "water"],
];

export const initialMenuItems: SeedMenuItem[] = rows.map(
  ([id, en, am, category, staff, student, description = "", popular = false, photo = id]) => ({
    id,
    en,
    am,
    category,
    staff,
    student,
    description,
    popular,
    available: true,
    photo,
  }),
);

export const initialTables: string[] = Array.from({ length: 24 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
