import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCached } from "../api/client";
import { useCart } from "../context/CartContext";
import fallbackImage from "../media/p1.jpg";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const [adding, setAdding] = useState(false);
  const addPending = useRef(false);

  useEffect(() => {
    getCached("/products/").then(r =>
      setProduct(r.data.find(x => String(x.id) === String(id)))
    );
  }, [id]);

  if (!product) return <div className="page-container"><p>Loading…</p></div>;

  const handleAdd = async () => {
    if (addPending.current) return;
    addPending.current = true;
    setAdding(true);
    try {
      await add(product.id, qty);
      setMsg("Added to cart ✓");
      setTimeout(() => setMsg(""), 2000);
    } catch (error) {
      console.error("Could not add product to cart", error);
      setMsg("Could not add product to cart. Please try again.");
    } finally {
      addPending.current = false;
      setAdding(false);
    }
  };

  return (
    <div className="page-container">
      <div className="detail-grid">
        <div className="detail-img">
          <img src={product.image || fallbackImage} alt={product.name} />
        </div>
        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="tagline">{product.tagline}</p>
          <p className="description">{product.description}</p>
          
          <div className="chips" style={{marginBottom: '2rem'}}>
            {product.ingredients?.map(i => <span key={i} className="chip">{i}</span>)}
          </div>
          
          <p style={{fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--green-dark)', fontWeight: '600', marginBottom: '2rem'}}>
            ${Number(product.price).toFixed(2)}
          </p>
          
          <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem'}}>
            <label style={{fontWeight: '600', fontSize: '0.9rem'}}>Quantity</label>
            <input type="number" min="1" value={qty} onChange={e => setQty(Math.max(1, +e.target.value))} className="qty-input" />
          </div>
          
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={handleAdd} disabled={adding}>
              {adding ? "Adding…" : "Add to Cart"}
            </button>
            <button className="btn btn-ghost" onClick={() => navigate("/cart")}>View Cart</button>
          </div>
          {msg && <p style={{color: 'var(--green-dark)', marginTop: '1rem', fontWeight: '600'}}>{msg}</p>}
        </div>
      </div>
    </div>
  );
}