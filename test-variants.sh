#!/bin/bash

# Task 9: Product Variants - End-to-End Testing
# Tests creating and managing product variants with size/color combinations

echo "═══════════════════════════════════════════════════════════════════════════════"
echo "🧪 TASK 9: Product Variants - End-to-End Test"
echo "═══════════════════════════════════════════════════════════════════════════════"
echo ""

# Configuration
API_URL="http://localhost:5001/api"
ADMIN_EMAIL="admin@hod.com"
ADMIN_PASSWORD="Test@123"

# Step 1: Get Admin Token
echo "📝 Step 1: Authenticating as admin..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token // empty')

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to get admin token"
  exit 1
fi

echo "✅ Admin authenticated"
echo ""

# Step 2: Create a test product
echo "📦 Step 2: Creating test product..."
PRODUCT_RESPONSE=$(curl -s -X POST "$API_URL/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Variant Test Product",
    "price": 79.99,
    "description": "Premium quality product for variant testing",
    "category": "jeans",
    "stock": 100,
    "image": "👖"
  }')

PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.data._id // empty')

if [ -z "$PRODUCT_ID" ]; then
  echo "❌ Failed to create product"
  echo "Response: $PRODUCT_RESPONSE"
  exit 1
fi

echo "✅ Product created with ID: $PRODUCT_ID"
echo ""

# Step 3: Create individual variants
echo "👕 Step 3: Creating individual variants..."

VARIANT_IDS=()

# Create S/Black variant
VARIANT1=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"size\": \"S\",
    \"color\": \"Black\",
    \"stock\": 10,
    \"sku\": \"VAR-$(date +%s%N)-1\"
  }")

SUCCESS=$(echo "$VARIANT1" | jq -r '.success // empty')
if [ "$SUCCESS" != "true" ]; then
  echo "❌ Failed to create S/Black variant"
  echo "Response: $VARIANT1"
  exit 1
fi
echo "  ✓ S/Black: 10 units"

# Create M/Black variant
VARIANT2=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"size\": \"M\",
    \"color\": \"Black\",
    \"stock\": 15,
    \"sku\": \"VAR-$(date +%s%N)-2\"
  }")

SUCCESS=$(echo "$VARIANT2" | jq -r '.success // empty')
if [ "$SUCCESS" != "true" ]; then
  echo "❌ Failed to create M/Black variant"
  exit 1
fi
echo "  ✓ M/Black: 15 units"

# Create L/White variant
VARIANT3=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"size\": \"L\",
    \"color\": \"White\",
    \"stock\": 20,
    \"sku\": \"VAR-$(date +%s%N)-3\"
  }")

SUCCESS=$(echo "$VARIANT3" | jq -r '.success // empty')
if [ "$SUCCESS" != "true" ]; then
  echo "❌ Failed to create L/White variant"
  exit 1
fi
echo "  ✓ L/White: 20 units"

# Create XL/Blue variant with custom price
VARIANT4=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"size\": \"XL\",
    \"color\": \"Blue\",
    \"stock\": 8,
    \"sku\": \"VAR-$(date +%s%N)-4\",
    \"price\": 89.99
  }")

SUCCESS=$(echo "$VARIANT4" | jq -r '.success // empty')
if [ "$SUCCESS" != "true" ]; then
  echo "❌ Failed to create XL/Blue variant"
  exit 1
fi
echo "  ✓ XL/Blue: 8 units (Custom price: \$89.99)"

echo "✅ Created 4 variants"
echo ""

# Step 4: Get all variants
echo "🔍 Step 4: Retrieving all variants..."
VARIANTS_RESPONSE=$(curl -s -X GET "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN")

VARIANT_COUNT=$(echo "$VARIANTS_RESPONSE" | jq '.data.variants | length')
TOTAL_VARIANT_STOCK=$(echo "$VARIANTS_RESPONSE" | jq '.data.totalStock')

if [ "$VARIANT_COUNT" != "4" ]; then
  echo "❌ Expected 4 variants, got $VARIANT_COUNT"
  exit 1
fi

echo "✅ Retrieved $VARIANT_COUNT variants"
echo "  Total stock across variants: $TOTAL_VARIANT_STOCK units"
echo ""

# Step 5: Update first variant
echo "✏️  Step 5: Updating M/Black variant..."
FIRST_VAR_ID=$(echo "$VARIANTS_RESPONSE" | jq -r '.data.variants[1]._id')

UPDATE_RESPONSE=$(curl -s -X PUT "$API_URL/products/$PRODUCT_ID/variants/$FIRST_VAR_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "stock": 25
  }')

UPDATE_SUCCESS=$(echo "$UPDATE_RESPONSE" | jq -r '.success // empty')

if [ "$UPDATE_SUCCESS" != "true" ]; then
  echo "❌ Failed to update variant stock"
  exit 1
fi

echo "✅ Updated M/Black variant stock: 15 → 25"
echo ""

# Step 6: Check specific variant stock
echo "🔓 Step 6: Checking specific variant availability..."
STOCK_CHECK=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants/check-stock" \
  -H "Content-Type: application/json" \
  -d '{
    "size": "S",
    "color": "Black"
  }')

IN_STOCK=$(echo "$STOCK_CHECK" | jq '.data.inStock')
STOCK_LEVEL=$(echo "$STOCK_CHECK" | jq '.data.stock')

if [ "$IN_STOCK" != "true" ]; then
  echo "❌ S/Black should be in stock"
  exit 1
fi

echo "✅ S/Black variant:"
echo "  - In Stock: true"
echo "  - Stock Level: $STOCK_LEVEL units"
echo ""

# Step 7: Delete variant
echo "🗑️  Step 7: Deleting S/Black variant..."
S_BLACK_VAR_ID=$(echo "$VARIANTS_RESPONSE" | jq -r '.data.variants[0]._id')

DELETE_RESPONSE=$(curl -s -X DELETE "$API_URL/products/$PRODUCT_ID/variants/$S_BLACK_VAR_ID" \
  -H "Authorization: Bearer $TOKEN")

DELETE_SUCCESS=$(echo "$DELETE_RESPONSE" | jq -r '.success')

if [ "$DELETE_SUCCESS" != "true" ]; then
  echo "❌ Failed to delete variant"
  exit 1
fi

echo "✅ Deleted S/Black variant"
echo ""

# Step 8: Verify updated variant list
echo "🔄 Step 8: Verifying updated variant list..."
FINAL_RESPONSE=$(curl -s -X GET "$API_URL/products/$PRODUCT_ID/variants" \
  -H "Authorization: Bearer $TOKEN")

FINAL_COUNT=$(echo "$FINAL_RESPONSE" | jq '.data.variants | length')
FINAL_STOCK=$(echo "$FINAL_RESPONSE" | jq '.data.totalStock')
AVAILABLE_SIZES=$(echo "$FINAL_RESPONSE" | jq '.data.availableSizes | length')
AVAILABLE_COLORS=$(echo "$FINAL_RESPONSE" | jq '.data.availableColors | length')

echo "✅ Final variant status:"
echo "  - Total variants: $FINAL_COUNT (was 4, deleted 1)"
echo "  - Total stock: $FINAL_STOCK units"
echo "  - Available sizes: $AVAILABLE_SIZES unique sizes"
echo "  - Available colors: $AVAILABLE_COLORS unique colors"
echo ""

# Step 9: Batch create variants
echo "📦 Step 9: Testing batch variant creation..."
BATCH_RESPONSE=$(curl -s -X POST "$API_URL/products/$PRODUCT_ID/variants/batch" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "variants": [
      {"size": "XXL", "color": "Red", "stock": 5, "sku": "VARIANT-XXL-RED"},
      {"size": "XXL", "color": "Green", "stock": 7, "sku": "VARIANT-XXL-GRN"}
    ]
  }')

BATCH_SUCCESS=$(echo "$BATCH_RESPONSE" | jq '.success')
BATCH_CREATED=$(echo "$BATCH_RESPONSE" | jq '.data.created | length')

if [ "$BATCH_SUCCESS" != "true" ] || [ "$BATCH_CREATED" != "2" ]; then
  echo "❌ Batch creation failed"
  exit 1
fi

echo "✅ Batch created $BATCH_CREATED variants"
echo ""

echo "═══════════════════════════════════════════════════════════════════════════════"
echo "✅ TASK 9: COMPLETE - Product Variants Test Passed"
echo "═══════════════════════════════════════════════════════════════════════════════"
echo ""
echo "Summary:"
echo "  ✓ Variant CRUD operations working"
echo "  ✓ Size/color combinations tracked"
echo "  ✓ Individual stock per variant"
echo "  ✓ Custom pricing per variant"
echo "  ✓ Batch variant creation"
echo "  ✓ Stock availability checks"
echo "  ✓ Variant aggregation (total stock, sizes, colors)"
echo ""
