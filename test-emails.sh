#!/bin/bash

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Counters
total_tests=0
passed_tests=0
failed_tests=0

echo "🧪 Starting Email Notifications Task 20 Test Suite"
echo "=================================================="
echo ""

# Get admin token
ADMIN_TOKEN=$(curl -s -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"Test@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$ADMIN_TOKEN" ]; then
  echo -e "${RED}❌ Failed to get admin token${NC}"
  exit 1
fi

echo "✅ Admin token obtained"
echo ""

# Helper function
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
  else
    echo -e "${RED}❌ FAILED${NC}"
    failed_tests=$((failed_tests + 1))
  fi
}

echo "📦 Test Group 1: Email Service Setup"
echo "===================================="

run_test 1 "Email service file exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'exists'" \
  "exists"

run_test 2 "Email templates directory exists" \
  "test -d /Users/nischalniraula188gmail.com/hod_website/backend/templates && echo 'exists'" \
  "exists"

run_test 3 "Order confirmation template exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/templates/order-confirmation.html && echo 'exists'" \
  "exists"

run_test 4 "Password reset template exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/templates/password-reset.html && echo 'exists'" \
  "exists"

run_test 5 "Welcome template exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/templates/welcome.html && echo 'exists'" \
  "exists"

run_test 6 "Shipping notification template exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/templates/shipping-notification.html && echo 'exists'" \
  "exists"

run_test 7 "Order cancellation template exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/templates/order-cancellation.html && echo 'exists'" \
  "exists"

echo ""

echo "🛣️ Test Group 2: Email Routes Setup"
echo "==================================="

run_test 8 "Email routes file exists" \
  "test -f /Users/nischalniraula188gmail.com/hod_website/backend/routes/emails.js && echo 'exists'" \
  "exists"

run_test 9 "Email routes imported in server.js" \
  "grep -q \"require.*emails\" /Users/nischalniraula188gmail.com/hod_website/backend/server.js && echo 'valid'" \
  "valid"

run_test 10 "Email endpoint registered in server.js" \
  "grep -q \"/api/emails\" /Users/nischalniraula188gmail.com/hod_website/backend/server.js && echo 'valid'" \
  "valid"

echo ""

echo "✉️ Test Group 3: Email Verification Endpoint"
echo "==========================================="

run_test 11 "Email service verify endpoint" \
  "curl -s -X GET http://localhost:5001/api/emails/verify" \
  "success"

echo ""

echo "📧 Test Group 4: Welcome Email Endpoint"
echo "======================================"

# Get a test user ID (using admin)
TEST_USER_ID=$(curl -s -X GET http://localhost:5001/api/auth/user \
  -H "Authorization: Bearer $ADMIN_TOKEN" 2>/dev/null | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -n "$TEST_USER_ID" ]; then
  run_test 12 "Send welcome email endpoint" \
    "curl -s -X POST http://localhost:5001/api/emails/send-welcome \
      -H 'Authorization: Bearer $ADMIN_TOKEN' \
      -H 'Content-Type: application/json' \
      -d '{\"userId\":\"$TEST_USER_ID\"}'" \
    "success"
else
  echo "⚠️  Skipping welcome email test (no test user found)"
fi

echo ""

echo "📋 Test Group 5: Email Routes Validation"
echo "========================================"

run_test 13 "Queue status endpoint exists" \
  "curl -s -X GET http://localhost:5001/api/emails/queue-status" \
  "success"

run_test 14 "Queue status returns pending count" \
  "curl -s -X GET http://localhost:5001/api/emails/queue-status" \
  "pending"

echo ""

echo "🔒 Test Group 6: Email Service Exports"
echo "======================================"

run_test 15 "Email service exports sendOrderConfirmation" \
  "grep -q \"sendOrderConfirmation\" /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'valid'" \
  "valid"

run_test 16 "Email service exports sendPasswordReset" \
  "grep -q \"sendPasswordReset\" /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'valid'" \
  "valid"

run_test 17 "Email service exports sendWelcomeEmail" \
  "grep -q \"sendWelcomeEmail\" /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'valid'" \
  "valid"

run_test 18 "Email service exports sendShippingNotification" \
  "grep -q \"sendShippingNotification\" /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'valid'" \
  "valid"

run_test 19 "Email service exports sendOrderCancellation" \
  "grep -q \"sendOrderCancellation\" /Users/nischalniraula188gmail.com/hod_website/backend/services/emailService.js && echo 'valid'" \
  "valid"

echo ""

echo "📝 Test Group 7: Email Template Variables"
echo "========================================"

run_test 20 "Order confirmation template has variables" \
  "grep -q \"{{.*}}\" /Users/nischalniraula188gmail.com/hod_website/backend/templates/order-confirmation.html && echo 'valid'" \
  "valid"

run_test 21 "Password reset template has variables" \
  "grep -q \"{{.*}}\" /Users/nischalniraula188gmail.com/hod_website/backend/templates/password-reset.html && echo 'valid'" \
  "valid"

echo ""

echo "🚀 Test Group 8: Email Queue System"
echo "=================================="

run_test 22 "EmailQueue class exists in routes" \
  "grep -q \"class EmailQueue\" /Users/nischalniraula188gmail.com/hod_website/backend/routes/emails.js && echo 'valid'" \
  "valid"

run_test 23 "EmailQueue has add method" \
  "grep -q \"async add\" /Users/nischalniraula188gmail.com/hod_website/backend/routes/emails.js && echo 'valid'" \
  "valid"

run_test 24 "EmailQueue has process method" \
  "grep -q \"async process\" /Users/nischalniraula188gmail.com/hod_website/backend/routes/emails.js && echo 'valid'" \
  "valid"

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
  exit 1
fi
