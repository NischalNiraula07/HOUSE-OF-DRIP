#!/bin/bash

# Task 23: Comprehensive Testing Suite - Performance & Load Tests
# Tests response times, concurrent requests, and system performance

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
ORANGE='\033[0;33m'
NC='\033[0m' # No Color

# Test counters
PASSED=0
FAILED=0
WARNING=0

# Base URL
BASE_URL="http://localhost:5001/api"

# Helper function
test_result() {
  local test_name=$1
  local actual=$2
  local expected=$3
  local warning_threshold=$4

  if [ -z "$warning_threshold" ]; then
    warning_threshold=0
  fi

  # Extract numeric value from actual if it contains time unit
  local numeric_value=$(echo "$actual" | grep -o '^[0-9]*')

  if [ "$actual" = "$expected" ] || [ "$numeric_value" -le "$expected" ]; then
    if [ ! -z "$warning_threshold" ] && [ "$numeric_value" -gt "$warning_threshold" ]; then
      echo -e "${ORANGE}⚠️ ${NC} $test_name (${actual}ms - above warning threshold ${warning_threshold}ms)"
      ((WARNING++))
    else
      echo -e "${GREEN}✅${NC} $test_name (${actual}ms)"
      ((PASSED++))
    fi
  else
    echo -e "${RED}❌${NC} $test_name (Expected: ${expected}ms, Got: ${actual}ms)"
    ((FAILED++))
  fi
}

echo -e "${BLUE}⚡ Performance & Load Test Suite${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test Group 1: Response Times
echo -e "${BLUE}⏱️  Test Group 1: Response Time Tests${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 1.1: Get products list response time
PRODUCTS_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products" | tail -1 | awk '{print int($1 * 1000)}')
test_result "GET /products response time" "$PRODUCTS_TIME" "5000" "1000"

# Test 1.2: Get single product response time
PRODUCT_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products/507f1f77bcf86cd799439011" | tail -1 | awk '{print int($1 * 1000)}')
test_result "GET /products/:id response time" "$PRODUCT_TIME" "5000" "500"

# Test 1.3: Search response time
SEARCH_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/search?q=jeans" | tail -1 | awk '{print int($1 * 1000)}')
test_result "GET /search response time" "$SEARCH_TIME" "5000" "1000"

# Test 1.4: Login response time
LOGIN_TIME=$(curl -s -w "%{time_total}\n" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"Test@123"}' | tail -1 | awk '{print int($1 * 1000)}')
test_result "POST /auth/login response time" "$LOGIN_TIME" "3000" "500"

# Test 1.5: Analytics dashboard response time
TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"Test@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

ANALYTICS_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/analytics/dashboard" \
  -H "Authorization: Bearer $TOKEN" | tail -1 | awk '{print int($1 * 1000)}')
test_result "GET /analytics/dashboard response time" "$ANALYTICS_TIME" "5000" "2000"

echo ""

# Test Group 2: Concurrent Requests
echo -e "${BLUE}🔄 Test Group 2: Concurrent Request Handling${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 2.1: 10 concurrent requests to products endpoint
echo "Running 10 concurrent requests..."
CONCURRENT_RESULTS=$(
  for i in {1..10}; do
    curl -s -w "%{http_code}\n" -X GET "$BASE_URL/products" &
  done | wait
)

SUCCESS_COUNT=$(echo "$CONCURRENT_RESULTS" | grep -c "200")

if [ "$SUCCESS_COUNT" -ge 9 ]; then
  echo -e "${GREEN}✅${NC} 10 concurrent GET requests (${SUCCESS_COUNT}/10 successful)"
  ((PASSED++))
else
  echo -e "${RED}❌${NC} 10 concurrent GET requests (${SUCCESS_COUNT}/10 successful)"
  ((FAILED++))
fi

# Test 2.2: Concurrent requests with different endpoints
echo "Running concurrent requests to multiple endpoints..."
MULTI_ENDPOINT=$(
  {
    curl -s -w "products:%{http_code}\n" -X GET "$BASE_URL/products" &
    curl -s -w "search:%{http_code}\n" -X GET "$BASE_URL/search?q=test" &
    curl -s -w "login:%{http_code}\n" -X POST "$BASE_URL/auth/login" \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@hod.com","password":"Test@123"}' &
  } | wait
)

MULTI_SUCCESS=$(echo "$MULTI_ENDPOINT" | grep -c "200")

if [ "$MULTI_SUCCESS" -ge 2 ]; then
  echo -e "${GREEN}✅${NC} Concurrent multi-endpoint requests (${MULTI_SUCCESS}/3 successful)"
  ((PASSED++))
else
  echo -e "${RED}❌${NC} Concurrent multi-endpoint requests"
  ((FAILED++))
fi

echo ""

# Test Group 3: Pagination & Large Datasets
echo -e "${BLUE}📊 Test Group 3: Large Dataset Handling${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 3.1: Large page size
LARGE_PAGE=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?page=1&limit=100" | tail -1 | awk '{print int($1 * 1000)}')
test_result "GET /products with limit=100 response time" "$LARGE_PAGE" "10000" "3000"

# Test 3.2: Multiple page requests
PAGES_TIME=0
for page in {1..5}; do
  PAGE_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?page=$page&limit=20" | tail -1 | awk '{print int($1 * 1000)}')
  PAGES_TIME=$((PAGES_TIME + PAGE_TIME))
done

PAGES_AVG=$((PAGES_TIME / 5))
test_result "Average response time for 5 paginated requests" "$PAGES_AVG" "5000" "1500"

echo ""

# Test Group 4: Error Handling Under Load
echo -e "${BLUE}⚠️  Test Group 4: Error Handling Performance${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 4.1: Invalid request handling
INVALID_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products/invalid-id" | tail -1 | awk '{print int($1 * 1000)}')
test_result "Invalid request error response time" "$INVALID_TIME" "2000" "500"

# Test 4.2: Missing parameter handling
MISSING_PARAM=$(curl -s -w "%{time_total}\n" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{}' | tail -1 | awk '{print int($1 * 1000)}')
test_result "Missing parameter error response time" "$MISSING_PARAM" "2000" "300"

echo ""

# Test Group 5: Database Query Performance
echo -e "${BLUE}🗄️  Test Group 5: Database Performance${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 5.1: Complex filter query
FILTER_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?category=jeans&minPrice=50&maxPrice=200&page=1&limit=20" | tail -1 | awk '{print int($1 * 1000)}')
test_result "Complex filter query response time" "$FILTER_TIME" "5000" "1500"

# Test 5.2: Sorting performance
SORT_TIME=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?sortBy=price&order=asc" | tail -1 | awk '{print int($1 * 1000)}')
test_result "Sorted query response time" "$SORT_TIME" "5000" "1500"

echo ""

# Test Group 6: Caching Efficiency
echo -e "${BLUE}💾 Test Group 6: Caching Performance${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 6.1: First request (no cache)
FIRST_REQUEST=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?page=1" | tail -1 | awk '{print int($1 * 1000)}')

# Test 6.2: Second request (potentially cached)
sleep 1
SECOND_REQUEST=$(curl -s -w "%{time_total}\n" -X GET "$BASE_URL/products?page=1" | tail -1 | awk '{print int($1 * 1000)}')

if [ "$SECOND_REQUEST" -lt "$FIRST_REQUEST" ]; then
  echo -e "${GREEN}✅${NC} Caching appears effective (First: ${FIRST_REQUEST}ms, Second: ${SECOND_REQUEST}ms)"
  ((PASSED++))
else
  echo -e "${ORANGE}⚠️ ${NC} Caching may not be enabled (First: ${FIRST_REQUEST}ms, Second: ${SECOND_REQUEST}ms)"
  ((WARNING++))
fi

echo ""

# Test Group 7: Memory & Resource Usage
echo -e "${BLUE}🔍 Test Group 7: Resource Monitoring${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 7.1: Server is responsive
HEALTH=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/products" | tail -1)

if [ "$HEALTH" = "200" ]; then
  echo -e "${GREEN}✅${NC} Server is responsive"
  ((PASSED++))
else
  echo -e "${RED}❌${NC} Server not responding normally"
  ((FAILED++))
fi

# Test 7.2: No obvious memory leaks (multiple requests)
MEMORY_TEST_COUNT=0
for i in {1..20}; do
  RESPONSE=$(curl -s -w "%{http_code}" -X GET "$BASE_URL/products")
  if echo "$RESPONSE" | grep -q "200"; then
    ((MEMORY_TEST_COUNT++))
  fi
done

if [ "$MEMORY_TEST_COUNT" -ge 18 ]; then
  echo -e "${GREEN}✅${NC} Server stable after 20 sequential requests (${MEMORY_TEST_COUNT}/20 successful)"
  ((PASSED++))
else
  echo -e "${RED}❌${NC} Server stability issues (${MEMORY_TEST_COUNT}/20 successful)"
  ((FAILED++))
fi

echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}⚡ TEST SUMMARY${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "Total Tests: $((PASSED + FAILED + WARNING))"
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $WARNING -gt 0 ]; then
  echo -e "${ORANGE}Warnings: $WARNING${NC}"
fi
if [ $FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $FAILED${NC}"
else
  echo -e "Failed: $FAILED"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ PERFORMANCE TESTS PASSED!${NC}"
  exit 0
else
  echo -e "${RED}❌ SOME TESTS FAILED${NC}"
  exit 1
fi
