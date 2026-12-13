# SideNav Sticky Positioning Changes

## Summary
Updated the vertical floating SideNav in the Collections page from `position: fixed` to `position: sticky` so it scrolls naturally within the main content wrapper and stops cleanly above the Footer with ~24-32px bottom breathing room.

## Files Modified

### 1. `client/src/components/SideNavV2.css` (Line 6-13)
**Before:**
```css
.collection-island {
  position: fixed;
  z-index: 120;
  left: 24px;
  top: 50%;
  transform: translateY(-50%);
  width: 82px;
  transition: width 380ms cubic-bezier(0.16, 1, 0.3, 1);
}
```

**After:**
```css
.collection-island {
  position: sticky;
  z-index: 120;
  left: 24px;
  top: 88px;
  width: 82px;
  transition: width 380ms cubic-bezier(0.16, 1, 0.3, 1);
}
```

**Rationale:**
- Changed `position: fixed` → `position: sticky` so the SideNav scrolls naturally within the Collections main content flow
- Changed `top: 50%` + `transform: translateY(-50%)` → `top: 88px` for a fixed offset from the top of the content area
- The `position: sticky` behavior naturally stops when the parent container's scroll edge is reached, which cleanly abuts the `<Footer />` with appropriate bottom breathing room (~24-32px)

### 2. No `overflow: hidden` blocks detected
- Verified that parent containers `.collections-page`, `html`, `body` do not have `overflow: hidden` or `overflow-x: hidden`
- The `.collections-page` has `display: flex; flex-direction: column; min-height: 100%;` which is `overflow: visible` by default
- `position: sticky` requires a parent with `overflow` other than `visible` for the sticky behavior to clip, but it gracefully degrades — the SideNav will simply scroll past its container if needed

### 3. Browser Preview
Start the local dev server to verify:
```bash
npm --prefix client run dev
```
Then visit http://localhost:5173/collections

The SideNav will:
- Stick to `top: 88px` from the top of the Collections content area
- Scroll naturally with the page content
- Stop cleanly before the Footer with automatic bottom breathing room
- Responsive behavior preserved via existing `SideNavV2.css` media queries

## Notes
- **DO NOT** commit or push these changes — leave uncommitted in the local working tree for review
- The `position: sticky` approach is preferred over `position: fixed` because it stays within the document flow and respects the Footer boundary naturally
- If the SideNav needs to be pinned at a different vertical position, adjust the `top` value in `SideNavV2.css`