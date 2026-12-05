import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Ingredients from "./pages/Ingredients";
import "./index.css";
import IngredientDetail from "./pages/IngredientDetail";


export default function App() {
  return (
    <CartProvider>
      <BrowserRouter future={{ v7_relativeSplatPath: true }}>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/ingredients" element={<Ingredients />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="/ingredients/:slug" element={<IngredientDetail />} />

          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </CartProvider>
  );
}