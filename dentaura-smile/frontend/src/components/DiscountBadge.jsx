export default function DiscountBadge({ percentage }) {
  const discount = Number(percentage || 0);
  if (discount <= 0) return null;

  return <span className="discount-badge">{discount}% OFF</span>;
}
