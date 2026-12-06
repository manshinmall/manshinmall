// src/lib/catalog.js · content.js 의 하드코딩 데이터를 Supabase 시드 SQL 로 변환합니다.
// 사용법: node scripts/gen-seed.mjs > supabase/seed.sql
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const q = (value) => (value == null ? "null" : `'${String(value).replace(/'/g, "''")}'`);
const json = (value) => `'${JSON.stringify(value ?? []).replace(/'/g, "''")}'::jsonb`;

const { products, categories, categoryDescription } = await import(pathToFileURL(resolve("src/lib/catalog.js")).href);

// content.js 는 "./catalog" (확장자 없음) 를 import 하므로 Node ESM 에서 바로 열리지 않는다.
// 확장자를 붙인 임시 사본을 만들어 읽고 지운다.
const tmp = resolve("src/lib/.seed-content.generated.mjs");
writeFileSync(tmp, readFileSync("src/lib/content.js", "utf8").replace('from "./catalog"', 'from "./catalog.js"'));
const content = await import(pathToFileURL(tmp).href);
rmSync(tmp);

const out = [];
out.push("-- 신명당 쇼핑몰 — 시드 데이터 (자동 생성: node scripts/gen-seed.mjs)");
out.push("-- supabase/schema.sql 실행 후에 실행하세요. 여러 번 실행해도 안전합니다.");
out.push("");

// 카테고리 ------------------------------------------------------------------
out.push("insert into public.categories (slug, name, name_en, description, image_url, sort_order) values");
out.push(
  categories
    .map((c, i) => {
      const desc = categoryDescription?.[c.slug] ?? null;
      return `  (${q(c.slug)}, ${q(c.name)}, ${q(c.en)}, ${q(desc)}, ${q(c.image)}, ${i})`;
    })
    .join(",\n")
);
out.push("on conflict (slug) do update set");
out.push("  name = excluded.name,");
out.push("  name_en = excluded.name_en,");
out.push("  description = excluded.description,");
out.push("  image_url = excluded.image_url,");
out.push("  sort_order = excluded.sort_order;");
out.push("");

// 상품 ----------------------------------------------------------------------
out.push("insert into public.products (code, name, category_slug, sub_category, price, list_price, stock, image_url,");
out.push("  short_desc, story, maker, origin, options, badge, is_best, is_new, is_recommended,");
out.push("  rating, review_count, sold_count) values");
out.push(
  products
    .map(
      (p) =>
        `  (${q(p.code)}, ${q(p.name)}, ${q(p.cat)}, ${q(p.sub)}, ${p.price}, ${p.listPrice ?? "null"}, ${
          p.stock ?? 0
        }, ${q(p.image)},\n   ${q(p.short)}, ${q(p.story)}, ${q(p.maker)}, ${q(p.origin)},\n   ${json(
          p.options
        )}, ${q(p.badge)}, ${p.best ? "true" : "false"}, ${p.newArrival ? "true" : "false"}, ${
          p.recommended ? "true" : "false"
        },\n   ${p.rating ?? 0}, ${p.reviewCount ?? 0}, ${p.sold ?? 0})`
    )
    .join(",\n")
);
out.push("on conflict (code) do nothing;");
out.push("");

// 갤러리 이미지 -------------------------------------------------------------
const galleryRows = [];
for (const p of products) {
  (p.gallery ?? []).forEach((url, index) => {
    galleryRows.push(`  (${q(p.code)}, ${q(url)}, ${q(p.name)}, ${index})`);
  });
}
out.push("insert into public.product_images (product_id, url, alt, sort_order)");
out.push("select p.id, v.url, v.alt, v.sort_order");
out.push("from (values");
out.push(galleryRows.join(",\n"));
out.push(") as v(code, url, alt, sort_order)");
out.push("join public.products p on p.code = v.code");
out.push("where not exists (");
out.push("  select 1 from public.product_images pi where pi.product_id = p.id and pi.url = v.url");
out.push(");");
out.push("");

// 공지 ----------------------------------------------------------------------
if (Array.isArray(content.notices) && content.notices.length) {
  out.push("insert into public.notices (title, body, category, is_pinned, views, published_at) values");
  out.push(
    content.notices
      .map(
        (n) =>
          `  (${q(n.title)}, ${json(n.body)}, ${q(n.category)}, ${n.pinned ? "true" : "false"}, ${
            n.views ?? 0
          }, ${q(n.date)})`
      )
      .join(",\n")
  );
  out.push(";");
  out.push("");
}

process.stdout.write(out.join("\n"));
