import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCached } from "../api/client";
import heroImage from "../media/hero.jpg";
import heroImage2 from "../media/hero1.jpg";
import fallbackImage from "../media/p1.jpg";
import ProductPrice from "../components/ProductPrice";
import DiscountBadge from "../components/DiscountBadge";

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getCached("/products/")
      .then(r => {
        // ✅ Reverse to get newest first, then slice to only keep the top 4
        const latestFour = [...r.data].reverse().slice(0, 4);
        setProducts(latestFour);
      })
      .catch(e => console.warn(e));
  }, []);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">Ancient Wisdom • Modern Science</span>
          <h1>Flash Your<br /><em>Perfect Smile</em></h1>
          <p className="lead">
            A botanical breakthrough for gum healing and tooth protection.
            Formulated with Miswak, Clove, and babool for a healthier, brighter smile.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary">Explore the Collection</Link>
            <a href="#ritual" className="btn btn-ghost">Discover the Ritual</a>
          </div>
        </div>
        
        <div className="hero-image-wrapper">
          <img src={heroImage} alt="Dentaura Smile" className="hero-image" />
          <div className="hero-floating-card">
            <p>Hero Ingredient</p>
            <strong>Miswak, Babool, Clove and Mint for natural gum rejuvenation.</strong>
          </div>
        </div>
      </section>

      {/* LATEST 4 PRODUCTS SECTION */}
      <section className="products-section">
        <div className="section-header">
          <h2>The Dentaura Essentials</h2>
          <p>Two steps to holistic oral wellness — launching soon</p>
        </div>
        <div className="grid">
          {products.length === 0 && (
            <p style={{textAlign: 'center', color: 'var(--text-muted)'}}>Loading products...</p>
          )}
          {products.map(p => (
            <div key={p.id} className="card">
              <div className="card-img-wrapper">
                <img
                  src={p.image || fallbackImage}
                  alt={p.name}
                  className="card-img"
                />
                <DiscountBadge percentage={p.discount_percentage} />
                {p.coming_soon && <span className="pill-coming-soon">Coming Soon</span>}
              </div>
              <div className="card-body">
                <h3>{p.name}</h3>
                <p className="tagline">{p.tagline}</p>
                <p>{p.description}</p>
                <div className="chips">
                  {p.ingredients?.map(i => <span key={i} className="chip">{i}</span>)}
                </div>
                <ProductPrice product={p} showDiscount={false} />
                <Link to={`/products/${p.id}`} className="btn-notify" style={{textAlign: 'center', display: 'block'}}>
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
        {/* Optional: Add a button to view all products */}
        <div style={{textAlign: 'center', marginTop: '3rem'}}>
          <Link to="/products" className="btn btn-ghost">View All Products →</Link>
        </div>
      </section>

      {/* ALCHEMY & RITUAL */}
      <section className="alchemy-wrapper" id="ritual">
        <div>
          <div className="section-header" style={{textAlign: 'left', marginBottom: '3rem'}}>
            <h2>The Alchemy of<br />Nature's Best</h2>
          </div>
          <div className="alchemy-list">
            <div className="alchemy-item"><h4>01. Babool</h4><p>Traditional bark used for centuries to prevent tooth decay and strengthen gum fibers.</p></div>
            <div className="alchemy-item"><h4>02. Miswak Powder</h4><p>Fights bacteria, prevents plaque and tooth decay, and keeps breath naturally fresh.</p></div>
            <div className="alchemy-item"><h4>03. Clove</h4><p>Natural pain reliever that soothes toothache and gum pain, fights germs and freshens breath instantly.</p></div>
            <div className="alchemy-item"><h4>04. Lodhra</h4><p>Traditional herb that tightens gums, helps reduce bleeding gums and supports strong, healthy gum tissue.</p></div>
          </div>
          <div className="ritual-card">
            <h3>The Dentaura Ritual</h3>
            <p>Dip a wet, soft-bristle toothbrush into the powder and gently brush all tooth surfaces for 2 minutes.
             Rinse your mouth thoroughly with water to clear away any residue.
              Follow up with your herbal toothpaste for complete daily protection and lasting freshness.</p>
            <Link to="/products" className="btn-gold-outline">ORDER YOUR SET</Link>
          </div>
        </div>
        <div className="alchemy-image">
          <img src={heroImage2} alt="Dentaura Ritual" className="alchemy-img" />
        </div>
      </section>

      {/* BEGIN RITUAL */}
      <section className="begin-ritual">
        <h2>Begin Your Ritual</h2>
        <p>The Healing Powder has launched. Herbal Toothpaste and the Complete Duo are coming soon.</p>
        <div className="ritual-cards">
          <div className="ritual-box"><h4>Powder</h4><span>LAUNCHED</span></div>
          <div className="ritual-box"><h4>Herbal Toothpaste</h4><span>COMING SOON</span></div>
          <div className="ritual-box active"><h4>Complete Duo</h4><span>COMING SOON</span></div>
        </div>
        <p style={{fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2rem'}}>
          {/* Questions before the launch? Write to us at <a href="mailto:dentaurasmile@gmail.com" style={{color: 'var(--green-dark)', textDecoration: 'underline'}}>dentaurasmile@gmail.com</a> */}
        </p>
      </section>
    </div>
  );
}