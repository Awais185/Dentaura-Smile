import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, remove } = useCart();
  
  return (
    <div className="page-container">
      <h1 className="page-title">Your Cart</h1>
      {cart.items.length === 0 && (
        <p style={{textAlign: 'center', color: 'var(--text-muted)'}}>Your cart is empty. <Link to="/products" style={{color: 'var(--green-dark)', textDecoration: 'underline'}}>Shop now →</Link></p>
      )}
      {cart.items.length > 0 && (
        <>
          <table className="cart-table">
            <thead>
              <tr><th>Product</th><th>Qty</th><th>Subtotal</th><th></th></tr>
            </thead>
            <tbody>
              {cart.items.map(i => (
                <tr key={i.id}>
                  <td style={{fontWeight: '500'}}>{i.product.name}</td>
                  <td>{i.quantity}</td>
                  <td>${i.subtotal.toFixed(2)}</td>
                  <td style={{textAlign: 'right'}}><button className="link-btn" onClick={() => remove(i.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cart-total">
            <strong>Total: ${cart.total.toFixed(2)}</strong>
            <Link to="/checkout" className="btn btn-primary">Proceed to Order →</Link>
          </div>
        </>
      )}
    </div>
  );
}