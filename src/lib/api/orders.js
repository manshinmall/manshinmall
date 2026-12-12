import { supabase } from "@/lib/supabase";
import { toUserError } from "@/lib/api/rpcError";

const formatDate = (value) => (value ? String(value).slice(0, 10) : "");

export const mapOrder = (row) => ({
  id: row.id,
  orderNo: row.order_no,
  date: formatDate(row.created_at),
  status: row.status,
  member: row.receiver_name,
  username: row.buyer_email || "",
  phone: row.receiver_phone,
  payMethod: row.pay_method || "무통장입금",
  recipient: row.receiver_name,
  address: [row.zipcode ? `(${row.zipcode})` : "", row.address1, row.address2].filter(Boolean).join(" "),
  memo: row.memo || "",
  depositor: row.depositor_name || "",
  items: (row.order_items || []).map((item) => ({
    id: item.id,
    productId: item.products?.code || "",
    productDbId: item.product_id,
    name: item.name,
    image: item.image_url || item.products?.image_url || "",
    option: item.option || "기본 구성",
    qty: item.qty,
    price: item.unit_price,
  })),
  subtotal: row.subtotal,
  shippingFee: row.shipping_fee,
  discount: row.discount,
  total: row.total,
  tracking: row.tracking_no || "",
  courier: row.courier || "",
  createdAt: row.created_at,
});

const ORDER_SELECT = "*, order_items (*, products (code, name, image_url))";

export async function fetchMyOrders(userId) {
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapOrder);
}

export async function fetchOrder(orderId) {
  const { data, error } = await supabase.from("orders").select(ORDER_SELECT).eq("id", orderId).maybeSingle();
  if (error) throw error;
  return data ? mapOrder(data) : null;
}

export async function fetchOrderByNo(orderNo) {
  const { data, error } = await supabase.from("orders").select(ORDER_SELECT).eq("order_no", orderNo).maybeSingle();
  if (error) throw error;
  return data ? mapOrder(data) : null;
}

// 회원이 입금대기 주문을 직접 취소합니다.
export async function cancelMyOrder(orderId) {
  const { error } = await supabase.rpc("cancel_my_order", { p_order_id: orderId });
  if (error) throw toUserError(error, "주문을 취소하지 못했습니다.");
}

// 관리자: 취소·교환·반품 신청 목록
export async function fetchAllClaims() {
  const { data, error } = await supabase
    .from("claims")
    .select("*, orders (order_no, total)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    orderId: row.order_id,
    orderNo: row.orders?.order_no || "",
    type: row.type,
    reason: row.reason,
    status: row.status,
    answer: row.answer || "",
    date: new Date(row.created_at).toLocaleDateString("ko-KR"),
  }));
}

export async function updateClaimStatus(id, status) {
  const { error } = await supabase.from("claims").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function fetchAllOrders({ status, limit } = {}) {
  let query = supabase.from("orders").select(ORDER_SELECT).order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapOrder);
}

// 비회원 주문 조회 (주문번호 + 주문 시 이메일)
export async function lookupGuestOrder(orderNo, email) {
  const { data, error } = await supabase.rpc("lookup_guest_order", {
    p_order_no: orderNo,
    p_email: email,
  });
  if (error) throw toUserError(error, "주문을 조회하지 못했습니다.");
  return data || null;
}

export function makeOrderNo() {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `${date}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
}

// 주문을 만들고 주문 상품을 저장합니다.
export async function createOrder({
  userId,
  items,
  subtotal,
  shippingFee,
  discount,
  couponId,
  couponDiscount,
  pointsUsed,
  receiverName,
  receiverPhone,
  zipcode,
  address1,
  address2,
  memo,
  payMethod,
  buyerEmail,
}) {
  const orderNo = makeOrderNo();

  // 비회원 주문: 주문 테이블에 직접 쓰지 않고 서버 함수로 저장합니다.
  if (!userId) {
    const { data, error } = await supabase.rpc("create_guest_order", {
      p_order_no: orderNo,
      p_buyer_email: buyerEmail || null,
      p_receiver_name: receiverName,
      p_receiver_phone: receiverPhone,
      p_zipcode: zipcode || null,
      p_address1: address1,
      p_address2: address2 || null,
      p_memo: memo || null,
      p_pay_method: payMethod || null,
      p_subtotal: subtotal,
      p_shipping_fee: shippingFee,
      p_discount: discount,
      p_items: items.map((item) => ({
        product_db_id: item.productDbId || null,
        name: item.name,
        option: item.option || null,
        unit_price: item.price,
        qty: item.qty,
        image_url: item.image || null,
      })),
    });
    if (error) throw toUserError(error, "주문을 저장하지 못했습니다.");
    return { id: data.id, orderNo: data.order_no };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_no: orderNo,
      user_id: userId,
      // 주문은 항상 입금대기입니다. 결제완료는 관리자만 바꿉니다.
      status: "pending",
      subtotal,
      shipping_fee: shippingFee,
      discount,
      receiver_name: receiverName,
      receiver_phone: receiverPhone,
      zipcode,
      address1,
      address2,
      memo,
      pay_method: payMethod,
      buyer_email: buyerEmail || null,
      coupon_id: couponId || null,
      coupon_discount: couponDiscount || 0,
      points_used: pointsUsed || 0,
    })
    .select("id, order_no")
    .single();
  if (orderError) throw orderError;

  const rows = items.map((item) => ({
    order_id: order.id,
    product_id: item.productDbId || null,
    name: item.name,
    option: item.option,
    unit_price: item.price,
    qty: item.qty,
    image_url: item.image,
  }));
  const { error: itemsError } = await supabase.from("order_items").insert(rows);
  if (itemsError) throw itemsError;

  return { id: order.id, orderNo: order.order_no };
}

export async function updateOrder(orderId, patch) {
  const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
  if (error) throw error;
}

// --- 배송지 -----------------------------------------------------------------
export async function fetchAddresses(userId) {
  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    name: row.receiver_name,
    phone: row.phone,
    zipcode: row.zipcode || "",
    address: row.address1,
    addressDetail: row.address2 || "",
    isDefault: Boolean(row.is_default),
    label: row.label || "",
  }));
}

export async function saveAddress(userId, form) {
  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: userId,
      label: form.label || null,
      receiver_name: form.name,
      phone: form.phone,
      zipcode: form.zipcode,
      address1: form.address,
      address2: form.addressDetail,
      is_default: Boolean(form.isDefault),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAddress(id) {
  const { error } = await supabase.from("addresses").delete().eq("id", id);
  if (error) throw error;
}

// --- 취소·교환·반품 ----------------------------------------------------------
export async function fetchClaims(userId) {
  const { data, error } = await supabase
    .from("claims")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createClaim({ orderId, userId, type, reason }) {
  const { data, error } = await supabase
    .from("claims")
    .insert({ order_id: orderId, user_id: userId, type, reason })
    .select()
    .single();
  if (error) throw error;
  return data;
}
