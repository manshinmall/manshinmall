-- 만신몰 — 카테고리 추가 (양초·염주·불상·무구·법구·선녀복·공예품·서적·보료)
-- 여러 번 실행해도 안전합니다. 이미 있는 slug 는 건너뜁니다.
-- 이미지는 public/images/categories/ 에 있습니다.

insert into public.categories (slug, name, name_en, description, image_url, sort_order) values
  ('candles', '양초', 'Candles',
   '기도와 제단에 쓰는 양초입니다. 연기와 냄새가 적은 제품을 골랐습니다.',
   '/images/categories/candles.jpg', 12),
  ('beads', '염주', 'Prayer Beads',
   '염주는 염원을 세는 도구입니다. 목재와 원석, 매듭의 마감을 살펴보세요.',
   '/images/categories/beads.jpg', 13),
  ('buddha', '불상', 'Buddha Statues',
   '불상은 공간의 중심이 됩니다. 주조와 도금, 채색의 완성도를 기준으로 엄선했습니다.',
   '/images/categories/buddha.jpg', 14),
  ('ritual-tools', '무구', 'Ritual Tools',
   '부채와 방울 외에 의례에 쓰는 무구를 모았습니다. 재질과 크기는 상담으로 맞춰 드립니다.',
   '/images/categories/ritual-tools.jpg', 15),
  ('dharma', '법구', 'Dharma Instruments',
   '목탁과 발우, 향로 등 법구를 갖추었습니다. 소리와 마감을 기준으로 골랐습니다.',
   '/images/categories/dharma.jpg', 16),
  ('fairy-robes', '선녀복', 'Fairy Robes',
   '선녀복은 의례의 장면을 완성합니다. 색과 자수, 소매 길이를 상담으로 조정합니다.',
   '/images/categories/fairy-robes.jpg', 17),
  ('crafts', '공예품', 'Crafts',
   '장인의 손으로 만든 공예품입니다. 소장과 선물 모두에 어울리는 물건을 모았습니다.',
   '/images/categories/crafts.jpg', 18),
  ('books', '서적', 'Books',
   '의례와 신앙을 공부하는 서적입니다. 입문서부터 자료집까지 갖추었습니다.',
   '/images/categories/books.jpg', 19),
  ('cushions', '보료', 'Cushions',
   '기도와 의례의 자리를 편안하게 하는 보료입니다. 두께와 무늬를 살펴보세요.',
   '/images/categories/cushions.jpg', 20)
on conflict (slug) do nothing;

select sort_order, slug, name from public.categories order by sort_order;
