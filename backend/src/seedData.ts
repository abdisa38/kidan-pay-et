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
  ["Hot Drinks", "ትኩስ መጠጦች"],
  ["Cold Drinks", "ቀዝቃዛ መጠጦች"],
].map(([en, am], i) => ({ id: i + 1, en, am, drink: i >= 3 }));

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
  // Category 1: Traditional (ባህላዊ) - Ordered to impress customers
  ["beef", "Harena Special", "ሐረና እስፔሻል", 1, 250, null, "Premium beef dish with traditional Ethiopian spices.", true],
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
  ["salad", "Salad", "ሰላጣ", 1, 50, 50, "Fresh mixed vegetables."],
  ["vegshiro", "Vegetable Shiro", "ሽሮ በአትክልት", 1, 120, 100, "Shiro stew with fresh vegetables."],
  ["egginjera", "Special Injera Firfir", "እስፔሻል እንጀራ ፍርፍር", 1, 130, 130, "Injera firfir with egg."],
  [
    "firfir",
    "Injera Firfir",
    "እንጀራ ፍርፍር",
    1,
    110,
    100,
    "Pieces of injera tossed in a warm, spiced sauce.",
  ],
  [
    "rice",
    "Vegetable Rice",
    "ሩዝ በአትክልት",
    3,
    120,
    100,
    "Seasoned rice tossed with colorful vegetables.",
  ],
  ["eggrice", "Rice with Egg", "ሩዝ በእንቁላል", 3, 150, 150, "Rice with scrambled egg."],
  ["soup", "Soup", "ሾርባ", 1, 50, 50, "Warm traditional soup."],
  ["sambusa", "Soup with Sambusa", "ሾርባ በሳንቡሳ", 1, 100, 100, "Soup served with crispy sambusa."],
  ["tegabino", "Tegabino", "ተጋቢኖ", 1, 140, 140, "Traditional Ethiopian breakfast dish.", true],
  ["tomato", "Tomato Salsa", "ቲማቲም ሰልሳ", 1, 100, 100, "Fresh tomato salsa with spices."],
  ["timatim", "Timatim Kurt", "ቲማቲም ቁርጥ", 1, 100, 100, "Diced tomato salad."],
  [
    "beyaynetu",
    "Beyaynetu",
    "በየአይነት",
    1,
    120,
    100,
    "A colorful selection of Ethiopian stews served on fresh injera.",
    true,
  ],
  ["veg", "Vegetables with Bread", "አትክልት በዳቦ", 1, null, 80, "Fresh vegetables with bread.", false, "salad"],
  [
    "sandwich",
    "Egg Sandwich",
    "እንቁላል ሳንዱች",
    1,
    150,
    150,
    "Egg and fresh vegetables served in toasted bread.",
  ],
  ["gomen", "Gomen with Injera", "ጎመን በእንጀራ", 1, 120, 120, "Collard greens served with injera."],
  [
    "pasta",
    "Vegetable Pasta",
    "ፓስታ በአትክልት",
    3,
    120,
    100,
    "Spaghetti tossed with vegetables and tomato sauce.",
  ],
  ["eggpasta", "Pasta with Egg", "ፓስታ በእንቁላል", 3, 150, 150, "Pasta with scrambled egg."],
  ["macaroni", "Macaroni with Sauce", "ማካሮኒ በስጎ", 3, 120, 100, "Macaroni in tomato sauce."],
  ["potato", "Key Dinich Wot", "ቀይ ድንች ወጥ", 1, null, 100, "Spicy potato stew."],
  
  // Category 2: Breakfast (ቁርስ)
  ["chechebsa", "Chechebsa", "ኖርማል ጨጨብሳ", 2, 150, null, "Traditional torn flatbread with spiced butter."],
  ["eggchechebsa", "Special Chechebsa", "እስፔሻል ጨጨብሳ", 2, 250, null, "Chechebsa with egg.", true],
  ["fetira", "Fetira", "ኖርማል ፈጢራ", 2, 150, null, "Layered flatbread with honey."],
  ["eggfetira", "Special Fetira", "እስፔሻል ፈጢራ", 2, 200, null, "Fetira with egg."],
  ["ful", "Ful", "ኖርማል ፉል", 2, 110, 100, "Warm fava beans with spices."],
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
  ["eggful", "Egg Firfir", "እንቁላል ፍርፍር", 2, 150, 150, "Scrambled eggs with injera pieces."],
  
  // Category 4: Hot Drinks (ትኩስ መጠጦች)
  ["macchiato", "Macchiato", "ማኪያቶ", 4, 50, 50, "Espresso topped with creamy milk foam.", true],
  ["mango", "Mango Tea", "ማንጎ ሻይ", 4, 50, 50, "Sweet mango-flavored tea."],
  ["milk", "Hot Milk", "ኦሬ (ወተት)", 4, 50, 50, "Warm fresh milk."],
  ["peanut", "Peanut Tea", "ለውዝ ሻይ", 4, 50, 50, "Tea with roasted peanut flavor."],
  ["citrus", "Special Tea", "ስፕሪስ", 4, 30, 30, "Citrus-infused special tea."],
  ["tea", "Tea", "ሻይ", 4, 15, 15, "Classic Ethiopian tea."],
  ["cinnamon", "Spiced Tea", "ቅመም ሻይ", 4, 30, 30, "Tea with cinnamon spice."],
  ["latte", "Coffee with Milk", "ቡና (በወተት)", 4, 40, 40, "Ethiopian coffee with milk."],
  ["coffee", "Black Coffee", "ቡና (ጥቁር)", 4, 30, 30, "Traditional Ethiopian black coffee."],
  ["orange", "Orange Tea", "ብርቱካን ሻይ", 4, 50, 50, "Orange-flavored tea."],
  ["pineapple", "Pineapple Tea", "አናናስ ሻይ", 4, 50, 50, "Pineapple-flavored tea."],
  
  // Category 5: Cold Drinks (ቀዝቃዛ መጠጦች)
  ["soft", "Soft Drink", "ለስላሳ", 5, 50, 50, "Chilled soft drink."],
  ["water", "Water · 0.6 L", "ውሃ (0.6 ሊትር)", 5, 30, 30, "Bottled water."],
  ["liter", "Water · 1 L", "ውሃ (1 ሊትር)", 5, 40, 40, "Large bottled water.", false, "water"],
  ["large", "Water · 2 L", "ውሃ (2 ሊትር)", 5, 55, 55, "Extra large bottled water.", false, "water"],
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
