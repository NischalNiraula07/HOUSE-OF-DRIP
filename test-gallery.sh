#!/bin/bash

# Task 8: Product Gallery - End-to-End Testing
# Tests creating a product with multiple gallery images

echo "═══════════════════════════════════════════════════════════════════════════════"
echo "🧪 TASK 8: Product Gallery - End-to-End Test"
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
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Admin authenticated"
echo ""

# Step 2: Create test images
echo "🖼️  Step 2: Creating test images..."
mkdir -p /tmp/test_images

# Create three simple PNG test images (1x1 pixel each)
for i in 1 2 3; do
  printf '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\r\r\xa2\x00\x00\x00\x00IEND\xaeB`\x82' > "/tmp/test_images/test_image_$i.png"
done

echo "✅ Created 3 test images"
echo ""

# Step 3: Upload gallery images
echo "📤 Step 3: Uploading gallery images..."
UPLOAD_RESPONSE=$(curl -s -X POST "$API_URL/upload/images" \
  -H "Authorization: Bearer $TOKEN" \
  -F "images=@/tmp/test_images/test_image_1.png" \
  -F "images=@/tmp/test_images/test_image_2.png" \
  -F "images=@/tmp/test_images/test_image_3.png")

echo "Upload Response: $UPLOAD_RESPONSE"

# Extract image URLs
IMAGE_URLS=$(echo "$UPLOAD_RESPONSE" | jq -r '.data.images[].url' 2>/dev/null)

if [ -z "$IMAGE_URLS" ]; then
  echo "❌ Failed to upload images"
  exit 1
fi

echo "✅ Images uploaded"
IMAGE_ARRAY=$(echo "$UPLOAD_RESPONSE" | jq '.data.images[].url')
echo ""

# Step 4: Create product with gallery
echo "📦 Step 4: Creating product with gallery..."

PRODUCT_RESPONSE=$(curl -s -X POST "$API_URL/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Gallery Test Product\",
    \"price\": 99.99,
    \"description\": \"Test product with gallery images\",
    \"category\": \"jeans\",
    \"stock\": 50,
    \"image\": \"👕\",
    \"gallery\": $(echo "$IMAGE_ARRAY" | jq -s '.')
  }")

PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.data._id // empty')

if [ -z "$PRODUCT_ID" ]; then
  echo "❌ Failed to create product"
  echo "Response: $PRODUCT_RESPONSE"
  exit 1
fi

echo "✅ Product created with ID: $PRODUCT_ID"
echo ""

# Step 5: Verify product gallery
echo "🔍 Step 5: Verifying product gallery..."
VERIFY_RESPONSE=$(curl -s -X GET "$API_URL/products/$PRODUCT_ID")

GALLERY_COUNT=$(echo "$VERIFY_RESPONSE" | jq '.data.gallery | length')

if [ "$GALLERY_COUNT" != "3" ]; then
  echo "❌ Gallery verification failed. Expected 3 images, got $GALLERY_COUNT"
  echo "Response: $VERIFY_RESPONSE"
  exit 1
fi

echo "✅ Gallery verification passed - $GALLERY_COUNT images stored"
echo ""

# Step 6: Test image serving
echo "🌐 Step 6: Verifying image serving..."
FIRST_IMAGE=$(echo "$VERIFY_RESPONSE" | jq -r '.data.gallery[0]')
echo "Testing image: $FIRST_IMAGE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:5001$FIRST_IMAGE")

if [ "$HTTP_CODE" != "200" ]; then
  echo "❌ Image serving failed with HTTP $HTTP_CODE"
  exit 1
fi

echo "✅ Image serving verified (HTTP $HTTP_CODE)"
echo ""

# Step 7: Update product gallery
echo "📝 Step 7: Testing gallery update..."
UPDATE_RESPONSE=$(curl -s -X PUT "$API_URL/products/$PRODUCT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Updated Gallery Product\",
    \"price\": 99.99,
    \"description\": \"Updated description\",
    \"category\": \"jeans\",
    \"stock\": 50,
    \"image\": \"👕\",
    \"gallery\": $(echo "$IMAGE_ARRAY" | jq -s '.')
  }")

UPDATE_ID=$(echo "$UPDATE_RESPONSE" | jq -r '.data._id // empty')

if [ -z "$UPDATE_ID" ]; then
  echo "❌ Failed to update product"
  echo "Response: $UPDATE_RESPONSE"
  exit 1
fi

echo "✅ Product updated successfully"
echo ""

# Step 8: Delete product
echo "🗑️  Step 8: Testing product deletion..."
DELETE_RESPONSE=$(curl -s -X DELETE "$API_URL/products/$PRODUCT_ID" \
  -H "Authorization: Bearer $TOKEN")

DELETE_MSG=$(echo "$DELETE_RESPONSE" | jq -r '.message // empty')

if [ -z "$DELETE_MSG" ]; then
  echo "❌ Failed to delete product"
  echo "Response: $DELETE_RESPONSE"
  exit 1
fi

echo "✅ Product deleted successfully"
echo ""

# Cleanup
rm -rf /tmp/test_images

echo "═══════════════════════════════════════════════════════════════════════════════"
echo "✅ TASK 8: COMPLETE - Product Gallery Test Passed"
echo "═══════════════════════════════════════════════════════════════════════════════"
echo ""
echo "Summary:"
echo "  ✓ Admin authentication working"
echo "  ✓ Image upload (batch) working"
echo "  ✓ Product creation with gallery working"
echo "  ✓ Gallery data persistence verified"
echo "  ✓ Image serving verified"
echo "  ✓ Product update with gallery working"
echo "  ✓ Product deletion working"
echo ""
