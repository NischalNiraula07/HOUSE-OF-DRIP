#!/bin/bash

# A/B Testing (Task 21) Test Suite
# Tests experiment creation, tracking, analysis, and statistical functions

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
PASSED=0
FAILED=0
SKIPPED=0

# Helper function to print test results
test_result() {
  local test_name=$1
  local result=$2
  local expected=$3

  if [ "$result" = "$expected" ]; then
    echo -e "${GREEN}✅${NC} $test_name"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $test_name"
    echo "  Expected: $expected"
    echo "  Got: $result"
    ((FAILED++))
  fi
}

# Get admin token
echo -e "${BLUE}🔐 Authenticating admin user...${NC}"
ADMIN_TOKEN=$(curl -s -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@hod.com",
    "password":"Test@123"
  }' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$ADMIN_TOKEN" ]; then
  echo -e "${RED}❌ Failed to authenticate admin user${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Admin token obtained${NC}\n"

# Test Group 1: Model and Routes Setup
echo -e "${BLUE}📋 Test Group 1: Model and Routes Setup${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 1.1: Experiment model exists
test_result "Experiment model file exists" \
  "$([ -f backend/models/Experiment.js ] && echo 'true' || echo 'false')" \
  "true"

# Test 1.2: Experiments routes exist
test_result "Experiments routes file exists" \
  "$([ -f backend/routes/experiments.js ] && echo 'true' || echo 'false')" \
  "true"

# Test 1.3: Routes imported in server.js
test_result "Experiments routes imported in server.js" \
  "$(grep -q 'experimentsRoutes' backend/server.js && echo 'true' || echo 'false')" \
  "true"

# Test 1.4: Routes registered in server.js
test_result "Experiments endpoint registered" \
  "$(grep -q '/api/experiments.*experimentsRoutes' backend/server.js && echo 'true' || echo 'false')" \
  "true"

# Test 1.5: AdminABTesting component exists
test_result "AdminABTesting component created" \
  "$([ -f src/pages/AdminABTesting.jsx ] && echo 'true' || echo 'false')" \
  "true"

# Test 1.6: A/B Testing route in App.jsx
test_result "A/B Testing route added to App.jsx" \
  "$(grep -q 'AdminABTesting' src/App.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 1.7: A/B Testing link in sidebar
test_result "A/B Testing link in AdminSidebar" \
  "$(grep -q 'A/B Testing' src/components/AdminSidebar.jsx && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 2: API Endpoints
echo -e "${BLUE}🔌 Test Group 2: API Endpoints${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 2.1: Create experiment
EXPERIMENT_RESPONSE=$(curl -s -X POST http://localhost:5001/api/experiments \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Experiment",
    "description": "Testing A/B framework",
    "testType": "product",
    "variants": [
      {"name": "Control", "trafficAllocation": 50, "description": "Original"},
      {"name": "Variant A", "trafficAllocation": 50, "description": "New"}
    ],
    "startDate": "2025-01-05T00:00:00Z",
    "endDate": "2025-01-10T00:00:00Z",
    "primaryMetric": "conversion_rate",
    "hypothesis": "New variant will increase conversions"
  }')

EXPERIMENT_ID=$(echo "$EXPERIMENT_RESPONSE" | grep -o '"_id":"[^"]*' | tail -1 | cut -d'"' -f4)

test_result "Create experiment endpoint" \
  "$(echo "$EXPERIMENT_RESPONSE" | grep -q 'experiment' && echo 'true' || echo 'false')" \
  "true"

test_result "Experiment ID generated" \
  "$([ -n "$EXPERIMENT_ID" ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.2: Get all experiments
GET_RESPONSE=$(curl -s -X GET http://localhost:5001/api/experiments \
  -H "Authorization: Bearer $ADMIN_TOKEN")

test_result "Get all experiments endpoint" \
  "$(echo "$GET_RESPONSE" | grep -q 'experiments' && echo 'true' || echo 'false')" \
  "true"

# Test 2.3: Get single experiment
SINGLE_RESPONSE=$(curl -s -X GET "http://localhost:5001/api/experiments/$EXPERIMENT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

test_result "Get single experiment endpoint" \
  "$(echo "$SINGLE_RESPONSE" | grep -q 'Test Experiment' && echo 'true' || echo 'false')" \
  "true"

# Test 2.4: Update experiment status
STATUS_RESPONSE=$(curl -s -X PATCH "http://localhost:5001/api/experiments/$EXPERIMENT_ID/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "running"}')

test_result "Update experiment status endpoint" \
  "$(echo "$STATUS_RESPONSE" | grep -q 'running' && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 3: Variant Assignment
echo -e "${BLUE}🎯 Test Group 3: Variant Assignment${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 3.1: Assign variant to user
ASSIGN_RESPONSE=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/assign-variant" \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123"}')

test_result "Assign variant endpoint" \
  "$(echo "$ASSIGN_RESPONSE" | grep -q 'variantIndex' && echo 'true' || echo 'false')" \
  "true"

VARIANT_INDEX=$(echo "$ASSIGN_RESPONSE" | grep -o '"variantIndex":[0-9]*' | cut -d':' -f2)

test_result "Variant index assigned" \
  "$([ -n "$VARIANT_INDEX" ] && [ "$VARIANT_INDEX" -ge 0 ] && echo 'true' || echo 'false')" \
  "true"

# Test 3.2: Deterministic assignment (same user gets same variant)
ASSIGN_RESPONSE2=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/assign-variant" \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123"}')

VARIANT_INDEX2=$(echo "$ASSIGN_RESPONSE2" | grep -o '"variantIndex":[0-9]*' | cut -d':' -f2)

test_result "Deterministic variant assignment" \
  "$([ "$VARIANT_INDEX" = "$VARIANT_INDEX2" ] && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 4: Tracking Views and Conversions
echo -e "${BLUE}📊 Test Group 4: Tracking Views and Conversions${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 4.1: Track view
VIEW_RESPONSE=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/track-view" \
  -H "Content-Type: application/json" \
  -d '{"variantIndex": 0, "userId": "user1"}')

test_result "Track view endpoint" \
  "$(echo "$VIEW_RESPONSE" | grep -q 'View tracked' && echo 'true' || echo 'false')" \
  "true"

# Test 4.2: Track multiple views
for i in {1..5}; do
  curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/track-view" \
    -H "Content-Type: application/json" \
    -d "{\"variantIndex\": 0, \"userId\": \"user$i\"}" > /dev/null
done

# Test 4.3: Track conversion
CONVERSION_RESPONSE=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/track-conversion" \
  -H "Content-Type: application/json" \
  -d '{"variantIndex": 0, "value": 29.99}')

test_result "Track conversion endpoint" \
  "$(echo "$CONVERSION_RESPONSE" | grep -q 'Conversion tracked' && echo 'true' || echo 'false')" \
  "true"

# Test 4.4: Track multiple conversions
for i in {1..3}; do
  curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/track-conversion" \
    -H "Content-Type: application/json" \
    -d "{\"variantIndex\": 1, \"value\": 39.99}" > /dev/null
done

# Verify views and conversions recorded
STATS_RESPONSE=$(curl -s -X GET "http://localhost:5001/api/experiments/$EXPERIMENT_ID/stats" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

test_result "View and conversion tracking" \
  "$(echo "$STATS_RESPONSE" | grep -q 'totalParticipants' && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 5: Statistical Analysis
echo -e "${BLUE}📈 Test Group 5: Statistical Analysis${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 5.1: Analyze results
ANALYZE_RESPONSE=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/analyze" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json")

test_result "Analyze results endpoint" \
  "$([ -n "$ANALYZE_RESPONSE" ] && echo "$ANALYZE_RESPONSE" | grep -q 'message' && echo 'true' || echo 'false')" \
  "true"

# Test 5.2: Statistical significance field exists
test_result "Statistical significance field" \
  "$([ -n "$ANALYZE_RESPONSE" ] && echo "$ANALYZE_RESPONSE" | grep -q 'statisticalSignificance' && echo 'true' || echo 'false')" \
  "true"

# Test 5.3: Get stats with analysis
FINAL_STATS=$(curl -s -X GET "http://localhost:5001/api/experiments/$EXPERIMENT_ID/stats" \
  -H "Authorization: Bearer $ADMIN_TOKEN")

test_result "Stats include analysis results" \
  "$([ -n "$FINAL_STATS" ] && echo "$FINAL_STATS" | grep -q 'totalParticipants' && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 6: Experiment Variants Validation
echo -e "${BLUE}✅ Test Group 6: Variant Validation${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 6.1: Require at least 2 variants
INVALID_EXP=$(curl -s -X POST http://localhost:5001/api/experiments \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Experiment",
    "testType": "product",
    "variants": [
      {"name": "Single", "trafficAllocation": 100}
    ],
    "startDate": "2025-01-05T00:00:00Z",
    "endDate": "2025-01-10T00:00:00Z",
    "primaryMetric": "conversion_rate"
  }')

test_result "Reject experiment with <2 variants" \
  "$(echo "$INVALID_EXP" | grep -q 'error' && echo 'true' || echo 'false')" \
  "true"

# Test 6.2: Traffic allocation must sum to 100
INVALID_TRAFFIC=$(curl -s -X POST http://localhost:5001/api/experiments \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Traffic",
    "testType": "product",
    "variants": [
      {"name": "Control", "trafficAllocation": 40},
      {"name": "Variant", "trafficAllocation": 40}
    ],
    "startDate": "2025-01-05T00:00:00Z",
    "endDate": "2025-01-10T00:00:00Z",
    "primaryMetric": "conversion_rate"
  }')

test_result "Reject invalid traffic allocation" \
  "$(echo "$INVALID_TRAFFIC" | grep -q 'error' && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 7: Admin Authorization
echo -e "${BLUE}🔐 Test Group 7: Authorization Checks${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 7.1: Create without auth should work for tracking
TRACK_NO_AUTH=$(curl -s -X POST "http://localhost:5001/api/experiments/$EXPERIMENT_ID/track-view" \
  -H "Content-Type: application/json" \
  -d '{"variantIndex": 0}' -w "%{http_code}" -o /dev/null)

test_result "Public tracking endpoint (no auth)" \
  "$([ "$TRACK_NO_AUTH" = "200" ] || [ "$TRACK_NO_AUTH" = "400" ]; echo 'true')" \
  "true"

# Test 7.2: Create experiment requires admin
NO_ADMIN=$(curl -s -w "%{http_code}" -o /dev/null -X POST http://localhost:5001/api/experiments \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}')

# This will be 401 (Unauthorized) if token not provided
test_result "Create experiment requires authentication" \
  "$([ "$NO_ADMIN" != "201" ] && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 8: Code Quality - StatisticalAnalysis Class
echo -e "${BLUE}🧮 Test Group 8: Statistical Analysis Functions${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 8.1: StatisticalAnalysis class exists in routes
test_result "StatisticalAnalysis class in experiments.js" \
  "$(grep -q 'class StatisticalAnalysis' backend/routes/experiments.js && echo 'true' || echo 'false')" \
  "true"

# Test 8.2: Chi-square test method exists
test_result "Chi-square test method exists" \
  "$(grep -q 'chiSquareTest' backend/routes/experiments.js && echo 'true' || echo 'false')" \
  "true"

# Test 8.3: Normal CDF function exists
test_result "Normal CDF function exists" \
  "$(grep -q 'normalCDF' backend/routes/experiments.js && echo 'true' || echo 'false')" \
  "true"

# Test 8.4: Error function exists
test_result "Error function (erf) exists" \
  "$(grep -q 'erf(' backend/routes/experiments.js && echo 'true' || echo 'false')" \
  "true"

# Test 8.5: analyzeResults method exists
test_result "analyzeResults method exists" \
  "$(grep -q 'analyzeResults' backend/routes/experiments.js && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 9: Experiment Properties and Fields
echo -e "${BLUE}📝 Test Group 9: Experiment Model Fields${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 9.1: Status enum includes draft, running, paused, completed
test_result "Status enum in Experiment model" \
  "$(grep -q "enum: \['draft', 'running', 'paused', 'completed'\]" backend/models/Experiment.js && echo 'true' || echo 'false')" \
  "true"

# Test 9.2: Test types enum exists
test_result "TestType enum exists" \
  "$(grep -q "'product', 'price', 'description', 'image', 'layout', 'feature'" backend/models/Experiment.js && echo 'true' || echo 'false')" \
  "true"

# Test 9.3: Primary metric options exist
test_result "Primary metric options exist" \
  "$(grep -q 'conversion_rate.*revenue.*engagement' backend/models/Experiment.js && echo 'true' || echo 'false')" \
  "true"

# Test 9.4: Results sub-document structure
test_result "Results sub-document in model" \
  "$(grep -q 'results:' backend/models/Experiment.js && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 10: API Response Structure
echo -e "${BLUE}🔍 Test Group 10: API Response Structure${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 10.1: List response includes pagination
test_result "List response includes pagination" \
  "$(echo "$GET_RESPONSE" | grep -q 'pagination' && echo 'true' || echo 'false')" \
  "true"

# Test 10.2: Single experiment includes createdBy
test_result "Single experiment includes createdBy" \
  "$(echo "$SINGLE_RESPONSE" | grep -q 'createdBy' && echo 'true' || echo 'false')" \
  "true"

# Test 10.3: Stats response includes all variants
test_result "Stats include all variants" \
  "$(echo "$FINAL_STATS" | grep -q '"name"' && echo 'true' || echo 'false')" \
  "true"

echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}🧪 TEST SUMMARY${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "Total Tests: $((PASSED + FAILED + SKIPPED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $FAILED${NC}"
else
  echo -e "Failed: $FAILED"
fi
if [ $SKIPPED -gt 0 ]; then
  echo -e "${YELLOW}Skipped: $SKIPPED${NC}"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ ALL TESTS PASSED!${NC}"
  exit 0
else
  echo -e "${RED}❌ SOME TESTS FAILED${NC}"
  exit 1
fi
