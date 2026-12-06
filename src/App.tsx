import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  ArrowRight,
  MapPin,
  Sparkles,
  ShieldCheck,
  Truck,
  Headphones,
} from 'lucide-react';
import { supabase } from './supabase';

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  mrp: number;
  description: string;
  tag?: string;
  image: string;
};

type CategoryRow = {
  id: string;
  name: string;
  is_active: boolean;
};

type ProductRow = {
  id: string;
  name: string;
  category_id: string | null;
  price: number | string | null;
  mrp: number | string | null;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  tag?: string | null;
};

const WHATSAPP_NUMBER = '916200212035';

const SHOP_LATITUDE = 26.355245;
const SHOP_LONGITUDE = 86.070873;
const FREE_DELIVERY_KM = 2.5;
const MAX_DELIVERY_KM = 10;
const EXTRA_KM_CHARGE = 13;

function getDeliveryEstimate(latitude: number, longitude: number) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(latitude - SHOP_LATITUDE);
  const dLng = toRadians(longitude - SHOP_LONGITUDE);
  const lat1 = toRadians(SHOP_LATITUDE);
  const lat2 = toRadians(latitude);

  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const distanceKm =
    2 * earthRadiusKm * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  const roundedDistanceKm = Number(distanceKm.toFixed(2));
  const extraKm = Math.ceil(Math.max(0, distanceKm - FREE_DELIVERY_KM));
  const deliveryCharge = extraKm * EXTRA_KM_CHARGE;

  return { distanceKm: roundedDistanceKm, deliveryCharge };
}

function App() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All Products']);
  const [loadError, setLoadError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Products');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    mapsUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryEstimate, setDeliveryEstimate] = useState<{
    distanceKm: number;
    deliveryCharge: number;
  } | null>(null);
  const [locationChecking, setLocationChecking] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    if (!orderOpen) return;

    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location access.');
      return;
    }

    let isActive = true;
    setLocationChecking(true);
    setLocationError('');
    setDeliveryEstimate(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isActive) return;
        const estimate = getDeliveryEstimate(
          position.coords.latitude,
          position.coords.longitude
        );
        setDeliveryEstimate(estimate);
        setLocationChecking(false);
      },
      (error) => {
        if (!isActive) return;
        setLocationChecking(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Please allow location access to calculate delivery.'
            : 'Could not detect your location. Please try again.'
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );

    return () => {
      isActive = false;
    };
  }, [orderOpen]);

  useEffect(() => {
    let isMounted = true;

    const loadStoreData = async () => {
      setLoading(true);
      setLoadError('');

      try {
        const [categoryResult, productResult] = await Promise.all([
          supabase
            .from('categories')
            .select('id, name, is_active')
            .eq('is_active', true)
            .order('name'),
          supabase
            .from('products')
            .select('*')
            .eq('is_active', true)
            .order('created_at', { ascending: false }),
        ]);

        if (categoryResult.error) {
          throw new Error(`Categories: ${categoryResult.error.message}`);
        }

        if (productResult.error) {
          throw new Error(`Products: ${productResult.error.message}`);
        }

        const categoryRows = (categoryResult.data || []) as CategoryRow[];
        const productRows = (productResult.data || []) as ProductRow[];

        const categoryNames = new Map(
          categoryRows.map((category) => [category.id, category.name])
        );

        const mappedProducts: Product[] = productRows.map((product) => {
          const price = Number(product.price) || 0;
          const mrp = Number(product.mrp) || price;

          return {
            id: product.id,
            name: product.name || 'Unnamed product',
            category: product.category_id
              ? categoryNames.get(product.category_id) || 'Other'
              : 'Other',
            price,
            mrp,
            description:
              product.description ||
              'Quality selection from Aditi Industries.',
            image: product.image_url || '/aditi-industries-logo.jpg',
            tag: product.tag || undefined,
          };
        });

        if (isMounted) {
          setCategories([
            'All Products',
            ...categoryRows.map((category) => category.name),
          ]);
          setProducts(mappedProducts);
        }
      } catch (error) {
        console.error('Unable to load store data:', error);

        if (isMounted) {
          const message =
            error instanceof Error ? error.message : 'Unknown loading error';

          setLoadError(
            `We could not load the products. ${message}. Please check the Supabase products table and public access policy.`
          );
          setProducts([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadStoreData();

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const categoryMatch =
          activeCategory === 'All Products' ||
          product.category === activeCategory;

        const searchMatch = `${product.name} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase().trim());

        return categoryMatch && searchMatch;
      }),
    [products, activeCategory, search]
  );

  const cartItems = products.filter((product) => cart[product.id] > 0);
  const cartCount = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0
  );
  const total = cartItems.reduce(
    (sum, product) => sum + product.price * cart[product.id],
    0
  );

  const changeQty = (id: string, delta: number) => {
    setCart((current) => {
      const next = {
        ...current,
        [id]: Math.max(0, (current[id] || 0) + delta),
      };
      if (!next[id]) delete next[id];
      return next;
    });
  };

  const placeOrder = async () => {
    if (isSubmitting) return;

    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim() ||
      !customer.mapsUrl.trim()
    ) {
      alert(
        'Please enter your name, phone number, full address and Google Maps location URL.'
      );
      return;
    }

    if (cartItems.length === 0) {
      alert('Your shopping bag is empty.');
      return;
    }

    try {
      const mapUrl = new URL(customer.mapsUrl.trim());
      const host = mapUrl.hostname.toLowerCase();
      const allowedHosts = [
        'maps.app.goo.gl',
        'goo.gl',
        'google.com',
        'www.google.com',
        'maps.google.com',
      ];

      if (
        mapUrl.protocol !== 'https:' ||
        !allowedHosts.includes(host) ||
        (
          ['google.com', 'www.google.com', 'maps.google.com'].includes(host) &&
          !mapUrl.pathname.startsWith('/maps')
        ) ||
        (host === 'goo.gl' && !mapUrl.pathname.startsWith('/maps'))
      ) {
        alert('Please paste a valid Google Maps sharing link.');
        return;
      }
    } catch {
      alert('Please paste a valid Google Maps sharing link.');
      return;
    }

    if (!navigator.geolocation) {
      alert(
        'Your browser does not support location access. Please open the website in Chrome and try again.'
      );
      return;
    }

    // Open a tab during the user action; the browser may still block it.
    const whatsappWindow = window.open('about:blank', '_blank');
    setIsSubmitting(true);

    try {
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0,
          });
        }
      );

      const currentEstimate = getDeliveryEstimate(
        position.coords.latitude,
        position.coords.longitude
      );
      setDeliveryEstimate(currentEstimate);

      if (currentEstimate.distanceKm > MAX_DELIVERY_KM) {
        throw new Error(
          `Sorry, delivery is available only within ${MAX_DELIVERY_KM} km. Your detected distance is ${currentEstimate.distanceKm} km.`
        );
      }

      const { data, error } = await supabase.functions.invoke('place-order', {
        body: {
          customer_name: customer.name.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          maps_url: customer.mapsUrl.trim(),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          items: cartItems.map((product) => ({
            product_id: product.id,
            quantity: cart[product.id],
          })),
        },
      });

      if (error) throw error;
      if (!data?.success) {
        throw new Error(
          data?.error || 'Unable to place your order. Please try again.'
        );
      }

      const productDetails = cartItems
        .map(
          (product) =>
            `• ${product.name} x ${cart[product.id]} = ₹${(
              product.price * cart[product.id]
            ).toFixed(2)}`
        )
        .join('\n');

      const whatsappMessage = [
        'NEW ORDER - ADITI INDUSTRIES',
        '',
        `Order ID: ${data.order_id}`,
        '',
        'CUSTOMER DETAILS',
        `Name: ${customer.name.trim()}`,
        `Phone: ${customer.phone.trim()}`,
        `Address: ${customer.address.trim()}`,
        `Google Maps: ${customer.mapsUrl.trim()}`,
        '',
        'ORDER ITEMS',
        productDetails,
        '',
        `Subtotal: ₹${Number(data.subtotal).toFixed(2)}`,
        `Delivery Distance: ${data.distance_km} km`,
        `Delivery Charge: ₹${Number(data.delivery_charge).toFixed(2)}`,
        `Total Bill: ₹${Number(data.total).toFixed(2)}`,
        '',
        'Payment: Cash on Delivery',
        'Payment Status: Pending',
        '',
        'Please confirm this order.',
      ].join('\n');

      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          whatsappMessage
        )}`;

      alert(
        `Order saved successfully!\n\nOrder ID: ${data.order_id}\nDelivery distance: ${data.distance_km} km\nDelivery charge: ₹${data.delivery_charge}\nTotal: ₹${data.total}\n\nWhatsApp will now open with the order details. Please press Send.`
      );

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }

      setCart({});
      setCustomer({ name: '', phone: '', address: '', mapsUrl: '' });
      setOrderOpen(false);
    } catch (error) {
      console.error('Order placement failed:', error);

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      const message =
        error instanceof GeolocationPositionError
          ? error.code === error.PERMISSION_DENIED
            ? 'Please allow location access to place your order.'
            : 'Unable to get your current location. Please try again.'
          : error instanceof Error
            ? error.message
            : 'Unable to place your order. Please try again.';

      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-screen">
        <div className="loader-orbit orbit-one" />
        <div className="loader-orbit orbit-two" />
        <img
          className="loader-logo"
          src="/aditi-industries-logo.jpg"
          alt="Aditi Industries logo"
        />
        <div className="loader-brand">
          ADITI <span>INDUSTRIES</span>
        </div>
        <div className="loader-caption">
          EVERYTHING YOU NEED, ALL IN ONE PLACE
        </div>
        <div className="loader-track">
          <span />
        </div>
        <div className="loader-status">PREPARING YOUR EXPERIENCE</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="announcement">
        <Sparkles size={13} /> A premium local shopping experience <span>•</span>{' '}
        Serving our neighbourhood
      </div>

      <header className="site-header">
        <a className="brand" href="#home">
          <img
            className="brand-mark-img"
            src="/aditi-industries-logo.jpg"
            alt="Aditi Industries logo"
          />
          <span className="brand-copy">
            <strong>
              ADITI <em>INDUSTRIES</em>
            </strong>
            <small>EVERYTHING YOU NEED</small>
          </span>
        </a>

        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#shop" onClick={() => setMobileMenu(false)}>Shop</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>Our Promise</a>
        </nav>

        <div className="header-actions">
          <label className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products"
            />
          </label>
          <button
            className="icon-button cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Open cart"
          >
            <ShoppingBag size={19} />
            <span>{cartCount}</span>
          </button>
          <button
            className="icon-button mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-glow" />
          <div className="hero-content">
            <div className="eyebrow">
              <span /> THE NEIGHBOURHOOD'S PREMIUM STORE
            </div>
            <h1>
              Everyday shopping,
              <br />
              <i>beautifully elevated.</i>
            </h1>
            <p>
              Discover a thoughtfully selected range of everyday essentials,
              delivered with care right to your neighbourhood.
            </p>
            <a className="gold-button" href="#shop">
              Explore the collection <ArrowRight size={17} />
            </a>
            <div className="hero-note">
              <MapPin size={15} /> Local shopping. Personal service.
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-ring ring-a" />
            <div className="hero-ring ring-b" />
            <img
              src="/aditi-industries-logo.jpg"
              alt="Aditi Industries shopping bag emblem"
            />
            <div className="art-caption">
              CURATED FOR YOU <span>✦</span> DELIVERED LOCALLY
            </div>
          </div>
        </section>

        <section className="benefits" id="about">
          <div>
            <Truck />
            <span>
              <b>Local convenience</b>
              <small>Delivery in our service area</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              <b>Carefully selected</b>
              <small>Quality-first products</small>
            </span>
          </div>
          <div>
            <Headphones />
            <span>
              <b>Personal support</b>
              <small>Here when you need us</small>
            </span>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark">
                <span /> THE COLLECTION
              </div>
              <h2>
                Find your <i>everyday favourites.</i>
              </h2>
            </div>
            <p>
              A considered selection for the things that make daily life easier.
            </p>
          </div>

          <div className="category-row">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category ? 'category active' : 'category'
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loadError && (
            <div className="empty-state" role="alert">{loadError}</div>
          )}

          {!loadError && (
            <>
              <div className="product-grid">
                {visibleProducts.map((product, index) => (
                  <article
                    className="product-card"
                    key={product.id}
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <div className="product-image">
                      <img src={product.image} alt={product.name} />
                      {product.tag && (
                        <span className="product-tag">{product.tag}</span>
                      )}
                      <button
                        className="quick-add"
                        onClick={() => changeQty(product.id, 1)}
                        aria-label={`Add ${product.name}`}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <div className="product-info">
                      <small>{product.category}</small>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <div className="price-line">
                        <strong>₹{product.price}</strong>
                        {product.mrp > product.price && (
                          <>
                            <del>₹{product.mrp}</del>
                            <span>
                              {Math.round((1 - product.price / product.mrp) * 100)}% OFF
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {visibleProducts.length === 0 && (
                <div className="empty-state">
                  {products.length === 0
                    ? 'No active products are currently available.'
                    : 'No products found. Try another search or category.'}
                </div>
              )}
            </>
          )}
        </section>

        <section className="closing-banner">
          <div className="eyebrow"><span /> ADITI INDUSTRIES</div>
          <h2>
            Good choices.
            <br />
            <i>Closer to home.</i>
          </h2>
          <p>
            Your local destination for the things you need, and the service you deserve.
          </p>
          <a href="#shop" className="outline-button">
            Shop the collection <ArrowRight size={16} />
          </a>
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          ADITI <span>INDUSTRIES</span>
        </div>
        <p>Everything You Need, All in One Place.</p>
        <small>
          © {new Date().getFullYear()} Aditi Industries. All rights reserved.
        </small>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            className="cart-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-head">
              <div>
                <small>YOUR SELECTION</small>
                <h2>Shopping bag <span>({cartCount})</span></h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={34} />
                <h3>Your bag is waiting.</h3>
                <p>Add a few favourites to get started.</p>
                <button
                  className="gold-button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore products
                </button>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {cartItems.map((product) => (
                    <div className="cart-line" key={product.id}>
                      <img src={product.image} alt="" />
                      <div className="cart-line-info">
                        <b>{product.name}</b>
                        <strong>₹{product.price}</strong>
                        <div className="qty-control">
                          <button
                            onClick={() => changeQty(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{cart[product.id]}</span>
                          <button
                            onClick={() => changeQty(product.id, 1)}
                            aria-label={`Add one ${product.name}`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-bottom">
                  <div className="total-line">
                    <span>Subtotal</span>
                    <strong>₹{total.toFixed(2)}</strong>
                  </div>
                  <small>
                    Delivery charges, if any, confirmed at order time.
                  </small>
                  <button
                    className="gold-button full"
                    onClick={() => {
                      setCartOpen(false);
                      setOrderOpen(true);
                    }}
                  >
                    Continue to checkout <ArrowRight size={16} />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {orderOpen && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!isSubmitting) setOrderOpen(false);
          }}
        >
          <div
            className="order-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              onClick={() => setOrderOpen(false)}
              disabled={isSubmitting}
            >
              <X />
            </button>
            <div className="eyebrow dark"><span /> LOCAL ORDER</div>
            <h2>Almost <i>yours.</i></h2>
            <p>
              Enter your details and share your Google Maps location to place your local delivery order.
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                placeOrder();
              }}
            >
              <input
                required
                placeholder="Your full name"
                value={customer.name}
                onChange={(event) =>
                  setCustomer({ ...customer, name: event.target.value })
                }
              />
              <input
                required
                inputMode="tel"
                placeholder="Mobile number"
                value={customer.phone}
                onChange={(event) =>
                  setCustomer({ ...customer, phone: event.target.value })
                }
              />
              <textarea
                required
                placeholder="House / shop number, street, landmark and full delivery address"
                value={customer.address}
                onChange={(event) =>
                  setCustomer({ ...customer, address: event.target.value })
                }
              />
              <input
                required
                type="url"
                inputMode="url"
                placeholder="Paste Google Maps location link (required)"
                value={customer.mapsUrl}
                onChange={(event) =>
                  setCustomer({ ...customer, mapsUrl: event.target.value })
                }
              />
              <small className="privacy-note">
                Open Google Maps, select your delivery location, tap Share, and paste the copied link here. Location permission is also required to calculate delivery charges.
              </small>

              <div
                className="delivery-estimate"
                style={{
                  margin: '14px 0',
                  padding: '15px',
                  border: '1px solid rgba(190, 155, 83, 0.35)',
                  borderRadius: '14px',
                  background: 'rgba(190, 155, 83, 0.08)',
                  color: '#173d32',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <strong>Delivery estimate</strong>
                  <span style={{ fontWeight: 700 }}>
                    {locationChecking
                      ? 'Checking location...'
                      : deliveryEstimate
                        ? deliveryEstimate.distanceKm > MAX_DELIVERY_KM
                          ? 'Not serviceable'
                          : deliveryEstimate.deliveryCharge === 0
                            ? 'FREE'
                            : `₹${deliveryEstimate.deliveryCharge.toFixed(2)}`
                        : 'Location required'}
                  </span>
                </div>
                {deliveryEstimate && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '9px' }}>
                      <span>Detected distance</span>
                      <strong>{deliveryEstimate.distanceKm} km</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '7px' }}>
                      <span>Delivery charge</span>
                      <strong>
                        {deliveryEstimate.distanceKm > MAX_DELIVERY_KM
                          ? 'Unavailable'
                          : deliveryEstimate.deliveryCharge === 0
                            ? 'FREE'
                            : `₹${deliveryEstimate.deliveryCharge.toFixed(2)}`}
                      </strong>
                    </div>
                    {deliveryEstimate.distanceKm <= MAX_DELIVERY_KM && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '7px' }}>
                        <span>Estimated total</span>
                        <strong>₹{(total + deliveryEstimate.deliveryCharge).toFixed(2)}</strong>
                      </div>
                    )}
                  </>
                )}
                {locationError && (
                  <p role="alert" style={{ margin: '9px 0 0', fontSize: '13px' }}>
                    {locationError}
                  </p>
                )}
                <small style={{ display: 'block', marginTop: '9px', opacity: 0.8 }}>
                  Free delivery up to 2.5 km. After that ₹13 per additional started km. Maximum service radius: 10 km.
                </small>
              </div>

              <button
                className="gold-button full"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Placing your order...' : 'Place order'}{' '}
                <ArrowRight size={16} />
              </button>
            </form>
            <small className="privacy-note">
              Your details are used only to process this order.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
