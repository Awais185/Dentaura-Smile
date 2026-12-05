import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";
import logo from "../media/logo.jpeg";

export default function Navbar() {
  const { cart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  
  return (
    <nav className="navbar">
      {/* Brand / Logo */}
      <Link to="/" className="brand">
        <img 
          src={logo} 
          alt="Dentaura" 
          style={{
            height: '56px', 
            width: 'auto',
            mixBlendMode: 'multiply', 
            borderRadius: '50%', 
            objectFit: 'contain'
          }} 
          onError={(e) => e.target.style.display='none'} 
        />
        <span style={{ fontSize: '1.8rem' }}>Dentaura Smile</span>
      </Link>

      {/* Mobile Menu Toggle Button */}
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
        </svg>
      </button>

      {/* Center Links */}
      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <NavLink to="/products" onClick={() => setMenuOpen(false)}>Products</NavLink>
        <NavLink to="/ingredients" onClick={() => setMenuOpen(false)}>Ingredients</NavLink>
        <NavLink to="/checkout" onClick={() => setMenuOpen(false)}>Order</NavLink>

        {/* Cart with icon and count */}
        <NavLink to="/cart" className="cart-icon-wrapper" onClick={() => setMenuOpen(false)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Cart ({cart.count})
        </NavLink>

        {/* Mobile Shop Now Button (shows inside the dropdown menu) */}
        <Link to="/products" className="nav-shop-btn mobile-only-btn" onClick={() => setMenuOpen(false)} style={{marginTop: '1rem', textAlign: 'center'}}>SHOP NOW</Link>
      </div>

      {/* Desktop Shop Now Button */}
      <Link to="/products" className="nav-shop-btn desktop-only-btn">SHOP NOW</Link>
    </nav>
  );
}