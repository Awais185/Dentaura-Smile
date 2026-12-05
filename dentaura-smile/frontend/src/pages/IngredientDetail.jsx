import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCached } from "../api/client";
import fallbackImage from "../media/p1.jpg";

export default function IngredientDetail() {
  const { slug } = useParams();
  const [ing, setIng] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCached(`/ingredients/${slug}/`)
      .then(r => { setIng(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="page-container"><p>Loading...</p></div>;
  if (!ing) return <div className="page-container"><p>Ingredient not found.</p></div>;

  return (
    <div>
      <section style={{
        background: 'linear-gradient(135deg, var(--green-dark) 0%, #165A44 100%)',
        color: 'white',
        padding: '5rem 2rem',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          padding: '0.4rem 1rem',
          borderRadius: '999px',
          border: '1px solid rgba(212, 163, 115, 0.5)',
          fontSize: '0.65rem',
          fontWeight: '700',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: 'var(--gold)',
          marginBottom: '1.5rem'
        }}>
          Ingredient {ing.number}
        </div>
        <h1 style={{fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: '400', lineHeight: '1.1'}}>
          {ing.name}
        </h1>
        <p style={{color: 'var(--gold)', fontWeight: '600', fontSize: '1rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '1rem'}}>
          {ing.tagline}
        </p>
      </section>

      <section style={{maxWidth: '900px', margin: '0 auto', padding: '4rem 2rem'}}>
        <div style={{borderRadius: '20px', overflow: 'hidden', marginBottom: '3rem', boxShadow: 'var(--shadow-md)'}}>
          <img src={ing.image || fallbackImage} alt={ing.name} style={{width: '100%', display: 'block'}} />
        </div>
        <div
          className="rich-content"
          style={{fontSize: '1.05rem', lineHeight: '1.9', color: 'var(--text-main)'}}
          dangerouslySetInnerHTML={{ __html: ing.content }}
        />
        <div style={{marginTop: '4rem', textAlign: 'center'}}>
          <Link to="/ingredients" className="btn btn-ghost" style={{marginRight: '1rem'}}>← All Ingredients</Link>
          <Link to="/products" className="btn btn-primary">Shop Dentaura</Link>
        </div>
      </section>
    </div>
  );
}