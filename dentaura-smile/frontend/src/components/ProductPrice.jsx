import { formatPKR } from "../utils/currency";

export default function ProductPrice({
  product,
  quantity = 1,
  amount = Number(product.price) * quantity,
  compact = false,
  showDiscount = true,
}) {
  const discount = Number(product.discount_percentage || 0);
  const originalPrice = Number(product.original_price ?? product.price) * quantity;

  return (
    <div className={`product-price${compact ? " product-price--compact" : ""}`}>
      {discount > 0 && showDiscount && (
        <span className="product-price__discount">{discount}% OFF</span>
      )}
      <div className="product-price__amounts">
        <strong className="product-price__current">{formatPKR(amount)}</strong>
        {discount > 0 && (
          <del className="product-price__original">{formatPKR(originalPrice)}</del>
        )}
      </div>
    </div>
  );
}
