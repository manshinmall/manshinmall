import { IMAGES, products } from "./catalog";

const item = (id, option, qty) => {
  const p = products.find((x) => x.id === id);
  return {
    productId: p.id,
    name: p.name,
    image: p.image,
    option: option || "기본 구성",
    qty,
    price: p.price,
  };
};

export const notices = [
  {
    id: "n01",
    title: "2026년 설 연휴 배송 및 상담 일정 안내",
    date: "2026-12-04",
    views: 1284,
    pinned: true,
    category: "배송",
    body: [
      "설 연휴 기간 동안의 배송과 상담 일정을 아래와 같이 안내드립니다.",
      "2월 14일 오후 2시 이전 결제 건은 연휴 전 출고되며, 이후 주문은 연휴 종료 후 순차적으로 발송됩니다. 상담은 연휴 기간 동안 운영되지 않습니다.",
      "의례 일정이 있으신 경우 미리 주문해 주시기를 부탁드립니다. 감사합니다.",
    ],
  },
  {
    id: "n02",
    title: "만신몰 도매회원 제도 오픈 안내",
    date: "2026-11-28",
    views: 962,
    pinned: true,
    category: "회원",
    body: [
      "제구점을 운영하시는 분들을 위한 도매회원 제도를 새롭게 열었습니다.",
      "사업자등록증을 제출하시면 도매 단가가 적용되며, 30만원 이상 주문 시 배송비가 면제됩니다. 전담 상담원이 재고와 입고 일정을 안내해 드립니다.",
      "가입 문의는 고객센터 또는 1:1 문의로 접수해 주세요.",
    ],
  },
  {
    id: "n03",
    title: "무복 사이즈 상담 서비스 시작",
    date: "2026-11-20",
    views: 640,
    pinned: false,
    category: "상품",
    body: [
      "무복은 한 벌도 같은 치수로 맞기 어렵습니다. 만신몰은 주문 전 사이즈 상담을 제공합니다.",
      "키와 어깨너비, 의례 시 입는 겹수까지 알려주시면 알맞은 사이즈와 구성으로 안내해 드립니다.",
      "상담은 평일 10시부터 17시까지 전화 또는 1:1 문의로 가능합니다.",
    ],
  },
  {
    id: "n04",
    title: "청동 방울·제기 입고 안내",
    date: "2026-11-12",
    views: 512,
    pinned: false,
    category: "상품",
    body: [
      "부여 주물에서 제작한 청동 무구 방울과 안성 유기 제기 세트가 입고되었습니다.",
      "수량이 한정되어 있어 재입고까지 약 3주가 소요됩니다. 필요하신 수량이 많을 경우 미리 문의해 주세요.",
    ],
  },
  {
    id: "n05",
    title: "개인정보 처리방침 개정 안내",
    date: "2026-11-01",
    views: 388,
    pinned: false,
    category: "약관",
    body: [
      "개인정보 처리방침이 2026년 11월 1일자로 개정되었습니다.",
      "주요 개정 사항은 수집 항목의 명확화와 보관 기간 안내 문구 보완입니다. 자세한 내용은 개인정보 처리방침 페이지에서 확인하실 수 있습니다.",
    ],
  },
  {
    id: "n06",
    title: "추석 기간 택배 없는 날 안내",
    date: "2026-09-22",
    views: 720,
    pinned: false,
    category: "배송",
    body: [
      "추석 연휴 기간에는 택배사 사정으로 배송이 중단됩니다.",
      "연휴 전 출고 마감은 9월 24일 오후 2시이며, 이후 주문은 연휴 이후 순차 발송됩니다.",
    ],
  },
];

export const faqs = [
  {
    id: "f01", category: "배송",
    q: "배송은 얼마나 걸리나요?",
    a: "결제 확인 후 영업일 기준 1~3일 내 출고됩니다. 제작이 필요한 무복과 신상은 7~14일이 소요되며, 주문 시 안내드립니다. 5만원 이상 구매 시 배송비는 무료입니다.",
  },
  {
    id: "f02", category: "배송",
    q: "제주·도서산간도 배송되나요?",
    a: "가능합니다. 제주 및 도서산간 지역은 추가 배송비 3,000원이 발생하며, 일부 대형 제상은 배송이 제한될 수 있습니다.",
  },
  {
    id: "f03", category: "주문",
    q: "무복 사이즈를 어떻게 선택해야 하나요?",
    a: "상품 상세의 사이즈 표를 참고하시고, 의례 시 겹쳐 입는 옷이 있다면 한 치수 크게 선택하시는 것을 권합니다. 정확한 상담이 필요하시면 1:1 문의로 키와 어깨너비를 남겨주세요.",
  },
  {
    id: "f04", category: "주문",
    q: "주문 후 옵션을 변경할 수 있나요?",
    a: "출고 전이라면 변경 가능합니다. 상품 준비가 시작되면 변경이 어려우므로 고객센터로 빠르게 연락 주세요.",
  },
  {
    id: "f05", category: "교환·반품",
    q: "교환과 반품은 어떻게 하나요?",
    a: "수령 후 7일 이내에 고객센터로 접수해 주세요. 단순 변심의 경우 왕복 배송비가 발생하며, 주문 제작 상품과 개봉한 소모품은 교환·반품이 제한됩니다.",
  },
  {
    id: "f06", category: "교환·반품",
    q: "제품에 하자가 있는 경우 어떻게 처리되나요?",
    a: "수령 후 7일 이내 사진과 함께 접수해 주시면 확인 후 교환 또는 환불로 처리해 드립니다. 이 경우 배송비는 만신몰이 부담합니다.",
  },
  {
    id: "f07", category: "회원",
    q: "도매회원은 어떻게 신청하나요?",
    a: "회원가입 후 1:1 문의로 사업자등록증을 첨부해 주시면 확인 후 도매회원으로 전환해 드립니다. 도매 단가와 배송 조건은 별도 안내드립니다.",
  },
  {
    id: "f08", category: "회원",
    q: "적립금은 어떻게 사용하나요?",
    a: "구매 금액의 1~3%가 적립되며, 5,000원 이상부터 결제 시 사용할 수 있습니다. 적립금은 마이페이지 > 적립금 내역에서 확인하실 수 있습니다.",
  },
];

export const reviews = [
  {
    id: "r01", productId: "p01", productName: "진홍 명주 무복 일습", author: "이**", rating: 5,
    date: "2026-12-01", title: "의례 때 정말 든든합니다", helpful: 34,
    body: "명주 질감이 사진보다 훨씬 좋습니다. 어깨선이 잘 잡혀 있어서 긴 의례에도 불편함이 없었습니다. 사이즈 상담도 꼼꼼하게 해주셔서 만족합니다.",
  },
  {
    id: "r02", productId: "p11", productName: "청동 무구 방울", author: "김**", rating: 5,
    date: "2026-11-27", title: "소리가 깊고 오래 남습니다", helpful: 28,
    body: "가벼운 방울만 써보다가 처음 청동으로 바꿨는데 울림이 확실히 다릅니다. 주물 자국이 오히려 멋스럽습니다.",
  },
  {
    id: "r03", productId: "p17", productName: "놋쇠 제기 세트 12점", author: "박**", rating: 5,
    date: "2026-11-24", title: "제상이 달라 보입니다", helpful: 22,
    body: "두께가 일정하고 광택이 고와서 제상 전체가 정돈된 느낌입니다. 포장도 한 점씩 따로 되어 있어 안심됐습니다.",
  },
  {
    id: "r04", productId: "p07", productName: "신장 그림 부채", author: "정**", rating: 4,
    date: "2026-11-19", title: "가볍고 펼침이 부드럽습니다", helpful: 15,
    body: "그림 색이 선명하고 살대가 튼튼합니다. 다만 생각보다 조금 작아서 큰 부채를 원하시는 분은 확인해 보세요.",
  },
  {
    id: "r05", productId: "p28", productName: "천연 주사 세트", author: "한**", rating: 5,
    date: "2026-11-15", title: "발색이 아주 좋습니다", helpful: 19,
    body: "주사 입자가 고와서 붓이 부드럽게 지나갑니다. 밀봉 용기도 있어 보관이 편합니다.",
  },
  {
    id: "r06", productId: "p24", productName: "전통 장구", author: "오**", rating: 5,
    date: "2026-11-08", title: "장단이 편하게 잡힙니다", helpful: 12,
    body: "가죽 상태가 좋고 채편 소리가 맑습니다. 조율 안내문이 동봉되어 있어 처음 쓰는 분도 어렵지 않습니다.",
  },
  {
    id: "r07", productId: "p21", productName: "목조 신장상", author: "서**", rating: 5,
    date: "2026-10-30", title: "조각이 정교합니다", helpful: 26,
    body: "눈매와 옷자락 표현이 세밀합니다. 신당에 모시니 공간의 중심이 생긴 느낌입니다.",
  },
  {
    id: "r08", productId: "p31", productName: "침향 향 30개입", author: "윤**", rating: 4,
    date: "2026-10-22", title: "향이 깊고 은은합니다", helpful: 9,
    body: "연기가 적어 좋습니다. 향이 조금 빨리 타는 편이라 아쉽지만 재 구매 의사 있습니다.",
  },
];

export const inquiries = [
  {
    id: "q01", productId: "p01", productName: "진홍 명주 무복 일습", author: "이**", secret: true,
    title: "키 172cm인데 L 사이즈 괜찮을까요?", date: "2026-12-03", status: "answered",
    body: "어깨가 넓은 편이라 상의만 여유 있게 하고 싶습니다. L로 주문하면 될까요?",
    answer: "안녕하세요, 만신몰입니다. 어깨너비 45cm 기준으로 L 사이즈를 권해드립니다. 상의 여유분을 2cm 더 두고 제작할 수 있으니 주문 시 요청사항에 남겨주세요.",
  },
  {
    id: "q02", productId: "p17", productName: "놋쇠 제기 세트 12점", author: "박**", secret: false,
    title: "제기 세트 구성 문의", date: "2026-11-29", status: "answered",
    body: "12점 구성에 어떤 그릇이 포함되는지 알 수 있을까요?",
    answer: "접시 4점, 대접 2점, 종지 2점, 탕기 2점, 주전자 1점, 받침 1점으로 구성됩니다.",
  },
  {
    id: "q03", productId: "p21", productName: "목조 신장상", author: "서**", secret: true,
    title: "제작 기간이 얼마나 걸리나요?", date: "2026-11-26", status: "waiting",
    body: "12월 20일 의례에 맞춰 받을 수 있을까요?", answer: null,
  },
  {
    id: "q04", productId: "p14", productName: "오방기 오색기 세트", author: "최**", secret: false,
    title: "깃대는 별도인가요?", date: "2026-11-21", status: "answered",
    body: "세트에 깃대가 포함되는지 궁금합니다.",
    answer: "깃대는 별도 상품입니다. 180cm 원목 깃대를 함께 구매하실 수 있으며, 세트 구매 시 배송비를 면제해 드립니다.",
  },
  {
    id: "q05", productId: "p34", productName: "의례 도구 풀세트", author: "강**", secret: true,
    title: "도매 주문 가능 수량 문의", date: "2026-11-18", status: "waiting",
    body: "제구점을 운영 중입니다. 5세트 이상 주문 시 도매 단가가 적용될까요?", answer: null,
  },
];

export const orders = [
  {
    id: "o01", orderNo: "20261204-0001", date: "2026-12-04", status: "shipping",
    member: "이서연", username: "seoyeon", phone: "010-2345-6789", payMethod: "신용카드",
    recipient: "이서연", address: "서울특별시 종로구 북촌로 12, 2층", memo: "문 앞에 놓아주세요",
    items: [item("p01", "L (168-175cm) / 상의+하의+띠", 1)],
    shippingFee: 0, discount: 20000, tracking: "1234567890", courier: "CJ대한통운",
  },
  {
    id: "o02", orderNo: "20261203-0002", date: "2026-12-03", status: "preparing",
    member: "김도현", username: "dohyun", phone: "010-3456-7890", payMethod: "무통장입금",
    recipient: "김도현", address: "경기도 성남시 분당구 정자일로 100", memo: "",
    items: [item("p11", "기본 구성", 2), item("p13", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "", courier: "",
  },
  {
    id: "o03", orderNo: "20261202-0003", date: "2026-12-02", status: "paid",
    member: "박지훈", username: "jihoon", phone: "010-4567-8901", payMethod: "신용카드",
    recipient: "박지훈", address: "부산광역시 해운대구 센텀중앙로 55", memo: "부재 시 경비실",
    items: [item("p17", "기본 구성", 1)],
    shippingFee: 0, discount: 30000, tracking: "", courier: "",
  },
  {
    id: "o04", orderNo: "20261201-0004", date: "2026-12-01", status: "delivered",
    member: "정하늘", username: "haneul", phone: "010-5678-9012", payMethod: "카카오페이",
    recipient: "정하늘", address: "인천광역시 남동구 예술로 200", memo: "",
    items: [item("p07", "기본 구성", 1), item("p28", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "9876543210", courier: "한진택배",
  },
  {
    id: "o05", orderNo: "20261130-0005", date: "2026-11-30", status: "cancelled",
    member: "한지우", username: "jiwoo", phone: "010-6789-0123", payMethod: "신용카드",
    recipient: "한지우", address: "대전광역시 유성구 대학로 99", memo: "",
    items: [item("p21", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "", courier: "",
  },
  {
    id: "o06", orderNo: "20261129-0006", date: "2026-11-29", status: "delivered",
    member: "오은비", username: "eunbi", phone: "010-7890-1234", payMethod: "무통장입금",
    recipient: "오은비", address: "광주광역시 동구 충장로 30", memo: "배송 전 연락",
    items: [item("p24", "기본 구성", 1), item("p25", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "5551234567", courier: "롯데택배",
  },
  {
    id: "o07", orderNo: "20261128-0007", date: "2026-11-28", status: "refunded",
    member: "서지민", username: "jimin", phone: "010-8901-2345", payMethod: "신용카드",
    recipient: "서지민", address: "서울특별시 마포구 양화로 45", memo: "",
    items: [item("p22", "기본 구성", 1)],
    shippingFee: 3500, discount: 0, tracking: "", courier: "",
  },
  {
    id: "o08", orderNo: "20261127-0008", date: "2026-11-27", status: "preparing",
    member: "윤서준", username: "seojun", phone: "010-9012-3456", payMethod: "카카오페이",
    recipient: "윤서준", address: "서울특별시 송파구 올림픽로 300", memo: "",
    items: [item("p31", "기본 구성", 3), item("p30", "기본 구성", 2)],
    shippingFee: 0, discount: 5000, tracking: "", courier: "",
  },
  {
    id: "o09", orderNo: "20261126-0009", date: "2026-11-26", status: "delivered",
    member: "최민서", username: "minseo", phone: "010-1234-0987", payMethod: "신용카드",
    recipient: "최민서", address: "경기도 고양시 일산동구 중앙로 1275", memo: "",
    items: [item("p14", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "4449876543", courier: "CJ대한통운",
  },
  {
    id: "o10", orderNo: "20261125-0010", date: "2026-11-25", status: "delivered",
    member: "강예린", username: "yerin", phone: "010-2345-1098", payMethod: "무통장입금",
    recipient: "강예린", address: "대구광역시 수성구 동대구로 88", memo: "",
    items: [item("p35", "기본 구성", 1), item("p36", "기본 구성", 1)],
    shippingFee: 0, discount: 0, tracking: "7771239876", courier: "한진택배",
  },
];

export const members = [
  { id: "m01", name: "이서연", username: "seoyeon", phone: "010-2345-6789", email: "seoyeon@example.com", joined: "2024-03-11", level: "vip", status: "active", totalSpent: 4820000, points: 48200, orders: 24 },
  { id: "m02", name: "김도현", username: "dohyun", phone: "010-3456-7890", email: "dohyun@example.com", joined: "2024-07-02", level: "premium", status: "active", totalSpent: 2140000, points: 21400, orders: 13 },
  { id: "m03", name: "박지훈", username: "jihoon", phone: "010-4567-8901", email: "jihoon@example.com", joined: "2025-01-19", level: "general", status: "active", totalSpent: 680000, points: 6800, orders: 4 },
  { id: "m04", name: "정하늘", username: "haneul", phone: "010-5678-9012", email: "haneul@example.com", joined: "2025-05-08", level: "premium", status: "active", totalSpent: 1320000, points: 13200, orders: 9 },
  { id: "m05", name: "한지우", username: "jiwoo", phone: "010-6789-0123", email: "jiwoo@example.com", joined: "2025-08-23", level: "general", status: "dormant", totalSpent: 320000, points: 3200, orders: 2 },
  { id: "m06", name: "오은비", username: "eunbi", phone: "010-7890-1234", email: "eunbi@example.com", joined: "2025-09-14", level: "wholesale", status: "active", totalSpent: 8930000, points: 89300, orders: 41 },
  { id: "m07", name: "서지민", username: "jimin", phone: "010-8901-2345", email: "jimin@example.com", joined: "2026-01-06", level: "general", status: "active", totalSpent: 430000, points: 4300, orders: 3 },
  { id: "m08", name: "윤서준", username: "seojun", phone: "010-9012-3456", email: "seojun@example.com", joined: "2026-02-17", level: "premium", status: "active", totalSpent: 1780000, points: 17800, orders: 11 },
  { id: "m09", name: "최민서", username: "minseo", phone: "010-1234-0987", email: "minseo@example.com", joined: "2026-04-02", level: "general", status: "active", totalSpent: 320000, points: 3200, orders: 2 },
  { id: "m10", name: "강예린", username: "yerin", phone: "010-2345-1098", email: "yerin@example.com", joined: "2026-06-21", level: "wholesale", status: "blocked", totalSpent: 5120000, points: 51200, orders: 28 },
];

export const coupons = [
  { id: "c01", name: "신규 가입 5,000원 할인", type: "fixed", value: 5000, minOrder: 30000, period: "2026-01-01 ~ 2026-12-31", target: "신규회원", issued: 1840, used: 962, active: true },
  { id: "c02", name: "겨울 시즌 15% 할인", type: "percent", value: 15, minOrder: 100000, period: "2026-12-01 ~ 2026-12-31", target: "전체회원", issued: 5200, used: 1284, active: true },
  { id: "c03", name: "무복 구매 30,000원 할인", type: "fixed", value: 30000, minOrder: 500000, period: "2026-11-15 ~ 2026-12-15", target: "VIP회원", issued: 320, used: 88, active: true },
  { id: "c04", name: "도매회원 10% 상시 할인", type: "percent", value: 10, minOrder: 0, period: "상시", target: "도매회원", issued: 128, used: 412, active: true },
  { id: "c05", name: "봄맞이 3,000원 할인", type: "fixed", value: 3000, minOrder: 20000, period: "2026-03-01 ~ 2026-05-31", target: "전체회원", issued: 2400, used: 1910, active: false },
];

export const myCoupons = [
  { id: "mc01", name: "신규 가입 5,000원 할인", type: "fixed", value: 5000, minOrder: 30000, period: "2026-12-31 까지", used: false },
  { id: "mc02", name: "겨울 시즌 15% 할인", type: "percent", value: 15, minOrder: 100000, period: "2026-12-31 까지", used: false },
  { id: "mc03", name: "VIP 감사 20,000원 할인", type: "fixed", value: 20000, minOrder: 200000, period: "2026-12-20 까지", used: true },
];

export const pointsHistory = [
  { id: "pt01", date: "2026-12-04", reason: "상품 구매 적립", amount: 8900, type: "earn" },
  { id: "pt02", date: "2026-11-27", reason: "적립금 사용", amount: -5000, type: "use" },
  { id: "pt03", date: "2026-11-15", reason: "상품 구매 적립", amount: 2100, type: "earn" },
  { id: "pt04", date: "2026-10-30", reason: "리뷰 작성 적립", amount: 500, type: "earn" },
  { id: "pt05", date: "2026-10-12", reason: "상품 구매 적립", amount: 3800, type: "earn" },
  { id: "pt06", date: "2026-09-28", reason: "적립금 사용", amount: -3000, type: "use" },
];

export const monthlySales = [
  { month: "7월", amount: 28400000 },
  { month: "8월", amount: 31200000 },
  { month: "9월", amount: 46800000 },
  { month: "10월", amount: 39500000 },
  { month: "11월", amount: 52300000 },
  { month: "12월", amount: 61800000 },
];

export const dailyOrders = [
  { day: "월", orders: 32, amount: 4120000 },
  { day: "화", orders: 28, amount: 3680000 },
  { day: "수", orders: 41, amount: 5240000 },
  { day: "목", orders: 36, amount: 4580000 },
  { day: "금", orders: 52, amount: 6890000 },
  { day: "토", orders: 47, amount: 6120000 },
  { day: "일", orders: 30, amount: 3940000 },
];

export const categoryShare = [
  { name: "무복", value: 34 },
  { name: "제기·제구", value: 21 },
  { name: "방울", value: 14 },
  { name: "신상·장식", value: 12 },
  { name: "기타", value: 19 },
];

export const adminStats = {
  totalProducts: products.length,
  totalMembers: 1284,
  todayOrders: 41,
  todayRevenue: 5240000,
  monthlyRevenue: 61800000,
  pendingShipments: 12,
  newMembers: 18,
  outOfStock: 4,
};

export const designBanners = [
  { id: "db1", title: "2026 겨울 컬렉션 · 무복", position: "메인 상단", period: "2026-12-01 ~ 2026-12-31", visible: true, image: IMAGES.heroRobe },
  { id: "db2", title: "장인의 손끝 · 무구 부채", position: "메인 상단", period: "2026-12-01 ~ 2026-12-31", visible: true, image: IMAGES.heroFan },
  { id: "db3", title: "신당을 위한 제안 · 제기", position: "메인 상단", period: "2026-11-20 ~ 2026-12-31", visible: true, image: IMAGES.heroTable },
  { id: "db4", title: "겨울 기도 준비 프로모션", position: "메인 중단", period: "2026-12-01 ~ 2026-12-20", visible: false, image: IMAGES.talisman },
];

export const homeSections = [
  { id: "best", name: "베스트 상품", visible: true },
  { id: "new", name: "신상품", visible: true },
  { id: "recommend", name: "추천 상품", visible: true },
  { id: "popular", name: "인기 상품", visible: true },
  { id: "promo", name: "기획전 배너", visible: true },
  { id: "reviews", name: "고객 후기", visible: true },
  { id: "notices", name: "공지사항", visible: true },
];

export const storeSettings = {
  shopName: "만신몰",
  domain: "sinmyeongdang.kr",
  phone: "02-1234-5678",
  email: "help@sinmyeongdang.kr",
  address: "서울특별시 종로구 북촌로 00길 12, 2층",
  businessNo: "123-45-67890",
  mailOrderNo: "2026-서울종로-0001",
  ceo: "김신명",
  shippingFee: 3500,
  freeShipping: 50000,
  returnPeriod: 7,
  returnPolicy: "수령 후 7일 이내 교환·반품이 가능합니다. 주문 제작 상품과 개봉한 소모품은 제외됩니다.",
};

export const customerTypes = [
  { id: "shaman", title: "무업에 종사하시는 분", desc: "의례 규모에 맞춘 무복·제구 상담과 제작 일정 안내", link: "/support/inquiries/new", cta: "상담 문의" },
  { id: "retail", title: "제구점·도매 사업자", desc: "사업자등록증 제출 시 도매 단가와 재고 우선 배정", link: "/support/notices/n02", cta: "도매회원 안내" },
  { id: "personal", title: "개인 기도를 준비하시는 분", desc: "초·향·부적 재료까지, 처음 시작하는 분을 위한 구성", link: "/products?category=prayer", cta: "기도 용품 보기" },
  { id: "arts", title: "전통 예술을 좋아하시는 분", desc: "장식용 부채와 신상, 전통 악기까지 소장 가치 있는 물건", link: "/products?category=decorations", cta: "장식·악기 보기" },
];