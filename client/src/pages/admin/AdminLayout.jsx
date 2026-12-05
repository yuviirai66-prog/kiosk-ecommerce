import { NavLink, Outlet } from 'react-router-dom';
import { BoxIcon, ChartIcon, GridIcon, TagIcon, UsersIcon } from '../../components/Icons.jsx';

export default function AdminLayout() {
  return (
    <div className="admin page">
      <aside className="sidebar">
        <NavLink to="/admin" end><ChartIcon /> Dashboard</NavLink>
        <NavLink to="/admin/products"><GridIcon /> Products</NavLink>
        <NavLink to="/admin/categories"><TagIcon /> Categories</NavLink>
        <NavLink to="/admin/orders"><BoxIcon /> Orders</NavLink>
        <NavLink to="/admin/users"><UsersIcon /> Customers</NavLink>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
