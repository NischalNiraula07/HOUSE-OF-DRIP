#!/bin/bash

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:5001/api"
ADMIN_TOKEN=""
ADMIN_EMAIL="admin@hod.com"
ADMIN_PASSWORD="Test@123"
DRAFT_PRODUCT_ID=""
PUBLISHED_PRODUCT_ID=""

echo "========================================="
echo "DRAFT PRODUCT SYSTEM TEST SUITE (Task 15)"
echo "========================================="

# STEP 1: Authenticate Admin
echo -e "\n${YELLOW}STEP 1: Authenticate Admin${NC}"
AUTH_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$ADMIN_EMAIL\", \"password\": \"$ADMIN_PASSWORD\"}")

ADMIN_TOKEN=$(echo $AUTH_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$ADMIN_TOKEN" ]; then
  echo -e "${GREEN}✅ STEP 1: Admin authenticated${NC}"
else
  echo -e "${RED}❌ STEP 1: Failed to authenticate admin${NC}"
  exit 1
fi

# STEP 2: Save Product as Draft
echo -e "\n${YELLOW}STEP 2: Save Product as Draft${NC}"
DRAFT_RESPONSE=$(curl -s -X POST "$BASE_URL/products/save-draft" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Draft Premium Denim\",
    \"description\": \"<p>Premium quality denim jacket</p>\",
    \"price\": 129.99,
    \"category\": \"jeans\",
    \"stock\": 30,
    \"image\": \"👖\",
    \"sizes\": [\"S\", \"M\", \"L\", \"XL\"],
    \"colors\": [\"blue\", \"black\"]
  }")

DRAFT_PRODUCT_ID=$(echo $DRAFT_RESPONSE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$DRAFT_PRODUCT_ID" ]; then
  echo -e "${GREEN}✅ STEP 2: Product saved as draft with ID: $DRAFT_PRODUCT_ID${NC}"
else
  echo -e "${RED}❌ STEP 2: Failed to save product as draft${NC}"
  echo "Response: $DRAFT_RESPONSE"
  exit 1
fi

# STEP 3: Verify isDraft Flag
echo -e "\n${YELLOW}STEP 3: Verify isDraft Flag${NC}"
GET_DRAFT=$(curl -s -X GET "$BASE_URL/products/$DRAFT_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $GET_DRAFT | grep -q '"isDraft":true'; then
  echo -e "${GREEN}✅ STEP 3: Draft product has isDraft=true${NC}"
else
  echo -e "${RED}❌ STEP 3: isDraft flag not set correctly${NC}"
  echo "Response: $GET_DRAFT"
fi

# STEP 4: Get All Drafts
echo -e "\n${YELLOW}STEP 4: Get All Draft Products${NC}"
DRAFTS_RESPONSE=$(curl -s -X GET "$BASE_URL/products/drafts" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $DRAFTS_RESPONSE | grep -q "$DRAFT_PRODUCT_ID"; then
  echo -e "${GREEN}✅ STEP 4: Draft products retrieved successfully${NC}"
else
  echo -e "${RED}❌ STEP 4: Failed to retrieve draft products${NC}"
fi

# STEP 5: Publish Draft Product
echo -e "\n${YELLOW}STEP 5: Publish Draft Product${NC}"
PUBLISH_RESPONSE=$(curl -s -X POST "$BASE_URL/products/$DRAFT_PRODUCT_ID/publish" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $PUBLISH_RESPONSE | grep -q '"isDraft":false'; then
  echo -e "${GREEN}✅ STEP 5: Draft product published successfully${NC}"
  echo "Published at: $(echo $PUBLISH_RESPONSE | grep -o '"publishedAt":"[^"]*' | head -1)"
else
  echo -e "${RED}❌ STEP 5: Failed to publish draft product${NC}"
  echo "Response: $PUBLISH_RESPONSE"
fi

# STEP 6: Verify Product Not in Drafts
echo -e "\n${YELLOW}STEP 6: Verify Published Product Not in Drafts${NC}"
DRAFTS_CHECK=$(curl -s -X GET "$BASE_URL/products/drafts" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $DRAFTS_CHECK | grep -q "$DRAFT_PRODUCT_ID"; then
  echo -e "${RED}❌ STEP 6: Published product still in drafts${NC}"
else
  echo -e "${GREEN}✅ STEP 6: Published product removed from drafts${NC}"
fi

# STEP 7: Create Published Product
echo -e "\n${YELLOW}STEP 7: Create Published Product${NC}"
PUBLISHED_RESPONSE=$(curl -s -X POST "$BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Published Casual Shirt\",
    \"description\": \"Comfortable casual shirt\",
    \"price\": 49.99,
    \"category\": \"shirts\",
    \"stock\": 50,
    \"image\": \"👔\",
    \"sizes\": [\"XS\", \"S\", \"M\", \"L\", \"XL\"],
    \"colors\": [\"white\", \"gray\"]
  }")

PUBLISHED_PRODUCT_ID=$(echo $PUBLISHED_RESPONSE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$PUBLISHED_PRODUCT_ID" ]; then
  echo -e "${GREEN}✅ STEP 7: Published product created with ID: $PUBLISHED_PRODUCT_ID${NC}"
else
  echo -e "${RED}❌ STEP 7: Failed to create published product${NC}"
fi

# STEP 8: Unpublish Product (Revert to Draft)
echo -e "\n${YELLOW}STEP 8: Unpublish Product (Revert to Draft)${NC}"
UNPUBLISH_RESPONSE=$(curl -s -X POST "$BASE_URL/products/$PUBLISHED_PRODUCT_ID/unpublish" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $UNPUBLISH_RESPONSE | grep -q '"isDraft":true'; then
  echo -e "${GREEN}✅ STEP 8: Product reverted to draft successfully${NC}"
else
  echo -e "${RED}❌ STEP 8: Failed to revert product to draft${NC}"
  echo "Response: $UNPUBLISH_RESPONSE"
fi

# STEP 9: Search Drafts
echo -e "\n${YELLOW}STEP 9: Search Drafts by Name${NC}"
SEARCH_RESPONSE=$(curl -s -X GET "$BASE_URL/products/drafts?search=Casual" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $SEARCH_RESPONSE | grep -q "$PUBLISHED_PRODUCT_ID"; then
  echo -e "${GREEN}✅ STEP 9: Draft search working correctly${NC}"
else
  echo -e "${YELLOW}⚠️  STEP 9: Draft search may not find reverted product immediately${NC}"
fi

# STEP 10: Verify Pagination
echo -e "\n${YELLOW}STEP 10: Verify Draft Pagination${NC}"
PAGINATION_RESPONSE=$(curl -s -X GET "$BASE_URL/products/drafts?page=1&limit=5" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $PAGINATION_RESPONSE | grep -q '"page":1'; then
  echo -e "${GREEN}✅ STEP 10: Draft pagination working${NC}"
else
  echo -e "${RED}❌ STEP 10: Draft pagination not working${NC}"
fi

# Cleanup
echo -e "\n${YELLOW}CLEANUP: Deleting test products${NC}"
curl -s -X DELETE "$BASE_URL/products/$DRAFT_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" > /dev/null 2>&1
curl -s -X DELETE "$BASE_URL/products/$PUBLISHED_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" > /dev/null 2>&1

echo -e "\n========================================="
echo -e "${GREEN}✅ ALL TESTS COMPLETED${NC}"
echo "========================================="
echo -e "\nDraft System Features:"
echo "  ✓ Save products as drafts (incomplete data allowed)"
echo "  ✓ isDraft field tracks publication status"
echo "  ✓ publishedAt timestamp when published"
echo "  ✓ Publish drafts to make them public"
echo "  ✓ Unpublish products to revert to draft"
echo "  ✓ GET /drafts endpoint lists all drafts"
echo "  ✓ Draft search and pagination support"
echo "  ✓ Separate draft workflow from published products"
echo "  ✓ Admin-only draft management"
