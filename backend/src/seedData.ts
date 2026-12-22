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
  // የምግብ አይነት (Food Items) - LEFT COLUMN - Menu 1
  // 1. ማኪዮኒ በስጎ - 100
  ["macaroni", "Macaroni with Sauce", "ማኪዮኒ በስጎ", 1, 100, 100, "Macaroni in rich tomato sauce."],
  // 2. ሳንሱሳ - 50
  ["salad", "Salad", "ሳንሱሳ", 1, 50, 50, "Fresh mixed green salad."],
  // 3. ዳብ በአትክልት - 100
  ["vegbread", "Vegetables with Bread", "ዳብ በአትክልት", 1, 100, 100, "Fresh vegetables with bread."],
  // 4. ዳብ በእንቁላል - 150
  ["eggbread", "Egg with Bread", "ዳብ በእንቁላል", 1, 150, 150, "Egg sandwich with bread."],
  // 5. ሽርባ በሳንቡሳ - 100
  ["sambusa", "Soup with Sambusa", "ሽርባ በሳንቡሳ", 1, 100, 100, "Warm soup with crispy sambusa."],
  // 6. ሽሮ - 100
  ["shiro", "Shiro Wot", "ሽሮ", 1, 100, 100, "Smooth chickpea stew with Ethiopian spices.", true],
  // 7. ሽሮ በአትክልት - 100
  ["vegshiro", "Vegetable Shiro", "ሽሮ በአትክልት", 1, 100, 100, "Shiro with fresh vegetables."],
  // 8. ሽርባ - 50
  ["soup", "Soup", "ሽርባ", 1, 50, 50, "Traditional warm soup."],
  // 9. ቁዶ ድንች ወጥ - 100
  ["potato", "Key Dinich Wot", "ቁዶ ድንች ወጥ", 1, 100, 100, "Spicy potato stew."],
  // 10. በየአይነት - 100
  ["beyaynetu", "Beyaynetu", "በየአይነት", 1, 100, 100, "Colorful selection of Ethiopian stews on injera.", true],
  // 11. ተጋቢኖ - 140
  ["tegabino", "Tegabino", "ተጋቢኖ", 1, 140, 140, "Traditional breakfast dish.", true],
  // 12. ቲማቲም ፍርፍር - 100
  ["tomatofirfir", "Timatim Firfir", "ቲማቲም ፍርፍር", 1, 100, 100, "Tomato with injera pieces."],
  // 13. ቲማቲም ቁርጥ - 100
  ["timatim", "Timatim Kurt", "ቲማቲም ቁርጥ", 1, 100, 100, "Fresh diced tomato salad."],
  // 14. ናርማል ፉል - 100
  ["ful", "Ful", "ናርማል ፉል", 2, 100, 100, "Warm fava beans with spices."],
  // 15. አትክልት በዳቦ - 80
  ["veg", "Vegetables with Bread", "አትክልት በዳቦ", 1, 80, 80, "Fresh vegetables with bread."],
  // 16. አስቀናል እንቀይራ ፍርፍር - 130
  ["egginjera", "Special Injera Firfir", "አስቀናል እንቀይራ ፍርፍር", 1, 130, 130, "Injera firfir with egg."],
  // 17. አስቀናል ፉል - 130
  ["eggful", "Special Ful", "አስቀናል ፉል", 2, 130, 130, "Fava beans with egg.", true],
  // 18. እንቁላል ሳንዱች - 150
  ["sandwich", "Egg Sandwich", "እንቁላል ሳንዱች", 1, 150, 150, "Egg sandwich with vegetables."],
  // 19. እንቁላል ፍርፍር - 150
  ["eggfirfir", "Egg Firfir", "እንቁላል ፍርፍር", 2, 150, 150, "Scrambled eggs with injera."],
  // 20. አንቀድ ፍርፍር - 100
  ["firfir", "Injera Firfir", "አንቀድ ፍርፍር", 1, 100, 100, "Injera pieces in spiced sauce."],
  // 21. ሳምስ በእንቁላል - 120
  ["gomen", "Gomen with Injera", "ሳምስ በእንቁላል", 1, 120, 120, "Collard greens with injera."],
  // 22. ሳሶታ በአትክልት - 100
  ["pasta", "Vegetable Pasta", "ሳሶታ በአትክልት", 3, 100, 100, "Pasta with vegetables."],
  // 23. ሳሶታ በእንቁላል - 150
  ["eggpasta", "Pasta with Egg", "ሳሶታ በእንቁላል", 3, 150, 150, "Pasta with scrambled egg."],

  // የምግብ አይነት (Food Items) - LEFT COLUMN - Menu 2
  // 1. ሐረና እስፔሻል - 250
  ["beef", "Harena Special", "ሐረና እስፔሻል", 1, 250, null, "Premium beef dish with traditional Ethiopian spices.", true],
  // 2. ማኪዮኒ በስጎ - 120 (already added above at #1 with price 100)
  // 3. ሳንሱሳ - 50 (already added above at #2)
  // 4. ዳብ በአትክልት - 120 (already added above at #3)
  // 5. ዳብ በእንቁላል - 150 (already added above at #4)
  // 6. ሽርባ በሳንቡሳ - 100 (already added above at #5)
  // 7. ሽሮ - 120 (already added above at #6)
  // 8. ሽሮ በአትክልት - 120 (already added above at #7)
  // 9. ሽርባ - 50 (already added above at #8)
  // 11. በየአይነት - 120 (already added above at #10)
  // 11. ተጋቢኖ - 140 (already added above at #11)
  // 12. ቲማቲም ፍርፍር - 100 (already added above at #12)
  // 14. ቲማቲም ቁርጥ - 100 (already added above at #13)
  // 15. ናርማል ጨጨብሳ - 150
  ["chechebsa", "Chechebsa", "ናርማል ጨጨብሳ", 2, 150, null, "Traditional torn flatbread with spiced butter."],
  // 16. ናርማል ፈጢራ - 150
  ["fetira", "Fetira", "ናርማል ፈጢራ", 2, 150, null, "Layered flatbread with honey."],
  // 17. ናርማል ፉል - 110 (already added above at #14 with price 100)
  // 18. አስቀናል እንቀይራ ፍርፍር - 130 (already added above at #16)
  // 19. አስቀናል ጨጨብሳ - 250
  ["eggchechebsa", "Special Chechebsa", "አስቀናል ጨጨብሳ", 2, 250, null, "Chechebsa with egg.", true],
  // 20. አስቀናል ፈጢራ - 200
  ["eggfetira", "Special Fetira", "አስቀናል ፈጢራ", 2, 200, null, "Fetira with egg."],
  // 21. አስቀናል ፉል - 130 (already added above at #17)
  // 22. እንቁላል ሳንዱች - 150 (already added above at #18)
  // 23. እንቁላል ፍርፍር - 150 (already added above at #19)
  // 24. አንቀድ ፍርፍር - 110 (already added above at #20 with price 100)
  // 25. ሳምስ በእንቁላል - 120 (already added above at #21)
  // 26. ሳሶታ በአትክልት - 120 (already added above at #22 with price 100)
  // 27. ሳሶታ በእንቁላል - 150 (already added above at #23)
  
  // Rice dishes
  ["rice", "Vegetable Rice", "ሩዝ በአትክልት", 3, 120, 100, "Seasoned rice with vegetables."],
  ["eggrice", "Rice with Egg", "ሩዝ በእንቁላል", 3, 150, 150, "Rice with scrambled egg."],
  
  // ትኩስ መጠጦች (Hot Drinks) - RIGHT COLUMN
  // 1. ለውዝ ሻይ - 50
  ["peanut", "Peanut Tea", "ለውዝ ሻይ", 4, 50, 50, "Tea with roasted peanut flavor."],
  // 2. ማንጎ ሻይ - 50
  ["mango", "Mango Tea", "ማንጎ ሻይ", 4, 50, 50, "Sweet mango-flavored tea."],
  // 3. ማኪያቶ - 50
  ["macchiato", "Macchiato", "ማኪያቶ", 4, 50, 50, "Espresso topped with creamy milk foam.", true],
  // 4. ኦሬ (ወተት) - 50
  ["milk", "Hot Milk", "ኦሬ (ወተት)", 4, 50, 50, "Warm fresh milk."],
  // 5. ስፕሪስ - 30
  ["citrus", "Special Tea", "ስፕሪስ", 4, 30, 30, "Citrus-infused special tea."],
  // 6. ሻይ - 15
  ["tea", "Tea", "ሻይ", 4, 15, 15, "Classic Ethiopian tea."],
  // 7. ቅመም ሻይ - 30
  ["cinnamon", "Spiced Tea", "ቅመም ሻይ", 4, 30, 30, "Tea with cinnamon spice."],
  // 8. ቡና (በወተት) - 40
  ["latte", "Coffee with Milk", "ቡና (በወተት)", 4, 40, 40, "Ethiopian coffee with milk."],
  // 9. ቡና (ጥቁር) - 30
  ["coffee", "Black Coffee", "ቡና (ጥቁር)", 4, 30, 30, "Traditional Ethiopian black coffee."],
  // 10. ብርቱካን ሻይ - 50
  ["orange", "Orange Tea", "ብርቱካን ሻይ", 4, 50, 50, "Orange-flavored tea."],
  // 11. አናናስ ሻይ - 50
  ["pineapple", "Pineapple Tea", "አናናስ ሻይ", 4, 50, 50, "Pineapple-flavored tea."],
  
  // ለስላሳ ወይ (Cold Drinks) - RIGHT COLUMN
  // 1. ለስላሳ 50 - 50
  ["soft", "Soft Drink", "ለስላሳ", 5, 50, 50, "Chilled soft drink."],
  // 2. ውሃ (0.6 ሊትር) 30 - 30
  ["water", "Water · 0.6 L", "ውሃ (0.6 ሊትር)", 5, 30, 30, "Bottled water."],
  // 3. ውሃ (1 ሊትር) 40 - 40
  ["liter", "Water · 1 L", "ውሃ (1 ሊትር)", 5, 40, 40, "Large bottled water.", false, "water"],
  // 4. ውሃ (2 ሊትር) 55 - 55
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
