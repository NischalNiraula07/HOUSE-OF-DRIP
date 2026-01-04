#!/bin/bash

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
total_tests=0
passed_tests=0
failed_tests=0

# Test results
declare -a test_results

# Admin token (requires valid credentials)
ADMIN_EMAIL="admin@hod.com"
ADMIN_PASSWORD="Test@123"

echo "🧪 Starting Analytics Task 19 Test Suite"
echo "======================================="
echo ""

# Get admin token
get_admin_token() {
  curl -s -X POST http://localhost:5001/api/auth/login \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" | grep -o '"token":"[^"]*' | cut -d'"' -f4
}

# Helper function to run tests
run_test() {
  local test_num=$1
  local test_name=$2
  local test_command=$3
  local expected_response=$4

  total_tests=$((total_tests + 1))
  echo -n "Test $test_num: $test_name ... "

  result=$(eval "$test_command" 2>&1)

  if echo "$result" | grep -q "$expected_response"; then
    echo -e "${GREEN}✅ PASSED${NC}"
    passed_tests=$((passed_tests + 1))
    test_results+=("Test $test_num: $test_name - ✅ PASSED")
  else
    echo -e "${RED}❌ FAILED${NC}"
    failed_tests=$((failed_tests + 1))
    test_results+=("Test $test_num: $test_name - ❌ FAILED")
    echo "  Expected: $expected_response"
    echo "  Got: $(echo $result | head -c 100)..."
  fi
}

echo "🔑 Getting admin token..."
ADMIN_TOKEN=$(get_admin_token)

if [ -z "$ADMIN_TOKEN" ]; then
  echo -e "${RED}❌ Failed to get admin token. Make sure server is running and credentials are correct.${NC}"
  exit 1
fi

echo "✅ Admin token obtained"
echo ""

# Test Group 1: Analytics Model
echo "📦 Test Group 1: Analytics Model and Schema"
echo "============================================"

run_test 1 "Analytics model file exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/models/Analytics.js && echo 'exists'" \
  "exists"

run_test 2 "Analytics model exports correctly" \
  "grep -q \"module.exports = mongoose.model('Analytics'\" /Users/nischalniraula188gmail.com/hod_website/backend/models/Analytics.js && echo 'valid'" \
  "valid"

run_test 3 "Analytics schema has eventType field" \
  "grep -q \"eventType.*enum.*product_view\" /Users/nischalniraula188gmail.com/hod_website/backend/models/Analytics.js && echo 'valid'" \
  "valid"

run_test 4 "Analytics schema has timestamp field" \
  "grep -q \"timestamp.*Date\" /Users/nischalniraula188gmail.com/hod_website/backend/models/Analytics.js && echo 'valid'" \
  "valid"

echo ""

# Test Group 2: Analytics Routes
echo "🛣️ Test Group 2: Analytics Routes and API"
echo "=========================================="

run_test 5 "Analytics routes file exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/routes/analytics.js && echo 'exists'" \
  "exists"

run_test 6 "Analytics routes imported in server.js" \
  "grep -q \"require.*analytics\" /Users/nischalniraula188gmail.com/hod_website/backend/server.js && echo 'valid'" \
  "valid"

run_test 7 "Analytics endpoint registered in server.js" \
  "grep -q \"/api/analytics\" /Users/nischalniraula188gmail.com/hod_website/backend/server.js && echo 'valid'" \
  "valid"

echo ""

# Test Group 3: Track Event Endpoint
echo "📊 Test Group 3: Track Event Endpoint"
echo "===================================="

run_test 8 "Track event - product_view" \
  "curl -s -X POST http://localhost:5001/api/analytics/track \
    -H 'Content-Type: application/json' \
    -d '{\"eventType\":\"product_view\",\"page\":\"/product/123\",\"duration\":1000}'" \
  "success"

run_test 9 "Track event - purchase" \
  "curl -s -X POST http://localhost:5001/api/analytics/track \
    -H 'Content-Type: application/json' \
    -d '{\"eventType\":\"product_purchase\",\"duration\":2000}'" \
  "success"

run_test 10 "Track event with invalid type should fail" \
  "curl -s -X POST http://localhost:5001/api/analytics/track \
    -H 'Content-Type: application/json' \
    -d '{\"eventType\":\"invalid_type\"}'" \
  "Invalid event type"

echo ""

# Test Group 4: Dashboard Stats Endpoint (Admin)
echo "📈 Test Group 4: Dashboard Statistics"
echo "===================================="

run_test 11 "Get dashboard stats with admin token" \
  "curl -s -X GET http://localhost:5001/api/analytics/dashboard \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "success"

run_test 12 "Dashboard stats includes summary object" \
  "curl -s -X GET http://localhost:5001/api/analytics/dashboard \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "summary"

run_test 13 "Dashboard stats includes totalEvents metric" \
  "curl -s -X GET http://localhost:5001/api/analytics/dashboard \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "totalEvents"

run_test 14 "Dashboard stats includes conversion rate" \
  "curl -s -X GET http://localhost:5001/api/analytics/dashboard \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "purchaseConversion"

echo ""

# Test Group 5: Events by Type Endpoint
echo "🎯 Test Group 5: Get Events by Type"
echo "==================================="

run_test 15 "Get product_view events" \
  "curl -s -X GET 'http://localhost:5001/api/analytics/events/product_view?days=30&limit=10' \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "success"

run_test 16 "Events endpoint returns pagination" \
  "curl -s -X GET 'http://localhost:5001/api/analytics/events/product_view?limit=5' \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "pagination"

echo ""

# Test Group 6: Search Analytics
echo "🔍 Test Group 6: Search Analytics"
echo "=================================="

run_test 17 "Get top searches" \
  "curl -s -X GET 'http://localhost:5001/api/analytics/search?days=30&limit=10' \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "success"

run_test 18 "Top searches returns topSearches array" \
  "curl -s -X GET 'http://localhost:5001/api/analytics/search' \
    -H 'Authorization: Bearer $ADMIN_TOKEN'" \
  "topSearches"

echo ""

# Test Group 7: Analytics Dashboard Component
echo "⚛️ Test Group 7: Analytics Dashboard Component"
echo "==========================================="

run_test 19 "Analytics component file exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/src/pages/AdminAnalytics.jsx && echo 'exists'" \
  "exists"

run_test 20 "Analytics component has overview tab" \
  "grep -q \"activeTab === 'overview'\" /Users/nischalniraula188gmail.com/hod_website/src/pages/AdminAnalytics.jsx && echo 'valid'" \
  "valid"

echo ""

# Test Group 8: AdminSidebar Integration
echo "🧭 Test Group 8: AdminSidebar Integration"
echo "========================================"

run_test 21 "AdminSidebar includes analytics link" \
  "grep -q \"admin/analytics\" /Users/nischalniraula188gmail.com/hod_website/src/components/AdminSidebar.jsx && echo 'valid'" \
  "valid"

run_test 22 "Analytics link has analytics icon" \
  "grep -q \"Analytics.*📈\" /Users/nischalniraula188gmail.com/hod_website/src/components/AdminSidebar.jsx && echo 'valid'" \
  "valid"

echo ""

# Test Group 9: App.jsx Route Integration
echo "🗺️ Test Group 9: App.jsx Route Integration"
echo "=========================================="

run_test 23 "App.jsx imports AdminAnalytics" \
  "grep -q \"import.*AdminAnalytics\" /Users/nischalniraula188gmail.com/hod_website/src/App.jsx && echo 'valid'" \
  "valid"

run_test 24 "App.jsx has analytics route" \
  "grep -q \"admin/analytics\" /Users/nischalniraula188gmail.com/hod_website/src/App.jsx && echo 'valid'" \
  "valid"

echo ""

# Test Group 10: Authorization and Security
echo "🔒 Test Group 10: Authorization and Security"
echo "==========================================="

run_test 25 "Dashboard endpoint requires authentication" \
  "curl -s -X GET http://localhost:5001/api/analytics/dashboard | grep -i 'error\\|unauthorized'" \
  "unauthorized\\|error"

run_test 26 "Events endpoint requires authentication" \
  "curl -s -X GET http://localhost:5001/api/analytics/events/product_view | grep -i 'error\\|unauthorized'" \
  "unauthorized\\|error"

echo ""

# Summary
echo "======================================="
echo "📊 Test Summary"
echo "======================================="
echo -e "Total Tests: ${YELLOW}$total_tests${NC}"
echo -e "Passed: ${GREEN}$passed_tests${NC}"
echo -e "Failed: ${RED}$failed_tests${NC}"

if [ $failed_tests -eq 0 ]; then
  echo -e "\n${GREEN}✅ All tests passed!${NC}"
  exit 0
else
  echo -e "\n${RED}❌ Some tests failed${NC}"
  echo ""
  echo "Failed Tests:"
  for result in "${test_results[@]}"; do
    if [[ $result == *"FAILED"* ]]; then
      echo "  - $result"
    fi
  done
  exit 1
fi
