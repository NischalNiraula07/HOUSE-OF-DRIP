# Admin CMS Quick Reference

## 🎯 Quick Navigation

| What to Do | Go To | Action |
|-----------|-------|--------|
| View Dashboard | `/admin` | Check stats & overview |
| Edit Hero/Footer/About | `/admin/content` | Click tabs and update |
| Add Product | `/admin/products/manage` | Click "+ Add New Product" |
| Edit Product | `/admin/products/manage` | Click "Edit" button |
| Delete Product | `/admin/products/manage` | Click "Delete" button |
| View All Products | `/admin/products` | Browse catalog |
| View Orders | `/admin/orders` | Track customer orders |

---

## 💾 Content Location in localStorage

**Key**: `siteContent`  
**Where**: Browser Developer Tools → Application → Local Storage

### JSON Structure
```json
{
  "hero": { "title", "subtitle", "ctaText", "ctaLink" },
  "about": { "title", "description", "mission" },
  "footer": { "copyright", "address", "phone", "email" },
  "newsletter": { "title", "description", "placeholder" }
}
```

---

## 🔐 API Endpoints

```
POST /api/products              Create product
GET /api/products               Get all products
GET /api/products/:id           Get single product
PUT /api/products/:id           Update product
DELETE /api/products/:id        Delete product

GET /api/orders                 Get all orders
POST /api/orders                Create order
```

**Authentication**: `Authorization: Bearer {JWT_TOKEN}`

---

## ⚡ Fast Tips

✨ **Save Automatically**: Click "Save Changes" button
✨ **Instant Updates**: Hero/footer changes appear immediately
✨ **Product Changes**: Available in store instantly
✨ **Mobile Friendly**: Full CMS works on mobile
✨ **Responsive Tables**: Scroll horizontally on small screens

---

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| Changes not saving | Click "Save Changes" button |
| Product not appearing | Check if product has all required fields |
| Can't access admin | Login first with admin account |
| Form validation errors | Fill all required fields (*) |
| Backend error | Ensure server running on port 5001 |

---

## 🚀 Features

- ✅ Full product management (add/edit/delete)
- ✅ Hero section customization
- ✅ Footer & company info editor
- ✅ Newsletter settings
- ✅ About page editor
- ✅ Real-time updates
- ✅ Mobile responsive
- ✅ Secure with JWT auth
- ✅ Data persists in database & localStorage

---

## 📝 Required Fields

**For Products**:
- Product Name (*)
- Price (*)
- Category (*)
- Stock (optional, defaults to 0)
- Description (optional)
- Image URL (optional)

**For Hero**:
- Title
- Subtitle
- CTA Text
- CTA Link

---

## 🎨 Product Categories

- T-Shirt
- Denim
- Hoodie
- Jacket
- Accessories

---

## 📱 Sidebar Menu

```
📊 Dashboard      → /admin
✏️ Manage Products → /admin/products/manage
📦 Products       → /admin/products
📄 Content        → /admin/content
🛒 Orders         → /admin/orders
```

---

## 💡 Pro Tips

1. **Edit in Batches**: Change multiple products, then refresh
2. **Preview Changes**: Open home page in new tab while editing
3. **Backup Content**: Export siteContent from localStorage regularly
4. **Use Categories**: Helps customers find products easily
5. **Stock Management**: Keep track of inventory levels
6. **SEO Friendly**: Hero text affects first impression

---

## 🔄 Content Update Flow

```
Admin Panel → Save Button → localStorage/Database → Website Display
```

---

## 📞 Emergency Quick-Access Links

- **Admin Panel**: http://localhost:3002/admin
- **Home Page**: http://localhost:3002/
- **Store**: http://localhost:3002/store
- **API Server**: http://localhost:5001/api

---

## ✅ Checklist for New Product

- [ ] Product Name filled
- [ ] Price entered
- [ ] Category selected
- [ ] Description added (optional)
- [ ] Image URL added (optional)
- [ ] Stock quantity set
- [ ] "Create Product" clicked
- [ ] Success message appears
- [ ] Product visible in store

---

## 🎓 Example Edits

**Edit Hero Title**:
1. `/admin/content` → Hero Section tab
2. Change "Summer Collection" to "Spring Vibes"
3. Save Changes
4. Check home page → Updated! ✅

**Add New Product**:
1. `/admin/products/manage`
2. "+ Add New Product"
3. Fill: Name="Cool Hoodie", Price=49.99, Category="Hoodie"
4. "Create Product"
5. Product live in store! ✅

---

Generated: $(date)  
Last Updated: Admin CMS Implementation Complete
