import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  TANGHWA_FILE_ACCEPT,
  TANGHWA_MAX_FILE_BYTES,
  TANGHWA_MATERIALS,
  TANGHWA_MOTIFS,
  TANGHWA_MOUNTS,
  createTanghwaOrder,
  uploadTanghwaFile,
} from "@/lib/api/tanghwa";
import { useShop } from "@/lib/shopStore";

// 탱화 출력 주문(kind=print)과 주문제작 상담(kind=custom)이 함께 쓰는 폼입니다.
export default function TanghwaForm({ kind = "print", product = null }) {
  const navigate = useNavigate();
  const { user } = useShop();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    title: product ? `${product.name} 출력` : "",
    buyerName: user?.name || "",
    buyerPhone: user?.phone || "",
    buyerEmail: user?.email || "",
    widthCm: "",
    heightCm: "",
    material: TANGHWA_MATERIALS[0].id,
    mountType: TANGHWA_MOUNTS[0].id,
    qty: "1",
    motif: "",
    motifCustom: "",
    desiredDate: "",
    contactMethod: "휴대전화",
    notes: "",
  });
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isPrint = kind === "print";

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const sizeText = form.widthCm && form.heightCm ? `${form.widthCm} × ${form.heightCm} cm` : "";

  const handleFiles = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    if (!selected.length) return;
    setError("");
    setUploading(true);
    try {
      const next = [...files];
      for (const file of selected.slice(0, 5 - files.length)) {
        next.push(await uploadTanghwaFile(file, user?.id));
      }
      setFiles(next);
      toast.success("파일을 올렸습니다.");
    } catch (err) {
      setError(err.message || "파일을 올리지 못했습니다.");
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (path) => setFiles((prev) => prev.filter((file) => file.path !== path));

  const submit = async () => {
    if (!form.title.trim()) return setError("제목을 입력해 주세요.");
    if (!form.buyerName.trim()) return setError("이름을 입력해 주세요.");
    if (!form.buyerPhone.trim()) return setError("연락처를 입력해 주세요.");
    if (isPrint && files.length === 0) {
      return setError("출력할 원본 파일을 올려 주세요. 파일이 없으면 주문제작 상담을 이용해 주세요.");
    }
    const motif = form.motif === "기타·직접 입력" ? form.motifCustom.trim() : form.motif;

    setSubmitting(true);
    setError("");
    try {
      await createTanghwaOrder({
        kind,
        userId: user?.id || null,
        productId: product?.dbId || null,
        title: form.title.trim(),
        buyerName: form.buyerName.trim(),
        buyerPhone: form.buyerPhone.trim(),
        buyerEmail: form.buyerEmail.trim(),
        widthCm: form.widthCm,
        heightCm: form.heightCm,
        material: form.material,
        mountType: form.mountType,
        qty: form.qty,
        motif: motif || null,
        desiredDate: form.desiredDate || null,
        contactMethod: form.contactMethod,
        notes: form.notes.trim() || null,
        files,
      });
      toast.success(isPrint ? "탱화 출력 주문이 접수됐습니다" : "주문제작 상담이 접수됐습니다", {
        description: "확인 후 견적과 일정을 안내해 드립니다.",
      });
      navigate({ to: user ? "/mypage/tanghwa" : "/tanghwa" });
    } catch (err) {
      setError(err.message || "주문을 저장하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-[#F7F8FA] px-3.5 text-[12.5px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none";
  const labelClass = "mb-1.5 block text-[11px] font-medium text-ink-muted";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 className="text-[14.5px] font-bold text-ink">{isPrint ? "출력 주문 정보" : "주문제작 상담 정보"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="th-title">제목 *</label>
            <input
              id="th-title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className={inputClass}
              placeholder={isPrint ? "예: 신중 탱화 90×120 출력" : "예: 산신 탱화 주문제작 상담"}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-name">이름 *</label>
            <input id="th-name" value={form.buyerName} onChange={(e) => update("buyerName", e.target.value)} className={inputClass} placeholder="이름" />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-phone">연락처 *</label>
            <input id="th-phone" value={form.buyerPhone} onChange={(e) => update("buyerPhone", e.target.value)} className={inputClass} placeholder="010-0000-0000" />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-email">이메일</label>
            <input id="th-email" value={form.buyerEmail} onChange={(e) => update("buyerEmail", e.target.value)} className={inputClass} placeholder="견적 안내를 받을 이메일" />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-contact">연락 방법</label>
            <select id="th-contact" value={form.contactMethod} onChange={(e) => update("contactMethod", e.target.value)} className={inputClass}>
              {["휴대전화", "이메일", "카카오톡"].map((method) => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 className="text-[14.5px] font-bold text-ink">크기 · 재질 · 마감</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="th-width">가로 (cm)</label>
            <input id="th-width" inputMode="decimal" value={form.widthCm} onChange={(e) => update("widthCm", e.target.value.replace(/[^0-9.]/g, ""))} className={inputClass} placeholder="예: 60" />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-height">세로 (cm)</label>
            <input id="th-height" inputMode="decimal" value={form.heightCm} onChange={(e) => update("heightCm", e.target.value.replace(/[^0-9.]/g, ""))} className={inputClass} placeholder="예: 90" />
          </div>
          <div>
            <label className={labelClass} htmlFor="th-qty">수량</label>
            <input id="th-qty" inputMode="numeric" value={form.qty} onChange={(e) => update("qty", e.target.value.replace(/[^0-9]/g, ""))} className={inputClass} placeholder="1" />
          </div>
        </div>
        {sizeText && <p className="mt-2 text-[11.5px] text-ink-muted">주문 크기: {sizeText}</p>}

        <div className="mt-5">
          <p className={labelClass}>재질</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {TANGHWA_MATERIALS.map((material) => {
              const selected = form.material === material.id;
              return (
                <button
                  key={material.id}
                  type="button"
                  onClick={() => update("material", material.id)}
                  className={`rounded-xl border px-4 py-3 text-left transition ${selected ? "border-brand bg-brand-light" : "border-line hover:border-brand/40"}`}
                >
                  <span className="block text-[12.5px] font-semibold text-ink">{material.label}</span>
                  <span className="mt-0.5 block text-[11px] text-ink-muted">{material.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <p className={labelClass}>마감</p>
          <div className="flex flex-wrap gap-1.5">
            {TANGHWA_MOUNTS.map((mount) => {
              const selected = form.mountType === mount.id;
              return (
                <button
                  key={mount.id}
                  type="button"
                  onClick={() => update("mountType", mount.id)}
                  title={mount.desc}
                  className={`rounded-xl border px-3.5 py-2.5 text-[12px] transition ${selected ? "border-brand bg-brand-light font-semibold text-brand-dark" : "border-line bg-white text-ink-soft hover:border-brand/40"}`}
                >
                  {mount.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="th-motif">모시는 신상{isPrint ? " (선택)" : ""}</label>
            <select id="th-motif" value={form.motif} onChange={(e) => update("motif", e.target.value)} className={inputClass}>
              <option value="">{isPrint ? "선택하지 않음" : "상담 시 정하기"}</option>
              {TANGHWA_MOTIFS.map((motif) => (
                <option key={motif} value={motif}>{motif}</option>
              ))}
            </select>
            {form.motif === "기타·직접 입력" && (
              <input
                value={form.motifCustom}
                onChange={(e) => update("motifCustom", e.target.value)}
                className={`${inputClass} mt-2`}
                placeholder="어떤 탱화인지 적어 주세요"
              />
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="th-date">희망 날짜</label>
            <input id="th-date" type="date" value={form.desiredDate} onChange={(e) => update("desiredDate", e.target.value)} className={inputClass} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 className="text-[14.5px] font-bold text-ink">원본 파일 {isPrint ? "*" : "(선택)"}</h2>
        <p className="mt-1 text-[11.5px] text-ink-muted">
          이미지(JPG·PNG·WebP 등) 또는 PDF를 올려 주세요. 파일당 {TANGHWA_MAX_FILE_BYTES / 1024 / 1024}MB 이하, 최대 5개까지 올릴 수 있습니다.
          올린 파일은 본인과 관리자만 볼 수 있습니다.
        </p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-[#F7F8FA] px-4 py-6 text-[12.5px] font-semibold text-ink-soft transition hover:border-brand hover:text-brand disabled:opacity-60"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? "파일 올리는 중…" : "파일 선택하기"}
        </button>
        <input ref={fileInputRef} type="file" accept={TANGHWA_FILE_ACCEPT} multiple className="hidden" onChange={handleFiles} />
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((file) => (
              <li key={file.path} className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5">
                <FileText size={15} className="shrink-0 text-brand" />
                <span className="min-w-0 flex-1 truncate text-[12px] text-ink">{file.name}</span>
                <span className="shrink-0 text-[11px] text-ink-muted">
                  {file.size ? `${(file.size / 1024 / 1024).toFixed(1)}MB` : ""}
                </span>
                <button type="button" onClick={() => removeFile(file.path)} aria-label="파일 삭제" className="shrink-0 text-ink-muted hover:text-error">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <label className={labelClass} htmlFor="th-notes">요청 사항</label>
        <textarea
          id="th-notes"
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
          rows={5}
          className="w-full rounded-xl border border-line bg-[#F7F8FA] p-3.5 text-[12.5px] text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none"
          placeholder={isPrint ? "예: 색감을 원본과 가깝게 맞춰 주세요. 여백 없이 재단해 주세요." : "예: 신당에 걸 크기로 상담받고 싶습니다. 도상은 사진을 첨부했습니다."}
        />
      </section>

      {error && (
        <p className="flex items-center gap-1.5 text-[12px] text-error">
          <AlertCircle size={13} /> {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={submitting || uploading}
        className="flex h-13 w-full items-center justify-center rounded-xl bg-brand py-4 text-[13.5px] font-bold text-white shadow-blue transition hover:bg-brand-dark disabled:opacity-60"
      >
        {submitting ? "접수 중…" : isPrint ? "탱화 출력 주문 접수하기" : "상담 신청하기"}
      </button>
      <p className="text-center text-[11px] text-ink-muted">
        {user ? "접수한 주문은 마이페이지 > 탱화 주문에서 확인할 수 있습니다." : "비회원으로 접수할 수 있습니다. 로그인하면 마이페이지에서 진행 상태를 볼 수 있습니다."}
      </p>
    </div>
  );
}
