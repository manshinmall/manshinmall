import { supabase } from "@/lib/supabase";
import { toUserError } from "@/lib/api/rpcError";

const BUCKET = "tanghwa-files";
export const TANGHWA_MAX_FILE_BYTES = 20 * 1024 * 1024;
export const TANGHWA_FILE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf";

// 탱화 주문 상태 라벨
export const TANGHWA_STATUS = {
  requested: "접수됨",
  consulting: "상담중",
  quoted: "견적 안내",
  confirmed: "주문 확정",
  producing: "제작·출력중",
  shipped: "배송중",
  delivered: "배송완료",
  cancelled: "취소됨",
};

export const TANGHWA_STATUSES = Object.keys(TANGHWA_STATUS);
export const TANGHWA_KIND = { print: "출력 주문", custom: "주문제작 상담" };

export const TANGHWA_MATERIALS = [
  { id: "광목천", label: "광목천 (전통 탱화 바탕)", desc: "광목 바탕에 출력·채색. 가장 많이 찾는 재질" },
  { id: "비단천", label: "비단천", desc: "윤기가 있어 신당 장식으로 고급스러움" },
  { id: "폴리", label: "폴리 (합성섬유)", desc: "가볍고 오래 보관하기 좋음" },
  { id: "한지", label: "한지", desc: "담백한 질감, 작은 탱화에 잘 어울림" },
];

export const TANGHWA_MOUNTS = [
  { id: "족자", label: "족자형", desc: "걸어서 거는 족자 마감" },
  { id: "액자", label: "액자형", desc: "원목 액자에 넣은 마감" },
  { id: "스크롤", label: "스크롤 (두루마리)", desc: "말아서 보관하는 형태" },
  { id: "출력만", label: "출력만 (마감 없음)", desc: "원단만 받아 직접 표구" },
];

export const TANGHWA_MOTIFS = ["신중", "산신", "용왕", "동자", "선녀", "장군", "기타·직접 입력"];

// 주문 한 건을 짧게 요약합니다. (목록 화면에서 공통으로 씁니다)
export const orderSummary = (order) => {
  const parts = [order.date];
  const size = order.widthCm || order.heightCm ? `${order.widthCm || "-"} × ${order.heightCm || "-"} cm` : "";
  if (size) parts.push(size);
  if (order.material) parts.push(order.material);
  if (order.mountType) parts.push(order.mountType);
  parts.push(`${order.qty}개`);
  if (order.motif) parts.push(order.motif);
  return parts.join(" · ");
};

const mapTanghwaOrder = (row) => ({
  id: row.id,
  kind: row.kind,
  status: row.status,
  statusLabel: TANGHWA_STATUS[row.status] || row.status,
  title: row.title,
  buyerName: row.buyer_name,
  buyerEmail: row.buyer_email || "",
  buyerPhone: row.buyer_phone,
  widthCm: row.width_cm == null ? "" : Number(row.width_cm),
  heightCm: row.height_cm == null ? "" : Number(row.height_cm),
  material: row.material || "",
  mountType: row.mount_type || "",
  qty: row.qty,
  motif: row.motif || "",
  desiredDate: row.desired_date || "",
  notes: row.notes || "",
  contactMethod: row.contact_method || "",
  files: Array.isArray(row.file_urls) ? row.file_urls : [],
  quotedPrice: row.quoted_price,
  answer: row.answer || "",
  adminMemo: row.admin_memo || "",
  date: row.created_at ? String(row.created_at).slice(0, 10) : "",
});

// 원본 파일을 비공개 버킷에 올리고 메타를 돌려줍니다. 업로드 경로는 본인(또는 비회원 guest) 폴더로 제한합니다.
export async function uploadTanghwaFile(file, userId) {
  if (file.size > TANGHWA_MAX_FILE_BYTES) {
    throw new Error("파일이 너무 큽니다. 20MB 이하 파일을 올려 주세요.");
  }
  const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(-80) || "file";
  const path = `${userId || "guest"}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });
  if (error) throw toUserError(error, "파일을 올리지 못했습니다.");
  return { path, name: file.name, size: file.size, type: file.type || "" };
}

// 관리자·본인 확인용 단기 서명 URL을 만들고 새 탭으로 엽니다.
export async function openTanghwaFile(path) {
  if (!path) return;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error) throw toUserError(error, "파일을 열지 못했습니다.");
  if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
}

export async function createTanghwaOrder(payload) {
  const isGuest = !payload.userId;
  let query = supabase.from("tanghwa_orders").insert({
    user_id: payload.userId || null,
    kind: payload.kind,
    product_id: payload.productId || null,
    title: payload.title,
    buyer_name: payload.buyerName,
    buyer_email: payload.buyerEmail || null,
    buyer_phone: payload.buyerPhone,
    width_cm: payload.widthCm ? Number(payload.widthCm) : null,
    height_cm: payload.heightCm ? Number(payload.heightCm) : null,
    material: payload.material || null,
    mount_type: payload.mountType || null,
    qty: Math.max(1, Math.min(Number(payload.qty) || 1, 99)),
    motif: payload.motif || null,
    desired_date: payload.desiredDate || null,
    notes: payload.notes || null,
    contact_method: payload.contactMethod || null,
    file_urls: payload.files || [],
  });
  // 비회원은 SELECT 권한과 RLS 때문에 RETURNING 행을 받을 수 없어 저장만 합니다.
  if (!isGuest) query = query.select("*").single();
  const { error } = await query;
  if (error) throw toUserError(error, "탱화 주문을 저장하지 못했습니다.");
}

async function listTanghwaOrders() {
  const { data, error } = await supabase.from("tanghwa_orders").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapTanghwaOrder);
}

// 로그인 회원은 RLS로 자기 주문만, 관리자는 전체 주문을 받습니다.
export const fetchMyTanghwaOrders = () => listTanghwaOrders();
export const fetchAllTanghwaOrders = () => listTanghwaOrders();

export async function fetchTanghwaOrder(id) {
  const { data, error } = await supabase.from("tanghwa_orders").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapTanghwaOrder(data) : null;
}

// 관리자: 상태·견적·답변 저장. 일반 사용자는 RLS와 보호 트리거로 막힙니다.
export async function updateTanghwaOrder(id, patch) {
  const row = {};
  if (patch.status) row.status = patch.status;
  if (patch.quotedPrice !== undefined) {
    row.quoted_price = patch.quotedPrice === "" || patch.quotedPrice == null ? null : Number(patch.quotedPrice);
  }
  if (patch.answer !== undefined) row.answer = patch.answer || null;
  if (patch.adminMemo !== undefined) row.admin_memo = patch.adminMemo || null;
  const { error } = await supabase.from("tanghwa_orders").update(row).eq("id", id);
  if (error) throw error;
}

// 본인 주문 취소 (보호 트리거가 취소만 허용합니다)
export async function cancelTanghwaOrder(id) {
  const { error } = await supabase.from("tanghwa_orders").update({ status: "cancelled" }).eq("id", id);
  if (error) throw error;
}
