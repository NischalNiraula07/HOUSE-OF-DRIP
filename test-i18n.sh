#!/bin/bash

# Internationalization (Task 22) Test Suite
# Tests i18n configuration, translations, components, and language switching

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

echo -e "${BLUE}🌍 Starting Internationalization (i18n) Task 22 Test Suite${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test Group 1: i18n Configuration Files
echo -e "${BLUE}📋 Test Group 1: i18n Configuration and Dependencies${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 1.1: i18n package installed
test_result "i18next package installed" \
  "$(grep -q '"i18next"' package.json && echo 'true' || echo 'false')" \
  "true"

# Test 1.2: react-i18next package installed
test_result "react-i18next package installed" \
  "$(grep -q '"react-i18next"' package.json && echo 'true' || echo 'false')" \
  "true"

# Test 1.3: language detector installed
test_result "i18next-browser-languagedetector installed" \
  "$(grep -q '"i18next-browser-languagedetector"' package.json && echo 'true' || echo 'false')" \
  "true"

# Test 1.4: i18n configuration file exists
test_result "i18n configuration file exists" \
  "$([ -f src/i18n/i18n.js ] && echo 'true' || echo 'false')" \
  "true"

# Test 1.5: i18n initialized in main.jsx
test_result "i18n initialized in main.jsx" \
  "$(grep -q "i18n" src/main.jsx && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 2: Translation Files
echo -e "${BLUE}🌐 Test Group 2: Translation Files${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 2.1: English translation file exists
test_result "English translation file exists" \
  "$([ -f src/i18n/locales/en.json ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.2: Spanish translation file exists
test_result "Spanish translation file exists" \
  "$([ -f src/i18n/locales/es.json ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.3: French translation file exists
test_result "French translation file exists" \
  "$([ -f src/i18n/locales/fr.json ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.4: German translation file exists
test_result "German translation file exists" \
  "$([ -f src/i18n/locales/de.json ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.5: English file contains navbar section
test_result "English file contains navbar translations" \
  "$(grep -q '\"navbar\"' src/i18n/locales/en.json && echo 'true' || echo 'false')" \
  "true"

# Test 2.6: Spanish file contains navbar section
test_result "Spanish file contains navbar translations" \
  "$(grep -q '\"navbar\"' src/i18n/locales/es.json && echo 'true' || echo 'false')" \
  "true"

# Test 2.7: All languages have common section
test_result "All languages have 'common' section" \
  "$([ $(grep -l '\"common\"' src/i18n/locales/*.json | wc -l) -eq 4 ] && echo 'true' || echo 'false')" \
  "true"

# Test 2.8: All languages have messages section
test_result "All languages have 'messages' section" \
  "$([ $(grep -l '\"messages\"' src/i18n/locales/*.json | wc -l) -eq 4 ] && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 3: Components with i18n
echo -e "${BLUE}🧩 Test Group 3: i18n Components${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 3.1: LanguageSelector component exists
test_result "LanguageSelector component created" \
  "$([ -f src/components/LanguageSelector.jsx ] && echo 'true' || echo 'false')" \
  "true"

# Test 3.2: LanguageSelector uses useTranslation
test_result "LanguageSelector uses useTranslation hook" \
  "$(grep -q 'useTranslation' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.3: LanguageSelector uses i18n.changeLanguage
test_result "LanguageSelector implements language change" \
  "$(grep -q 'changeLanguage' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.4: Navbar imports LanguageSelector
test_result "Navbar imports LanguageSelector" \
  "$(grep -q 'LanguageSelector' src/components/Navbar.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.5: Navbar uses useTranslation hook
test_result "Navbar uses useTranslation hook" \
  "$(grep -q 'useTranslation' src/components/Navbar.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.6: Navbar renders LanguageSelector
test_result "Navbar renders LanguageSelector component" \
  "$(grep -q '<LanguageSelector' src/components/Navbar.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.7: Navbar uses translation keys
test_result "Navbar uses translation keys (t function)" \
  "$(grep -q "t('navbar" src/components/Navbar.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 3.8: Footer imports useTranslation
test_result "Footer imports useTranslation" \
  "$(grep -q 'useTranslation' src/components/Footer.jsx && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 4: i18n Configuration Details
echo -e "${BLUE}⚙️  Test Group 4: i18n Configuration Details${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 4.1: i18n uses LanguageDetector
test_result "i18n configured with LanguageDetector" \
  "$(grep -q 'LanguageDetector' src/i18n/i18n.js && echo 'true' || echo 'false')" \
  "true"

# Test 4.2: i18n uses initReactI18next
test_result "i18n uses initReactI18next" \
  "$(grep -q 'initReactI18next' src/i18n/i18n.js && echo 'true' || echo 'false')" \
  "true"

# Test 4.3: Fallback language is English
test_result "Fallback language set to English" \
  "$(grep -q "fallbackLng: 'en'" src/i18n/i18n.js && echo 'true' || echo 'false')" \
  "true"

# Test 4.4: localStorage detection enabled
test_result "Language persistence via localStorage" \
  "$(grep -q 'localStorage' src/i18n/i18n.js && echo 'true' || echo 'false')" \
  "true"

# Test 4.5: All language resources imported
test_result "All 4 languages imported in config" \
  "$(grep -q "from './locales/" src/i18n/i18n.js && [ $(grep "from './locales/" src/i18n/i18n.js | wc -l) -eq 4 ] && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 5: Translation Content Quality
echo -e "${BLUE}📝 Test Group 5: Translation Content Coverage${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 5.1: English has store section
test_result "English contains store section" \
  "$(grep -q '"store"' src/i18n/locales/en.json && echo 'true' || echo 'false')" \
  "true"

# Test 5.2: Spanish translations have product section
test_result "Spanish contains product translations" \
  "$(grep -q '"product"' src/i18n/locales/es.json && echo 'true' || echo 'false')" \
  "true"

# Test 5.3: French has cart section
test_result "French contains cart translations" \
  "$(grep -q '"cart"' src/i18n/locales/fr.json && echo 'true' || echo 'false')" \
  "true"

# Test 5.4: German has admin section
test_result "German contains admin translations" \
  "$(grep -q '"admin"' src/i18n/locales/de.json && echo 'true' || echo 'false')" \
  "true"

# Test 5.5: English has auth section
test_result "English contains authentication translations" \
  "$(grep -q '"auth"' src/i18n/locales/en.json && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 6: Language Selector Features
echo -e "${BLUE}🌐 Test Group 6: Language Selector Features${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 6.1: LanguageSelector has language buttons
test_result "LanguageSelector includes language options" \
  "$(grep -q 'map' src/components/LanguageSelector.jsx && grep -q 'languages' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 6.2: Supports 4 languages
test_result "LanguageSelector supports 4 languages" \
  "$(grep -q "code: 'en'" src/components/LanguageSelector.jsx && grep -q "code: 'es'" src/components/LanguageSelector.jsx && grep -q "code: 'fr'" src/components/LanguageSelector.jsx && grep -q "code: 'de'" src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 6.3: Has flag emoji for each language
test_result "LanguageSelector includes language flags" \
  "$(grep -q '🇬🇧' src/components/LanguageSelector.jsx && grep -q '🇪🇸' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 6.4: Active language styling exists
test_result "LanguageSelector has active language styling" \
  "$(grep -q 'active' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 7: Integration Points
echo -e "${BLUE}🔗 Test Group 7: Integration Points${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 7.1: main.jsx imports i18n config
test_result "main.jsx imports i18n configuration" \
  "$(grep -q "i18n" src/main.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 7.2: Navbar uses navbar translation keys
test_result "Navbar uses navbar translation keys" \
  "$(grep -q "t('navbar" src/components/Navbar.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 7.3: HTML structure for language selector
test_result "LanguageSelector has HTML button elements" \
  "$(grep -q '<button' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

# Test 7.4: Styled components usage
test_result "LanguageSelector has styled components" \
  "$(grep -q 'padding\|margin\|color' src/components/LanguageSelector.jsx && echo 'true' || echo 'false')" \
  "true"

echo ""

# Test Group 8: JSON Validation
echo -e "${BLUE}✅ Test Group 8: Translation File Validity${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test 8.1: English JSON is valid
test_result "English translation JSON is valid" \
  "$(node -e "JSON.parse(require('fs').readFileSync('src/i18n/locales/en.json', 'utf8'))" 2>/dev/null && echo 'true' || echo 'false')" \
  "true"

# Test 8.2: Spanish JSON is valid
test_result "Spanish translation JSON is valid" \
  "$(node -e "JSON.parse(require('fs').readFileSync('src/i18n/locales/es.json', 'utf8'))" 2>/dev/null && echo 'true' || echo 'false')" \
  "true"

# Test 8.3: French JSON is valid
test_result "French translation JSON is valid" \
  "$(node -e "JSON.parse(require('fs').readFileSync('src/i18n/locales/fr.json', 'utf8'))" 2>/dev/null && echo 'true' || echo 'false')" \
  "true"

# Test 8.4: German JSON is valid
test_result "German translation JSON is valid" \
  "$(node -e "JSON.parse(require('fs').readFileSync('src/i18n/locales/de.json', 'utf8'))" 2>/dev/null && echo 'true' || echo 'false')" \
  "true"

echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}🌍 TEST SUMMARY${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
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
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✅ ALL TESTS PASSED!${NC}"
  exit 0
else
  echo -e "${RED}❌ SOME TESTS FAILED${NC}"
  exit 1
fi
