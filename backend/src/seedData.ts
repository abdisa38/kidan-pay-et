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
  order: number;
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
  // የምግብ አይነት (Food Items) - Following EXACT order from physical menu left column
  // 1. ሐረና እስፔሻል - 250
  ["beef", "Harena Special", "ሐረና እስፔሻል", 1, 250, null, "Premium beef dish with traditional Ethiopian spices.", true],
  // 2. ማኪዮኒ በስጎ - 120  
  ["macaroni", "Macaroni with Sauce", "ማኪዮኒ በስጎ", 1, 120, 100, "Macaroni in rich tomato sauce."],
  // 3. ሳንሱሳ - 50
  ["salad", "Salad", "ሰላጣ", 1, 50, 50, "Fresh mixed vegetables."],
  // 4. ዳብ በአትክልት - 120
  ["vegshiro", "Vegetable Shiro", "ዳብ በአትክልት", 1, 120, 100, "Shiro with fresh vegetables."],
  // 5. ዳብ በእንቁላል - 150
  ["sandwich", "Egg Sandwich", "ዳብ በእንቁላል", 1, 150, 150, "Egg sandwich with vegetables."],
  // 6. ሽርባ በሳንቡሳ - 100
  ["sambusa", "Soup with Sambusa", "ሽርባ በሳንቡሳ", 1, 100, 100, "Warm soup with crispy sambusa."],
  // 7. ሽሮ - 120
  ["shiro", "Shiro Wot", "ሽሮ", 1, 120, 100, "Smooth chickpea stew with Ethiopian spices.", true],
  // 8. ሽሮ በአትክልት - 120
  ["vegshiro2", "Vegetable Shiro", "ሽሮ በአትክልት", 1, 120, 100, "Shiro with mixed vegetables.", false, "vegshiro"],
  // 9. ሽርባ - 50
  ["soup", "Soup", "ሽርባ", 1, 50, 50, "Traditional warm soup."],
  // 11. በየአይነት - 120 (10 missing)
  ["beyaynetu", "Beyaynetu", "በየአይነት", 1, 120, 100, "Colorful selection of Ethiopian stews on injera.", true],
  // 11. ተጋቢኖ - 140
  ["tegabino", "Tegabino", "ተጋቢኖ", 1, 140, 140, "Traditional breakfast dish.", true],
  // 12. ቲማቲም ፍርፍር - 100
  ["tomato", "Timatim Firfir", "ቲማቲም ፍርፍር", 1, 100, 100, "Tomato with injera pieces."],
  // 14. ቲማቲም ቁርጥ - 100 (13 missing)
  ["timatim", "Timatim Kurt", "ቲማቲም ቁርጥ", 1, 100, 100, "Fresh diced tomato salad."],
  // 15. ናርማል ጨጨብሳ - 150
  ["chechebsa", "Chechebsa", "ኖርማል ጨጨብሳ", 2, 150, null, "Traditional torn flatbread with spiced butter."],
  // 16. ናርማል ፈጢራ - 150
  ["fetira", "Fetira", "ኖርማል ፈጢራ", 2, 150, null, "Layered flatbread with honey."],
  // 17. ናርማል ፉል - 110
  ["ful", "Ful", "ኖርማል ፉል", 2, 110, 100, "Warm fava beans with spices."],
  // 18. አትክልት እንቁላል ፍርፍር - 130
  ["egginjera", "Special Injera Firfir", "እስፔሻል እንጀራ ፍርፍር", 1, 130, 130, "Injera firfir with egg."],
  // 19. አትክልት ፓስታ - 250
  ["eggchechebsa", "Special Chechebsa", "እስፔሻል ጨጨብሳ", 2, 250, null, "Chechebsa with egg."],
  // 20. አትክልት ሩዝ - 200
  ["eggfetira", "Special Fetira", "እስፔሻል ፈጢራ", 2, 200, null, "Fetira with egg."],
  // 21. አትክልት ሩዝ - 130
  ["special", "Special Ful", "እስፔሻል ፉል", 2, 130, 130, "Fava beans with tomatoes, onion and egg.", true],
  // 22. እንቁላል ሳንዱች - 150
  ["eggful", "Egg Firfir", "እንቁላል ፍርፍር", 2, 150, 150, "Scrambled eggs with injera."],
  // 23. እንቁላል ፍርፍር - 150  
  ["firfir", "Injera Firfir", "እንጀራ ፍርፍር", 1, 110, 100, "Injera pieces in spiced sauce."],
  // 24. አንቀድ ፍርፍር - 110
  ["potato", "Key Dinich Wot", "ቀይ ድንች ወጥ", 1, null, 100, "Spicy potato stew."],
  // 25. ሳምስ በእንቁላል - 120
  ["gomen", "Gomen with Injera", "ጎመን በእንጀራ", 1, 120, 120, "Collard greens with injera."],
  // 26. ሳሶታ በአትክልት - 120
  ["pasta", "Vegetable Pasta", "ፓስታ በአትክልት", 3, 120, 100, "Pasta with vegetables."],
  // 27. ሳሶታ በእንቁላል - 150
  ["eggpasta", "Pasta with Egg", "ፓስታ በእንቁላል", 3, 150, 150, "Pasta with scrambled egg."],
  
  // Additional rice dishes
  ["rice", "Vegetable Rice", "ሩዝ በአትክልት", 3, 120, 100, "Seasoned rice with vegetables."],
  ["eggrice", "Rice with Egg", "ሩዝ በእንቁላል", 3, 150, 150, "Rice with scrambled egg."],
  ["veg", "Vegetables with Bread", "አትክልት በዳቦ", 1, null, 80, "Fresh vegetables with bread.", false, "salad"],
  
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
  ([id, en, am, category, staff, student, description = "", popular = false, photo = id], index) => ({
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
    order: index + 1,
  }),
);

export const initialTables: string[] = Array.from({ length: 24 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
