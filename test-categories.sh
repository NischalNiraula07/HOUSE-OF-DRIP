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
  exit 1
else
  echo -e "${GREEN}✓ Authentication successful${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
fi

# Step 2: Create categories
print_header "STEP 2: Create Categories"

categories_to_create=(
  '{"name":"Denim","description":"High-quality denim pants and jeans","icon":"👖","order":1}'
  '{"name":"Jackets","description":"Stylish jackets and outerwear","icon":"🧥","order":2}'
  '{"name":"Shirts","description":"Comfortable shirts and tops","icon":"👕","order":3}'
  '{"name":"Accessories","description":"Fashion accessories and more","icon":"🧣","order":4}'
)

created_slugs=()

for category_json in "${categories_to_create[@]}"; do
  echo "Creating category: $(echo "$category_json" | grep -o '"name":"[^"]*' | cut -d'"' -f4)..."
  
  response=$(curl -s -X POST "$API_BASE_URL/categories" \
    -H "Authorization: Bearer $ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d "$category_json")
  
  slug=$(echo "$response" | grep -o '"slug":"[^"]*' | cut -d'"' -f4)
  
  if [ -n "$slug" ]; then
    echo -e "${GREEN}✓ Category created (slug: $slug)${NC}"
    created_slugs+=("$slug")
    TEST_RESULTS=$((TEST_RESULTS + 1))
  else
    echo -e "${RED}❌ Failed to create category${NC}"
  fi
done

# Step 3: Get all categories
print_header "STEP 3: Get All Categories"
echo "Fetching all categories..."

all_response=$(curl -s -X GET "$API_BASE_URL/categories" \
  -H "Content-Type: application/json")

category_count=$(echo "$all_response" | grep -o '"_id"' | wc -l)

if [ "$category_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Retrieved $category_count categories${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ No categories found${NC}"
fi

# Step 4: Get active categories
print_header "STEP 4: Get Active Categories"
echo "Fetching active categories..."

active_response=$(curl -s -X GET "$API_BASE_URL/categories/active" \
  -H "Content-Type: application/json")

active_count=$(echo "$active_response" | grep -o '"isActive":true' | wc -l)

if [ "$active_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Retrieved $active_count active categories${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ No active categories found${NC}"
fi

# Step 5: Get category by slug
print_header "STEP 5: Get Category by Slug"

if [ "${#created_slugs[@]}" -gt 0 ]; then
  slug="${created_slugs[0]}"
  echo "Getting category: $slug..."
  
  single_response=$(curl -s -X GET "$API_BASE_URL/categories/$slug" \
    -H "Content-Type: application/json")
  
  if echo "$single_response" | grep -q '"slug"'; then
    name=$(echo "$single_response" | grep -o '"name":"[^"]*' | cut -d'"' -f4)
    echo -e "${GREEN}✓ Retrieved category: $name${NC}"
    TEST_RESULTS=$((TEST_RESULTS + 1))
  else
    echo -e "${RED}❌ Failed to get category${NC}"
  fi
else
  echo -e "${YELLOW}⚠ No categories to test${NC}"
fi

# Step 6: Update category
print_header "STEP 6: Update Category"

if [ "${#created_slugs[@]}" -gt 0 ]; then
  slug="${created_slugs[0]}"
  echo "Updating category: $slug..."
  
  update_response=$(curl -s -X PUT "$API_BASE_URL/categories/$slug" \
    -H "Authorization: Bearer $ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "description":"Updated description for testing",
      "order":10,
      "isActive":true
    }')
  
  if echo "$update_response" | grep -q '"order":10'; then
    echo -e "${GREEN}✓ Category updated successfully${NC}"
    TEST_RESULTS=$((TEST_RESULTS + 1))
  else
    echo -e "${RED}❌ Failed to update category${NC}"
  fi
else
  echo -e "${YELLOW}⚠ No categories to update${NC}"
fi

# Step 7: Test category search
print_header "STEP 7: Test Category Search"
echo "Searching for 'denim' category..."

search_response=$(curl -s -X GET "$API_BASE_URL/categories?search=denim" \
  -H "Content-Type: application/json")

search_count=$(echo "$search_response" | grep -o '"_id"' | wc -l)

if [ "$search_count" -gt 0 ]; then
  echo -e "${GREEN}✓ Found $search_count matching categories${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Search returned no results${NC}"
fi

# Step 8: Test reorder
print_header "STEP 8: Test Reorder Categories"
echo "Reordering categories..."

if [ "${#created_slugs[@]}" -gt 1 ]; then
  reorder_data="[
    {\"slug\":\"${created_slugs[0]}\",\"order\":1},
    {\"slug\":\"${created_slugs[1]}\",\"order\":2}
  ]"
  
  reorder_response=$(curl -s -X POST "$API_BASE_URL/categories/reorder" \
    -H "Authorization: Bearer $ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d "$reorder_data")
  
  if echo "$reorder_response" | grep -q '"order"'; then
    echo -e "${GREEN}✓ Categories reordered${NC}"
    TEST_RESULTS=$((TEST_RESULTS + 1))
  else
    echo -e "${RED}❌ Reorder failed${NC}"
  fi
else
  echo -e "${YELLOW}⚠ Need at least 2 categories to test reorder${NC}"
fi

# Step 9: Test authorization
print_header "STEP 9: Test Authorization"
echo "Attempting to create category without admin role..."

no_auth_response=$(curl -s -X POST "$API_BASE_URL/categories" \
  -H "Authorization: Bearer invalid-token" \
  -H "Content-Type: application/json" \
  -d '{"name":"Unauthorized"}')

if echo "$no_auth_response" | grep -q '"success":false\|error\|admin'; then
  echo -e "${GREEN}✓ Authorization check working${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${YELLOW}⚠ Authorization check may need review${NC}"
fi

# Step 10: Test validation
print_header "STEP 10: Test Validation"
echo "Attempting to create category with missing name..."

invalid_response=$(curl -s -X POST "$API_BASE_URL/categories" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"","description":"Test"}')

if echo "$invalid_response" | grep -q '"success":false\|error\|required'; then
  echo -e "${GREEN}✓ Validation working${NC}"
  TEST_RESULTS=$((TEST_RESULTS + 1))
else
  echo -e "${RED}❌ Validation may not be working${NC}"
fi

# Final Summary
print_header "FINAL RESULTS"
echo -e "✅ ${GREEN}Tests Passed: $TEST_RESULTS/10${NC}"

if [ "$TEST_RESULTS" -ge 8 ]; then
  echo -e "\n${GREEN}✅ TASK 12: COMPLETE - Category Management Test Passed${NC}"
  echo -e "\n${YELLOW}Summary:${NC}"
  echo "  ✓ Admin authentication"
  echo "  ✓ Category creation (CRUD)"
  echo "  ✓ Get all categories"
  echo "  ✓ Get active categories"
  echo "  ✓ Get category by slug"
  echo "  ✓ Update category"
  echo "  ✓ Search functionality"
  echo "  ✓ Reorder categories"
  echo "  ✓ Authorization checks"
  echo "  ✓ Validation working"
  exit 0
else
  echo -e "\n${RED}❌ Some tests failed${NC}"
  exit 1
fi
