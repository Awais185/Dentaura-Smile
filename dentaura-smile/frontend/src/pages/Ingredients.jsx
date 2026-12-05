import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCached } from "../api/client";
import fallbackImage from "../media/p1.jpg";

export default function Ingredients() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCached("/ingredients/")
      .then(r => { setIngredients(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="ingredients-page">
      <section style={{
        background: 'linear-gradient(135deg, var(--green-dark) 0%, #165A44 100%)',
        color: 'white',
        padding: '6rem 2rem',
        textAlign: 'center',
        borderRadius: '0 0 40px 40px',
        marginBottom: '4rem'
      }}>
        <span style={{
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
          Ancient Wisdom • Modern Science
        </span>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(2.5rem, 5vw, 4rem)',
          fontWeight: '400',
          lineHeight: '1.1',
          marginBottom: '1rem'
        }}>
          The Alchemy of<br /><em style={{color: 'var(--gold)'}}>Nature's Best</em>
        </h1>
        <p style={{maxWidth: '600px', margin: '0 auto', color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem'}}>
          Four hero botanicals, each handpicked for its unique power.
        </p>
      </section>

      <section style={{maxWidth: '1200px', margin: '0 auto', padding: '0 2rem 6rem'}}>
        {loading && <p style={{textAlign: 'center'}}>Loading ingredients...</p>}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2rem'
        }}>
          {ingredients.map((ing) => (
            <Link
              to={`/ingredients/${ing.slug}`}
              key={ing.id}
              style={{
                background: 'var(--white)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                overflow: 'hidden',
                transition: 'all 0.3s',
                boxShadow: 'var(--shadow-sm)',
                textDecoration: 'none',
                color: 'inherit',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{position: 'relative', height: '220px', overflow: 'hidden'}}>
                <img src={ing.image || fallbackImage} alt={ing.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  left: '1rem',
                  background: 'rgba(255,255,255,0.95)',
                  padding: '0.4rem 0.9rem',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1rem',
                  color: 'var(--green-dark)',
                  fontWeight: '600'
                }}>
                  {ing.number}
                </div>
              </div>
              <div style={{padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column'}}>
                <h3 style={{fontFamily: 'var(--font-serif)', fontSize: '1.8rem', color: 'var(--green-dark)', marginBottom: '0.3rem'}}>{ing.name}</h3>
                <p style={{fontSize: '0.8rem', color: 'var(--gold)', fontWeight: '600', marginBottom: '1rem', letterSpacing: '0.05em', textTransform: 'uppercase'}}>{ing.tagline}</p>
                <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6'}}>{ing.short_description}</p>
                <span style={{marginTop: '1.5rem', color: 'var(--green-dark)', fontWeight: '600', fontSize: '0.85rem'}}>Read more →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}