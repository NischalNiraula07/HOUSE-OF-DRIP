#!/bin/bash

# Task 24: Production Deployment Verification Script
# Validates all components before and after deployment

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PASSED=0
FAILED=0

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   PRODUCTION DEPLOYMENT VERIFICATION                      ║${NC}"
echo -e "${BLUE}║   HOD E-Commerce Platform                                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

test_result() {
  local test_name=$1
  local result=$2
  
  if [ "$result" = "true" ]; then
    echo -e "${GREEN}✅${NC} $test_name"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $test_name"
    ((FAILED++))
  fi
}

# Pre-deployment checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📋 Pre-Deployment Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 1: Node.js version
NODE_VERSION=$(node -v 2>/dev/null)
if [[ $NODE_VERSION == *"v18"* ]] || [[ $NODE_VERSION == *"v20"* ]]; then
  test_result "Node.js version compatible ($NODE_VERSION)" "true"
else
  test_result "Node.js version compatible ($NODE_VERSION)" "false"
fi

# Check 2: NPM dependencies
if [ -f package-lock.json ] && [ -f backend/package-lock.json ]; then
  test_result "NPM lock files present" "true"
else
  test_result "NPM lock files present" "false"
fi

# Check 3: Environment file
if [ -f .env.production ] || [ -f .env.production.template ]; then
  test_result "Environment configuration available" "true"
else
  test_result "Environment configuration available" "false"
fi

# Check 4: Docker configuration
if [ -f Dockerfile ] && [ -f backend/Dockerfile ] && [ -f docker-compose.yml ]; then
  test_result "Docker configuration files present" "true"
else
  test_result "Docker configuration files present" "false"
fi

# Check 5: CI/CD pipeline
if [ -f .github/workflows/deploy.yml ]; then
  test_result "GitHub Actions CI/CD pipeline configured" "true"
else
  test_result "GitHub Actions CI/CD pipeline configured" "false"
fi

# Check 6: Build output
if [ -d dist ]; then
  test_result "Frontend build artifacts present" "true"
else
  test_result "Frontend build artifacts present" "false"
fi

# Check 7: Documentation
DOCS_FILES=("DEPLOYMENT_GUIDE.md" "TESTING_DOCUMENTATION.md" "README.md")
DOCS_FOUND=0
for doc in "${DOCS_FILES[@]}"; do
  if [ -f "$doc" ]; then
    ((DOCS_FOUND++))
  fi
done

if [ "$DOCS_FOUND" -ge 2 ]; then
  test_result "Deployment documentation complete ($DOCS_FOUND/3)" "true"
else
  test_result "Deployment documentation complete ($DOCS_FOUND/3)" "false"
fi

echo ""

# Database checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}🗄️  Database Configuration Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 8: MongoDB configuration
if [ -f docker-compose.yml ]; then
  if grep -q "mongodb:" docker-compose.yml; then
    test_result "MongoDB service configured in docker-compose" "true"
  else
    test_result "MongoDB service configured in docker-compose" "false"
  fi
else
  test_result "Docker compose with MongoDB" "false"
fi

# Check 9: Database models
MODELS_COUNT=$(find backend/models -name "*.js" 2>/dev/null | wc -l)
if [ "$MODELS_COUNT" -ge 3 ]; then
  test_result "Database models defined ($MODELS_COUNT found)" "true"
else
  test_result "Database models defined ($MODELS_COUNT found)" "false"
fi

echo ""

# Security checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}🔒 Security Configuration Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 10: Nginx SSL configuration
if [ -f nginx.conf ]; then
  if grep -q "ssl_certificate" nginx.conf; then
    test_result "Nginx SSL configuration present" "true"
  else
    test_result "Nginx SSL configuration present" "false"
  fi
else
  test_result "Nginx configuration file" "false"
fi

# Check 11: Security headers
if [ -f nginx.conf ]; then
  HEADERS_COUNT=$(grep -c "add_header" nginx.conf)
  if [ "$HEADERS_COUNT" -ge 5 ]; then
    test_result "Security headers configured ($HEADERS_COUNT found)" "true"
  else
    test_result "Security headers configured ($HEADERS_COUNT found)" "false"
  fi
else
  test_result "Security headers configured" "false"
fi

# Check 12: JWT configuration
if grep -r "JWT_SECRET" .env.production* 2>/dev/null | grep -q "JWT_SECRET"; then
  test_result "JWT secret configuration available" "true"
else
  test_result "JWT secret configuration available" "false"
fi

echo ""

# Performance checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}⚡ Performance Configuration Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 13: Gzip compression
if grep -q "gzip on" nginx.conf 2>/dev/null; then
  test_result "Gzip compression enabled" "true"
else
  test_result "Gzip compression enabled" "false"
fi

# Check 14: Caching headers
if grep -q "Cache-Control" nginx.conf 2>/dev/null; then
  test_result "Cache-Control headers configured" "true"
else
  test_result "Cache-Control headers configured" "false"
fi

# Check 15: PM2 configuration
if [ -f ecosystem.config.js ]; then
  test_result "PM2 process management configured" "true"
else
  test_result "PM2 process management configured" "false"
fi

echo ""

# Monitoring checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}📊 Monitoring & Logging Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 16: Health check endpoints
if grep -r "health" backend/routes 2>/dev/null | grep -q "health"; then
  test_result "Health check endpoints implemented" "true"
else
  test_result "Health check endpoints implemented" "false"
fi

# Check 17: Logging directory
if [ -d logs ] || [ -d backend/logs ]; then
  test_result "Logging directory configured" "true"
else
  test_result "Logging directory configured" "false"
fi

# Check 18: Error handling middleware
if grep -r "error" backend/middleware 2>/dev/null | grep -q "error"; then
  test_result "Error handling middleware present" "true"
else
  test_result "Error handling middleware present" "false"
fi

echo ""

# Testing checks
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}🧪 Testing Configuration Checks${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check 19: Test files
TEST_FILES=$(find . -name "*.test.js" -o -name "*test*.sh" 2>/dev/null | wc -l)
if [ "$TEST_FILES" -ge 4 ]; then
  test_result "Test files present ($TEST_FILES found)" "true"
else
  test_result "Test files present ($TEST_FILES found)" "false"
fi

# Check 20: Test scripts executable
if [ -x test-security.sh ] && [ -x test-performance.sh ]; then
  test_result "Test scripts executable" "true"
else
  test_result "Test scripts executable" "false"
fi

echo ""

# Summary
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║             DEPLOYMENT VERIFICATION SUMMARY               ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "Total Checks: $((PASSED + FAILED))"
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
  echo -e "${RED}Failed: $FAILED${NC}"
  PASS_RATE=$((PASSED * 100 / (PASSED + FAILED)))
else
  echo -e "Failed: $FAILED"
  PASS_RATE=100
fi

echo -e "Pass Rate: ${CYAN}${PASS_RATE}%${NC}"
echo ""

if [ $FAILED -le 2 ]; then
  echo -e "${GREEN}✅ DEPLOYMENT READY - Proceed with caution${NC}"
  exit 0
else
  echo -e "${RED}❌ DEPLOYMENT NOT READY - Fix failing checks first${NC}"
  exit 1
fi
