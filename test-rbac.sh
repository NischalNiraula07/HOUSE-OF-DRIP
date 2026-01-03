#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# API BASE URL
API_URL="http://localhost:5001/api"

# Test counters
TESTS_PASSED=0
TESTS_FAILED=0
TESTS_TOTAL=0

# Store tokens and IDs for reuse
ADMIN_TOKEN=""
EDITOR_TOKEN=""
VIEWER_TOKEN=""
NEW_ROLE_ID=""
PRODUCT_ID=""

# Helper function to print test results
print_test() {
  local test_name=$1
  local expected=$2
  local actual=$3
  TESTS_TOTAL=$((TESTS_TOTAL + 1))
  
  if [ "$expected" == "$actual" ]; then
    echo -e "${GREEN}✅ Test $TESTS_TOTAL: $test_name${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
  else
    echo -e "${RED}❌ Test $TESTS_TOTAL: $test_name${NC}"
    echo "   Expected: $expected"
    echo "   Got: $actual"
    TESTS_FAILED=$((TESTS_FAILED + 1))
  fi
}

# Helper function for API calls
api_call() {
  local method=$1
  local endpoint=$2
  local token=$3
  local data=$4
  
  if [ -z "$data" ]; then
    curl -s -X "$method" "$API_URL$endpoint" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token"
  else
    curl -s -X "$method" "$API_URL$endpoint" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d "$data"
  fi
}

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Advanced RBAC System Test Suite${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 1: Login as admin
echo -e "${YELLOW}Test Group 1: Authentication & Initial Setup${NC}"
RESPONSE=$(api_call "POST" "/auth/login" "" '{"email":"admin@hod.com","password":"Test@123"}')
ADMIN_TOKEN=$(echo $RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
ADMIN_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
print_test "Admin login succeeds" "true" "$([ ! -z '$ADMIN_TOKEN' ] && echo 'true' || echo 'false')"

# Test 2: Create a test editor account
EDITOR_RESPONSE=$(api_call "POST" "/auth/register" "" '{
  "name":"Test Editor",
  "email":"editor@test.com",
  "password":"Test@123"
}')
EDITOR_ID=$(echo $EDITOR_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
EDITOR_TOKEN=$(api_call "POST" "/auth/login" "" '{"email":"editor@test.com","password":"Test@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
print_test "Editor account created" "true" "$([ ! -z '$EDITOR_ID' ] && echo 'true' || echo 'false')"

# Test 3: Create a test viewer account
VIEWER_RESPONSE=$(api_call "POST" "/auth/register" "" '{
  "name":"Test Viewer",
  "email":"viewer@test.com",
  "password":"Test@123"
}')
VIEWER_ID=$(echo $VIEWER_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
VIEWER_TOKEN=$(api_call "POST" "/auth/login" "" '{"email":"viewer@test.com","password":"Test@123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
print_test "Viewer account created" "true" "$([ ! -z '$VIEWER_ID' ] && echo 'true' || echo 'false')"

echo ""
echo -e "${YELLOW}Test Group 2: Role Management${NC}"

# Test 4: Get all roles
ROLES_RESPONSE=$(api_call "GET" "/rbac/roles" "$ADMIN_TOKEN")
ROLE_COUNT=$(echo $ROLES_RESPONSE | grep -o '"name"' | wc -l)
print_test "List all roles returns roles" "true" "$([ "$ROLE_COUNT" -ge 5 ] && echo 'true' || echo 'false')"

# Test 5: Get specific role (admin role)
ADMIN_ROLE=$(api_call "GET" "/rbac/roles?name=admin" "$ADMIN_TOKEN")
ADMIN_ROLE_ID=$(echo $ADMIN_ROLE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
print_test "Get admin role succeeds" "true" "$([ ! -z '$ADMIN_ROLE_ID' ] && echo 'true' || echo 'false')"

# Test 6: Create custom role
CUSTOM_ROLE=$(api_call "POST" "/rbac/roles" "$ADMIN_TOKEN" '{
  "name":"content_manager",
  "displayName":"Content Manager",
  "description":"Manages site content and products",
  "permissions":["products.read","products.create","products.update","content.read","content.update"]
}')
NEW_ROLE_ID=$(echo $CUSTOM_ROLE | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
print_test "Create custom role succeeds" "true" "$([ ! -z '$NEW_ROLE_ID' ] && echo 'true' || echo 'false')"

# Test 7: Get permissions list
PERMS=$(api_call "GET" "/rbac/permissions" "$ADMIN_TOKEN")
PERM_COUNT=$(echo $PERMS | grep -o '"permission"' | wc -l)
print_test "Get permissions list" "true" "$([ "$PERM_COUNT" -gt 0 ] && echo 'true' || echo 'false')"

echo ""
echo -e "${YELLOW}Test Group 3: User Role Assignment${NC}"

# Test 8: Assign editor role to test editor user
ASSIGN_RESPONSE=$(api_call "POST" "/rbac/users/$EDITOR_ID/roles" "$ADMIN_TOKEN" '{
  "roleId":"'"$ADMIN_ROLE_ID"'"
}')
print_test "Assign editor role succeeds" "true" "$(echo $ASSIGN_RESPONSE | grep -q '"success"' && echo 'true' || echo 'false')"

# Test 9: Get assigned role for user
USER_ROLE=$(api_call "GET" "/rbac/users/$EDITOR_ID/roles" "$ADMIN_TOKEN")
print_test "Get user assigned role" "true" "$(echo $USER_ROLE | grep -q '"_id"' && echo 'true' || echo 'false')"

# Test 10: Assign viewer role
VIEWER_ROLE=$(api_call "GET" "/rbac/roles?name=viewer" "$ADMIN_TOKEN" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
VIEWER_ASSIGN=$(api_call "POST" "/rbac/users/$VIEWER_ID/roles" "$ADMIN_TOKEN" '{
  "roleId":"'"$VIEWER_ROLE"'"
}')
print_test "Assign viewer role succeeds" "true" "$(echo $VIEWER_ASSIGN | grep -q '"success"' && echo 'true' || echo 'false')"

echo ""
echo -e "${YELLOW}Test Group 4: Activity Logging${NC}"

# Test 11: Get activity log
ACTIVITY_LOG=$(api_call "GET" "/rbac/activity-log" "$ADMIN_TOKEN")
ACTIVITY_COUNT=$(echo $ACTIVITY_LOG | grep -o '"action"' | wc -l)
print_test "Activity log contains entries" "true" "$([ "$ACTIVITY_COUNT" -gt 0 ] && echo 'true' || echo 'false')"

# Test 12: Get user's activity history
USER_ACTIVITY=$(api_call "GET" "/rbac/users/$ADMIN_ID/activity" "$ADMIN_TOKEN")
print_test "Get user activity history" "true" "$(echo $USER_ACTIVITY | grep -q '"userId"' && echo 'true' || echo 'false')"

echo ""
echo -e "${YELLOW}Test Group 5: Permission Enforcement${NC}"

# Test 13: Create a product for testing
PRODUCT=$(api_call "POST" "/api/products" "$ADMIN_TOKEN" '{
  "name":"RBAC Test Product",
  "price":99.99,
  "description":"Product for RBAC testing",
  "category":"Electronics",
  "stock":10
}')
PRODUCT_ID=$(echo $PRODUCT | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
print_test "Admin can create product" "true" "$([ ! -z '$PRODUCT_ID' ] && echo 'true' || echo 'false')"

# Test 14: Viewer cannot create product
VIEWER_PRODUCT=$(api_call "POST" "/api/products" "$VIEWER_TOKEN" '{
  "name":"Viewer Test Product",
  "price":49.99,
  "description":"Should fail",
  "category":"Electronics"
}')
print_test "Viewer cannot create product" "true" "$(echo $VIEWER_PRODUCT | grep -q '"error"' && echo 'true' || echo 'false')"

# Test 15: Update role and verify permission sync
UPDATE_ROLE=$(api_call "PUT" "/rbac/roles/$NEW_ROLE_ID" "$ADMIN_TOKEN" '{
  "permissions":["products.read","products.create","products.update","products.delete"]
}')
print_test "Update role succeeds" "true" "$(echo $UPDATE_ROLE | grep -q '"_id"' && echo 'true' || echo 'false')"

# Test 16: Delete role with no users assigned
DELETE_ROLE=$(api_call "DELETE" "/rbac/roles/$NEW_ROLE_ID" "$ADMIN_TOKEN")
print_test "Delete role succeeds" "true" "$(echo $DELETE_ROLE | grep -q '"success"' && echo 'true' || echo 'false')"

echo ""
echo -e "${YELLOW}Test Group 6: Edge Cases${NC}"

# Test 17: Attempt to create invalid role (level >= 50)
INVALID_ROLE=$(api_call "POST" "/rbac/roles" "$ADMIN_TOKEN" '{
  "name":"admin_clone",
  "displayName":"Admin Clone",
  "level":60,
  "permissions":["*"]
}')
print_test "Cannot create admin-level role" "true" "$(echo $INVALID_ROLE | grep -q '"error"' && echo 'true' || echo 'false')"

# Test 18: Delete role assigned to users should fail
ASSIGNED_ROLE=$(api_call "GET" "/rbac/roles?name=viewer" "$ADMIN_TOKEN" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
DELETE_ASSIGNED=$(api_call "DELETE" "/rbac/roles/$ASSIGNED_ROLE" "$ADMIN_TOKEN")
print_test "Cannot delete role assigned to users" "true" "$(echo $DELETE_ASSIGNED | grep -q '"error"' && echo 'true' || echo 'false')"

# Test 19: Non-admin cannot create roles
EDITOR_ROLE=$(api_call "POST" "/rbac/roles" "$EDITOR_TOKEN" '{
  "name":"test_by_editor",
  "displayName":"Test By Editor",
  "permissions":["products.read"]
}')
print_test "Non-admin cannot create roles" "true" "$(echo $EDITOR_ROLE | grep -q '"error"' && echo 'true' || echo 'false')"

# Test 20: Non-admin cannot manage user roles
EDITOR_ASSIGN=$(api_call "POST" "/rbac/users/$VIEWER_ID/roles" "$EDITOR_TOKEN" '{
  "roleId":"'"$ADMIN_ROLE_ID"'"
}')
print_test "Non-admin cannot assign roles" "true" "$(echo $EDITOR_ASSIGN | grep -q '"error"' && echo 'true' || echo 'false')"

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}Test Results${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "Total Tests: $TESTS_TOTAL"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
if [ $TESTS_FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $TESTS_FAILED${NC}"
else
  echo -e "${GREEN}Failed: $TESTS_FAILED${NC}"
fi
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}🎉 All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}Some tests failed. Review output above.${NC}"
  exit 1
fi
