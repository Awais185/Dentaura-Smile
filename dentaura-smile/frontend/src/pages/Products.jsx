import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getCached } from "../api/client";
import { useCart } from "../context/CartContext";
import fallbackImage from "../media/p1.jpg";
import ProductPrice from "../components/ProductPrice";
import DiscountBadge from "../components/DiscountBadge";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();
  const [toast, setToast] = useState("");
  const [addingProductIds, setAddingProductIds] = useState(() => new Set());
  const pendingAdds = useRef(new Set());

  useEffect(() => {
    getCached("/products/")
      .then(r => { setProducts(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleAdd = async (product) => {
    if (pendingAdds.current.has(product.id)) return;
    pendingAdds.current.add(product.id);
    setAddingProductIds(new Set(pendingAdds.current));
    try {
      await add(product.id, 1);
      setToast(`✓ ${product.name} added to cart`);
      setTimeout(() => setToast(""), 2000);
    } catch (error) {
      console.error("Could not add product to cart", error);
      setToast("Could not add product to cart. Please try again.");
      setTimeout(() => setToast(""), 3000);
    } finally {
      pendingAdds.current.delete(product.id);
      setAddingProductIds(new Set(pendingAdds.current));
    }
  };

  if (loading) return <div className="page-container"><p style={{textAlign: 'center'}}>Loading...</p></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">The Dentaura Essentials</h1>

      {toast && (
        <div style={{position: 'fixed', top: '90px', right: '20px', background: 'var(--green-dark)', color: 'white', padding: '1rem 1.5rem', borderRadius: '8px', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)'}}>
          {toast}
        </div>
      )}

      {products.length === 0 && (
        <p style={{textAlign: 'center', color: 'var(--text-muted)'}}>No products found. Add products in Django Admin.</p>
      )}

      <div className="grid" style={{marginTop: '2rem'}}>
        {products.map(p => (
          <div key={p.id} className="card">
            <div className="card-img-wrapper">
              <img src={p.image || fallbackImage} alt={p.name} className="card-img" />
              <DiscountBadge percentage={p.discount_percentage} />
            </div>
            <div className="card-body">
              <h3>{p.name}</h3>
              <p className="tagline">{p.tagline}</p>
              <p>{p.description}</p>
              <div className="chips">
                {p.ingredients?.map(i => <span key={i} className="chip">{i}</span>)}
              </div>
              <div style={{marginTop: 'auto'}}>
                <ProductPrice product={p} showDiscount={false} />
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem'}}>
                  <button
                    onClick={() => handleAdd(p)}
                    className="btn btn-primary"
                    style={{padding: '0.6rem 1rem', fontSize: '0.75rem'}}
                    disabled={addingProductIds.has(p.id)}
                  >
                    {addingProductIds.has(p.id) ? "Adding…" : "Add to Cart"}
                  </button>
                  <Link to={`/products/${p.id}`} className="btn btn-ghost" style={{padding: '0.6rem 1rem', fontSize: '0.75rem'}}>View</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}