// Supabase RPC 오류를 사용자에게 보여 줄 문장으로 바꿉니다.
// SQL 패치가 아직 DB에 없으면 Supabase는 PGRST202(함수를 찾을 수 없음)를 돌려줍니다.
const MISSING_FUNCTION = "PGRST202";

export function isMissingFunction(error) {
  if (!error) return false;
  if (error.code === MISSING_FUNCTION) return true;
  const message = String(error.message || "");
  return /could not find the function|function .* does not exist/i.test(message);
}

export function toUserError(error, fallback = "요청을 처리하지 못했습니다.") {
  if (isMissingFunction(error)) {
    return new Error("쇼핑몰 서버 설정(SQL 패치)이 아직 적용되지 않았습니다. 관리자에게 알려 주세요.");
  }
  if (error instanceof Error) return error;
  return new Error(error?.message || fallback);
}
