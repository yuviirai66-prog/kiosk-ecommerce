import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categoryApi, productApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import ProductCard from '../components/ProductCard.jsx';
import { ProductSkeletons } from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import Button from '../components/Button.jsx';
import Reveal from '../components/Reveal.jsx';
import useDebounce from '../hooks/useDebounce.js';

const SORTS = [
  ['newest', 'Newest first'],
  ['popular', 'Most popular'],
  ['rating', 'Top rated'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
];
const LIMIT = 12;

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const q = sp.get('q') || '';
  const category = sp.get('category') || '';
  const sort = sp.get('sort') || 'newest';
  const page = Number(sp.get('page') || 1);
  const inStock = sp.get('inStock') === 'true';
  const [search, setSearch] = useState(q);
  const [min, setMin] = useState(sp.get('minPrice') || '');
  const [max, setMax] = useState(sp.get('maxPrice') || '');
  const debounced = useDebounce(search, 450);

  const update = (changes) => {
    const next = new URLSearchParams(sp);
    Object.entries(changes).forEach(([k, v]) => (v === '' || v === false || v == null ? next.delete(k) : next.set(k, v)));
    if (!('page' in changes)) next.delete('page');
    setSp(next);
  };

  useEffect(() => {
    categoryApi.list().then((c) => setCats(Array.isArray(c) ? c : c.categories || [])).catch(() => {});
  }, []);

  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (debounced !== q) update({ q: debounced.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const qs = sp.toString();
  useEffect(() => {
    setLoading(true);
    setError('');
    productApi
      .list({
        q: q || undefined,
        category: category || undefined,
        sort,
        page,
        limit: LIMIT,
        minPrice: sp.get('minPrice') || undefined,
        maxPrice: sp.get('maxPrice') || undefined,
        inStock: inStock || undefined,
      })
      .then(setData)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs]);

  const clearAll = () => {
    setSearch('');
    setMin('');
    setMax('');
    setSp(new URLSearchParams());
  };
  const hasFilters = q || category || inStock || sp.get('minPrice') || sp.get('maxPrice');

  return (
    <div className="page container">
      <div className="shop">
        <aside className={`filters ${showFilters ? 'open' : ''}`}>
          <h4>Search</h4>
          <input className="input" placeholder="Name or keyword" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
          <h4>Category</h4>
          <div className="chip-list">
            <button className={`chip ${!category ? 'on' : ''}`} onClick={() => update({ category: '' })}>All</button>
            {cats.map((c) => (
              <button key={c._id} className={`chip ${category === c._id ? 'on' : ''}`} onClick={() => update({ category: c._id })}>{c.name}</button>
            ))}
          </div>
          <h4>Price (₹)</h4>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <input className="input" type="number" min="0" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
            <input className="input" type="number" min="0" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
          </div>
          <Button size="sm" variant="dark" style={{ marginTop: '.7rem' }} onClick={() => update({ minPrice: min, maxPrice: max })}>Apply price</Button>
          <h4>Availability</h4>
          <label className="checkbox">
            <input type="checkbox" checked={inStock} onChange={(e) => update({ inStock: e.target.checked })} /> In stock only
          </label>
          {hasFilters && (
            <Button size="sm" variant="secondary" style={{ marginTop: '1.2rem' }} onClick={clearAll}>Clear all filters</Button>
          )}
        </aside>

        <section>
          <Reveal>
            <span className="hand">the whole shelf</span>
            <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.6rem)', marginBottom: '1.4rem' }}>Shop</h1>
          </Reveal>
          <div className="toolbar">
            <span className="muted">{loading ? 'Loading…' : `${data.total} product${data.total === 1 ? '' : 's'}`}</span>
            <div className="row">
              <Button variant="secondary" size="sm" className="filter-toggle" onClick={() => setShowFilters((s) => !s)}>
                {showFilters ? 'Hide filters' : 'Filters'}
              </Button>
              <select className="select" style={{ width: 'auto' }} value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort products">
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          {error ? (
            <div className="alert">{error}</div>
          ) : loading ? (
            <ProductSkeletons n={6} />
          ) : data.products.length === 0 ? (
            <EmptyState face="🔎" title="Nothing matches that" text="Try a different keyword, widen the price range or clear the filters." />
          ) : (
            <div className="product-grid">
              {data.products.map((p, i) => (
                <Reveal key={p._id} anim="zoom" delay={(i % 3) * 80}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
          <Pagination page={page} pages={data.pages} onChange={(n) => { update({ page: n }); window.scrollTo({ top: 0 }); }} />
        </section>
      </div>
    </div>
  );
}
