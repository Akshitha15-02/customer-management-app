import { Routes, Route, Link, NavLink } from 'react-router-dom'
import CustomerListPage from './pages/CustomerListPage.jsx'
import CustomerDetailPage from './pages/CustomerDetailPage.jsx'
import CustomerFormPage from './pages/CustomerFormPage.jsx'

export default function App() {
  return (
    <div className="container">
      <header>
        <h1>Customer Management</h1>
        <nav>
          <NavLink to="/" end>Customers</NavLink>
          <NavLink to="/new">New Customer</NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<CustomerListPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/new" element={<CustomerFormPage mode="create" />} />
        <Route path="/edit/:id" element={<CustomerFormPage mode="edit" />} />
      </Routes>
    </div>
  )
}
