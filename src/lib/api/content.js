import { supabase } from "@/lib/supabase";

const formatDate = (value) => (value ? String(value).slice(0, 10) : "");

// --- 공지사항 ---------------------------------------------------------------
export const mapNotice = (row) => ({
  id: row.id,
  title: row.title,
  date: formatDate(row.published_at || row.created_at),
  views: row.views ?? 0,
  pinned: Boolean(row.is_pinned),
  category: row.category || "공지",
  body: Array.isArray(row.body) ? row.body : row.body ? [String(row.body)] : [],
});

export async function fetchNotices(limit) {
  let query = supabase
    .from("notices")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapNotice);
}

export async function fetchNotice(id) {
  const { data, error } = await supabase.from("notices").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapNotice(data) : null;
}

// --- FAQ --------------------------------------------------------------------
export async function fetchFaqs() {
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    category: row.category || "기타",
    q: row.question,
    a: row.answer,
  }));
}

// --- 후기 -------------------------------------------------------------------
export const mapReview = (row) => ({
  id: row.id,
  productId: row.products?.code || row.product_code || "",
  productName: row.products?.name || "",
  author: row.author_name,
  rating: row.rating,
  date: formatDate(row.created_at),
  title: row.title || "",
  helpful: row.helpful_count ?? 0,
  published: row.is_published !== false,
  body: row.body,
  images: Array.isArray(row.images) ? row.images : [],
});

export async function fetchReviews({ productCode, limit } = {}) {
  let query = supabase
    .from("reviews")
    .select("*, products!inner (code, name)")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (productCode) query = query.eq("products.code", productCode);
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapReview);
}

export async function fetchReview(id) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*, products (code, name)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapReview(data) : null;
}

// 관리자 화면용: 숨김 처리한 후기를 포함해 모두 읽습니다.
export async function fetchAllReviews() {
  const { data, error } = await supabase
    .from("reviews")
    .select("*, products (code, name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapReview);
}

export async function fetchMyReviews(userId) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*, products (code, name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapReview);
}

export async function createReview({ productCode, userId, authorName, rating, title, body, images }) {
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("code", productCode)
    .maybeSingle();
  if (productError) throw productError;

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      product_id: product.id,
      user_id: userId,
      author_name: authorName,
      rating,
      title,
      body,
      images: images || [],
    })
    .select("*, products (code, name)")
    .single();
  if (error) throw error;
  return mapReview(data);
}

// --- 1:1 문의 / 상품 문의 ----------------------------------------------------
export const mapInquiry = (row) => ({
  id: row.id,
  productId: row.products?.code || "",
  productName: row.product_name || row.products?.name || "",
  author: row.author_name,
  secret: Boolean(row.is_secret),
  title: row.title,
  date: formatDate(row.created_at),
  status: row.status === "answered" ? "answered" : "waiting",
  body: row.body,
  answer: row.answer,
  category: row.category || "",
  email: row.email || "",
  phone: row.phone || "",
});

// 공개 화면용 문의 컬럼. 이메일·휴대폰·비밀번호 해시는 읽지 않습니다.
const INQUIRY_PUBLIC_COLUMNS =
  "id, user_id, author_name, category, title, body, status, answer, answered_at, created_at, updated_at, is_secret, product_id, product_name, products (code, name)";

export async function fetchInquiries({ productCode, userId, includeSecret = false } = {}) {
  let query = supabase
    .from("inquiries")
    .select(INQUIRY_PUBLIC_COLUMNS)
    .order("created_at", { ascending: false });
  if (productCode) query = query.eq("products.code", productCode);
  if (userId) query = query.eq("user_id", userId);
  if (!includeSecret) query = query.eq("is_secret", false);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapInquiry);
}

// 공지 조회수를 1 올립니다.
export async function increaseNoticeView(id) {
  const { error } = await supabase.rpc("increment_notice_view", { p_id: id });
  if (error) throw error;
}

// 관리자 화면용: 비밀 문의까지 모두 읽습니다. (이메일·휴대폰은 읽지 않습니다)
export async function fetchAllInquiries() {
  const { data, error } = await supabase
    .from("inquiries")
    .select(INQUIRY_PUBLIC_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapInquiry);
}

export async function fetchInquiry(id) {
  const { data, error } = await supabase
    .from("inquiries")
    .select(INQUIRY_PUBLIC_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapInquiry(data) : null;
}

export async function createInquiry({ productCode, userId, authorName, email, phone, category, title, body, isSecret }) {
  let productId = null;
  if (productCode) {
    const { data } = await supabase.from("products").select("id").eq("code", productCode).maybeSingle();
    productId = data?.id || null;
  }
  const { data, error } = await supabase
    .from("inquiries")
    .insert({
      user_id: userId || null,
      product_id: productId,
      author_name: authorName,
      email,
      phone,
      category,
      title,
      body,
      is_secret: Boolean(isSecret),
    });
  if (error) throw error;
  return true;
}

// --- 배너 / 홈 섹션 / 쇼핑몰 설정 --------------------------------------------
export async function fetchBanners(placement) {
  let query = supabase
    .from("banners")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order");
  if (placement) query = query.eq("placement", placement);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    eyebrow: row.subtitle || "기획전",
    title: row.title,
    sub: row.subtitle || "",
    cta: "자세히 보기",
    link: row.link_url || "/products",
    image: row.image_url || "",
    placement: row.placement,
  }));
}

// 관리자 화면용: 숨긴 배너까지 모두 읽습니다.
export async function fetchAllBanners() {
  const { data, error } = await supabase.from("banners").select("*").order("sort_order");
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || "",
    image: row.image_url || "",
    link: row.link_url || "",
    position: row.placement,
    period: row.starts_at || row.ends_at ? `${row.starts_at || ""} ~ ${row.ends_at || ""}`.trim() : "상시",
    visible: Boolean(row.is_visible),
    sortOrder: row.sort_order ?? 0,
  }));
}

export async function fetchHomeSections() {
  const { data, error } = await supabase.from("home_sections").select("*").order("sort_order");
  if (error) throw error;
  return data || [];
}

export async function fetchSettings() {
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    shopName: data.shop_name,
    domain: data.domain,
    phone: data.phone,
    email: data.email,
    address: data.address,
    businessNo: data.business_no,
    mailOrderNo: data.mail_order_no,
    ceo: data.ceo,
    shippingFee: data.shipping_fee,
    freeShipping: data.free_shipping,
    returnPeriod: data.return_period,
    returnPolicy: data.return_policy,
  };
}
