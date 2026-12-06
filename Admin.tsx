import { useEffect, useState, type FormEvent } from 'react';
import {
  supabase,
} from './supabase';

type Category = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  mrp: number;
  stock: number;
  image_url: string | null;
  is_active: boolean;
  created_at?: string;
};

type ProductForm = {
  id?: string;
  category_id: string;
  name: string;
  description: string;
  price: string;
  mrp: string;
  stock: string;
  image_url: string;
  is_active: boolean;
};

const emptyForm: ProductForm = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  mrp: '',
  stock: '0',
  image_url: '',
  is_active: true,
};

const styles = `
.admin-page{min-height:100vh;background:#f5f3ed;color:#173b2d;padding:28px;font-family:Inter,Arial,sans-serif}
.admin-wrap{max-width:1180px;margin:0 auto}
.admin-top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:28px}
.admin-brand{font-size:22px;font-weight:800;letter-spacing:1.5px;color:#173b2d}
.admin-brand span{color:#b38a3e}
.admin-subtitle{font-size:12px;color:#718078;letter-spacing:2px;margin-top:5px}
.admin-btn{border:0;border-radius:10px;padding:11px 16px;background:#173b2d;color:#fff;font-weight:700;cursor:pointer}
.admin-btn.gold{background:#b38a3e;color:#fff}
.admin-btn.light{background:#e9e5d9;color:#173b2d}
.admin-btn.danger{background:#a43b32}
.admin-btn:disabled{opacity:.55;cursor:not-allowed}
.admin-panel{background:#fff;border:1px solid #e8e3d7;border-radius:18px;padding:24px;box-shadow:0 12px 35px #183b2d0b}
.admin-login{max-width:440px;margin:8vh auto}
.admin-title{font-family:Georgia,serif;font-size:30px;font-weight:500;margin:0 0 8px}
.admin-muted{color:#758078;font-size:14px;line-height:1.6}
.admin-field{display:flex;flex-direction:column;gap:7px;margin:14px 0}
.admin-field label{font-size:12px;font-weight:800;letter-spacing:.8px;color:#53665c}
.admin-field input,.admin-field textarea,.admin-field select{width:100%;box-sizing:border-box;border:1px solid #ddd9cf;border-radius:10px;padding:12px 13px;font:inherit;background:#fff;color:#173b2d;outline:none}
.admin-field input:focus,.admin-field textarea:focus,.admin-field select:focus{border-color:#b38a3e;box-shadow:0 0 0 3px #b38a3e20}
.admin-field textarea{min-height:90px;resize:vertical}
.admin-alert{padding:12px 14px;border-radius:10px;background:#fff0ed;color:#9c342c;font-size:13px;margin:14px 0;overflow-wrap:anywhere}
.admin-success{padding:12px 14px;border-radius:10px;background:#eaf5ed;color:#23633b;font-size:13px;margin:14px 0}
.admin-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:20px}
.admin-stat{background:#fff;border:1px solid #e8e3d7;border-radius:15px;padding:18px}
.admin-stat small{color:#758078;font-size:11px;letter-spacing:1px;font-weight:800}
.admin-stat strong{display:block;font-size:28px;margin-top:8px}
.admin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 14px}
.admin-toolbar h2{font:500 25px Georgia,serif;margin:0}
.admin-search{max-width:300px;width:100%;border:1px solid #ddd9cf;border-radius:10px;padding:11px 13px;font:inherit}
.admin-table-wrap{overflow-x:auto}
.admin-table{width:100%;border-collapse:collapse;min-width:680px}
.admin-table th,.admin-table td{text-align:left;padding:13px 10px;border-bottom:1px solid #eeeae2;font-size:13px;vertical-align:middle}
.admin-table th{font-size:10px;letter-spacing:1px;color:#718078}
.admin-product{display:flex;align-items:center;gap:11px;min-width:180px}
.admin-product img{width:48px;height:48px;object-fit:cover;border-radius:9px;background:#f1eee6}
.admin-product b{display:block}
.admin-product small{display:block;color:#7c867f;margin-top:4px}
.admin-actions{display:flex;gap:7px}
.admin-actions button{border:0;border-radius:8px;padding:8px 10px;cursor:pointer;background:#eeeae0;color:#173b2d;font-weight:700}
.admin-actions button.delete{background:#fbe9e6;color:#9c342c}
.admin-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
.admin-check{display:flex;align-items:center;gap:9px;margin:14px 0;font-size:13px}
.admin-form-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.admin-empty{text-align:center;padding:28px;color:#758078}
.admin-login-footer{font-size:11px;color:#89928b;text-align:center;margin-top:18px}
@media(max-width:700px){.admin-page{padding:16px}.admin-panel{padding:17px}.admin-top{align-items:flex-start}.admin-stats{grid-template-columns:1fr 1fr}.admin-stat:last-child{grid-column:1/-1}.admin-form-grid{grid-template-columns:1fr}.admin-toolbar{align-items:stretch;flex-direction:column}.admin-search{max-width:none}.admin-title{font-size:26px}}
`;

function Admin() {
  const [sessionChecked, setSessionChecked] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadDashboard = async () => {
    setError('');
    const [categoryResult, productResult] = await Promise.all([
      supabase.from('categories').select('id,name').eq('is_active', true).order('name'),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
    ]);

    if (categoryResult.error) throw categoryResult.error;
    if (productResult.error) throw productResult.error;

    setCategories((categoryResult.data || []) as Category[]);
    setProducts((productResult.data || []) as Product[]);
  };

  const verifySession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setSessionChecked(true);
        return;
      }

      const { data, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id,is_active')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (adminError) throw adminError;
      if (!data || data.is_active !== true) {
        await supabase.auth.signOut();
        setError('This account is not an active administrator.');
        setSessionChecked(true);
        return;
      }

      setUserEmail(session.user.email || '');
      setIsAdmin(true);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify administrator access.');
    } finally {
      setSessionChecked(true);
    }
  };

  useEffect(() => {
    void verifySession();
  }, []);

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (loginError) throw loginError;
      if (!data.user) throw new Error('Login did not return a user account.');

      const { data: adminRow, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id,is_active')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminError) throw adminError;
      if (!adminRow || adminRow.is_active !== true) {
        await supabase.auth.signOut();
        throw new Error('This account is not an active administrator. Ask the store owner to activate it.');
      }

      setUserEmail(data.user.email || '');
      setIsAdmin(true);
      await loadDashboard();
      setNotice('Welcome to Aditi Industries Admin.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setUserEmail('');
    setProducts([]);
    setCategories([]);
    setForm(emptyForm);
    setShowForm(false);
  };

  const startAdd = () => {
    setForm({
      ...emptyForm,
      category_id: categories[0]?.id || '',
    });
    setImageFile(null);
    setShowForm(true);
    setNotice('');
    setError('');
  };

  const startEdit = (product: Product) => {
    setForm({
      id: product.id,
      category_id: product.category_id || '',
      name: product.name,
      description: product.description || '',
      price: String(product.price ?? ''),
      mrp: String(product.mrp ?? ''),
      stock: String(product.stock ?? 0),
      image_url: product.image_url || '',
      is_active: product.is_active,
    });
    setImageFile(null);
    setShowForm(true);
    setNotice('');
    setError('');
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      let imageUrl = form.image_url.trim();

      if (imageFile) {
        if (imageFile.size > 5 * 1024 * 1024) {
          throw new Error('Image size must be 5 MB or less.');
        }

        const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : 'jpg';
        const path = `${crypto.randomUUID()}.${safeExtension}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(path, imageFile, {
            upsert: false,
            contentType: imageFile.type || 'image/jpeg',
            cacheControl: '3600',
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from('product-images')
          .getPublicUrl(path);

        imageUrl = publicData.publicUrl;
      }

      const productData = {
        category_id: form.category_id || null,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        mrp: Number(form.mrp),
        stock: Number(form.stock),
        image_url: imageUrl || null,
        is_active: form.is_active,
      };

      if (!productData.name) throw new Error('Please enter a product name.');
      if (!Number.isFinite(productData.price) || productData.price < 0) {
        throw new Error('Please enter a valid selling price.');
      }
      if (!Number.isFinite(productData.mrp) || productData.mrp < 0) {
        throw new Error('Please enter a valid MRP.');
      }
      if (!Number.isInteger(productData.stock) || productData.stock < 0) {
        throw new Error('Stock must be a whole number, zero or higher.');
      }

      const result = form.id
        ? await supabase.from('products').update(productData).eq('id', form.id)
        : await supabase.from('products').insert(productData);

      if (result.error) throw result.error;

      await loadDashboard();
      setShowForm(false);
      setForm(emptyForm);
      setImageFile(null);
      setNotice(form.id ? 'Product updated successfully.' : 'Product added successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the product.');
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (product: Product) => {
    const confirmed = window.confirm(`Delete "${product.name}"? This cannot be undone.`);
    if (!confirmed) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);
      if (deleteError) throw deleteError;
      await loadDashboard();
      setNotice('Product deleted successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the product.');
    } finally {
      setBusy(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  if (!sessionChecked) {
    return <div className="admin-page"><style>{styles}</style><div className="admin-login admin-panel">Checking administrator session…</div></div>;
  }

  if (!isAdmin) {
    return (
      <div className="admin-page">
        <style>{styles}</style>
        <div className="admin-wrap">
          <div className="admin-login admin-panel">
            <div className="admin-brand">ADITI <span>INDUSTRIES</span></div>
            <div className="admin-subtitle">STORE MANAGEMENT</div>
            <h1 className="admin-title" style={{ marginTop: 30 }}>Admin login</h1>
            <p className="admin-muted">Sign in with your registered administrator account to manage the store.</p>
            {error && <div className="admin-alert" role="alert">{error}</div>}
            {notice && <div className="admin-success">{notice}</div>}
            <form onSubmit={login}>
              <div className="admin-field">
                <label htmlFor="admin-email">EMAIL ADDRESS</label>
                <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" />
              </div>
              <div className="admin-field">
                <label htmlFor="admin-password">PASSWORD</label>
                <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
              </div>
              <button className="admin-btn gold" type="submit" disabled={busy} style={{ width: '100%', marginTop: 8 }}>
                {busy ? 'Signing in…' : 'Sign in securely'}
              </button>
            </form>
            <div className="admin-login-footer">ADITI INDUSTRIES · PRIVATE ADMIN AREA</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <style>{styles}</style>
      <div className="admin-wrap">
        <header className="admin-top">
          <div>
            <div className="admin-brand">ADITI <span>INDUSTRIES</span></div>
            <div className="admin-subtitle">STORE MANAGEMENT</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="admin-muted">{userEmail}</span>
            <button className="admin-btn light" onClick={logout}>Sign out</button>
          </div>
        </header>

        {error && <div className="admin-alert" role="alert">{error}</div>}
        {notice && <div className="admin-success" role="status">{notice}</div>}

        <section className="admin-stats">
          <div className="admin-stat"><small>TOTAL PRODUCTS</small><strong>{products.length}</strong></div>
          <div className="admin-stat"><small>ACTIVE PRODUCTS</small><strong>{products.filter((product) => product.is_active).length}</strong></div>
          <div className="admin-stat"><small>CATEGORIES</small><strong>{categories.length}</strong></div>
        </section>

        <section className="admin-panel">
          {showForm ? (
            <>
              <h1 className="admin-title">{form.id ? 'Edit product' : 'Add a product'}</h1>
              <p className="admin-muted">Enter product details. Images are uploaded to your Supabase product-images bucket.</p>
              <form onSubmit={saveProduct}>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label htmlFor="product-name">PRODUCT NAME</label>
                    <input id="product-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Select Elachi Tea" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="product-category">CATEGORY</label>
                    <select id="product-category" value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>
                      <option value="">Select category</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label htmlFor="product-price">SELLING PRICE (₹)</label>
                    <input id="product-price" required type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="179" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="product-mrp">MRP (₹)</label>
                    <input id="product-mrp" required type="number" min="0" step="0.01" value={form.mrp} onChange={(event) => setForm({ ...form, mrp: event.target.value })} placeholder="199" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="product-stock">AVAILABLE STOCK</label>
                    <input id="product-stock" required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="50" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="product-image">PRODUCT IMAGE</label>
                    <input id="product-image" type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
                    <small className="admin-muted">Maximum file size: 5 MB. Leave empty to keep the current image.</small>
                  </div>
                </div>
                <div className="admin-field">
                  <label htmlFor="product-description">DESCRIPTION</label>
                  <textarea id="product-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Write a short product description…" />
                </div>
                <div className="admin-field">
                  <label htmlFor="product-image-url">IMAGE URL (OPTIONAL)</label>
                  <input id="product-image-url" type="url" value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} placeholder="https://…" />
                  <small className="admin-muted">If you select a file above, the uploaded file URL will be used instead.</small>
                </div>
                <label className="admin-check">
                  <input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} />
                  Show this product in the public store
                </label>
                <div className="admin-form-actions">
                  <button className="admin-btn gold" type="submit" disabled={busy}>{busy ? 'Saving…' : form.id ? 'Save changes' : 'Add product'}</button>
                  <button className="admin-btn light" type="button" onClick={() => { setShowForm(false); setForm(emptyForm); setImageFile(null); }}>Cancel</button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="admin-toolbar">
                <h2>Products</h2>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products…" />
                  <button className="admin-btn gold" onClick={startAdd}>+ Add product</button>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product">
                            <img src={product.image_url || '/aditi-industries-logo.jpg'} alt="" />
                            <div><b>{product.name}</b><small>{categories.find((category) => category.id === product.category_id)?.name || 'Other'}</small></div>
                          </div>
                        </td>
                        <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                        <td>{product.stock}</td>
                        <td>{product.is_active ? 'Active' : 'Hidden'}</td>
                        <td><div className="admin-actions"><button onClick={() => startEdit(product)}>Edit</button><button className="delete" disabled={busy} onClick={() => void deleteProduct(product)}>Delete</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredProducts.length === 0 && <div className="admin-empty">No products match your search.</div>}
              </div>
            </>
          )}
        </section>
        <p className="admin-login-footer">Changes are saved directly to your Aditi Industries Supabase database.</p>
      </div>
    </div>
  );
}

export default Admin;
