import { supabase } from "@/lib/supabase";

// DB 행을 화면 컴포넌트가 기대하는 모양으로 바꿉니다.
export const mapProduct = (row, images = []) => {
  const gallery = images.length ? images : row.image_url ? [row.image_url] : [];
  return {
    id: row.code,
    dbId: row.id,
    code: row.code,
    name: row.name,
    cat: row.category_slug,
    sub: row.sub_category || "",
    price: row.price,
    listPrice: row.list_price ?? row.price,
    badge: row.badge || null,
    best: Boolean(row.is_best),
    newArrival: Boolean(row.is_new),
    recommended: Boolean(row.is_recommended),
    hidden: !row.is_active,
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0,
    reviews: row.review_count ?? 0,
    sold: row.sold_count ?? 0,
    createdAt: row.created_at || "",
    stock: row.stock ?? 0,
    maker: row.maker || "",
    origin: row.origin || "",
    image: row.image_url || gallery[0] || "",
    short: row.short_desc || "",
    story: row.story || "",
    options: Array.isArray(row.options) ? row.options : [],
    gallery,
    desc: [row.story, `${row.name}은(는) ${row.maker || "만신몰"}에서 제작합니다. 주문 후 검수와 포장을 거쳐 안전하게 발송되며, 의례 규모에 맞춘 상담도 함께 도와드립니다.`].filter(Boolean),
  };
};

// 카테고리 코드(slug)에 한글 이름을 붙입니다.
const attachCategoryNames = (products, categories) => {
  const nameBySlug = new Map(categories.map((category) => [category.slug, category.name]));
  products.forEach((product) => {
    product.catName = nameBySlug.get(product.cat) || product.cat;
  });
  return products;
};

const mapCategory = (row) => ({
  slug: row.slug,
  name: row.name,
  en: row.name_en || "",
  image: row.image_url || "",
  desc: row.description || "",
  subs: [],
});

// 카테고리와 상품을 한 번에 읽습니다. (공개 페이지용)
export async function fetchCatalog({ includeInactive = false } = {}) {
  let productQuery = supabase
    .from("products")
    .select("*, product_images (url, sort_order)")
    .order("created_at", { ascending: true });
  if (!includeInactive) productQuery = productQuery.eq("is_active", true);

  const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] =
    await Promise.all([supabase.from("categories").select("*").order("sort_order"), productQuery]);

  if (categoryError) throw categoryError;
  if (productError) throw productError;

  const products = (productRows || []).map((row) =>
    mapProduct(
      row,
      [...(row.product_images || [])]
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((image) => image.url)
    )
  );

  const categories = (categoryRows || []).map(mapCategory);
  attachCategoryNames(products, categories);
  categories.forEach((category) => {
    const subs = products
      .filter((product) => product.cat === category.slug && product.sub)
      .map((product) => product.sub);
    category.subs = [...new Set(subs)];
  });

  return { categories, products };
}

// 카테고리만 읽습니다. (상단·하단 메뉴용)
export async function fetchCategories() {
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  if (error) throw error;
  return (data || []).map(mapCategory);
}

export async function fetchProduct(code) {
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images (url, sort_order)")
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  // 전시 중지(is_active=false) 상품은 쇼핑몰에서 열리지 않습니다.
  if (data.is_active === false) return null;
  const { data: categoryRow } = await supabase
    .from("categories")
    .select("name")
    .eq("slug", data.category_slug)
    .maybeSingle();
  const product = mapProduct(
    data,
    [...(data.product_images || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((image) => image.url)
  );
  product.catName = categoryRow?.name || data.category_slug;
  return product;
}

export async function fetchRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images (url, sort_order)")
    .eq("is_active", true)
    .eq("category_slug", product.cat)
    .neq("code", product.id)
    .limit(limit);
  if (error) throw error;
  const rows = (data || []).map((row) =>
    mapProduct(
      row,
      [...(row.product_images || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((image) => image.url)
    )
  );
  if (rows.length >= 2) return rows;

  const { data: fallback } = await supabase
    .from("products")
    .select("*, product_images (url, sort_order)")
    .eq("is_active", true)
    .neq("code", product.id)
    .limit(limit);
  return (fallback || []).map((row) =>
    mapProduct(
      row,
      [...(row.product_images || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((image) => image.url)
    )
  );
}

// 상품 코드로 uuid 를 찾습니다 (찜·후기·문의에서 사용).
export async function productIdByCode(code) {
  if (!code) return null;
  const { data, error } = await supabase.from("products").select("id").eq("code", code).maybeSingle();
  if (error) throw error;
  return data?.id || null;
}
