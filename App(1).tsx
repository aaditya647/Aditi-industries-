import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, Menu, X, Plus, Minus, ArrowRight, MapPin, Sparkles, ShieldCheck, Truck, Headphones } from 'lucide-react';

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  mrp: number;
  description: string;
  tag?: string;
  image: string;
};

const products: Product[] = [
  { id: 1, name: 'Premium Everyday Essentials', category: 'Daily Needs', price: 249, mrp: 299, description: 'Quality picks for everyday living.', tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=85' },
  { id: 2, name: 'Pantry Select Collection', category: 'Grocery', price: 399, mrp: 449, description: 'Carefully selected pantry favourites.', tag: 'BEST VALUE', image: 'https://images.unsplash.com/photo-1543168256-418811576931?w=900&q=85' },
  { id: 3, name: 'Home & Living Essentials', category: 'Home & Living', price: 549, mrp: 649, description: 'Thoughtful details for your home.', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85' },
  { id: 4, name: 'Personal Care Picks', category: 'Personal Care', price: 199, mrp: 249, description: 'Daily care, made simple.', image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&q=85' },
];

const categories = ['All Products', 'Grocery', 'Daily Needs', 'Home & Living', 'Personal Care'];

function App() {
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All Products');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1900);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleProducts = useMemo(() => products.filter((p) => {
    const categoryMatch = activeCategory === 'All Products' || p.category === activeCategory;
    const searchMatch = `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [activeCategory, search]);

  const cartItems = products.filter((p) => cart[p.id]);
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const total = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  const changeQty = (id: number, delta: number) => {
    setCart((current) => {
      const next = { ...current, [id]: Math.max(0, (current[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  };

  const placeOrder = () => {
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      alert('Please enter your name, phone number and local delivery address.');
      return;
    }
    const lines = cartItems.map((p) => `${p.name} x ${cart[p.id]} = ₹${p.price * cart[p.id]}`).join('%0A');
    const message = `Hello Aditi Industries,%0AI want to place an order:%0A${lines}%0ATotal: ₹${total}%0AName: ${encodeURIComponent(customer.name)}%0APhone: ${encodeURIComponent(customer.phone)}%0AAddress: ${encodeURIComponent(customer.address)}`;
    // Add your store WhatsApp number in the README before using live orders.
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  if (loading) {
    return <div className="loader-screen">
      <div className="loader-orbit orbit-one" /><div className="loader-orbit orbit-two" />
      <img className="loader-logo" src="/aditi-industries-logo.jpg" alt="Aditi Industries logo" />
      <div className="loader-brand">ADITI <span>INDUSTRIES</span></div>
      <div className="loader-caption">EVERYTHING YOU NEED, ALL IN ONE PLACE</div>
      <div className="loader-track"><span /></div>
      <div className="loader-status">PREPARING YOUR EXPERIENCE</div>
    </div>;
  }

  return <div className="app-shell">
    <div className="announcement"><Sparkles size={13} /> A premium local shopping experience <span>•</span> Serving our neighbourhood</div>
    <header className="site-header">
      <a className="brand" href="#home">
        <img className="brand-mark-img" src="/aditi-industries-logo.jpg" alt="Aditi Industries logo" />
        <span className="brand-copy"><strong>ADITI <em>INDUSTRIES</em></strong><small>EVERYTHING YOU NEED</small></span>
      </a>
      <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
        <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
        <a href="#shop" onClick={() => setMobileMenu(false)}>Shop</a>
        <a href="#about" onClick={() => setMobileMenu(false)}>Our Promise</a>
      </nav>
      <div className="header-actions">
        <label className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" /></label>
        <button className="icon-button cart-button" onClick={() => setCartOpen(true)} aria-label="Open cart"><ShoppingBag size={19} /><span>{cartCount}</span></button>
        <button className="icon-button mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X /> : <Menu />}</button>
      </div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow"><span /> THE NEIGHBOURHOOD'S PREMIUM STORE</div>
          <h1>Everyday shopping,<br /><i>beautifully elevated.</i></h1>
          <p>Discover a thoughtfully selected range of everyday essentials, delivered with care right to your neighbourhood.</p>
          <a className="gold-button" href="#shop">Explore the collection <ArrowRight size={17} /></a>
          <div className="hero-note"><MapPin size={15} /> Local shopping. Personal service.</div>
        </div>
        <div className="hero-art">
          <div className="hero-ring ring-a" /><div className="hero-ring ring-b" />
          <img src="/aditi-industries-logo.jpg" alt="Aditi Industries shopping bag emblem" />
          <div className="art-caption">CURATED FOR YOU <span>✦</span> DELIVERED LOCALLY</div>
        </div>
      </section>

      <section className="benefits" id="about">
        <div><Truck /><span><b>Local convenience</b><small>Delivery in our service area</small></span></div>
        <div><ShieldCheck /><span><b>Carefully selected</b><small>Quality-first products</small></span></div>
        <div><Headphones /><span><b>Personal support</b><small>Here when you need us</small></span></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow dark"><span /> THE COLLECTION</div><h2>Find your <i>everyday favourites.</i></h2></div><p>A considered selection for the things that make daily life easier.</p></div>
        <div className="category-row">{categories.map((category) => <button key={category} className={activeCategory === category ? 'category active' : 'category'} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
        <div className="product-grid">
          {visibleProducts.map((product, index) => <article className="product-card" key={product.id} style={{ animationDelay: `${index * 90}ms` }}>
            <div className="product-image"><img src={product.image} alt={product.name} />{product.tag && <span className="product-tag">{product.tag}</span>}<button className="quick-add" onClick={() => changeQty(product.id, 1)} aria-label={`Add ${product.name}`}><Plus size={18} /></button></div>
            <div className="product-info"><small>{product.category}</small><h3>{product.name}</h3><p>{product.description}</p><div className="price-line"><strong>₹{product.price}</strong><del>₹{product.mrp}</del><span>{Math.round((1 - product.price / product.mrp) * 100)}% OFF</span></div></div>
          </article>)}
        </div>
        {visibleProducts.length === 0 && <div className="empty-state">No products found. Try another search.</div>}
        <p className="demo-note">Sample products shown for design preview. Replace these with your actual products before launch.</p>
      </section>

      <section className="closing-banner"><div className="eyebrow"><span /> ADITI INDUSTRIES</div><h2>Good choices.<br /><i>Closer to home.</i></h2><p>Your local destination for the things you need, and the service you deserve.</p><a href="#shop" className="outline-button">Shop the collection <ArrowRight size={16} /></a></section>
    </main>

    <footer><div className="footer-brand">ADITI <span>INDUSTRIES</span></div><p>Everything You Need, All in One Place.</p><small>© {new Date().getFullYear()} Aditi Industries. All rights reserved.</small></footer>

    {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
      <div className="drawer-head"><div><small>YOUR SELECTION</small><h2>Shopping bag <span>({cartCount})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X /></button></div>
      {cartItems.length === 0 ? <div className="empty-cart"><ShoppingBag size={34} /><h3>Your bag is waiting.</h3><p>Add a few favourites to get started.</p><button className="gold-button" onClick={() => setCartOpen(false)}>Explore products</button></div> :
      <><div className="cart-lines">{cartItems.map((p) => <div className="cart-line" key={p.id}><img src={p.image} alt="" /><div className="cart-line-info"><b>{p.name}</b><strong>₹{p.price}</strong><div className="qty-control"><button onClick={() => changeQty(p.id, -1)}><Minus size={13} /></button><span>{cart[p.id]}</span><button onClick={() => changeQty(p.id, 1)}><Plus size={13} /></button></div></div></div>)}</div><div className="cart-bottom"><div className="total-line"><span>Subtotal</span><strong>₹{total}</strong></div><small>Delivery charges, if any, confirmed at order time.</small><button className="gold-button full" onClick={() => { setCartOpen(false); setOrderOpen(true); }}>Continue to checkout <ArrowRight size={16} /></button></div></>}
    </aside></div>}

    {orderOpen && <div className="modal-backdrop" onClick={() => setOrderOpen(false)}><div className="order-modal" onClick={(e) => e.stopPropagation()}><button className="icon-button modal-close" onClick={() => setOrderOpen(false)}><X /></button><div className="eyebrow dark"><span /> LOCAL ORDER</div><h2>Almost <i>yours.</i></h2><p>Enter your details and we'll prepare your order through WhatsApp.</p><form onSubmit={(e) => { e.preventDefault(); placeOrder(); }}><input required placeholder="Your full name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} /><input required inputMode="tel" placeholder="Mobile number" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} /><textarea required placeholder="Local delivery address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} /><button className="gold-button full" type="submit">Send order on WhatsApp <ArrowRight size={16} /></button></form><small className="privacy-note">Your details are used only to process this order.</small></div></div>}
  </div>;
}

export default App;
