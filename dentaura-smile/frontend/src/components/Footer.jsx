export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <h2>Dentaura Smile</h2>
          <p>Dedicated to preserving the natural beauty of your smile through botanical wisdom and sustainable dental care.</p>
        </div>
        <div className="footer-col">
          <h4>Products</h4>
          <ul>
            <li><a href="/products">Healing Powder</a></li>
            <li><a href="/products">Protection Gel</a></li>
            <li><a href="/products">Bundle Sets</a></li>
            <li><a href="/products">Subscriptions</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li>Karachi, Pakistan</li>
            <li>hello@dentaurasmile.com</li>
            <li>+92 (300) 123 4567</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Dentaura Smile. All Rights Reserved.</span>
        <span>Privacy Policy &nbsp; Terms of Service</span>
      </div>
    </footer>
  );
}