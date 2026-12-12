import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { fetchCatalog, productIdByCode } from "@/lib/api/products";
import { fetchMyOrders } from "@/lib/api/orders";

const STORAGE_KEY = "sinmyeongdang:v1";

const ShopContext = createContext(null);

const fromProfile = (session, profile) => ({
  id: session.user.id,
  email: profile?.email || session.user.email || "",
  name: profile?.name || session.user.email?.split("@")[0] || "회원",
  phone: profile?.phone || "",
  role: profile?.role || "user",
  level: profile?.level || "basic",
  points: profile?.points ?? 0,
  address: "",
});

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [createdOrders, setCreatedOrders] = useState([]);
  const [dbOrders, setDbOrders] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved.cart)) setCart(saved.cart);
        if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist);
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
        JSON.stringify({ cart, wishlist, recentSearches, createdOrders })
      );
    } catch (error) {
      // 저장 공간이 가득 찬 경우 조용히 무시합니다.
    }
  }, [cart, wishlist, recentSearches, createdOrders, hydrated]);

  // --- 인증 ---------------------------------------------------------------
  const loadUser = useCallback(async (session) => {
    if (!session?.user) {
      setUser(null);
      setDbOrders([]);
      return;
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("email,name,phone,role,level,points,status")
      .eq("id", session.user.id)
      .maybeSingle();
    if (error) console.warn("[supabase] 프로필을 불러오지 못했습니다:", error.message);

    // 탈퇴·차단 계정은 앱 안에서 로그인 상태를 유지하지 않습니다.
    if (data?.status && data.status !== "active") {
      await supabase.auth.signOut();
      setUser(null);
      setDbOrders([]);
      return;
    }
    setUser(fromProfile(session, data));
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      loadUser(data.session).finally(() => {
        if (active) setAuthReady(true);
      });
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUser]);

  // 로그인한 회원의 찜·주문을 DB 에서 읽습니다.
  const refreshWishlist = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return;
    const { data, error } = await supabase
      .from("wishlists")
      .select("products (code)")
      .eq("user_id", session.user.id);
    if (error) {
      console.warn("[supabase] 찜 목록을 불러오지 못했습니다:", error.message);
      return;
    }
    setWishlist((data || []).map((row) => row.products?.code).filter(Boolean));
  }, []);

  const refreshOrders = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      setDbOrders([]);
      return;
    }
    try {
      setDbOrders(await fetchMyOrders(session.user.id));
    } catch (error) {
      console.warn("[supabase] 주문을 불러오지 못했습니다:", error.message);
    }
  }, []);

  const refreshAdminProducts = useCallback(async () => {
    try {
      const { products } = await fetchCatalog({ includeInactive: true });
      setAdminProducts(products);
    } catch (error) {
      console.warn("[supabase] 상품을 불러오지 못했습니다:", error.message);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setDbOrders([]);
      setAdminProducts([]);
      return;
    }
    refreshWishlist();
    refreshOrders();
    if (user.role === "admin") refreshAdminProducts();
  }, [user, refreshWishlist, refreshOrders, refreshAdminProducts]);

  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // 이용이 제한된 계정은 로그인 직후 세션을 없앱니다.
    const { data: profile } = await supabase
      .from("profiles")
      .select("status")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profile?.status && profile.status !== "active") {
      await supabase.auth.signOut();
      throw new Error("이용이 제한된 계정입니다. 고객센터로 문의해 주세요.");
    }
  }, []);

  const signUp = useCallback(async ({ email, password, name, phone, marketing, zipcode, address1, address2 }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, phone, marketing: Boolean(marketing) } },
    });
    if (error) throw error;

    // 이메일 인증이 꺼져 있으면 가입 즉시 세션이 생깁니다. 그때 추가 정보를 저장합니다.
    if (data.session?.user) {
      // 프로필은 가입 트리거가 이름·휴대폰·마케팅 동의를 이미 저장합니다.
      await supabase.from("profiles").update({ name, phone }).eq("id", data.session.user.id);
      if (address1) {
        await supabase.from("addresses").insert({
          user_id: data.session.user.id,
          receiver_name: name,
          phone,
          zipcode,
          address1,
          address2,
          is_default: true,
        });
      }
    }
    return data;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setWishlist([]);
    setDbOrders([]);
    setAdminProducts([]);
  }, []);

  const updateUser = useCallback(async (patch) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return;
    const { error } = await supabase.from("profiles").update(patch).eq("id", session.user.id);
    if (error) throw error;
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  // --- 장바구니 / 찜 ------------------------------------------------------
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
          productDbId: product.dbId || null,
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

  const toggleWishlist = useCallback(
    async (productId) => {
      const liked = wishlist.includes(productId);
      setWishlist((prev) => (liked ? prev.filter((id) => id !== productId) : [...prev, productId]));

      if (!user) return;
      try {
        const productUuid = await productIdByCode(productId);
        if (!productUuid) return;
        if (liked) {
          await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", productUuid);
        } else {
          await supabase.from("wishlists").insert({ user_id: user.id, product_id: productUuid });
        }
      } catch (error) {
        console.warn("[supabase] 찜 저장에 실패했습니다:", error.message);
      }
    },
    [user, wishlist]
  );

  // --- 기타 ---------------------------------------------------------------
  const addSearch = useCallback((keyword) => {
    const trimmed = String(keyword || "").trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((k) => k !== trimmed)].slice(0, 8));
  }, []);

  const clearSearches = useCallback(() => setRecentSearches([]), []);

  const addOrder = useCallback((order) => {
    setCreatedOrders((prev) => [order, ...prev]);
  }, []);

  const orders = useMemo(() => (user ? dbOrders : createdOrders), [user, dbOrders, createdOrders]);

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);

  const value = {
    cart,
    cartCount,
    cartTotal,
    wishlist,
    user,
    authReady,
    recentSearches,
    orders,
    createdOrders,
    adminProducts,
    setAdminProducts,
    addToCart,
    setQty,
    removeItem,
    removeItems,
    toggleWishlist,
    login,
    signUp,
    logout,
    updateUser,
    addSearch,
    clearSearches,
    addOrder,
    refreshOrders,
    refreshWishlist,
    refreshAdminProducts,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
