import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * 화면에서 DB 데이터를 읽는 공통 로직입니다.
 * - load: 값을 돌려주는 함수 (supabase 호출)
 * - key: 이 값이 바뀌면 다시 읽습니다. (예: 회원 id)
 * - initial: 읽기 전에 쓸 기본값
 * - errorMessage: 실패할 때 보여줄 문구
 *
 * 반환값의 reload() 로 다시 읽을 수 있고, setData() 로 저장 후 화면 값만 바꿀 수 있습니다.
 */
export function useAsyncData(load, { key = "", initial = null, errorMessage = "데이터를 불러오지 못했습니다" } = {}) {
  const loadRef = useRef(load);
  loadRef.current = load;

  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setData(await loadRef.current());
    } catch (error) {
      toast.error(errorMessage, { description: error.message });
    } finally {
      setLoading(false);
    }
  }, [errorMessage]);

  useEffect(() => {
    setLoading(true);
    reload();
  }, [reload, key]);

  return { data, setData, loading, reload };
}
