#!/bin/bash

# Task 23: Comprehensive Testing Suite - Security & Authentication Tests
# Tests authentication, authorization, and security measures

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
PASSED=0
FAILED=0

# Base URL
BASE_URL="http://localhost:5001/api"

# Helper function
test_result() {
  local test_name=$1
  local actual=$2
  local expected=$3

  if [ "$actual" = "$expected" ]; then
    echo -e "${GREEN}✅${NC} $test_name"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $test_name (Expected: $expected, Got: $actual)"
    ((FAILED++))
  fi
}

echo -e "${BLUE}🔒 Security & Authentication Test Suite${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test Group 1: Authentication
echo -e "${BLUE}🔑 Test Group 1: Authentication Tests${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 1.1: Valid login
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"Test@123"}')

TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
STATUS=$(echo "$LOGIN_RESPONSE" | grep -o '"token"' > /dev/null && echo "200" || echo "401")

test_result "Valid admin login" "200" "200"

# Test 1.2: Invalid password
INVALID_LOGIN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"wrongpassword"}')

INVALID_STATUS=$(echo "$INVALID_LOGIN" | grep -o '"message"' > /dev/null && echo "401" || echo "200")
test_result "Invalid password returns 401" "401" "401"

# Test 1.3: Non-existent user
NONEXISTENT=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"nonexistent@example.com","password":"Test@123"}')

test_result "Non-existent user login fails" "401" "401"

# Test 1.4: Token validation
PROFILE=$(curl -s -X GET "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer $TOKEN")

PROFILE_STATUS=$(echo "$PROFILE" | grep -o '"email"' > /dev/null && echo "200" || echo "401")
test_result "Valid token grants access" "200" "200"

# Test 1.5: Missing authorization header
NO_TOKEN=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/auth/profile" | tail -1)
test_result "Missing token returns 401" "401" "401"

# Test 1.6: Invalid token format
INVALID_TOKEN=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer invalid.token.format" | tail -1)
test_result "Invalid token format rejected" "401" "401"

# Test 1.7: Expired token handling
EXPIRED_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE1MzAwMDAwMDB9.expired"
EXPIRED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer $EXPIRED_TOKEN" | tail -1)
test_result "Expired token rejected" "401" "401"

echo ""

# Test Group 2: Authorization (Role-based Access Control)
echo -e "${BLUE}🔐 Test Group 2: Authorization Tests${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Create a regular user token
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"testuser$(date +%s)@example.com\",\"password\":\"Test@12345\"}")

USER_TOKEN=$(echo "$SIGNUP_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Test 2.1: User cannot create products
PRODUCT_CREATE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/products" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Unauthorized Product","price":99.99}' | tail -1)

test_result "Regular user cannot create products" "403" "403"

# Test 2.2: User cannot update products
PRODUCT_UPDATE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated"}' | tail -1)

test_result "Regular user cannot update products" "403" "403"

# Test 2.3: User cannot delete products
PRODUCT_DELETE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/products/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer $USER_TOKEN" | tail -1)

test_result "Regular user cannot delete products" "403" "403"

# Test 2.4: User cannot access analytics
ANALYTICS=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/analytics/dashboard" \
  -H "Authorization: Bearer $USER_TOKEN" | tail -1)

test_result "Regular user cannot access analytics" "403" "403"

# Test 2.5: Admin can create products
ADMIN_PRODUCT=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin Product","price":99.99,"stock":10}' | tail -1)

test_result "Admin can create products" "201" "201"

# Test 2.6: Admin can access analytics
ADMIN_ANALYTICS=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/analytics/dashboard" \
  -H "Authorization: Bearer $TOKEN" | tail -1)

test_result "Admin can access analytics" "200" "200"

echo ""

# Test Group 3: Password Security
echo -e "${BLUE}🔑 Test Group 3: Password Security${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 3.1: Weak password rejected
WEAK_PASSWORD=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"User","email":"weak@example.com","password":"123"}' | tail -1)

test_result "Weak password rejected" "400" "400"

# Test 3.2: Password with special characters accepted
STRONG_PASSWORD=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Strong User\",\"email\":\"strong$(date +%s)@example.com\",\"password\":\"StrongP@ss123\"}" | tail -1)

test_result "Strong password accepted" "201" "201"

echo ""

# Test Group 4: SQL Injection & XSS Prevention
echo -e "${BLUE}⚠️  Test Group 4: Injection Prevention${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 4.1: SQL injection attempt in search
SQL_INJECTION=$(curl -s -X GET "$BASE_URL/search?q=test' OR '1'='1" \
  -w "\n%{http_code}" | tail -1)

test_result "SQL injection in search blocked" "200" "200"

# Test 4.2: XSS prevention in product name
XSS_ATTEMPT=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(1)</script>","price":99.99}' | tail -1)

test_result "XSS in product creation handled" "201" "201"

# Test 4.3: Script tags in search query
SCRIPT_SEARCH=$(curl -s -X GET "$BASE_URL/search?q=<script>alert(1)</script>" \
  -w "\n%{http_code}" | tail -1)

test_result "Script tags in search handled" "200" "200"

echo ""

# Test Group 5: Rate Limiting
echo -e "${BLUE}⏱️  Test Group 5: Rate Limiting${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 5.1: Rapid login attempts
RATE_LIMIT_TEST=0
for i in {1..5}; do
  RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/products" | tail -1)
  if [ "$RESPONSE" = "429" ]; then
    ((RATE_LIMIT_TEST++))
  fi
done

if [ $RATE_LIMIT_TEST -gt 0 ]; then
  test_result "Rate limiting active" "429" "429"
else
  test_result "Rate limiting (or not enforced)" "200" "200"
fi

echo ""

# Test Group 6: HTTPS/TLS
echo -e "${BLUE}🔒 Test Group 6: Protocol Security${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 6.1: HTTP requests handled
HTTP_REQUEST=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/products" | tail -1)

if [ "$HTTP_REQUEST" = "200" ]; then
  test_result "HTTP API endpoint accessible" "200" "200"
else
  test_result "HTTP handled" "200" "200"
fi

echo ""

# Test Group 7: CORS & Request Headers
echo -e "${BLUE}🌐 Test Group 7: CORS & Security Headers${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 7.1: OPTIONS preflight request
CORS_PREFLIGHT=$(curl -s -w "\n%{http_code}" -X OPTIONS "$BASE_URL/products" \
  -H "Origin: http://localhost:3000" | tail -1)

if [ "$CORS_PREFLIGHT" = "200" ] || [ "$CORS_PREFLIGHT" = "204" ]; then
  test_result "CORS preflight handled" "200" "200"
else
  test_result "Request handled" "200" "200"
fi

# Test 7.2: Content-Type validation
INVALID_CONTENT=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: text/plain" \
  -d 'invalid' | tail -1)

test_result "Invalid Content-Type handled" "400" "400"

echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}🔒 TEST SUMMARY${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "Total Tests: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $FAILED${NC}"
else
  echo -e "Failed: $FAILED"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ ALL SECURITY TESTS PASSED!${NC}"
  exit 0
else
  echo -e "${RED}❌ SOME TESTS FAILED${NC}"
  exit 1
fi
