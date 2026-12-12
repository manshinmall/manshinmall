import { supabase } from "@/lib/supabase";
import { toUserError } from "@/lib/api/rpcError";

// --- 회원 (관리자) -----------------------------------------------------------
export const mapMember = (row) => ({
  id: row.id,
  name: row.name || "",
  username: (row.email || "").split("@")[0],
  email: row.email || "",
  phone: row.phone || "",
  joined: row.created_at ? String(row.created_at).slice(0, 10) : "",
  level: row.level || "general",
  role: row.role || "user",
  status: row.status || "active",
  totalSpent: row.total_spent ?? 0,
  points: row.points ?? 0,
  orders: row.order_count ?? 0,
});

export async function fetchMembers() {
  const { data, error } = await supabase
    .from("member_overview")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapMember);
}

export async function fetchMember(id) {
  const { data, error } = await supabase.from("member_overview").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapMember(data) : null;
}

export async function updateMember(id, patch) {
  const { error } = await supabase.from("profiles").update(patch).eq("id", id);
  if (error) throw error;
}

// --- 쿠폰 -------------------------------------------------------------------
export async function fetchCoupons() {
  const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.type,
    value: row.value,
    minOrder: row.min_order,
    target: row.target,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    active: row.is_active,
    issued: row.issued_count,
    used: row.used_count,
    period:
      row.starts_at || row.ends_at
        ? `${row.starts_at || ""} ~ ${row.ends_at || ""}`.trim()
        : "상시",
  }));
}

export async function fetchMyCoupons(userId) {
  const { data, error } = await supabase
    .from("user_coupons")
    .select("*, coupons (*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    couponId: row.coupon_id,
    name: row.coupons?.name || "쿠폰",
    type: row.coupons?.type || "fixed",
    value: row.coupons?.value || 0,
    minOrder: row.coupons?.min_order || 0,
    period: row.coupons?.ends_at ? `${row.coupons.ends_at} 까지` : "상시",
    used: Boolean(row.used_at),
  }));
}

// --- 계정 -------------------------------------------------------------------
export async function changePassword(currentPassword, nextPassword) {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const email = data?.user?.email;
  if (!email) throw new Error("이메일 정보를 찾지 못했습니다.");

  const { error: signError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
  if (signError) throw new Error("현재 비밀번호가 맞지 않습니다.");

  const { error: updateError } = await supabase.auth.updateUser({ password: nextPassword });
  if (updateError) throw updateError;
}

// 이름 + 휴대폰 번호로 아이디(마스킹된 이메일)를 찾습니다.
export async function findLoginEmail(name, phone) {
  const { data, error } = await supabase.rpc("find_login_email", {
    p_name: name,
    p_phone: phone,
  });
  if (error) throw toUserError(error, "아이디를 찾지 못했습니다.");
  return data || null;
}

// 비밀번호 재설정 메일을 보냅니다. (가입 여부는 화면에 알리지 않습니다)
export async function sendPasswordReset(email) {
  const redirectTo = `${window.location.origin}/reset-password/confirm`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}

// 메일 링크로 들어온 사람만 새 비밀번호를 정할 수 있습니다.
export async function completePasswordReset(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

export async function withdrawAccount() {
  const { error } = await supabase.rpc("withdraw_my_account");
  if (error) throw error;
}

// 관리자: 회원에게 쿠폰을 발급합니다.
export async function issueCoupon(userId, couponId) {
  const { error } = await supabase.rpc("issue_coupon", { p_user_id: userId, p_coupon_id: couponId });
  if (error) throw toUserError(error, "쿠폰을 발급하지 못했습니다.");
}

// --- 적립금 -----------------------------------------------------------------
export async function fetchPointsHistory(userId) {
  const { data, error } = await supabase
    .from("points_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    date: String(row.created_at).slice(0, 10),
    reason: row.reason,
    amount: row.amount,
    type: row.amount > 0 ? "earn" : "use",
  }));
}
