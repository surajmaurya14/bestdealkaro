#!/usr/bin/env python3
"""
DealCompare — MongoDB Seed Script
Run: python3 scripts/seed_data.py

Inserts:
- 10 Categories
- 50 SEO landing pages (best laptops under X, best mobiles under X, etc.)
- Admin user
"""

import subprocess
import json
import sys

SEED_CATEGORIES = [
    {"name": "Laptops", "slug": "laptops", "icon": "💻", "description": "Best laptops for work, gaming and study", "active": True, "sortOrder": 1},
    {"name": "Mobiles", "slug": "mobiles", "icon": "📱", "description": "Smartphones across all budgets", "active": True, "sortOrder": 2},
    {"name": "Tablets", "slug": "tablets", "icon": "📲", "description": "Tablets for work, study and entertainment", "active": True, "sortOrder": 3},
    {"name": "Headphones", "slug": "headphones", "icon": "🎧", "description": "Wired and wireless headphones and earbuds", "active": True, "sortOrder": 4},
    {"name": "Smart TVs", "slug": "smart-tvs", "icon": "📺", "description": "Smart TVs of all sizes", "active": True, "sortOrder": 5},
    {"name": "Cameras", "slug": "cameras", "icon": "📷", "description": "DSLR, mirrorless and action cameras", "active": True, "sortOrder": 6},
    {"name": "Wearables", "slug": "wearables", "icon": "⌚", "description": "Smartwatches and fitness bands", "active": True, "sortOrder": 7},
    {"name": "Speakers", "slug": "speakers", "icon": "🔊", "description": "Bluetooth and home speakers", "active": True, "sortOrder": 8},
    {"name": "Gaming", "slug": "gaming", "icon": "🎮", "description": "Gaming consoles, accessories and peripherals", "active": True, "sortOrder": 9},
    {"name": "Fashion", "slug": "fashion", "icon": "👗", "description": "Clothing, footwear and accessories", "active": True, "sortOrder": 10},
]

SEED_SEO_PAGES = [
    # LAPTOPS
    {
        "title": "Best Laptops Under ₹1 Lakh in 2024",
        "slug": "best-laptops-under-1-lakh",
        "heading": "Best Laptops Under ₹1 Lakh – Top Picks for Work, Gaming & Creators",
        "description": "Find the best laptops under ₹1 lakh with our expert curated list. We compare prices across Amazon, Flipkart, Meesho and Myntra so you get the best deal.",
        "intro": "A budget of ₹1 lakh opens up a world of excellent laptops in India. From powerful Intel Core i7 and AMD Ryzen 7 machines to high-refresh gaming laptops, this segment has something for everyone. We've researched dozens of options and picked the best performers for different use cases.",
        "category": "laptops",
        "maxPrice": 100000,
        "sort": "rating",
        "metaTitle": "Best Laptops Under 1 Lakh in India 2024 | Compare Prices",
        "metaDesc": "Best laptops under ₹1 lakh in India. Compare prices on Amazon, Flipkart & more. Updated daily with lowest prices.",
        "faqs": [
            {"question": "Which laptop brand is best under 1 lakh?", "answer": "ASUS, HP, Dell, Lenovo and Acer all offer excellent laptops under ₹1 lakh. ASUS ROG and Lenovo Legion are great for gaming, while Dell and HP are better for professionals."},
            {"question": "Should I buy a laptop or MacBook under 1 lakh?", "answer": "MacBook Air M1 is available around ₹80,000-90,000 and offers exceptional battery life and performance. Windows laptops in this range offer more RAM, storage and display options."},
            {"question": "What processor should I look for under 1 lakh?", "answer": "Look for Intel Core i7 12th/13th gen or AMD Ryzen 7 5000/7000 series. For gaming, NVIDIA RTX 3050 or 4050 GPU is recommended."},
        ],
        "active": True,
    },
    {
        "title": "Best Laptops Under ₹50,000 in 2024",
        "slug": "best-laptops-under-50000",
        "heading": "Best Laptops Under ₹50,000 – Great Performance Without Breaking the Bank",
        "description": "Top laptops under ₹50,000 for students and professionals. Compared across Amazon India and Flipkart for the best price.",
        "intro": "The sub-₹50,000 laptop segment has improved dramatically. You can now get a laptop with 8GB RAM, SSD storage and a Full HD display at this price. Here are our top picks.",
        "category": "laptops",
        "maxPrice": 50000,
        "sort": "rating",
        "metaTitle": "Best Laptops Under 50000 in India 2024 | Price Comparison",
        "metaDesc": "Best laptops under ₹50,000 in India with price comparison. Updated deals on Amazon and Flipkart.",
        "faqs": [
            {"question": "Is 8GB RAM enough for a laptop under 50000?", "answer": "Yes, 8GB RAM is sufficient for everyday tasks like browsing, Office applications and light multitasking. For video editing or gaming, consider upgrading to 16GB."},
            {"question": "What is the best laptop under 50000 for college students?", "answer": "The ASUS VivoBook series, HP Pavilion, and Lenovo IdeaPad offer excellent value under ₹50,000 for students with good battery life and portability."},
        ],
        "active": True,
    },
    {
        "title": "Best Laptops Under ₹30,000 in 2024",
        "slug": "best-laptops-under-30000",
        "heading": "Best Budget Laptops Under ₹30,000 – Top Picks for Everyday Use",
        "description": "Best affordable laptops under ₹30,000 in India. Perfect for students, everyday browsing and light work tasks.",
        "intro": "If you're looking for a laptop strictly for web browsing, online classes, and Office work, the sub-₹30,000 segment has some solid options. Here are the best ones.",
        "category": "laptops",
        "maxPrice": 30000,
        "sort": "rating",
        "metaTitle": "Best Laptops Under 30000 in India 2024",
        "metaDesc": "Affordable laptops under ₹30,000 in India. Compare prices and find the best budget laptop deal.",
        "faqs": [
            {"question": "Are laptops under 30000 good for online classes?", "answer": "Yes, laptops under ₹30,000 with Intel Core i3 or AMD Ryzen 3 processors are perfectly capable for online classes, document editing and web browsing."},
        ],
        "active": True,
    },
    {
        "title": "Best Gaming Laptops Under ₹80,000",
        "slug": "best-gaming-laptops-under-80000",
        "heading": "Best Gaming Laptops Under ₹80,000 – RTX Graphics, High Refresh Displays",
        "description": "Top gaming laptops under ₹80,000 with dedicated graphics, 144Hz displays and powerful processors. Price compared across Amazon and Flipkart.",
        "intro": "The ₹80,000 budget opens up the entry-level gaming laptop market with dedicated NVIDIA graphics and high-refresh-rate displays. These laptops can handle AAA games at medium-high settings.",
        "category": "laptops",
        "maxPrice": 80000,
        "sort": "rating",
        "metaTitle": "Best Gaming Laptops Under 80000 in India 2024",
        "metaDesc": "Best gaming laptops under ₹80,000 with RTX graphics. Compare prices across Amazon and Flipkart.",
        "faqs": [
            {"question": "Which gaming laptop should I buy under 80000?", "answer": "ASUS TUF Gaming, Lenovo IdeaPad Gaming and Acer Nitro are the top gaming laptops under ₹80,000. Look for NVIDIA RTX 3050 or 4050 GPU with a 144Hz display."},
        ],
        "active": True,
    },
    {
        "title": "Best Laptops for Students Under ₹40,000",
        "slug": "best-laptops-for-students-under-40000",
        "heading": "Best Laptops for Students Under ₹40,000 – Lightweight, Long Battery Life",
        "description": "Perfect student laptops under ₹40,000 in India. Lightweight, great battery life, and capable enough for college work.",
        "intro": "Students need a laptop that can last through a full day of classes, handle documents, video calls and occasional entertainment. The ₹40,000 range has several excellent options.",
        "category": "laptops",
        "maxPrice": 40000,
        "sort": "rating",
        "metaTitle": "Best Laptops for Students Under 40000 in India 2024",
        "metaDesc": "Best student laptops under ₹40,000 India. Lightweight with long battery life.",
        "active": True,
        "faqs": [],
    },

    # MOBILES
    {
        "title": "Best Mobile Phones Under ₹1 Lakh in 2024",
        "slug": "best-mobiles-under-1-lakh",
        "heading": "Best Premium Smartphones Under ₹1 Lakh – Flagship Killers",
        "description": "Top smartphones under ₹1 lakh. From near-flagship performance to excellent cameras and displays, this segment has the best value phones in India.",
        "intro": "The sub-₹1 lakh premium segment is dominated by Samsung Galaxy S series, OnePlus 12, and Google Pixel phones. These offer flagship-level features at a slightly reduced price.",
        "category": "mobiles",
        "maxPrice": 100000,
        "sort": "rating",
        "metaTitle": "Best Phones Under 1 Lakh in India 2024 | Compare Prices",
        "metaDesc": "Best smartphones under ₹1 lakh in India 2024. Compare prices on Amazon and Flipkart.",
        "faqs": [
            {"question": "Which phone is best under 1 lakh?", "answer": "Samsung Galaxy S23, OnePlus 12, and Google Pixel 8 Pro are among the best smartphones under ₹1 lakh offering exceptional performance, cameras and display quality."},
            {"question": "Should I buy Samsung or OnePlus under 1 lakh?", "answer": "Samsung offers better camera quality and software support, while OnePlus provides better performance and faster charging. Both are excellent choices."},
        ],
        "active": True,
    },
    {
        "title": "Best Mobile Phones Under ₹50,000 in 2024",
        "slug": "best-mobiles-under-50000",
        "heading": "Best Smartphones Under ₹50,000 – Best Value for Money",
        "description": "Top phones under ₹50,000 in India. Great cameras, powerful processors and beautiful displays at mid-premium prices.",
        "intro": "The ₹50,000 price point is where Indian smartphone buyers get the best value for money. Brands like OnePlus, Samsung, Motorola Edge and Xiaomi compete fiercely here.",
        "category": "mobiles",
        "maxPrice": 50000,
        "sort": "rating",
        "metaTitle": "Best Smartphones Under 50000 in India 2024",
        "metaDesc": "Best smartphones under ₹50,000 in India. Compare prices across Amazon and Flipkart.",
        "faqs": [
            {"question": "Best phone under 50000 with best camera?", "answer": "Google Pixel 7a, Samsung Galaxy A54 5G, and OnePlus Nord 3 are among the best camera phones under ₹50,000 in India."},
        ],
        "active": True,
    },
    {
        "title": "Best Mobile Phones Under ₹40,000 in 2024",
        "slug": "best-mobiles-under-40000",
        "heading": "Best Phones Under ₹40,000 – Excellent Performance at Mid-Range Prices",
        "description": "Best smartphones under ₹40,000 in India for 2024. Featuring 5G connectivity, excellent cameras and powerful processors.",
        "intro": "The ₹40,000 price bracket has become increasingly competitive with flagship-level features trickling down. You can get 5G, AMOLED displays, and 50MP cameras at this price.",
        "category": "mobiles",
        "maxPrice": 40000,
        "sort": "rating",
        "metaTitle": "Best Phones Under 40000 in India 2024",
        "metaDesc": "Best smartphones under ₹40,000. 5G phones with great cameras compared across Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Mobile Phones Under ₹30,000 in 2024",
        "slug": "best-mobiles-under-30000",
        "heading": "Best Smartphones Under ₹30,000 – 5G, Great Battery, Powerful Performance",
        "description": "Best phones under ₹30,000 in India. 5G phones, great battery life and excellent displays at affordable prices.",
        "intro": "The ₹30,000 segment is extremely popular in India. Brands like Realme, Redmi Note, Samsung Galaxy A series and iQOO compete aggressively with 5G capabilities and fast charging.",
        "category": "mobiles",
        "maxPrice": 30000,
        "sort": "rating",
        "metaTitle": "Best Phones Under 30000 in India 2024 | 5G Smartphones",
        "metaDesc": "Best 5G smartphones under ₹30,000 in India. Compare on Amazon, Flipkart.",
        "faqs": [
            {"question": "Best 5G phone under 30000 in India?", "answer": "Redmi Note 13 Pro+, realme 11 Pro, and Samsung Galaxy A35 5G are among the best 5G phones under ₹30,000 in India."},
        ],
        "active": True,
    },
    {
        "title": "Best Mobile Phones Under ₹20,000 in 2024",
        "slug": "best-mobiles-under-20000",
        "heading": "Best Budget Smartphones Under ₹20,000 – Great Value for Money",
        "description": "Top smartphones under ₹20,000 in India. Budget phones with 5G, good cameras and long battery life.",
        "intro": "The sub-₹20,000 segment is India's most popular smartphone bracket. You get 5G, 50MP cameras, 5000mAh batteries and AMOLED displays at these prices from brands like Redmi, Realme, POCO and Samsung.",
        "category": "mobiles",
        "maxPrice": 20000,
        "sort": "rating",
        "metaTitle": "Best Phones Under 20000 in India 2024",
        "metaDesc": "Best budget smartphones under ₹20,000 in India. 5G phones compared across Amazon and Flipkart.",
        "faqs": [
            {"question": "Best phone under 20000 with 5G?", "answer": "Redmi 13C 5G, Realme Narzo 60, POCO M6 Pro and Samsung Galaxy M34 5G are excellent choices under ₹20,000 with 5G support."},
        ],
        "active": True,
    },
    {
        "title": "Best Budget Phones Under ₹15,000 in 2024",
        "slug": "best-mobiles-under-15000",
        "heading": "Best Smartphones Under ₹15,000 – Top Budget Picks for 2024",
        "description": "Best affordable phones under ₹15,000 for everyday use. Features 5G, long battery life and decent cameras.",
        "intro": "At ₹15,000, the Indian market offers surprising value. You can get capable 4G and even 5G phones from Redmi, Realme, Samsung and LAVA.",
        "category": "mobiles",
        "maxPrice": 15000,
        "sort": "rating",
        "metaTitle": "Best Phones Under 15000 in India 2024",
        "metaDesc": "Top budget smartphones under ₹15,000 in India. Compare prices on Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best iPhones Under ₹80,000 in 2024",
        "slug": "best-iphones-under-80000",
        "heading": "Best iPhones Under ₹80,000 – Apple Deals in India",
        "description": "Best Apple iPhone deals under ₹80,000 in India. Compare prices across Amazon, Flipkart and Reliance Digital.",
        "intro": "Several iPhone models are available under ₹80,000 in India, especially during sales. iPhone 14, iPhone 13 and the base iPhone 15 frequently see discounts that bring them under this budget.",
        "category": "mobiles",
        "maxPrice": 80000,
        "brand": "Apple",
        "sort": "rating",
        "metaTitle": "Best iPhones Under 80000 in India 2024 | Compare Prices",
        "metaDesc": "Best iPhone deals under ₹80,000 in India. Compare prices on Amazon and Flipkart.",
        "faqs": [
            {"question": "Which iPhone should I buy under 80000?", "answer": "iPhone 15 base model and iPhone 14 are both excellent choices under ₹80,000. The iPhone 15 brings USB-C and Dynamic Island, while iPhone 14 offers better value after price cuts."},
        ],
        "active": True,
    },

    # TABLETS
    {
        "title": "Best Tablets Under ₹30,000 in 2024",
        "slug": "best-tablets-under-30000",
        "heading": "Best Tablets Under ₹30,000 – Work, Study & Entertainment",
        "description": "Top tablets under ₹30,000 in India. Perfect for students, professionals and entertainment seekers.",
        "intro": "The tablet market under ₹30,000 has seen a major revolution with Samsung Galaxy Tab, Redmi Pad and realme Pad offering excellent AMOLED displays and long battery life.",
        "category": "tablets",
        "maxPrice": 30000,
        "sort": "rating",
        "metaTitle": "Best Tablets Under 30000 in India 2024",
        "metaDesc": "Best tablets under ₹30,000 India. Compare Samsung, Redmi, realme tablets.",
        "faqs": [
            {"question": "Samsung or Redmi tablet under 30000?", "answer": "Samsung Galaxy Tab A7 and A8 offer better software support and premium build, while Redmi Pad SE offers more value with a larger screen at lower cost."},
        ],
        "active": True,
    },
    {
        "title": "Best Tablets Under ₹50,000 in 2024",
        "slug": "best-tablets-under-50000",
        "heading": "Best Tablets Under ₹50,000 – Premium Productivity Tablets",
        "description": "Top tablets under ₹50,000 for work and creativity. Features with stylus support, high-refresh AMOLED displays and powerful processors.",
        "intro": "The ₹50,000 tablet segment includes Samsung Galaxy Tab S6 Lite, Xiaomi Pad 6 and Apple iPad 10th gen — all capable of replacing a laptop for many use cases.",
        "category": "tablets",
        "maxPrice": 50000,
        "sort": "rating",
        "metaTitle": "Best Tablets Under 50000 in India 2024",
        "metaDesc": "Best productivity tablets under ₹50,000. Compare iPad and Samsung tablets.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best iPads Under ₹60,000 in 2024",
        "slug": "best-ipads-under-60000",
        "heading": "Best iPads Under ₹60,000 – Apple Tablet Deals in India",
        "description": "Best iPad deals under ₹60,000 in India. iPad Air, iPad mini, and iPad 10th gen compared across Amazon and Flipkart.",
        "intro": "Multiple iPad models are available under ₹60,000 in India, especially the base iPad 10th generation and iPad mini. These offer the best iOS tablet experience at this budget.",
        "category": "tablets",
        "maxPrice": 60000,
        "brand": "Apple",
        "sort": "rating",
        "metaTitle": "Best iPads Under 60000 in India 2024 | Compare Prices",
        "metaDesc": "Best iPad deals under ₹60,000 India. Compare prices on Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },

    # HEADPHONES
    {
        "title": "Best Wireless Earbuds Under ₹5,000 in 2024",
        "slug": "best-earbuds-under-5000",
        "heading": "Best TWS Earbuds Under ₹5,000 – Great Sound, Active Noise Cancellation",
        "description": "Top wireless earbuds under ₹5,000 in India. Features ANC, long battery life and good call quality at affordable prices.",
        "intro": "The sub-₹5,000 TWS earbuds market in India is incredibly competitive. Brands like boAt, JBL, Realme and Noise offer earbuds with ANC, 30+ hour total battery life, and fast charging.",
        "category": "headphones",
        "maxPrice": 5000,
        "sort": "rating",
        "metaTitle": "Best Earbuds Under 5000 in India 2024 | TWS Comparison",
        "metaDesc": "Best wireless earbuds under ₹5,000 in India. Compare boAt, JBL, Sony earbuds.",
        "faqs": [
            {"question": "Best earbuds under 5000 with ANC?", "answer": "Boult Audio Z40, boAt Airdopes 141, and Realme Buds T100 offer decent ANC under ₹5,000. For the best ANC in this range, try JBL Wave Flex."},
        ],
        "active": True,
    },
    {
        "title": "Best Headphones Under ₹3,000 in 2024",
        "slug": "best-headphones-under-3000",
        "heading": "Best Over-Ear and On-Ear Headphones Under ₹3,000",
        "description": "Top wired and wireless headphones under ₹3,000. Great sound quality for music, gaming and work-from-home calls.",
        "intro": "For under ₹3,000 you can get decent wired over-ear headphones with good bass response, or basic wireless headphones from boAt, JBL or Sony.",
        "category": "headphones",
        "maxPrice": 3000,
        "sort": "rating",
        "metaTitle": "Best Headphones Under 3000 in India 2024",
        "metaDesc": "Best headphones under ₹3,000 India. Compare boAt, JBL, Sony headphones.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Headphones Under ₹10,000 in 2024",
        "slug": "best-headphones-under-10000",
        "heading": "Best Headphones Under ₹10,000 – Premium Sound at Mid-Range Price",
        "description": "Top headphones under ₹10,000 featuring ANC, premium drivers and long battery life. Best picks for audiophiles on a budget.",
        "intro": "The ₹10,000 headphone segment offers excellent sound quality with brands like Sony, Bose, JBL and Skullcandy competing hard. You get ANC, 30+ hours battery and premium build quality.",
        "category": "headphones",
        "maxPrice": 10000,
        "sort": "rating",
        "metaTitle": "Best Headphones Under 10000 in India 2024",
        "metaDesc": "Best over-ear and wireless headphones under ₹10,000 in India.",
        "faqs": [
            {"question": "Sony or JBL headphones under 10000?", "answer": "Sony WH-CH520 and JBL Tune 770NC are both excellent under ₹10,000. Sony offers better audio tuning while JBL's ANC is more effective."},
        ],
        "active": True,
    },
    {
        "title": "Best Sony Headphones Under ₹20,000",
        "slug": "best-sony-headphones-under-20000",
        "heading": "Best Sony Headphones Under ₹20,000 – XB, WH and WF Series Compared",
        "description": "Top Sony headphones under ₹20,000. From the WH-1000XM series to WF earbuds, find the best Sony deal.",
        "intro": "Sony is the gold standard for headphones. At ₹20,000, you can get the legendary WH-1000XM4/XM5 (during sales) or the XM3. These offer industry-leading ANC and exceptional sound quality.",
        "category": "headphones",
        "maxPrice": 20000,
        "brand": "Sony",
        "sort": "rating",
        "metaTitle": "Best Sony Headphones Under 20000 in India 2024",
        "metaDesc": "Best Sony WH headphones deals under ₹20,000 in India. Compare on Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },

    # SMART TVs
    {
        "title": "Best 55 Inch Smart TVs Under ₹50,000 in 2024",
        "slug": "best-55-inch-tv-under-50000",
        "heading": "Best 55 Inch Smart TVs Under ₹50,000 – 4K QLED and OLED TVs",
        "description": "Top 55 inch smart TVs under ₹50,000. Features 4K resolution, Dolby Vision and premium picture quality.",
        "intro": "The 55-inch 4K smart TV segment under ₹50,000 has matured significantly. You can now get QLED panels from Samsung, OnePlus QLED, or TCL QLED at this price range.",
        "category": "smart-tvs",
        "maxPrice": 50000,
        "sort": "rating",
        "metaTitle": "Best 55 Inch TVs Under 50000 in India 2024 | 4K Smart TVs",
        "metaDesc": "Best 55 inch 4K smart TVs under ₹50,000. Compare Samsung, LG, Sony TV prices.",
        "faqs": [
            {"question": "Best 55 inch TV under 50000 in India?", "answer": "Samsung Crystal 4K, LG UR7500, OnePlus QLED, and TCL QLED C635 are excellent 55-inch 4K smart TVs under ₹50,000."},
        ],
        "active": True,
    },
    {
        "title": "Best 43 Inch Smart TVs Under ₹30,000 in 2024",
        "slug": "best-43-inch-tv-under-30000",
        "heading": "Best 43 Inch Smart TVs Under ₹30,000 – 4K with Dolby Audio",
        "description": "Top 43 inch 4K smart TVs under ₹30,000. Great for bedroom use with Android TV and Google TV support.",
        "intro": "A 43-inch 4K smart TV under ₹30,000 is the ideal bedroom TV or secondary display. Brands like Mi, Realme, iFFALCON and Samsung offer solid options in this range.",
        "category": "smart-tvs",
        "maxPrice": 30000,
        "sort": "rating",
        "metaTitle": "Best 43 Inch TVs Under 30000 in India 2024",
        "metaDesc": "Best 43 inch smart TVs under ₹30,000 in India. 4K resolution with Google TV.",
        "active": True,
        "faqs": [],
    },

    # WEARABLES
    {
        "title": "Best Smartwatches Under ₹5,000 in 2024",
        "slug": "best-smartwatches-under-5000",
        "heading": "Best Smartwatches Under ₹5,000 – Health Tracking, Long Battery Life",
        "description": "Top budget smartwatches under ₹5,000 with SpO2, heart rate monitoring and fitness tracking.",
        "intro": "Under ₹5,000 you can get smartwatches with AMOLED displays, SpO2 monitoring, 7+ day battery life and 100+ sports modes. boAt, Noise, Fire-Boltt and realme dominate this segment.",
        "category": "wearables",
        "maxPrice": 5000,
        "sort": "rating",
        "metaTitle": "Best Smartwatches Under 5000 in India 2024",
        "metaDesc": "Best budget smartwatches under ₹5,000. Compare Noise, boAt, Fire-Boltt smartwatches.",
        "faqs": [
            {"question": "Best smartwatch under 5000 with AMOLED display?", "answer": "Fire-Boltt Phoenix Ultra, Noise ColorFit Ultra 3, and boAt Wave Sigma are excellent AMOLED smartwatches under ₹5,000."},
        ],
        "active": True,
    },
    {
        "title": "Best Smartwatches Under ₹10,000 in 2024",
        "slug": "best-smartwatches-under-10000",
        "heading": "Best Smartwatches Under ₹10,000 – Premium Fitness Trackers",
        "description": "Top smartwatches under ₹10,000 with premium health tracking, GPS and stylish designs.",
        "intro": "The ₹10,000 smartwatch segment brings premium features like built-in GPS, ECG monitoring, and premium stainless steel designs. Samsung Galaxy Watch, Amazfit, and Apple Watch alternatives shine here.",
        "category": "wearables",
        "maxPrice": 10000,
        "sort": "rating",
        "metaTitle": "Best Smartwatches Under 10000 in India 2024",
        "metaDesc": "Best smartwatches under ₹10,000 with GPS, health tracking. Compare Samsung, Amazfit.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Apple Watch Under ₹30,000 in 2024",
        "slug": "best-apple-watch-under-30000",
        "heading": "Best Apple Watch Deals Under ₹30,000 – Series Compared",
        "description": "Find the best Apple Watch deal under ₹30,000. Series 7, 8, and SE compared across Amazon and Flipkart.",
        "intro": "The Apple Watch SE 2nd gen frequently dips under ₹30,000 during sales, making it the most affordable entry into the Apple Watch ecosystem. Apple Watch Series 7 (refurbished or older stock) also fits this budget.",
        "category": "wearables",
        "maxPrice": 30000,
        "brand": "Apple",
        "sort": "rating",
        "metaTitle": "Best Apple Watch Under 30000 in India 2024",
        "metaDesc": "Apple Watch deals under ₹30,000 in India. Compare Apple Watch SE and Series 7 prices.",
        "active": True,
        "faqs": [],
    },

    # SPEAKERS
    {
        "title": "Best Bluetooth Speakers Under ₹3,000 in 2024",
        "slug": "best-bluetooth-speakers-under-3000",
        "heading": "Best Bluetooth Speakers Under ₹3,000 – Portable, Loud & Waterproof",
        "description": "Top wireless Bluetooth speakers under ₹3,000. Perfect for outdoor use with waterproofing and 10+ hour battery life.",
        "intro": "Budget Bluetooth speakers have become excellent value propositions. Under ₹3,000 you can get waterproof speakers with 360-degree sound, 10+ hour battery, and TWS pairing from boAt, JBL, and Sony.",
        "category": "speakers",
        "maxPrice": 3000,
        "sort": "rating",
        "metaTitle": "Best Bluetooth Speakers Under 3000 in India 2024",
        "metaDesc": "Best portable Bluetooth speakers under ₹3,000 India. Compare boAt, JBL, Sony speakers.",
        "faqs": [
            {"question": "Best Bluetooth speaker under 3000 in India?", "answer": "JBL Go 3, boAt Stone 1200, and Mivi Roam2 are excellent Bluetooth speakers under ₹3,000 with waterproofing and good sound quality."},
        ],
        "active": True,
    },
    {
        "title": "Best JBL Speakers Under ₹10,000 in 2024",
        "slug": "best-jbl-speakers-under-10000",
        "heading": "Best JBL Bluetooth Speakers Under ₹10,000 – Party Mode, 360 Sound",
        "description": "Top JBL Bluetooth speaker deals under ₹10,000. From JBL Flip to JBL Xtreme, find the best JBL deal.",
        "intro": "JBL is synonymous with portable audio. Under ₹10,000, the JBL Flip 6, JBL Charge 5 (on sale), and JBL Xtreme 2 offer exceptional sound quality, waterproofing and impressive battery life.",
        "category": "speakers",
        "maxPrice": 10000,
        "brand": "JBL",
        "sort": "rating",
        "metaTitle": "Best JBL Speakers Under 10000 in India 2024",
        "metaDesc": "Best JBL Bluetooth speaker deals under ₹10,000. Compare JBL Flip, Charge and Pulse.",
        "active": True,
        "faqs": [],
    },

    # CAMERAS
    {
        "title": "Best DSLR Cameras Under ₹50,000 in 2024",
        "slug": "best-dslr-cameras-under-50000",
        "heading": "Best DSLR Cameras Under ₹50,000 – Entry Level to Advanced DSLRs",
        "description": "Top DSLR cameras under ₹50,000 for photography enthusiasts and beginners. Compare Canon, Nikon and Sony DSLR prices.",
        "intro": "The sub-₹50,000 DSLR segment includes excellent entry-level options from Canon (EOS 1500D, 200D) and Nikon (D3500, D5600). These cameras offer APS-C sensors, excellent image quality and a vast lens ecosystem.",
        "category": "cameras",
        "maxPrice": 50000,
        "sort": "rating",
        "metaTitle": "Best DSLR Cameras Under 50000 in India 2024",
        "metaDesc": "Best entry-level DSLR cameras under ₹50,000. Compare Canon and Nikon DSLRs.",
        "faqs": [
            {"question": "Canon or Nikon DSLR under 50000?", "answer": "Canon EOS 200D II and Nikon D3500 are both excellent entry-level DSLRs under ₹50,000. Canon has better autofocus while Nikon offers longer battery life."},
        ],
        "active": True,
    },
    {
        "title": "Best Action Cameras Under ₹20,000 in 2024",
        "slug": "best-action-cameras-under-20000",
        "heading": "Best Action Cameras Under ₹20,000 – 4K Waterproof Cameras",
        "description": "Top action cameras under ₹20,000. Features 4K recording, waterproofing and image stabilization for adventure photography.",
        "intro": "Under ₹20,000 you get excellent action cameras like DJI Osmo Action, GoPro Hero 11 Black (during sale), and Insta360 Go 3. These offer 4K recording, 60fps and excellent stabilization.",
        "category": "cameras",
        "maxPrice": 20000,
        "sort": "rating",
        "metaTitle": "Best Action Cameras Under 20000 in India 2024 | 4K",
        "metaDesc": "Best 4K action cameras under ₹20,000. Compare GoPro, DJI, Insta360 prices.",
        "active": True,
        "faqs": [],
    },

    # GAMING
    {
        "title": "Best Gaming Headsets Under ₹3,000 in 2024",
        "slug": "best-gaming-headsets-under-3000",
        "heading": "Best Gaming Headsets Under ₹3,000 – Surround Sound, Noise Cancelling Mic",
        "description": "Top gaming headsets under ₹3,000 for PC and console gaming. Features 7.1 virtual surround sound and clear microphone.",
        "intro": "Budget gaming headsets have improved greatly. Under ₹3,000 you can get headsets with RGB lighting, virtual 7.1 surround sound, and a decent microphone from HyperX, Logitech, and Zebronics.",
        "category": "gaming",
        "maxPrice": 3000,
        "sort": "rating",
        "metaTitle": "Best Gaming Headsets Under 3000 in India 2024",
        "metaDesc": "Best budget gaming headsets under ₹3,000 for PC and console. Compare HyperX, Logitech.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Gaming Monitors Under ₹20,000 in 2024",
        "slug": "best-gaming-monitors-under-20000",
        "heading": "Best Gaming Monitors Under ₹20,000 – 144Hz, 1080p & IPS",
        "description": "Top gaming monitors under ₹20,000 with 144Hz refresh rate, 1ms response time and FreeSync/G-Sync support.",
        "intro": "The sub-₹20,000 gaming monitor market offers excellent 1080p 144Hz IPS panels. Brands like LG, Samsung, Acer, and AOC compete strongly in this segment.",
        "category": "gaming",
        "maxPrice": 20000,
        "sort": "rating",
        "metaTitle": "Best Gaming Monitors Under 20000 in India 2024 | 144Hz",
        "metaDesc": "Best 144Hz gaming monitors under ₹20,000. Compare LG, Samsung, Acer monitors.",
        "faqs": [
            {"question": "Best gaming monitor under 20000 with 144Hz?", "answer": "LG UltraGear 24GN60R, Samsung Odyssey G3, and Acer Nitro VG240Y are excellent 144Hz gaming monitors under ₹20,000."},
        ],
        "active": True,
    },

    # FASHION
    {
        "title": "Best Running Shoes Under ₹5,000 in 2024",
        "slug": "best-running-shoes-under-5000",
        "heading": "Best Running Shoes Under ₹5,000 – Lightweight, Comfortable & Durable",
        "description": "Top running shoes under ₹5,000 from Nike, Adidas, Puma and Skechers. Compare prices on Amazon, Flipkart and Myntra.",
        "intro": "Budget running shoes have come a long way. Under ₹5,000, you can get shoes with proper cushioning, lightweight mesh uppers and durable outsoles from major brands.",
        "category": "fashion",
        "maxPrice": 5000,
        "sort": "price_asc",
        "metaTitle": "Best Running Shoes Under 5000 in India 2024",
        "metaDesc": "Best running shoes under ₹5,000. Compare Nike, Adidas, Puma prices on Amazon, Flipkart, Myntra.",
        "faqs": [
            {"question": "Best running shoes under 5000 for beginners?", "answer": "Nike Downshifter, Adidas Runfalcon, and Skechers GOrun are excellent beginner running shoes under ₹5,000 available on Myntra and Amazon."},
        ],
        "active": True,
    },

    # More popular pages
    {
        "title": "Best Wireless Earbuds Under ₹2,000 in 2024",
        "slug": "best-earbuds-under-2000",
        "heading": "Best Budget TWS Earbuds Under ₹2,000 India",
        "description": "Cheap but good wireless earbuds under ₹2,000. Long battery, decent sound and comfortable fit.",
        "intro": "The sub-₹2,000 TWS earbud market in India is led by boAt, Realme, and Noise. You get IPX4 water resistance, 20+ hour total playback and USB-C charging at this price.",
        "category": "headphones",
        "maxPrice": 2000,
        "sort": "rating",
        "metaTitle": "Best Earbuds Under 2000 in India 2024",
        "metaDesc": "Best TWS earbuds under ₹2,000. Compare boAt, Realme, Noise earbuds on Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Power Banks Under ₹1,500 in 2024",
        "slug": "best-power-banks-under-1500",
        "heading": "Best Power Banks Under ₹1,500 – 20000mAh, Fast Charging",
        "description": "Best value power banks under ₹1,500 with 10000mAh and 20000mAh capacities and fast charging support.",
        "intro": "Power banks under ₹1,500 have become surprisingly capable. Brands like Mi, Ambrane, Realme and Portronics offer 20000mAh power banks with 18W fast charging at these prices.",
        "category": "mobiles",
        "maxPrice": 1500,
        "sort": "rating",
        "metaTitle": "Best Power Banks Under 1500 in India 2024",
        "metaDesc": "Best power banks under ₹1,500 with 20000mAh and fast charging in India.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Laptops for Video Editing Under ₹1 Lakh",
        "slug": "best-laptops-video-editing-under-1-lakh",
        "heading": "Best Laptops for Video Editing Under ₹1 Lakh – Powerful, Fast Storage",
        "description": "Top laptops for video editing under ₹1 lakh. Features powerful GPU, fast NVMe SSD and color-accurate displays.",
        "intro": "Video editing demands fast processors, dedicated GPU, plenty of RAM and fast storage. Under ₹1 lakh you can get a laptop capable of editing 4K footage smoothly.",
        "category": "laptops",
        "maxPrice": 100000,
        "sort": "rating",
        "metaTitle": "Best Laptops for Video Editing Under 1 Lakh India 2024",
        "metaDesc": "Best video editing laptops under ₹1 lakh India. RTX GPU, fast SSD, color accurate display.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Samsung Phones Under ₹30,000 in 2024",
        "slug": "best-samsung-phones-under-30000",
        "heading": "Best Samsung Phones Under ₹30,000 – Galaxy A Series Compared",
        "description": "Top Samsung Galaxy phones under ₹30,000. Compare Galaxy A series prices on Amazon and Flipkart.",
        "intro": "Samsung's Galaxy A series dominates the mid-range smartphone segment. Under ₹30,000, you get the A35 5G, A55 5G, and older flagship models like the Galaxy S21 FE.",
        "category": "mobiles",
        "maxPrice": 30000,
        "brand": "Samsung",
        "sort": "rating",
        "metaTitle": "Best Samsung Phones Under 30000 in India 2024",
        "metaDesc": "Best Samsung Galaxy phones under ₹30,000. Compare on Amazon and Flipkart.",
        "active": True,
        "faqs": [],
    },
    {
        "title": "Best Redmi Phones Under ₹20,000 in 2024",
        "slug": "best-redmi-phones-under-20000",
        "heading": "Best Redmi Phones Under ₹20,000 – Note Series & POCO Compared",
        "description": "Top Redmi and POCO phones under ₹20,000. Value for money 5G smartphones from Xiaomi's ecosystem.",
        "intro": "Redmi and POCO offer the best specs-per-rupee ratio in India. The Redmi Note 13 series and POCO M6 series offer 5G, AMOLED displays, and large batteries under ₹20,000.",
        "category": "mobiles",
        "maxPrice": 20000,
        "brand": "Redmi",
        "sort": "rating",
        "metaTitle": "Best Redmi Phones Under 20000 in India 2024",
        "metaDesc": "Best Redmi and POCO phones under ₹20,000. 5G, AMOLED display phones compared.",
        "active": True,
        "faqs": [],
    },
]

JS_SEED = """
// Run with: docker exec -i affiliate_mongo mongosh --username admin --password securepassword --authenticationDatabase admin affiliate_platform < scripts/seed_seo_pages.js
// OR: mongosh "mongodb://admin:securepassword@localhost:27017/affiliate_platform?authSource=admin" < scripts/seed_seo_pages.js

print("Starting seed...");

// Clear existing
db.seo_pages.deleteMany({});
db.categories.deleteMany({});
print("Cleared existing data");

// Insert categories
""" + f"""
const categories = {json.dumps(SEED_CATEGORIES, indent=2)};

categories.forEach(cat => {{
  cat.createdAt = new Date();
  db.categories.insertOne(cat);
}});
print("Inserted " + categories.length + " categories");

// Insert SEO pages
const seoPages = {json.dumps(SEED_SEO_PAGES, indent=2)};

seoPages.forEach(page => {{
  page.createdAt = new Date();
  page.updatedAt = new Date();
  page.viewCount = 0;
  page.productIds = [];
  if (!page.brand) page.brand = "";
  if (!page.intro) page.intro = "";
  if (!page.minPrice) page.minPrice = 0;
  if (!page.tags) page.tags = [];
  if (!page.faqs) page.faqs = [];
  db.seo_pages.insertOne(page);
}});
print("Inserted " + seoPages.length + " SEO pages");
print("Done! Total SEO pages: " + db.seo_pages.countDocuments());
"""

# Write the JS seed file
with open('/home/claude/affiliate-platform/scripts/seed_seo_pages.js', 'w') as f:
    f.write(JS_SEED)

print("Generated seed_seo_pages.js!")
print(f"Categories: {len(SEED_CATEGORIES)}")
print(f"SEO Pages: {len(SEED_SEO_PAGES)}")
