#!/bin/bash
# Seed default SEO pages
# Usage: API_URL=http://localhost:8080 TOKEN=your_jwt_token ./scripts/seed-seo-pages.sh

API_URL="${API_URL:-http://localhost:8080}"
TOKEN="${TOKEN:-}"

if [ -z "$TOKEN" ]; then
  echo "ERROR: TOKEN is required. Login first and set TOKEN=your_jwt_token"
  exit 1
fi

create_page() {
  local data="$1"
  curl -s -X POST "${API_URL}/api/v1/admin/seo-pages" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer ${TOKEN}" \
    -d "$data" | python3 -m json.tool 2>/dev/null || echo "$data sent"
  echo ""
}

echo "Creating SEO pages..."

# Laptops
create_page '{
  "title": "Best Laptops Under 50000 in India",
  "slug": "best-laptops-under-50000",
  "heading": "Best Laptops Under ₹50,000 in India (2025) — Expert Picks",
  "description": "Top-rated laptops under ₹50,000 compared across Amazon, Flipkart & more",
  "category": "laptops",
  "maxPrice": 50000,
  "sort": "rating",
  "metaTitle": "Best Laptops Under 50000 in India 2025 — Compare Prices",
  "metaDesc": "Find the best laptop under ₹50,000 in India. Compare prices on Amazon, Flipkart, Meesho. Expert picks with specs comparison.",
  "faqs": [
    {"question": "Which is the best laptop under 50000 in India?", "answer": "The best laptop under 50000 depends on your use case. For students, we recommend models with good battery life and display. For professionals, look for more RAM and storage."},
    {"question": "Is a laptop under 50000 good enough for gaming?", "answer": "Budget gaming laptops under 50000 can handle casual gaming and older titles. For modern AAA games, consider laptops above 60000 with dedicated GPU."},
    {"question": "Should I buy a laptop from Amazon or Flipkart?", "answer": "Both platforms offer competitive prices. Use our comparison tool to see who has the lowest price on a specific model at the time of purchase."}
  ],
  "active": true
}'

create_page '{
  "title": "Best Laptops Under 1 Lakh in India",
  "slug": "best-laptops-under-1-lakh",
  "heading": "Best Laptops Under ₹1 Lakh in India (2025)",
  "description": "Premium laptops under ₹1,00,000 — best value high-performance picks",
  "category": "laptops",
  "maxPrice": 100000,
  "sort": "rating",
  "metaTitle": "Best Laptops Under 1 Lakh in India 2025 — Top Picks",
  "metaDesc": "Looking for a premium laptop under 1 lakh? Compare the best options with specs, prices across Amazon & Flipkart.",
  "active": true
}'

create_page '{
  "title": "Best Laptops Under 30000 in India",
  "slug": "best-laptops-under-30000",
  "heading": "Best Budget Laptops Under ₹30,000 (2025)",
  "description": "Affordable laptops under ₹30,000 for students and basic work",
  "category": "laptops",
  "maxPrice": 30000,
  "sort": "rating",
  "metaTitle": "Best Laptops Under 30000 in India 2025",
  "metaDesc": "Best budget laptops under ₹30,000 for students. Compare prices on Amazon, Flipkart, Meesho.",
  "active": true
}'

# Mobiles
create_page '{
  "title": "Best Mobiles Under 20000 in India",
  "slug": "best-mobiles-under-20000",
  "heading": "Best Smartphones Under ₹20,000 in India (2025)",
  "description": "Top-rated smartphones under ₹20,000 with 5G, great cameras and long battery life",
  "category": "mobiles",
  "maxPrice": 20000,
  "sort": "rating",
  "metaTitle": "Best Mobile Phones Under 20000 in India 2025",
  "metaDesc": "Best smartphones under ₹20,000 in India. Compare prices on Amazon, Flipkart. 5G phones, camera phones, battery life champions.",
  "active": true
}'

create_page '{
  "title": "Best Mobiles Under 30000 in India",
  "slug": "best-mobiles-under-30000",
  "heading": "Best Smartphones Under ₹30,000 (2025)",
  "description": "Mid-range smartphones with premium features under ₹30,000",
  "category": "mobiles",
  "maxPrice": 30000,
  "sort": "rating",
  "metaTitle": "Best Mobile Phones Under 30000 in India 2025",
  "metaDesc": "Top smartphones under ₹30,000 in India. Expert picks with full specs comparison across Amazon & Flipkart.",
  "active": true
}'

create_page '{
  "title": "Best Mobiles Under 50000 in India",
  "slug": "best-mobiles-under-50000",
  "heading": "Best Premium Smartphones Under ₹50,000 (2025)",
  "description": "Near-flagship smartphones under ₹50,000 — best cameras, performance & design",
  "category": "mobiles",
  "maxPrice": 50000,
  "sort": "rating",
  "active": true
}'

create_page '{
  "title": "Best Mobiles Under 15000 in India",
  "slug": "best-mobiles-under-15000",
  "heading": "Best Budget Phones Under ₹15,000 (2025)",
  "description": "Feature-packed budget smartphones under ₹15,000",
  "category": "mobiles",
  "maxPrice": 15000,
  "sort": "rating",
  "active": true
}'

# Headphones
create_page '{
  "title": "Best Headphones Under 2000 in India",
  "slug": "best-headphones-under-2000",
  "heading": "Best Budget Headphones Under ₹2,000 (2025)",
  "description": "Great sound quality headphones under ₹2,000 for music, calls and gaming",
  "category": "headphones",
  "maxPrice": 2000,
  "sort": "rating",
  "active": true
}'

create_page '{
  "title": "Best Headphones Under 5000 in India",
  "slug": "best-headphones-under-5000",
  "heading": "Best Headphones Under ₹5,000 in India (2025)",
  "description": "Mid-range headphones with excellent sound under ₹5,000",
  "category": "headphones",
  "maxPrice": 5000,
  "sort": "rating",
  "active": true
}'

# Tablets
create_page '{
  "title": "Best Tablets Under 30000 in India",
  "slug": "best-tablets-under-30000",
  "heading": "Best Tablets Under ₹30,000 in India (2025)",
  "description": "Top Android and iPad tablets under ₹30,000 for work, study and entertainment",
  "category": "tablets",
  "maxPrice": 30000,
  "sort": "rating",
  "active": true
}'

# Gaming laptops
create_page '{
  "title": "Best Gaming Laptops Under 80000",
  "slug": "best-gaming-laptops-under-80000",
  "heading": "Best Gaming Laptops Under ₹80,000 (2025)",
  "description": "High-performance gaming laptops with dedicated GPU under ₹80,000",
  "category": "laptops",
  "maxPrice": 80000,
  "sort": "rating",
  "tags": ["gaming"],
  "active": true
}'

echo ""
echo "✅ SEO pages seeded successfully!"
echo "Visit /best to see all pages"
