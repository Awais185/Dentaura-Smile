import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";
import logo from "../media/logo.jpeg";

export default function Navbar() {
  const { cart } = useCart();
  
  return (
    <nav className="navbar">
      {/* Brand / Logo */}
      <Link to="/" className="brand">
        <img 
          src={logo} 
          alt="Dentaura" 
          style={{
            height: '56px', /* Doubled from 28px */
            width: 'auto',
            mixBlendMode: 'multiply', /* Removes white background from JPEGs */
            borderRadius: '50%', /* Optional: rounds the logo if it's square */
            objectFit: 'contain'
          }} 
          onError={(e) => e.target.style.display='none'} 
        />
        <span style={{ fontSize: '1.8rem' }}>Dentaura Smile</span>
      </Link>

      {/* Center Links */}
      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/checkout">Order</NavLink>
        <NavLink to="/ingredients">Ingredients</NavLink>
        
        {/* Cart with icon and count */}
        <NavLink to="/cart" className="cart-icon-wrapper">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Cart ({cart.count})
        </NavLink>
      </div>

      {/* Shop Now Button */}
      <Link to="/products" className="nav-shop-btn">SHOP NOW</Link>
    </nav>
  );
}