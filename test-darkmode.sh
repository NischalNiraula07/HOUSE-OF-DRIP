#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS_PASSED=0
TESTS_FAILED=0
TESTS_TOTAL=0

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

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Dark Mode Theme System Test Suite${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Test 1: Check ThemeContext exists
echo -e "${YELLOW}Test Group 1: Theme Context Setup${NC}"
if [ -f "src/context/ThemeContext.jsx" ]; then
  print_test "ThemeContext file exists" "true" "true"
else
  print_test "ThemeContext file exists" "true" "false"
fi

# Test 2: Check ThemeProvider export
if grep -q "export const ThemeProvider" src/context/ThemeContext.jsx; then
  print_test "ThemeProvider exported" "true" "true"
else
  print_test "ThemeProvider exported" "true" "false"
fi

# Test 3: Check useTheme hook export
if grep -q "export const useTheme" src/context/ThemeContext.jsx; then
  print_test "useTheme hook exported" "true" "true"
else
  print_test "useTheme hook exported" "true" "false"
fi

# Test 4: Check ThemeContext has required state
if grep -q "isDarkMode" src/context/ThemeContext.jsx && grep -q "toggleTheme" src/context/ThemeContext.jsx; then
  print_test "Theme context has isDarkMode and toggleTheme" "true" "true"
else
  print_test "Theme context has isDarkMode and toggleTheme" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 2: Theme Toggle Component${NC}"

# Test 5: Check ThemeToggle exists
if [ -f "src/components/ThemeToggle.jsx" ]; then
  print_test "ThemeToggle component exists" "true" "true"
else
  print_test "ThemeToggle component exists" "true" "false"
fi

# Test 6: Check ThemeToggle exports default
if grep -q "export default function ThemeToggle" src/components/ThemeToggle.jsx; then
  print_test "ThemeToggle exports as default" "true" "true"
else
  print_test "ThemeToggle exports as default" "true" "false"
fi

# Test 7: Check ThemeToggle uses useTheme
if grep -q "useTheme()" src/components/ThemeToggle.jsx; then
  print_test "ThemeToggle uses useTheme hook" "true" "true"
else
  print_test "ThemeToggle uses useTheme hook" "true" "false"
fi

# Test 8: Check ThemeToggle has button element
if grep -q '<button' src/components/ThemeToggle.jsx; then
  print_test "ThemeToggle has toggle button" "true" "true"
else
  print_test "ThemeToggle has toggle button" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 3: App Integration${NC}"

# Test 9: Check App.jsx imports ThemeProvider
if grep -q "import.*ThemeProvider.*from.*ThemeContext" src/App.jsx; then
  print_test "App.jsx imports ThemeProvider" "true" "true"
else
  print_test "App.jsx imports ThemeProvider" "true" "false"
fi

# Test 10: Check App.jsx wraps providers with ThemeProvider
if grep -q "<ThemeProvider>" src/App.jsx; then
  print_test "App.jsx wraps providers with ThemeProvider" "true" "true"
else
  print_test "App.jsx wraps providers with ThemeProvider" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 4: Navbar Integration${NC}"

# Test 11: Check Navbar imports ThemeToggle
if grep -q "import ThemeToggle" src/components/Navbar.jsx; then
  print_test "Navbar imports ThemeToggle" "true" "true"
else
  print_test "Navbar imports ThemeToggle" "true" "false"
fi

# Test 12: Check Navbar includes ThemeToggle component
if grep -q "<ThemeToggle" src/components/Navbar.jsx; then
  print_test "Navbar includes ThemeToggle component" "true" "true"
else
  print_test "Navbar includes ThemeToggle component" "true" "false"
fi

# Test 13: Check Navbar has dark mode classes
if grep -q "dark:" src/components/Navbar.jsx; then
  print_test "Navbar has dark mode classes" "true" "true"
else
  print_test "Navbar has dark mode classes" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 5: Dark Mode Classes${NC}"

# Test 14: Check for dark:bg-gray classes
if grep -q "dark:bg-gray" src/components/Navbar.jsx; then
  print_test "Navbar has dark background styles" "true" "true"
else
  print_test "Navbar has dark background styles" "true" "false"
fi

# Test 15: Check for dark:text-white classes
if grep -q "dark:text-white\|dark:text-gray" src/components/Navbar.jsx; then
  print_test "Navbar has dark text styles" "true" "true"
else
  print_test "Navbar has dark text styles" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 6: Tailwind Configuration${NC}"

# Test 16: Check tailwind.config.js has darkMode
if grep -q "darkMode.*class" tailwind.config.js; then
  print_test "Tailwind config has darkMode: 'class'" "true" "true"
else
  print_test "Tailwind config has darkMode: 'class'" "true" "false"
fi

# Test 17: Check Home page has dark mode classes
if grep -q "dark:" src/pages/Home.jsx; then
  print_test "Home page has dark mode classes" "true" "true"
else
  print_test "Home page has dark mode classes" "true" "false"
fi

echo ""
echo -e "${YELLOW}Test Group 7: LocalStorage Integration${NC}"

# Test 18: Check ThemeContext saves to localStorage
if grep -q "localStorage.setItem.*theme" src/context/ThemeContext.jsx; then
  print_test "Theme saved to localStorage" "true" "true"
else
  print_test "Theme saved to localStorage" "true" "false"
fi

# Test 19: Check ThemeContext loads from localStorage
if grep -q "localStorage.getItem.*theme" src/context/ThemeContext.jsx; then
  print_test "Theme loaded from localStorage" "true" "true"
else
  print_test "Theme loaded from localStorage" "true" "false"
fi

# Test 20: Check dark class applied to document.documentElement
if grep -q "documentElement.classList" src/context/ThemeContext.jsx; then
  print_test "Dark class applied to document element" "true" "true"
else
  print_test "Dark class applied to document element" "true" "false"
fi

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
  echo -e "${GREEN}🎉 All dark mode tests passed!${NC}"
  exit 0
else
  echo -e "${RED}Some tests failed. Review output above.${NC}"
  exit 1
fi
