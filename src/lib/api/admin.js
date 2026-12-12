import { supabase } from "@/lib/supabase";

// --- 상품 -------------------------------------------------------------------
const productRow = (payload) => ({
  code: payload.code,
  name: payload.name,
  category_slug: payload.cat || payload.category,
  sub_category: payload.sub || null,
  price: payload.price,
  list_price: payload.listPrice ?? null,
  stock: payload.stock ?? 0,
  image_url: payload.image || payload.images?.[0] || null,
  short_desc: payload.short || null,
  story: payload.story || (payload.desc || []).join("\n") || null,
  maker: payload.maker || null,
  origin: payload.origin || null,
  options: payload.options || [],
  badge: payload.badge || null,
  is_best: Boolean(payload.best),
  is_new: Boolean(payload.newArrival),
  is_recommended: Boolean(payload.recommended),
  is_active: payload.visible === undefined ? payload.status !== "stopped" : Boolean(payload.visible),
});

async function saveImages(productId, images) {
  const urls = (images || []).filter(Boolean);
  if (!urls.length) return;
  await supabase.from("product_images").delete().eq("product_id", productId);
  await supabase.from("product_images").insert(
    urls.map((url, index) => ({ product_id: productId, url, sort_order: index, alt: "" }))
  );
}

export async function createProduct(payload) {
  const { data, error } = await supabase.from("products").insert(productRow(payload)).select("id").single();
  if (error) throw error;
  await saveImages(data.id, payload.images?.length ? payload.images : [payload.image]);
  return data.id;
}

export async function updateProduct(code, payload) {
  const { data, error } = await supabase
    .from("products")
    .update(productRow(payload))
    .eq("code", code)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (data) await saveImages(data.id, payload.images?.length ? payload.images : [payload.image]);
  return data?.id;
}

export async function deleteProducts(codes) {
  if (!codes?.length) return;
  const { error } = await supabase.from("products").delete().in("code", codes);
  if (error) throw error;
}

export async function setProductActive(code, active) {
  const { error } = await supabase.from("products").update({ is_active: active }).eq("code", code);
  if (error) throw error;
}

export async function setProductStock(code, stock) {
  const { error } = await supabase.from("products").update({ stock }).eq("code", code);
  if (error) throw error;
}

// --- 카테고리 ---------------------------------------------------------------
export async function saveCategory({ slug, name, en, desc, image, sortOrder }) {
  const { error } = await supabase.from("categories").upsert({
    slug,
    name,
    name_en: en || null,
    description: desc || null,
    image_url: image || null,
    sort_order: sortOrder ?? 0,
  });
  if (error) throw error;
}

export async function deleteCategory(slug) {
  const { error } = await supabase.from("categories").delete().eq("slug", slug);
  if (error) throw error;
}

// --- 공지 / 문의 / 배너 / 설정 ----------------------------------------------
export async function saveNotice(payload, id) {
  const row = {
    title: payload.title,
    body: payload.body,
    category: payload.category || null,
    is_pinned: Boolean(payload.pinned),
  };
  const query = id ? supabase.from("notices").update(row).eq("id", id) : supabase.from("notices").insert(row);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteNotice(id) {
  const { error } = await supabase.from("notices").delete().eq("id", id);
  if (error) throw error;
}

export async function answerInquiry(id, answer) {
  const { error } = await supabase
    .from("inquiries")
    .update({ answer, status: answer ? "answered" : "open", answered_at: answer ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) throw error;
}

export async function setReviewPublished(id, published) {
  const { error } = await supabase.from("reviews").update({ is_published: published }).eq("id", id);
  if (error) throw error;
}

export async function saveBanner(payload, id) {
  const row = {
    title: payload.title,
    subtitle: payload.subtitle || null,
    image_url: payload.image || null,
    link_url: payload.link || null,
    placement: payload.position || "main_top",
    is_visible: payload.visible !== false,
    sort_order: payload.sortOrder ?? 0,
  };
  const query = id ? supabase.from("banners").update(row).eq("id", id) : supabase.from("banners").insert(row);
  const { error } = await query;
  if (error) throw error;
}

export async function setBannerVisible(id, visible) {
  const { error } = await supabase.from("banners").update({ is_visible: visible }).eq("id", id);
  if (error) throw error;
}

export async function deleteBanner(id) {
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) throw error;
}

export async function setHomeSectionVisible(id, visible) {
  const { error } = await supabase.from("home_sections").update({ is_visible: visible }).eq("id", id);
  if (error) throw error;
}

export async function saveSettings(form) {
  const { error } = await supabase
    .from("site_settings")
    .update({
      shop_name: form.shopName,
      domain: form.domain,
      phone: form.phone,
      email: form.email,
      address: form.address,
      business_no: form.businessNo,
      mail_order_no: form.mailOrderNo,
      ceo: form.ceo,
      shipping_fee: Number(form.shippingFee) || 0,
      free_shipping: Number(form.freeShipping) || 0,
      return_period: Number(form.returnPeriod) || 0,
      return_policy: form.returnPolicy,
    })
    .eq("id", 1);
  if (error) throw error;
}

// --- 쿠폰 -------------------------------------------------------------------
export async function createCoupon(form) {
  const { error } = await supabase.from("coupons").insert({
    name: form.name,
    type: form.type,
    value: Number(form.value),
    min_order: Number(form.minOrder) || 0,
    target: form.target || "전체회원",
    starts_at: form.startsAt || null,
    ends_at: form.endsAt || null,
    is_active: true,
  });
  if (error) throw error;
}

export async function setCouponActive(id, active) {
  const { error } = await supabase.from("coupons").update({ is_active: active }).eq("id", id);
  if (error) throw error;
}

export async function deleteCoupon(id) {
  const { error } = await supabase.from("coupons").delete().eq("id", id);
  if (error) throw error;
}

// --- 주문 -------------------------------------------------------------------
export async function updateOrderStatus(orderId, status, { courier, trackingNo } = {}) {
  const patch = { status };
  if (courier !== undefined) patch.courier = courier;
  if (trackingNo !== undefined) patch.tracking_no = trackingNo;
  if (status === "shipping") patch.shipped_at = new Date().toISOString();
  if (status === "delivered") patch.delivered_at = new Date().toISOString();
  const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
  if (error) throw error;
}

export async function updateMemberLevel(id, level) {
  const { error } = await supabase.from("profiles").update({ level }).eq("id", id);
  if (error) throw error;
}

export async function updateMemberStatus(id, status) {
  const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
  if (error) throw error;
}
