// 상품 정렬 규칙을 한곳에 모았습니다. 목록·홈·카테고리 탭이 같은 기준을 씁니다.
const createdAt = (product) => {
  const time = Date.parse(product.createdAt || "");
  return Number.isNaN(time) ? 0 : time;
};

// 최신 등록순: 관리자가 나중에 등록한 상품이 먼저 옵니다.
const newest = (a, b) => createdAt(b) - createdAt(a) || String(b.id).localeCompare(String(a.id));

// 베스트: 판매량 → 평점 → 후기 수 → 최신 등록 순으로 비교합니다.
const best = (a, b) =>
  b.sold - a.sold || b.rating - a.rating || b.reviewCount - a.reviewCount || newest(a, b);

// 인기: 후기 수 → 평점 → 판매량 → 최신 등록 순으로 비교합니다.
const popular = (a, b) =>
  b.reviewCount - a.reviewCount || b.rating - a.rating || b.sold - a.sold || newest(a, b);

// 평점: 평점 → 후기 수 → 판매량 → 최신 등록 순으로 비교합니다.
const rating = (a, b) =>
  b.rating - a.rating || b.reviewCount - a.reviewCount || b.sold - a.sold || newest(a, b);

export const PRODUCT_SORTS = {
  best,
  popular,
  new: newest,
  rating,
  "price-asc": (a, b) => a.price - b.price || best(a, b),
  "price-desc": (a, b) => b.price - a.price || best(a, b),
  name: (a, b) => a.name.localeCompare(b.name, "ko") || best(a, b),
};

// 원본 배열은 바꾸지 않고 정렬한 새 배열을 돌려줍니다.
export function sortProducts(products = [], sort = "best") {
  const compare = PRODUCT_SORTS[sort] || best;
  return [...products].sort(compare);
}

export function pickProducts(products = [], sort = "best", limit = 8) {
  return sortProducts(products, sort).slice(0, limit);
}
