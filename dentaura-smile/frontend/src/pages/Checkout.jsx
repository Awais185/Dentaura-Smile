import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useCart } from "../context/CartContext";
import { formatPKR } from "../utils/currency";
import ProductPrice from "../components/ProductPrice";

export default function Checkout() {
  const { cart, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", address: "", city: "", postal_code: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError(""); setSubmitting(true);
    try {
      const { data } = await api.post("/orders/", form);
      clear();
      navigate("/success", { state: { order: data } });
    } catch (err) {
      setError(JSON.stringify(err.response?.data || "Something went wrong"));
    } finally { setSubmitting(false); }
  };

  if (cart.items.length === 0) {
    return <div className="page-container"><h1 className="page-title">Order</h1><p style={{textAlign: 'center'}}>Cart is empty add products first.</p></div>;
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Complete Your Order</h1>
      <div className="checkout-grid">
        <form className="order-form" onSubmit={submit}>
          <h3>Delivery Details</h3>
          <input name="full_name" placeholder="Full Name" required onChange={onChange} />
          <input name="email" type="email" placeholder="Email Address" required onChange={onChange} />
          <input name="phone" placeholder="Phone Number" required onChange={onChange} />
          <textarea name="address" placeholder="Complete Address" required onChange={onChange} />
          <div className="row-2">
            <input name="city" placeholder="City" required onChange={onChange} />
            <input name="postal_code" placeholder="Postal Code" onChange={onChange} />
          </div>
          <button type="submit" className="btn btn-primary" style={{marginTop: '1rem', width: '100%'}} disabled={submitting}>
            {submitting ? "Submitting…" : "Place Order"}
          </button>
          {error && <p style={{color: 'red', fontSize: '0.85rem'}}>{error}</p>}
        </form>
        <aside className="order-summary">
          <h3>Order Summary</h3>
          <ul>
            {cart.items.map(i => (
              <li key={i.id}>
                <span>{i.product.name} × {i.quantity}</span>
                <ProductPrice product={i.product} quantity={i.quantity} amount={i.subtotal} compact />
              </li>
            ))}
          </ul>
          <div className="summary-total">
            <strong>Total</strong><strong>{formatPKR(cart.total)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}