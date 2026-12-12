export const won = (value) => `${Number(value || 0).toLocaleString("ko-KR")}원`;

export const discountRate = (price, listPrice) => {
  if (!listPrice || listPrice <= price) return 0;
  return Math.round(((listPrice - price) / listPrice) * 100);
};

export const dateKo = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

export const ORDER_STATUS = {
  pending: { label: "입금대기", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  paid: { label: "결제완료", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  preparing: { label: "배송준비중", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  shipping: { label: "배송중", tone: "bg-sky-50 text-sky-700 border-sky-200" },
  delivered: { label: "배송완료", tone: "bg-neutral-100 text-neutral-600 border-neutral-200" },
  cancelled: { label: "취소", tone: "bg-rose-50 text-rose-700 border-rose-200" },
  refunded: { label: "환불완료", tone: "bg-rose-50 text-rose-700 border-rose-200" },
};

export const statusMeta = (status) =>
  ORDER_STATUS[status] || { label: status, tone: "bg-neutral-100 text-neutral-600 border-neutral-200" };

export const MEMBER_LEVELS = {
  general: "일반회원",
  premium: "프리미엄회원",
  vip: "VIP회원",
  wholesale: "도매회원",
};