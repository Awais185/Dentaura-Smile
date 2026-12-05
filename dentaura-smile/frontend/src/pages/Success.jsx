import { Link, useLocation } from "react-router-dom";

export default function Success() {
  const { state } = useLocation();
  const order = state?.order;
  
  return (
    <div className="page-container" style={{ textAlign: 'center', paddingTop: '8rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3rem', color: 'var(--green-dark)', marginBottom: '1rem' }}>🎉 Thank you!</h1>
      <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Your order <strong>#{order?.id}</strong> has been received.</p>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>We'll email <strong>{order?.email}</strong> shortly to confirm your delivery.</p>
      <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
    </div>
  );
}