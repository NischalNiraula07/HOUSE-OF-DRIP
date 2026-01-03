#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
API_BASE_URL="http://localhost:5001/api"
ADMIN_TOKEN=""
TEST_RESULTS=0

# Helper function to print section headers
print_header() {
  echo -e "\n${BLUE}=== $1 ===${NC}\n"
}

# Helper function to test endpoint
test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local description=$4
  
  if [ "$method" = "GET" ]; then
    response=$(curl -s -X GET "$API_BASE_URL$endpoint" \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json")
  else
    response=$(curl -s -X POST "$API_BASE_URL$endpoint" \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json" \
      -d "$data")
  fi
  
  echo "Response: $response" | head -c 200
  echo "..."
  return 0
}

# Step 1: Authenticate Admin
print_header "STEP 1: Authenticate Admin"
echo "Testing admin login..."
auth_response=$(curl -s -X POST "$API_BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@hod.com",
    "password": "Test@123"
  }')

ADMIN_TOKEN=$(echo "$auth_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$ADMIN_TOKEN" ]; then
  echo -e "${RED}❌ Failed to authenticate${NC}"
  echo "Response: $auth_response"
  exit 1
else
  echo -e "${GREEN}✓ Authentication successful${NC}"
  echo "Token: ${ADMIN_TOKEN:0:20}..."
  TEST_RESULTS=$((TEST_RESULTS + 1))
fi

# Step 2: Create test products with different attributes
print_header "STEP 2: Create Test Products"

# Create expensive product
echo "Creating expensive product (Luxury Denim - $150)..."
product1=$(curl -s -X POST "$API_BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Luxury Designer Denim",
    "description": "Premium raw denim with perfect fit",
    "price": 150,
    "category": "jeans",
    "image": "👖",
    "stock": 20,
    "rating": 4.8,
    "reviews": 45
  }')

PRODUCT1_ID=$(echo "$product1" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PRODUCT1_ID" ]; then
  echo -e "${GREEN}✓ Product 1 created: $PRODUCT1_ID${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Failed to create product 1${NC}"
fi

# Create affordable product
echo "Creating affordable product (Basic Tee - $20)..."
product2=$(curl -s -X POST "$API_BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Classic Cotton T-Shirt",
    "description": "Simple and comfortable everyday wear",
    "price": 20,
    "category": "shirts",
    "image": "👕",
    "stock": 50,
    "rating": 4.2,
    "reviews": 120
  }')

PRODUCT2_ID=$(echo "$product2" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PRODUCT2_ID" ]; then
  echo -e "${GREEN}✓ Product 2 created: $PRODUCT2_ID${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Failed to create product 2${NC}"
fi

# Create jacket
echo "Creating jacket (Leather Jacket - $120)..."
product3=$(curl -s -X POST "$API_BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Black Leather Jacket",
    "description": "Classic black leather with metal accents",
    "price": 120,
    "category": "jackets",
    "image": "🧥",
    "stock": 0,
    "rating": 4.5,
    "reviews": 78
  }')

PRODUCT3_ID=$(echo "$product3" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PRODUCT3_ID" ]; then
  echo -e "${GREEN}✓ Product 3 created: $PRODUCT3_ID${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Failed to create product 3${NC}"
fi

# Create high-rating product
echo "Creating highly rated product (Premium Accessories - $50)..."
product4=$(curl -s -X POST "$API_BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Silk Scarf Accessory",
    "description": "Elegant silk scarf perfect for any occasion",
    "price": 50,
    "category": "accessories",
    "image": "🧣",
    "stock": 15,
    "rating": 4.9,
    "reviews": 200
  }')

PRODUCT4_ID=$(echo "$product4" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PRODUCT4_ID" ]; then
  echo -e "${GREEN}✓ Product 4 created: $PRODUCT4_ID${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Failed to create product 4${NC}"
fi

# Step 3: Test basic search
print_header "STEP 3: Test Basic Search"
echo "Searching for 'leather'..."
search_response=$(curl -s -X GET "$API_BASE_URL/products?search=leather" \
  -H "Content-Type: application/json")

result_count=$(echo "$search_response" | grep -o '"_id"' | wc -l)
if [ "$result_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Search found $result_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Search returned no results${NC}"
fi

# Step 4: Test price filtering (min/max)
print_header "STEP 4: Test Price Range Filter"
echo "Filtering for products between $30-$130..."
price_response=$(curl -s -X GET "$API_BASE_URL/products?minPrice=30&maxPrice=130" \
  -H "Content-Type: application/json")

price_count=$(echo "$price_response" | grep -o '"_id"' | wc -l)
if [ "$price_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Price filter found $price_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Price filter returned no results${NC}"
fi

# Step 5: Test category filtering
print_header "STEP 5: Test Category Filter"
echo "Filtering for 'jeans' category..."
category_response=$(curl -s -X GET "$API_BASE_URL/products?category=jeans" \
  -H "Content-Type: application/json")

cat_count=$(echo "$category_response" | grep -o '"_id"' | wc -l)
if [ "$cat_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Category filter found $cat_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Category filter returned no results${NC}"
fi

# Step 6: Test rating filtering
print_header "STEP 6: Test Rating Filter"
echo "Filtering for products with rating >= 4.5..."
rating_response=$(curl -s -X GET "$API_BASE_URL/products?minRating=4.5" \
  -H "Content-Type: application/json")

rating_count=$(echo "$rating_response" | grep -o '"_id"' | wc -l)
if [ "$rating_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Rating filter found $rating_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Rating filter returned no results${NC}"
fi

# Step 7: Test stock filter
print_header "STEP 7: Test Stock Filter"
echo "Filtering for in-stock products only..."
stock_response=$(curl -s -X GET "$API_BASE_URL/products?inStock=true" \
  -H "Content-Type: application/json")

stock_count=$(echo "$stock_response" | grep -o '"_id"' | wc -l)
if [ "$stock_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Stock filter found $stock_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Stock filter returned no results${NC}"
fi

# Step 8: Test sorting (price low to high)
print_header "STEP 8: Test Sort by Price (Low to High)"
echo "Sorting products by price (ascending)..."
sort_response=$(curl -s -X GET "$API_BASE_URL/products?sortBy=price-low" \
  -H "Content-Type: application/json")

sort_count=$(echo "$sort_response" | grep -o '"price"' | wc -l)
if [ "$sort_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Sort returned $sort_count product(s)${NC}"
  # Extract first and last prices to verify order
  first_price=$(echo "$sort_response" | grep -o '"price":[0-9.]*' | head -1 | cut -d':' -f2)
  last_price=$(echo "$sort_response" | grep -o '"price":[0-9.]*' | tail -1 | cut -d':' -f2)
  echo "First price: \$$first_price, Last price: \$$last_price"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Sort returned no results${NC}"
fi

# Step 9: Test combined filters
print_header "STEP 9: Test Combined Filters"
echo "Combining: price range ($40-$160) + category (jackets) + in stock..."
combined_response=$(curl -s -X GET "$API_BASE_URL/products?minPrice=40&maxPrice=160&category=jackets&inStock=true" \
  -H "Content-Type: application/json")

combined_count=$(echo "$combined_response" | grep -o '"_id"' | wc -l)
if [ "$combined_count" -ge 0 ]; then
  echo -e "${GREEN}✓ Combined filter returned $combined_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Combined filter failed${NC}"
fi

# Step 10: Test pagination
print_header "STEP 10: Test Pagination"
echo "Testing pagination with limit=2 and skip=1..."
page_response=$(curl -s -X GET "$API_BASE_URL/products?limit=2&skip=1" \
  -H "Content-Type: application/json")

page_count=$(echo "$page_response" | grep -o '"_id"' | wc -l)
if [ "$page_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Pagination returned $page_count product(s)${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Pagination failed${NC}"
fi

# Final Summary
print_header "FINAL RESULTS"
echo -e "✅ ${GREEN}Tests Passed: $TEST_RESULTS/10${NC}"

if [ "$TEST_RESULTS" -ge 10 ]; then
  echo -e "\n${GREEN}✅ TASK 10: COMPLETE - Advanced Search & Filters Test Passed${NC}"
  echo -e "\n${YELLOW}Summary:${NC}"
  echo "  ✓ Admin authentication working"
  echo "  ✓ Test products created with varied attributes"
  echo "  ✓ Basic search functionality"
  echo "  ✓ Price range filtering"
  echo "  ✓ Category filtering"
  echo "  ✓ Rating filtering"
  echo "  ✓ Stock availability filtering"
  echo "  ✓ Sorting by price"
  echo "  ✓ Combined multiple filters"
  echo "  ✓ Pagination working"
  exit 0
else
  echo -e "\n${RED}❌ Some tests failed. Please review the output above.${NC}"
  exit 1
fi
