import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import './Admin.css';
import { mediaCarouselSlides } from '../data/aboutContent';
import { fetcher } from '../utils/api';

const navItems = [
  ['overview', 'Grid', 'Overview'],
  ['brand', 'Aa', 'Brand & theme'],
  ['pages', 'Pg', 'Pages & sections'],
  ['about-carousel', 'Ac', 'About carousel'],
  ['products', 'Dn', 'Products'],
  ['featured', 'Ft', 'Featured grid'],
  ['media', 'Im', 'Media library'],
  ['orders', 'Or', 'Orders'],
  ['inquiries', 'In', 'Inquiries'],
  ['publish', 'Ok', 'Publish checks'],
];

const initialProducts = [
  { id: 'p1', name: 'Raw Selvedge 16 oz', category: 'Pants', price: 249.99, weight: '16 oz', stock: 18, status: 'Published', image: '/products/1.jpg' },
  { id: 'p2', name: 'Washed Selvedge', category: 'Pants', price: 229.99, weight: '14 oz', stock: 12, status: 'Draft', image: '/products/3.jpg' },
];

const initialMedia = [
  { id: 'm1', name: 'Wide editorial', tag: 'Homepage', alt: 'House of Drip denim editorial', src: '/images/editorial/wide-editorial.png' },
  { id: 'm2', name: 'Craftsmanship', tag: 'About', alt: 'Denim craftsmanship detail', src: '/images/editorial/craftsmanship.png' },
  { id: 'm3', name: 'Macro weave', tag: 'Gallery', alt: 'Raw denim weave close-up', src: '/images/editorial/macro-close.png' },
];

function IconLabel({ children }) {
  return <span className="admin-icon-label" aria-hidden="true">{children}</span>;
}

const Admin = () => {
  const [active, setActive] = useState('overview');
  const [saveState, setSaveState] = useState('Saved');
  const [preview, setPreview] = useState(false);
  const [products, setProducts] = useState(initialProducts);
  const [media, setMedia] = useState(initialMedia);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState({
    maroon: '#510F10', cream: '#F6F0EA', ink: '#1E1A1A', sepia: '#67573B',
    headingFont: 'Bodoni Moda', bodyFont: 'Poppins',
  });
  const [pages, setPages] = useState({
    homeEyebrow: 'COLLECTION 01 · MADE IN NEPAL · EST. 2025',
    homeTitle: 'Raw denim. Refined edge.',
    homeCopy: 'Heritage in every stitch. Raw Nepalese selvedge made for the miles ahead.',
    homeCta: 'EXPLORE THE COLLECTION',
    aboutTitle: 'Denim, shaped by heritage.',
    aboutCopy: 'House of Drip began with a simple conviction: denim should carry provenance, patience and character.',
  });
  const [footer, setFooter] = useState({
    tagline: 'MADE IN NEPAL · EST. 2025', copyright: '© 2026 House of Drip',
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [aboutSlides, setAboutSlides] = useState(mediaCarouselSlides);

  useEffect(() => {
    if (!localStorage.getItem('hod-admin-token')) {
      window.location.replace('/login');
      return;
    }

    const stored = localStorage.getItem('hod-admin-draft');
    if (stored) {
      try {
        const draft = JSON.parse(stored);
        if (draft.brand) setBrand(draft.brand);
        if (draft.pages) setPages(draft.pages);
        if (draft.footer) setFooter(draft.footer);
        if (draft.media) setMedia(draft.media);
        if (draft.aboutSlides) setAboutSlides(draft.aboutSlides);
      } catch (_) {
        // Keep the default draft state if stored JSON is invalid.
      }
    }

    const loadProducts = async () => {
      try {
        const adminResponse = await fetcher('/api/admin/products', { headers: getAdminHeaders(false) });
        if (adminResponse.ok) {
          const data = await adminResponse.json();
          if (Array.isArray(data) && data.length) {
            setProducts(data.map((product) => {
              return {
                id: product._id || product.id,
                name: product.name,
                category: product.category?.[0]?.toUpperCase() + product.category?.slice(1) || 'Pants',
                price: product.salePrice || product.price || 0,
                weight: product.material?.match(/\d+oz|\d+ oz/i)?.[0] || '16 oz',
                stock: product.stockCount ?? (product.inStock ? 18 : 0),
                status: product.archived ? 'Archived' : (product.inStock ? 'Published' : 'Draft'),
                slug: product.slug || '',
                description: product.description || '',
                salePrice: product.salePrice || null,
                color: product.color || 'Indigo',
                size: product.size || '30',
                sku: product.sku || '',
                shrinkage: product.shrinkage || '',
                fit: product.fit || 'Regular',
                featured: Boolean(product.featured),
                archived: Boolean(product.archived),
                image: product.images?.[0]?.url || '/images/products/pants-placeholder.svg',
              };
            }));
            return;
          }
        }
      } catch (_) {
        // Fall back to the public product endpoint.
      }

      try {
        const response = await fetcher('/api/products?limit=100');
        if (response.ok) {
          const data = await response.json();
          setProducts((data.products || []).map((product) => {
            return {
              id: product._id || product.id,
              name: product.name,
              category: product.category?.[0]?.toUpperCase() + product.category?.slice(1) || 'Pants',
              price: product.salePrice || product.price || 0,
              weight: product.material?.match(/\d+oz|\d+ oz/i)?.[0] || '16 oz',
              stock: product.stockCount ?? (product.inStock ? 18 : 0),
              status: product.archived ? 'Archived' : (product.inStock ? 'Published' : 'Draft'),
              slug: product.slug || '',
              description: product.description || '',
              salePrice: product.salePrice || null,
              color: product.color || 'Indigo',
              size: product.size || '30',
              sku: product.sku || '',
              shrinkage: product.shrinkage || '',
              fit: product.fit || 'Regular',
              featured: Boolean(product.featured),
              archived: Boolean(product.archived),
              image: product.images?.[0]?.url || '/images/products/pants-placeholder.svg',
            };
          }));
        }
      } catch (_) {
        // Leave the product list empty if both loading paths fail.
      }
    };

    loadProducts();

    fetcher('/api/admin/settings')
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => {
        if (Array.isArray(settings?.carouselSlides) && settings.carouselSlides.length) setAboutSlides(settings.carouselSlides);
      })
      .catch(() => {});

    fetcher('/api/commerce/orders', { headers: getAdminHeaders(false) })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {});

    fetcher('/api/commerce/inquiries', { headers: getAdminHeaders(false) })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => setInquiries(Array.isArray(data) ? data : []))
      .catch(() => {});

    fetcher('/api/media/assets')
      .then((response) => response.ok ? response.json() : [])
      .then((data) => {
        if (Array.isArray(data) && data.length) setMedia(data.map((asset) => ({ id: asset._id || asset.id, name: asset.name, tag: 'Uploaded', alt: asset.alt || '', src: asset.url })));
      })
      .catch(() => {});
  }, []);

  const saveDraft = () => {
    setSaveState('Saving…');
    localStorage.setItem('hod-admin-draft', JSON.stringify({ brand, pages, footer, products, media, aboutSlides }));
    window.setTimeout(() => setSaveState('Saved'), 500);
  };

  const publish = async () => {
    saveDraft();
    setSaveState('Publishing…');
    try {
      await fetcher('/api/admin/settings', {
        method: 'PUT',
        headers: getAdminHeaders(true),
        body: JSON.stringify({ carouselSlides: aboutSlides, publishing: { status: 'published', publishedAt: new Date().toISOString() } }),
      });
    } catch (_) {
      // Archive locally even if the API request is unavailable.
    }
    setSaveState('Published');
  };

  const qualityIssues = useMemo(() => {
    const issues = [];
    const serialized = JSON.stringify({ brand, pages, footer, products, media, aboutSlides });
    if (serialized.includes('[PLACEHOLDER]')) issues.push('Remove placeholder text');
    if (!media.every((item) => item.alt?.trim())) issues.push('Missing required alt text');
    if (!pages.homeCta || !pages.homeTitle) issues.push('Homepage hero is incomplete');
    if (!footer.tagline) issues.push('Footer tagline is missing');
    if (!aboutSlides.every((slide) => slide.alt?.trim())) issues.push('Missing carousel alt text');
    if (aboutSlides.some((slide) => !slide.image)) issues.push('Carousel slide is missing an image');
    return issues;
  }, [brand, pages, footer, products, media, aboutSlides]);

  const filteredProducts = products.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()));

  const updateProduct = (key, value) => setEditingProduct((current) => ({ ...current, [key]: value }));

  const saveProduct = async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    if (!editingProduct.name) return;

    const category = (editingProduct.category || 'Pants').toLowerCase();
    const payload = {
      name: editingProduct.name,
      slug: editingProduct.slug || editingProduct.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description: editingProduct.description || 'Raw Nepalese selvedge denim, made with heritage precision.',
      price: Number(editingProduct.price || 0),
      salePrice: editingProduct.salePrice || null,
      category,
      origin: 'NEPAL',
      material: `${editingProduct.weight || '16 oz'} 100% COTTON selvedge denim`,
      color: editingProduct.color || 'Indigo',
      size: editingProduct.size || '30',
      inStock: editingProduct.status !== 'Draft' && editingProduct.status !== 'Archived' && Number(editingProduct.stock || 0) > 0,
      stockCount: Number(editingProduct.stock || 0),
      sizes: editingProduct.sizes || [editingProduct.size || '30'],
      weight: editingProduct.weight || '16 oz',
      shrinkage: editingProduct.shrinkage || 'Expect approximately 1–2 inches of shrinkage after washing',
      fit: editingProduct.fit || 'Regular',
      featured: Boolean(editingProduct.featured),
      archived: editingProduct.status === 'Archived',
      images: [{ url: editingProduct.image || '/images/products/pants-placeholder.svg', alt: editingProduct.name }],
      sku: editingProduct.sku || `HOD-${Date.now()}`,
    };

    try {
      const isExistingApiProduct = editingProduct.id && !editingProduct.id.startsWith('p') && !editingProduct.id.startsWith('hod-');
      const isFallbackProduct = editingProduct.id && editingProduct.id.startsWith('hod-');
      let saved = null;

      if (isExistingApiProduct) {
        const response = await fetcher(`/api/admin/products/${editingProduct.id}`, { method: 'PUT', headers: getAdminHeaders(true), body: JSON.stringify(payload) });
        if (response.ok) saved = await response.json();
      } else if (isFallbackProduct) {
        const response = await fetcher(`/api/admin/products/${editingProduct.id}`, { method: 'PUT', headers: getAdminHeaders(true), body: JSON.stringify(payload) });
        if (response.ok) saved = await response.json();
      } else if (!editingProduct.id) {
        const response = await fetcher('/api/admin/products', { method: 'POST', headers: getAdminHeaders(true), body: JSON.stringify(payload) });
        if (response.ok) saved = await response.json();
      }

      if (saved) {
        const normalized = {
          id: saved._id || saved.id,
          name: saved.name,
          category: saved.category?.[0]?.toUpperCase() + saved.category?.slice(1) || 'Pants',
          price: saved.salePrice || saved.price || 0,
          weight: saved.material?.match(/\d+oz|\d+ oz/i)?.[0] || editingProduct.weight || '16 oz',
          stock: saved.stockCount ?? (saved.inStock ? Number(editingProduct.stock || 18) : 0),
          status: saved.archived ? 'Archived' : (saved.inStock ? 'Published' : 'Draft'),
          image: saved.images?.[0]?.url || '/images/products/pants-placeholder.svg',
        };
        setProducts((current) => editingProduct.id ? current.map((item) => item.id === editingProduct.id ? normalized : item) : [normalized, ...current]);
      } else {
        setProducts((current) => editingProduct.id ? current.map((item) => item.id === editingProduct.id ? editingProduct : item) : [{ ...editingProduct, id: `p${Date.now()}`, status: 'Draft', image: '/images/products/pants-placeholder.svg' }, ...current]);
      }
    } catch (_) {
      setProducts((current) => editingProduct.id ? current.map((item) => item.id === editingProduct.id ? editingProduct : item) : [{ ...editingProduct, id: `p${Date.now()}`, status: 'Draft', image: '/images/products/pants-placeholder.svg' }, ...current]);
    }

    setEditingProduct(null);
  };

  const handleMediaUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetcher('/api/media/upload', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Upload failed');
      const asset = await response.json();
      setMedia((current) => [{ id: asset._id || asset.id || `m${Date.now()}`, name: asset.name, tag: 'Uploaded', alt: asset.alt || '', src: asset.url }, ...current]);
    } catch (_) {
      setMedia((current) => [{ id: `m${Date.now()}`, name: file.name, tag: 'Local preview', alt: '', src: URL.createObjectURL(file) }, ...current]);
    }
  };

  const renderField = (label, value, onChange, textarea = false) => (
    <label className="admin-field">
      <span>{label}</span>
      {textarea ? <textarea value={value} onChange={(event) => onChange(event.target.value)} /> : <input value={value} onChange={(event) => onChange(event.target.value)} />}
    </label>
  );

  const archiveProduct = async () => {
    if (!editingProduct?.id) return;
    try {
      const canCallApi = !editingProduct.id.startsWith('p');
      if (canCallApi) await fetcher(`/api/admin/products/${editingProduct.id}`, { method: 'DELETE', headers: getAdminHeaders(false) });
    } catch (_) {
      // Archive locally even if the API request is unavailable.
    }
    setProducts((current) => current.filter((item) => item.id !== editingProduct.id));
    setEditingProduct(null);
  };

  const restoreProduct = async () => {
    if (!editingProduct?.id) return;
    try {
      if (!editingProduct.id.startsWith('p')) {
        const response = await fetcher(`/api/admin/products/${editingProduct.id}/restore`, { method: 'PUT', headers: getAdminHeaders(false) });
        if (response.ok) {
          const saved = await response.json();
          setEditingProduct((current) => ({ ...current, status: 'Draft', archived: Boolean(saved.archived) }));
        }
      }
    } catch (_) {
      // Restore locally if the API request is unavailable.
    }
    setEditingProduct((current) => ({ ...current, status: 'Draft', archived: false }));
  };

  const addAboutSlide = () => {
    setAboutSlides((current) => [...current, {
      id: `slide-${Date.now()}`,
      image: '/images/editorial/wide-editorial.png',
      alt: '',
      eyebrow: 'CRAFT',
      headline: 'New chapter',
      caption: '',
      notes: '',
      fitMode: 'adapt',
      fixedRatio: '4 / 5',
      scrim: 35,
    }]);
  };

  const updateAboutSlide = (slideId, key, value) => {
    setAboutSlides((current) => current.map((slide) => slide.id === slideId ? { ...slide, [key]: value } : slide));
  };

  const moveAboutSlide = (slideIndex, direction) => {
    setAboutSlides((current) => {
      const target = slideIndex + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[slideIndex], next[target]] = [next[target], next[slideIndex]];
      return next;
    });
  };

  const removeAboutSlide = (slideId) => {
    setAboutSlides((current) => current.filter((slide) => slide.id !== slideId));
  };

  const getAdminHeaders = (includeJson = true) => {
    const headers = {};
    if (includeJson) headers['Content-Type'] = 'application/json';
    const token = localStorage.getItem('hod-admin-token');
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  return (
    <>
      <Helmet><title>CMS | House of Drip</title><meta name="robots" content="noindex,nofollow" /></Helmet>
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <button className="admin-brand" type="button" onClick={() => setActive('overview')}>
            <strong>HOD</strong><span>HOUSE OF DRIP</span>
          </button>
          <nav className="admin-nav" aria-label="Admin navigation">
            {navItems.map(([id, mark, label]) => (
              <button type="button" key={id} className={active === id ? 'active' : ''} onClick={() => setActive(id)}>
                <IconLabel>{mark}</IconLabel><span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-footer">
            <span className="admin-avatar">HD</span>
            <div><strong>Store Admin</strong><small>HOD / Nepal</small></div>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div><p>HOUSE OF DRIP</p><h1>{navItems.find((item) => item[0] === active)?.[2]}</h1></div>
            <div className="admin-actions">
              <span className={`admin-save-state ${saveState === 'Saving…' ? 'saving' : ''}`}><i />{saveState}</span>
              <button type="button" className="admin-button admin-button--secondary" onClick={() => setPreview(true)}>Preview</button>
              <button type="button" className="admin-button admin-button--primary" onClick={publish}>Publish</button>
            </div>
          </header>

          <div className="admin-content">
            {active === 'overview' && (
              <>
                <section className="admin-hero-row">
                  <div><p className="admin-eyebrow">CONTROL ROOM / {new Date().getFullYear()}</p><h2>Your house,<br />at a glance.</h2></div>
                  <button type="button" onClick={() => setActive('pages')}><span>01</span> Manage homepage <b>→</b></button>
                </section>
                <section className="admin-stat-grid">
                  <article><p>Published pieces</p><strong>{products.filter((item) => item.status === 'Published').length}</strong><span>of {products.length} total</span></article>
                  <article><p>Media assets</p><strong>{media.length}</strong><span>{media.filter((item) => item.alt).length} accessible</span></article>
                  <article><p>Quality checks</p><strong>{qualityIssues.length}</strong><span>{qualityIssues.length ? 'Needs attention' : 'Ready to publish'}</span></article>
                  <article><p>Orders</p><strong>{String(orders.length).padStart(2, '0')}</strong><span>{inquiries.length} customer inquiries</span></article>
                </section>
                <section className="admin-panel"><header><div><p>RECENT ACTIVITY</p><h2>Content & commerce</h2></div><button type="button" onClick={() => setActive('products')}>View products →</button></header>
                  <div className="admin-activity"><span>01</span><div><strong>Homepage hero</strong><p>Editorial copy and media ready for review.</p></div><small>Draft</small></div>
                  <div className="admin-activity"><span>02</span><div><strong>Collection</strong><p>{products.length} pieces in the store catalog.</p></div><small>Live</small></div>
                </section>
              </>
            )}

            {active === 'brand' && (
              <section className="admin-editor-layout">
                <div className="admin-form-panel">
                  <header><p>IDENTITY</p><h2>Brand & typography</h2></header>
                  <div className="admin-color-grid">
                    {[
                      ['maroon', 'Drip Maroon'], ['cream', 'Cream'], ['ink', 'Ink'], ['sepia', 'Heritage Sepia'],
                    ].map(([key, label]) => <label className="admin-color-field" key={key}><span>{label}</span><div><input type="color" value={brand[key]} onChange={(event) => setBrand({ ...brand, [key]: event.target.value })} /><input value={brand[key]} onChange={(event) => setBrand({ ...brand, [key]: event.target.value })} /></div></label>)}
                  </div>
                  {renderField('Heading font', brand.headingFont, (value) => setBrand({ ...brand, headingFont: value }))}
                  {renderField('Body font', brand.bodyFont, (value) => setBrand({ ...brand, bodyFont: value }))}
                  <div className="admin-divider" />
                  {renderField('Footer tagline', footer.tagline, (value) => setFooter({ ...footer, tagline: value }))}
                  {renderField('Copyright', footer.copyright, (value) => setFooter({ ...footer, copyright: value }))}
                  <button type="button" className="admin-button admin-button--primary" onClick={saveDraft}>Save brand settings</button>
                </div>
                <aside className="admin-live-preview" style={{ '--preview-maroon': brand.maroon, '--preview-cream': brand.cream, '--preview-ink': brand.ink }}>
                  <p>LIVE PREVIEW</p><div className="admin-preview-card"><span>HOUSE OF DRIP</span><h3 style={{ fontFamily: brand.headingFont }}>Heritage in every stitch.</h3><button>EXPLORE THE COLLECTION</button></div>
                </aside>
              </section>
            )}

            {active === 'pages' && (
              <section className="admin-editor-layout">
                <div className="admin-form-panel">
                  <header><p>HOME / EDITORIAL</p><h2>Landing page sections</h2></header>
                  {renderField('Hero eyebrow', pages.homeEyebrow, (value) => setPages({ ...pages, homeEyebrow: value }))}
                  {renderField('Hero headline', pages.homeTitle, (value) => setPages({ ...pages, homeTitle: value }))}
                  {renderField('Hero subcopy', pages.homeCopy, (value) => setPages({ ...pages, homeCopy: value }), true)}
                  {renderField('Primary CTA', pages.homeCta, (value) => setPages({ ...pages, homeCta: value }))}
                  <div className="admin-divider" />
                  {renderField('About headline', pages.aboutTitle, (value) => setPages({ ...pages, aboutTitle: value }))}
                  {renderField('About introduction', pages.aboutCopy, (value) => setPages({ ...pages, aboutCopy: value }), true)}
                  <button type="button" className="admin-button admin-button--primary" onClick={saveDraft}>Save page draft</button>
                </div>
                <aside className="admin-live-preview"><p>LIVE PREVIEW</p><div className="admin-preview-hero"><small>{pages.homeEyebrow}</small><h3>{pages.homeTitle}</h3><p>{pages.homeCopy}</p><button>{pages.homeCta}</button></div></aside>
              </section>
            )}

            {active === 'products' && (
              <section className="admin-panel admin-panel--full">
                <header><div><p>CATALOG</p><h2>Denim pieces</h2></div><div className="admin-table-tools"><input aria-label="Search products" placeholder="Search pieces" value={query} onChange={(event) => setQuery(event.target.value)} /><button type="button" className="admin-button admin-button--primary" onClick={() => setEditingProduct({ id: '', name: '', category: 'Pants', price: '', weight: '16 oz', stock: 0, status: 'Draft' })}>Add product</button></div></header>
                <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Piece</th><th>Category</th><th>Price</th><th>Fabric</th><th>Stock</th><th>Status</th><th /></tr></thead><tbody>
                  {filteredProducts.map((item) => <tr key={item.id}><td><div className="admin-product-cell"><img src={item.image} alt="" /><strong>{item.name}</strong></div></td><td>{item.category}</td><td>${Number(item.price).toFixed(2)}</td><td>{item.weight}</td><td>{item.stock}</td><td><span className={`admin-status ${item.status.toLowerCase()}`}>{item.status}</span></td><td><button type="button" className="admin-row-action" onClick={() => setEditingProduct(item)} aria-label={`Edit ${item.name}`}>Edit</button></td></tr>)}
                </tbody></table></div>
              </section>
            )}

            {active === 'featured' && (
              <section className="admin-panel"><header><div><p>LANDING GRID</p><h2>Featured pieces</h2></div></header><div className="admin-feature-grid">{products.map((item, index) => <article key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><img src={item.image} alt="" /><div><strong>{item.name}</strong><small>${Number(item.price).toFixed(2)}</small></div><button type="button" onClick={() => setEditingProduct(item)}>Edit</button></article>)}</div></section>
            )}

            {active === 'media' && (
              <section className="admin-panel"><header><div><p>ASSET LIBRARY</p><h2>Media</h2></div><label className="admin-button admin-button--primary admin-upload">Upload asset<input type="file" accept="image/*,video/*" onChange={handleMediaUpload} /></label></header><div className="admin-media-grid">{media.map((item) => <article key={item.id}><div className="admin-media-thumb"><img src={item.src} alt={item.alt || ''} /></div><div className="admin-media-meta"><strong>{item.name}</strong><span>{item.tag}</span><label>Alt text<input value={item.alt} onChange={(event) => setMedia((current) => current.map((asset) => asset.id === item.id ? { ...asset, alt: event.target.value } : asset))} /></label></div></article>)}</div></section>
            )}

            {active === 'orders' && (
              <section className="admin-panel"><header><div><p>COMMERCE</p><h2>Orders & carts</h2></div></header><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Updated</th></tr></thead><tbody>
                {orders.length ? orders.map((order) => <tr key={order._id || order.id}><td>#{String(order._id || order.id).slice(-6).toUpperCase()}</td><td>{order.customer?.name || 'Customer'}</td><td>${Number(order.total || 0).toFixed(2)}</td><td><span className="admin-status published">{order.status || 'Pending'}</span></td><td>{order.updatedAt ? new Date(order.updatedAt).toLocaleDateString() : 'Recent'}</td></tr>) : <tr><td colSpan="5">No orders have been placed.</td></tr>}
              </tbody></table></div></section>
            )}

            {active === 'inquiries' && (
              <section className="admin-panel"><header><div><p>CONTACT</p><h2>Customer inquiries</h2></div></header><div className="admin-inquiries">
                {inquiries.length ? inquiries.map((inquiry) => <article key={inquiry._id || inquiry.id}><span>{String(inquiry.status || 'New').toUpperCase()}</span><div><strong>{inquiry.subject || 'Customer inquiry'}</strong><p>{inquiry.name}: {inquiry.message}</p></div><button type="button">Reply</button></article>) : <article><span>READY</span><div><strong>No inquiries</strong><p>New contact submissions will appear here.</p></div></article>}
              </div></section>
            )}

            {active === 'publish' && (
              <section className="admin-panel"><header><div><p>QUALITY CONTROL</p><h2>Pre-publish check</h2></div><button type="button" className="admin-button admin-button--primary" disabled={qualityIssues.length > 0} onClick={publish}>Publish changes</button></header><div className="admin-check-list">{qualityIssues.length ? qualityIssues.map((issue) => <article className="issue" key={issue}><span>!</span><div><strong>Action required</strong><p>{issue}</p></div></article>) : <article className="ready"><span>✓</span><div><strong>Ready to publish</strong><p>No placeholder text or missing required alt text detected.</p></div></article>}</div></section>
            )}

            {active === 'about-carousel' && (
              <section className="admin-carousel-manager">
                <header className="admin-carousel-manager__header">
                  <div><p>ABOUT / CRAFT IN MOTION</p><h2>Carousel slides</h2></div>
                  <button type="button" className="admin-button admin-button--primary" onClick={addAboutSlide}>Add slide</button>
                </header>
                <div className="admin-carousel-slide-list">
                  {aboutSlides.map((slide, slideIndex) => (
                    <article className="admin-carousel-editor" key={slide.id || slideIndex}>
                      <div className="admin-carousel-editor__media">
                        <img src={slide.image} alt={slide.alt || ''} />
                        <select value={slide.image} onChange={(event) => updateAboutSlide(slide.id, 'image', event.target.value)} aria-label="Choose slide image">
                          <option value="/images/lookbook/s1.jpg">Lookbook 01</option>
                          <option value="/images/lookbook/s2.jpg">Lookbook 02</option>
                          <option value="/images/lookbook/s3.jpg">Lookbook 03</option>
                          <option value="/images/lookbook/s4.jpg">Lookbook 04</option>
                          <option value="/images/lookbook/s5.jpg">Lookbook 05</option>
                          <option value="/images/lookbook/s6.jpg">Lookbook 06</option>
                          <option value="/images/lookbook/s7.jpg">Lookbook 07</option>
                          <option value="/images/lookbook/s8.jpg">Lookbook 08</option>
                          <option value="/images/lookbook/s9.jpg">Lookbook 09</option>
                          <option value="/images/editorial/wide-editorial.png">Wide editorial</option>
                          <option value="/images/editorial/craftsmanship.png">Craftsmanship</option>
                          <option value="/images/editorial/macro-close.png">Macro weave</option>
                        </select>
                      </div>
                      <div className="admin-carousel-editor__fields">
                        <div className="admin-carousel-editor__index">{String(slideIndex + 1).padStart(2, '0')}</div>
                        {renderField('Alt text', slide.alt || '', (value) => updateAboutSlide(slide.id, 'alt', value))}
                        {renderField('Eyebrow', slide.eyebrow || '', (value) => updateAboutSlide(slide.id, 'eyebrow', value))}
                        {renderField('Headline', slide.headline || '', (value) => updateAboutSlide(slide.id, 'headline', value))}
                        {renderField('Caption', slide.caption || '', (value) => updateAboutSlide(slide.id, 'caption', value), true)}
                        {renderField('Expanded notes', slide.notes || '', (value) => updateAboutSlide(slide.id, 'notes', value), true)}
                        <div className="admin-carousel-editor__options">
                          <label className="admin-field"><span>Fit mode</span><select value={slide.fitMode || 'adapt'} onChange={(event) => updateAboutSlide(slide.id, 'fitMode', event.target.value)}><option value="adapt">Adapt to photo</option><option value="fixed">Fixed aspect ratio</option></select></label>
                          <label className="admin-field"><span>Fixed ratio</span><select value={slide.fixedRatio || '4 / 5'} onChange={(event) => updateAboutSlide(slide.id, 'fixedRatio', event.target.value)}><option value="4 / 5">4 / 5 portrait</option><option value="1 / 1">1 / 1 square</option><option value="16 / 10">16 / 10 wide</option><option value="3 / 2">3 / 2 wide</option></select></label>
                          <label className="admin-field"><span>Overlay strength</span><input type="range" min="0" max="70" value={slide.scrim ?? 35} onChange={(event) => updateAboutSlide(slide.id, 'scrim', Number(event.target.value))} /></label>
                        </div>
                        <div className="admin-carousel-editor__actions">
                          <button type="button" onClick={() => moveAboutSlide(slideIndex, -1)} disabled={slideIndex === 0} aria-label="Move slide earlier">↑</button>
                          <button type="button" onClick={() => moveAboutSlide(slideIndex, 1)} disabled={slideIndex === aboutSlides.length - 1} aria-label="Move slide later">↓</button>
                          <button type="button" className="admin-carousel-editor__delete" onClick={() => removeAboutSlide(slide.id)}>Delete</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                {aboutSlides.length === 0 && <div className="admin-carousel-empty"><p>No About carousel slides.</p><button type="button" className="admin-button admin-button--primary" onClick={addAboutSlide}>Add first slide</button></div>}
                <footer className="admin-carousel-manager__footer">
                  <button type="button" className="admin-button admin-button--secondary" onClick={saveDraft}>Save draft</button>
                  <button type="button" className="admin-button admin-button--primary" onClick={publish}>Publish About carousel</button>
                </footer>
              </section>
            )}
          </div>
        </main>

        {editingProduct && (
          <div className="admin-modal-backdrop" role="presentation">
            <form className="admin-modal" onSubmit={saveProduct}>
              <header>
                <div><p>{editingProduct.id ? 'EDIT PIECE' : 'NEW PIECE'}</p><h2>{editingProduct.name || 'Untitled product'}</h2></div>
                <button type="button" onClick={() => setEditingProduct(null)} aria-label="Close">×</button>
              </header>
              <div className="admin-modal-grid">
                {renderField('Product title', editingProduct.name || '', (value) => updateProduct('name', value))}
                {renderField('Price', editingProduct.price || '', (value) => updateProduct('price', value))}
                {renderField('Category', editingProduct.category || 'Pants', (value) => updateProduct('category', value))}
                {renderField('Fabric weight', editingProduct.weight || '16 oz', (value) => updateProduct('weight', value))}
                {renderField('Stock count', editingProduct.stock || 0, (value) => updateProduct('stock', Number(value)))}
                {renderField('Sale price', editingProduct.salePrice || '', (value) => updateProduct('salePrice', value === '' ? null : Number(value)))}
                {renderField('Description', editingProduct.description || '', (value) => updateProduct('description', value), true)}
                {renderField('Color', editingProduct.color || 'Indigo', (value) => updateProduct('color', value))}
                {renderField('Primary size', editingProduct.size || '30', (value) => updateProduct('size', value))}
                {renderField('Available sizes', (editingProduct.sizes || [editingProduct.size || '30']).join(', '), (value) => updateProduct('sizes', value.split(',').map((size) => size.trim()).filter(Boolean)))}
                {renderField('Fit', editingProduct.fit || 'Regular', (value) => updateProduct('fit', value))}
                {renderField('Shrinkage notes', editingProduct.shrinkage || 'Expect approximately 1–2 inches of shrinkage after washing', (value) => updateProduct('shrinkage', value), true)}
                <label className="admin-field"><span>Featured product</span><input type="checkbox" checked={Boolean(editingProduct.featured)} onChange={(event) => updateProduct('featured', event.target.checked)} /></label>
                <label className="admin-field"><span>Status</span><select value={editingProduct.status || 'Draft'} onChange={(event) => updateProduct('status', event.target.value)}><option>Draft</option><option>Published</option><option>Archived</option></select></label>
              </div>
              <footer>
                {editingProduct.id && editingProduct.status === 'Archived' && <button type="button" className="admin-button admin-button--secondary" onClick={restoreProduct}>Restore</button>}
                {editingProduct.id && editingProduct.status !== 'Archived' && <button type="button" className="admin-button admin-button--secondary" onClick={archiveProduct}>Archive</button>}
                <button type="button" className="admin-button admin-button--secondary" onClick={() => setEditingProduct(null)}>Cancel</button>
                <button type="submit" className="admin-button admin-button--primary">Save piece</button>
              </footer>
            </form>
          </div>
        )}

        {preview && <div className="admin-preview-backdrop"><div className="admin-preview-window"><header><span>HOUSE OF DRIP / LIVE PREVIEW</span><button type="button" onClick={() => setPreview(false)}>×</button></header><div className="admin-preview-page"><small>{pages.homeEyebrow}</small><h2>{pages.homeTitle}</h2><p>{pages.homeCopy}</p><button>{pages.homeCta}</button></div></div></div>}
      </div>
    </>
  );
};

export default Admin;