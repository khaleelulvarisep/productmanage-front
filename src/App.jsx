import { Navigate, Route, Routes } from 'react-router-dom'

import AddProduct from './pages/AddProduct'
import Cart from './pages/Cart'
import Dashboard from './pages/Dashboard'
import EditProduct from './pages/EditProduct'
import Login from './pages/Login'
import ProductDetails from './pages/ProductDetails'
import Register from './pages/Register'
import ProtectedRoute from './routes/ProtectedRoute'

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/products" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/products" element={<Dashboard />} />
      <Route path="/products/add" element={<AddProduct />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/products/edit/:id" element={<EditProduct />} />
      <Route path="/cart" element={<Cart />} />
    </Route>
    <Route path="*" element={<Navigate to="/products" replace />} />
  </Routes>
)

export default App
