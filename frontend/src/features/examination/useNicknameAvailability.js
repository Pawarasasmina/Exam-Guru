import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";

export const normalizedNickname = (name) =>
  name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
export const validNickname = (name) =>
  name.trim().length >= 2 &&
  name.trim().length <= 50 &&
  !/[<>\p{Cc}\p{Cf}]/u.test(name.replace(/[\u200C\u200D]/g, ""));

export function useNicknameAvailability({
  nickname,
  paperId,
  version,
  enabled,
}) {
  const guest = useRef(null);
  const ensureGuest = useCallback(() => {
    if (!guest.current)
      guest.current = api.post("/guest").catch((error) => {
        guest.current = null;
        throw error;
      });
    return guest.current;
  }, []);
  const key = normalizedNickname(nickname);
  const valid = validNickname(nickname);
  const [debounced, setDebounced] = useState("");
  const client = useQueryClient();
  useEffect(() => {
    if (!enabled || !valid) return;
    const timer = setTimeout(() => setDebounced(key), 700);
    return () => clearTimeout(timer);
  }, [key, enabled, valid]);
  const queryKey = ["nickname-availability", paperId, version, key];
  const query = useQuery({
    queryKey,
    enabled: !!(enabled && version && valid && key === debounced),
    queryFn: async ({ signal }) => {
      await ensureGuest();
      const { data } = await api.post(
        `/papers/${paperId}/nickname-availability`,
        { nickname: nickname.trim(), version },
        { signal },
      );
      if (typeof data.available !== "boolean")
        throw new Error("Invalid nickname availability response");
      return data;
    },
    staleTime: 30000,
    gcTime: 120000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const status = !key
    ? "empty"
    : !valid
      ? "invalid"
      : !enabled || !version
        ? "idle"
        : key !== debounced || query.isPending || query.isFetching
          ? "checking"
          : query.isError
            ? "error"
            : query.data.available
              ? "available"
              : "taken";
  return {
    status,
    valid,
    ensureGuest,
    markTaken: () => client.setQueryData(queryKey, { available: false }),
  };
}
