import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 });

  const refresh = async () => {
    try {
      const { data } = await api.get("/cart/");
      setCart(data);
      localStorage.setItem("dentaura_cart", JSON.stringify(data));
      localStorage.setItem("dentaura_cart_time", Date.now().toString());
    } catch (e) {
      console.warn("Cart API offline, loading cache...");
      const cached = localStorage.getItem("dentaura_cart");
      const time = localStorage.getItem("dentaura_cart_time");
      if (cached && time && (Date.now() - Number(time) < 259200000)) {
        setCart(JSON.parse(cached));
      }
    }
  };

  useEffect(() => { refresh(); }, []);

  const add = async (product_id, quantity = 1) => {
    try {
      await api.post("/cart/add/", { product_id, quantity });
      await refresh();
    } catch (e) {
      console.error("Add to cart failed", e);
      throw e;
    }
  };

  const remove = async (item_id) => {
    try {
      await api.post("/cart/remove/", { item_id });
      await refresh();
    } catch (e) {
      console.error("Remove failed", e);
    }
  };

  return (
    <CartContext.Provider value={{ cart, add, remove, refresh }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);