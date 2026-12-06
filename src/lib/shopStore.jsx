import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { products } from "@/lib/catalog";
import { orders as seedOrders } from "@/lib/content";

const STORAGE_KEY = "sinmyeongdang:v1";

const ShopContext = createContext(null);

const defaultUser = {
  name: "이서연",
  username: "seoyeon",
  email: "seoyeon@example.com",
  phone: "010-2345-6789",
  level: "vip",
  points: 48200,
  address: "서울특별시 종로구 북촌로 12, 2층",
};

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [createdOrders, setCreatedOrders] = useState([]);
  const [adminProducts, setAdminProducts] = useState(products);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.cart)) setCart(saved.cart);
        if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist);
        if (saved.user) setUser(saved.user);
        if (Array.isArray(saved.recentSearches)) setRecentSearches(saved.recentSearches);
        if (Array.isArray(saved.createdOrders)) setCreatedOrders(saved.createdOrders);
      }
    } catch (error) {
      // 저장된 값이 손상된 경우 기본 상태로 시작합니다.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist, user, recentSearches, createdOrders })
      );
    } catch (error) {
      // 저장 공간이 가득 찬 경우 조용히 무시합니다.
    }
  }, [cart, wishlist, user, recentSearches, createdOrders, hydrated]);

  const addToCart = useCallback((product, { option, qty = 1, price } = {}) => {
    const chosen = option || product.options?.[0]?.values?.[0]?.label || "기본 구성";
    const key = `${product.id}::${chosen}`;
    setCart((prev) => {
      const found = prev.find((line) => line.key === key);
      if (found) {
        return prev.map((line) =>
          line.key === key ? { ...line, qty: Math.min(line.qty + qty, 99) } : line
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          option: chosen,
          price: price ?? product.price,
          qty,
        },
      ];
    });
  }, []);

  const setQty = useCallback((key, qty) => {
    setCart((prev) =>
      prev.map((line) => (line.key === key ? { ...line, qty: Math.max(1, Math.min(qty, 99)) } : line))
    );
  }, []);

  const removeItem = useCallback((key) => {
    setCart((prev) => prev.filter((line) => line.key !== key));
  }, []);

  const removeItems = useCallback((keys) => {
    setCart((prev) => prev.filter((line) => !keys.includes(line.key)));
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const login = useCallback((identifier) => {
    setUser({ ...defaultUser, username: identifier || defaultUser.username });
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const addSearch = useCallback((keyword) => {
    const trimmed = String(keyword || "").trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((k) => k !== trimmed)].slice(0, 8));
  }, []);

  const clearSearches = useCallback(() => setRecentSearches([]), []);

  const addOrder = useCallback((order) => {
    setCreatedOrders((prev) => [order, ...prev]);
  }, []);

  const allOrders = useMemo(() => [...createdOrders, ...seedOrders], [createdOrders]);

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);

  const value = {
    cart,
    cartCount,
    cartTotal,
    wishlist,
    user,
    recentSearches,
    orders: allOrders,
    createdOrders,
    adminProducts,
    setAdminProducts,
    addToCart,
    setQty,
    removeItem,
    removeItems,
    toggleWishlist,
    login,
    logout,
    updateUser,
    addSearch,
    clearSearches,
    addOrder,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}