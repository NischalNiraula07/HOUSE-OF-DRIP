#!/bin/bash

# Get admin token
echo "Getting admin token..."
RESPONSE=$(curl -s -X POST "http://localhost:5001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hod.com","password":"Test@123"}')

echo "Login response:"
echo "$RESPONSE" | python3 -m json.tool
echo ""

ADMIN_TOKEN=$(echo "$RESPONSE" | python3 -c "import json, sys; d=json.load(sys.stdin); print(d['data']['token'])" 2>/dev/null)

echo "Token: $ADMIN_TOKEN"
echo ""

# Test roles endpoint
echo "Testing GET /api/rbac/roles..."
curl -s -X GET "http://localhost:5001/api/rbac/roles" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
