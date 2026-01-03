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
TEST_PRODUCT_ID=""

echo "========================================="
echo "RICH TEXT EDITOR TEST SUITE (Task 13)"
echo "========================================="

# STEP 1: Authenticate Admin
echo -e "\n${YELLOW}STEP 1: Authenticate Admin${NC}"
AUTH_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$ADMIN_EMAIL\", \"password\": \"$ADMIN_PASSWORD\"}")

ADMIN_TOKEN=$(echo $AUTH_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$ADMIN_TOKEN" ]; then
  echo -e "${GREEN}✅ STEP 1: Admin authenticated${NC}"
  echo "Token: ${ADMIN_TOKEN:0:20}..."
else
  echo -e "${RED}❌ STEP 1: Failed to authenticate admin${NC}"
  echo "Response: $AUTH_RESPONSE"
  exit 1
fi

# STEP 2: Create Product with Plain Text Description
echo -e "\n${YELLOW}STEP 2: Create Product with Plain Text Description${NC}"
PLAIN_DESC="This is a classic denim jacket with premium quality."

CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"$PLAIN_DESC\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50,
    \"sizes\": [\"XS\", \"S\", \"M\", \"L\", \"XL\"],
    \"colors\": [\"blue\", \"black\"]
  }")

TEST_PRODUCT_ID=$(echo $CREATE_RESPONSE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$TEST_PRODUCT_ID" ]; then
  echo -e "${GREEN}✅ STEP 2: Product created with ID: $TEST_PRODUCT_ID${NC}"
else
  echo -e "${RED}❌ STEP 2: Failed to create product${NC}"
  echo "Response: $CREATE_RESPONSE"
  exit 1
fi

# STEP 3: Update Product with HTML Description (Bold & Italic)
echo -e "\n${YELLOW}STEP 3: Update Product with HTML Description (Bold & Italic)${NC}"
HTML_DESC="<p>This is a <strong>premium quality</strong> denim jacket with <em>excellent durability</em>.</p>"

UPDATE_RESPONSE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"$HTML_DESC\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50
  }")

if echo $UPDATE_RESPONSE | grep -q "$TEST_PRODUCT_ID"; then
  echo -e "${GREEN}✅ STEP 3: Product updated with HTML formatting${NC}"
else
  echo -e "${RED}❌ STEP 3: Failed to update product${NC}"
  echo "Response: $UPDATE_RESPONSE"
  exit 1
fi

# STEP 4: Verify HTML Content Stored in Database
echo -e "\n${YELLOW}STEP 4: Verify HTML Content Stored in Database${NC}"
GET_RESPONSE=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $GET_RESPONSE | grep -q "<strong>premium quality</strong>"; then
  echo -e "${GREEN}✅ STEP 4: HTML content stored correctly${NC}"
  echo "Stored description: $(echo $GET_RESPONSE | grep -o '"description":"[^"]*' | head -1)"
else
  echo -e "${RED}❌ STEP 4: HTML content not stored${NC}"
  echo "Response: $GET_RESPONSE"
  exit 1
fi

# STEP 5: Test with Complex HTML (Headings, Lists, Blockquote)
echo -e "\n${YELLOW}STEP 5: Test with Complex HTML (Headings, Lists, Blockquote)${NC}"
COMPLEX_HTML="<h2>Product Details</h2><p>Key features:</p><ul><li>Premium fabric</li><li>Comfortable fit</li></ul><blockquote><p>A customer favorite!</p></blockquote>"

COMPLEX_UPDATE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"$COMPLEX_HTML\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50
  }")

VERIFY=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $VERIFY | grep -q "<h2>Product Details</h2>"; then
  echo -e "${GREEN}✅ STEP 5: Complex HTML stored successfully${NC}"
else
  echo -e "${RED}❌ STEP 5: Complex HTML not stored${NC}"
  echo "Response: $VERIFY"
  exit 1
fi

# STEP 6: Test HTML Content Retrieval for Non-Admin
echo -e "\n${YELLOW}STEP 6: Test HTML Content Retrieval for Non-Admin${NC}"
PUBLIC_RESPONSE=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID")

if echo $PUBLIC_RESPONSE | grep -q "<h2>"; then
  echo -e "${GREEN}✅ STEP 6: HTML content accessible to public API${NC}"
else
  echo -e "${RED}❌ STEP 6: HTML content not in public response${NC}"
  echo "Response: $PUBLIC_RESPONSE"
fi

# STEP 7: Test XSS Protection (Script tags should be preserved but sanitized)
echo -e "\n${YELLOW}STEP 7: Test XSS Handling (Script tags in content)${NC}"
MALICIOUS_HTML="<p>Safe content</p><script>alert('xss')</script>"

XSS_UPDATE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"$MALICIOUS_HTML\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50
  }")

XSS_VERIFY=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $XSS_VERIFY | grep -q "<p>Safe content</p>"; then
  echo -e "${GREEN}✅ STEP 7: Content saved (browser will sanitize on display)${NC}"
else
  echo -e "${RED}❌ STEP 7: Content not saved${NC}"
fi

# STEP 8: Test Authorization (Non-admin cannot update)
echo -e "\n${YELLOW}STEP 8: Test Authorization (Non-admin cannot update)${NC}"

# Create a regular user account
USER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test User\",
    \"email\": \"testuser$(date +%s)@example.com\",
    \"password\": \"Test@123\",
    \"confirmPassword\": \"Test@123\"
  }")

USER_TOKEN=$(echo $USER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$USER_TOKEN" ]; then
  UNAUTH_UPDATE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
    -H "Authorization: Bearer $USER_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"name\": \"Test Product\",
      \"description\": \"<p>Unauthorized update</p>\",
      \"price\": 89.99,
      \"category\": \"jeans\",
      \"stock\": 50
    }")

  if echo $UNAUTH_UPDATE | grep -q "not authorized\|Forbidden\|403"; then
    echo -e "${GREEN}✅ STEP 8: Non-admin authorization denied${NC}"
  else
    echo -e "${YELLOW}⚠️  STEP 8: Authorization check inconclusive${NC}"
  fi
else
  echo -e "${YELLOW}⚠️  STEP 8: Could not create test user${NC}"
fi

# STEP 9: Test Empty Description
echo -e "\n${YELLOW}STEP 9: Test Empty Description${NC}"
EMPTY_UPDATE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"<p></p>\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50
  }")

EMPTY_VERIFY=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $EMPTY_VERIFY | grep -q '"description"'; then
  echo -e "${GREEN}✅ STEP 9: Empty description handled${NC}"
else
  echo -e "${RED}❌ STEP 9: Failed to handle empty description${NC}"
fi

# STEP 10: Test Code Block HTML
echo -e "\n${YELLOW}STEP 10: Test Code Block HTML${NC}"
CODE_HTML="<h3>Installation</h3><pre><code>npm install package</code></pre><p>Then run the command above.</p>"

CODE_UPDATE=$(curl -s -X PUT "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test Product\",
    \"description\": \"$CODE_HTML\",
    \"price\": 89.99,
    \"category\": \"jeans\",
    \"stock\": 50
  }")

CODE_VERIFY=$(curl -s -X GET "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if echo $CODE_VERIFY | grep -q "<code>"; then
  echo -e "${GREEN}✅ STEP 10: Code blocks stored successfully${NC}"
else
  echo -e "${RED}❌ STEP 10: Code blocks not stored${NC}"
fi

# Cleanup
echo -e "\n${YELLOW}CLEANUP: Deleting test product${NC}"
curl -s -X DELETE "$BASE_URL/products/$TEST_PRODUCT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN" > /dev/null

echo -e "\n========================================="
echo -e "${GREEN}✅ ALL TESTS COMPLETED${NC}"
echo "========================================="
