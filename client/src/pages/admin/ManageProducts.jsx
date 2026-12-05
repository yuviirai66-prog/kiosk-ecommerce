import { useEffect, useState } from 'react';
import { categoryApi, productApi } from '../../services/endpoints';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext.jsx';
import { inr, productImage } from '../../utils/format.js';
import Button from '../../components/Button.jsx';
import Modal, { ConfirmModal } from '../../components/Modal.jsx';
import Pagination from '../../components/Pagination.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Loader } from '../../components/Loader.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { EditIcon, TrashIcon } from '../../components/Icons.jsx';

const blank = { name: '', description: '', price: '', mrp: '', category: '', stock: '', images: '', variants: '', status: 'active' };

const variantsToText = (v = []) => v.map((x) => `${x.name}: ${x.options.join(', ')}`).join('\n');
const textToVariants = (t) =>
  t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, opts = ''] = l.split(':');
    return { name: name.trim(), options: opts.split(',').map((o) => o.trim()).filter(Boolean) };
  }).filter((v) => v.name && v.options.length);

export default function ManageProducts() {
  const toast = useToast();
  const [data, setData] = useState({ products: [], pages: 1 });
  const [cats, setCats] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    productApi.list({ page, limit: 8, q: q || undefined, includeDrafts: true }).then(setData).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  };
  useEffect(load, [page, q]); // eslint-disable-line
  useEffect(() => { setPage(1); }, [q]);
  useEffect(() => { categoryApi.list().then((c) => setCats(Array.isArray(c) ? c : c.categories || [])); }, []);

  const openNew = () => { setForm(blank); setErrors({}); setEditing({}); };
  const openEdit = (p) => {
    setForm({
      name: p.name, description: p.description, price: p.price, mrp: p.mrp || '', category: p.category?._id || '', stock: p.stock,
      images: (p.images || []).join('\n'), variants: variantsToText(p.variants), status: p.status || 'active',
    });
    setErrors({});
    setEditing(p);
  };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 3) er.name = 'Name needs at least 3 characters';
    if (form.description.trim().length < 10) er.description = 'Describe the product in at least 10 characters';
    if (!(Number(form.price) > 0)) er.price = 'Price must be above 0';
    if (form.mrp && Number(form.mrp) < Number(form.price)) er.mrp = 'MRP can’t be lower than the price';
    if (!form.category) er.category = 'Pick a category';
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) er.stock = 'Stock must be a whole number, 0 or more';
    setErrors(er);
    if (Object.keys(er).length) return;
    const body = {
      name: form.name.trim(), description: form.description.trim(), price: Number(form.price), mrp: form.mrp ? Number(form.mrp) : undefined,
      category: form.category, stock: Number(form.stock), status: form.status,
      images: form.images.split('\n').map((s) => s.trim()).filter(Boolean), variants: textToVariants(form.variants),
    };
    setBusy(true);
    try {
      if (editing._id) await productApi.update(editing._id, body);
      else await productApi.create(body);
      toast.success(editing._id ? 'Product updated' : 'Product added');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await productApi.remove(removing._id);
      toast.success('Product deleted');
      setRemoving(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const Err = ({ k }) => (errors[k] ? <span className="field-error">{errors[k]}</span> : null);

  return (
    <>
      <div className="admin-bar">
        <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Products</h1>
        <div className="row">
          <input className="input" style={{ width: 220 }} placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
          <Button onClick={openNew}>Add product</Button>
        </div>
      </div>

      {loading ? <Loader /> : data.products.length === 0 ? (
        <EmptyState face="🛍️" title="No products found" text="Add your first product to start selling." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p._id}>
                  <td><img src={productImage(p)} alt="" /></td>
                  <td><b>{p.name}</b></td>
                  <td>{p.category?.name || '-'}</td>
                  <td>{inr(p.price)}</td>
                  <td><span className={`pill ${p.stock <= 5 ? 'st-Cancelled' : ''}`}>{p.stock}</span></td>
                  <td><span className={`pill ${p.status === 'active' ? 'st-Confirmed' : ''}`}>{p.status}</span></td>
                  <td>
                    <div className="actions">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}><EditIcon width="16" height="16" /></Button>
                      <Button size="sm" variant="danger" onClick={() => setRemoving(p)} aria-label={`Delete ${p.name}`}><TrashIcon width="16" height="16" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={data.pages} onChange={setPage} />

      {editing && (
        <Modal title={editing._id ? 'Edit product' : 'Add product'} onClose={() => setEditing(null)}>
          <form onSubmit={save} noValidate>
            <div className="field"><label htmlFor="pn">Name</label><input id="pn" className={`input ${errors.name ? 'invalid' : ''}`} {...f('name')} /><Err k="name" /></div>
            <div className="field"><label htmlFor="pd">Description</label><textarea id="pd" className="textarea" {...f('description')} /><Err k="description" /></div>
            <div className="form-grid">
              <div className="field"><label htmlFor="pr">Price (₹)</label><input id="pr" type="number" min="0" className="input" {...f('price')} /><Err k="price" /></div>
              <div className="field"><label htmlFor="pm">MRP (₹, optional)</label><input id="pm" type="number" min="0" className="input" {...f('mrp')} /><Err k="mrp" /></div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pc">Category</label>
                <select id="pc" className="select" {...f('category')}>
                  <option value="">Select…</option>
                  {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <Err k="category" />
              </div>
              <div className="field"><label htmlFor="ps">Stock</label><input id="ps" type="number" min="0" className="input" {...f('stock')} /><Err k="stock" /></div>
            </div>
            <div className="field"><label htmlFor="pi">Image URLs (one per line)</label><textarea id="pi" className="textarea" style={{ minHeight: 80 }} {...f('images')} /></div>
            <div className="field"><label htmlFor="pv">Variants (optional, e.g. “Size: S, M, L”, one group per line)</label><textarea id="pv" className="textarea" style={{ minHeight: 70 }} {...f('variants')} /></div>
            <div className="field">
              <label htmlFor="pst">Status</label>
              <select id="pst" className="select" {...f('status')}><option value="active">Active (visible in shop)</option><option value="draft">Draft (hidden)</option></select>
            </div>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>{editing._id ? 'Save changes' : 'Add product'}</Button>
            </div>
          </form>
        </Modal>
      )}
      {removing && (
        <ConfirmModal title="Delete this product?" message={`“${removing.name}” will be permanently removed from the shop.`} loading={busy} onClose={() => setRemoving(null)} onConfirm={remove} />
      )}
    </>
  );
}
