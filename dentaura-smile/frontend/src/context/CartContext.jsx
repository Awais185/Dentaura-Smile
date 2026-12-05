import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../api/client";

const CartContext = createContext();

function summarizeCart(items) {
  return {
    items,
    total: items.reduce((total, item) => total + Number(item.subtotal || 0), 0),
    count: items.reduce((count, item) => count + item.quantity, 0),
  };
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 });
  const cartRef = useRef(cart);
  const pendingRefreshRef = useRef(null);
  const cartVersionRef = useRef(0);

  const commitCart = (nextCart) => {
    cartRef.current = nextCart;
    setCart(nextCart);
    localStorage.setItem("dentaura_cart", JSON.stringify(nextCart));
    localStorage.setItem("dentaura_cart_time", Date.now().toString());
  };

  const invalidatePendingRefresh = () => {
    cartVersionRef.current += 1;
    pendingRefreshRef.current = null;
  };

  const refresh = () => {
    if (pendingRefreshRef.current) return pendingRefreshRef.current;

    const requestVersion = cartVersionRef.current;
    const request = api.get("/cart/")
      .then(({ data }) => {
        if (requestVersion === cartVersionRef.current) commitCart(data);
      })
      .catch(() => {
        if (requestVersion !== cartVersionRef.current) return;
        console.warn("Cart API offline, loading cache...");
        const cached = localStorage.getItem("dentaura_cart");
        const time = localStorage.getItem("dentaura_cart_time");
        if (cached && time && (Date.now() - Number(time) < 259200000)) {
          commitCart(JSON.parse(cached));
        }
      })
      .finally(() => {
        if (pendingRefreshRef.current === request) {
          pendingRefreshRef.current = null;
        }
      });

    pendingRefreshRef.current = request;
    return request;
  };

  useEffect(() => { refresh(); }, []);

  const add = async (product_id, quantity = 1) => {
    try {
      const { data: addedItem } = await api.post("/cart/add/", { product_id, quantity });
      invalidatePendingRefresh();
      const items = [...cartRef.current.items];
      const existingIndex = items.findIndex((item) => item.id === addedItem.id);
      if (existingIndex === -1) {
        items.push(addedItem);
      } else {
        items[existingIndex] = addedItem;
      }
      commitCart(summarizeCart(items));
    } catch (e) {
      console.error("Add to cart failed", e);
      throw e;
    }
  };

  const remove = async (item_id) => {
    try {
      await api.post("/cart/remove/", { item_id });
      invalidatePendingRefresh();
      commitCart(
        summarizeCart(cartRef.current.items.filter((item) => item.id !== item_id))
      );
    } catch (e) {
      console.error("Remove failed", e);
    }
  };

  const clear = () => {
    invalidatePendingRefresh();
    commitCart({ items: [], total: 0, count: 0 });
  };

  return (
    <CartContext.Provider value={{ cart, add, remove, refresh, clear }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);