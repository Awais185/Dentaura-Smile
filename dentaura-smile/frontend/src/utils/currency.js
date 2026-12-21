export function formatPKR(amount) {
  return `Rs ${Number(amount).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`;
}
