import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorMessage } from "../../services/api";
export function useAttempt(id) {
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState("");
  const [saveState, setSaveState] = useState("Saved");
  const [online, setOnline] = useState(navigator.onLine);
  const [busy, setBusy] = useState(false);
  const server = useRef(null);
  const pending = useRef(null);
  const chain = useRef(Promise.resolve());
  const timer = useRef(null);
  const mounted = useRef(true);
  const cacheKey = `exam-guru-answer-${id}`;
  const persist = useCallback(() => {
    try {
      if (pending.current)
        localStorage.setItem(cacheKey, JSON.stringify(pending.current));
      else localStorage.removeItem(cacheKey);
    } catch {
      /* Autosaving still works without local storage. */
    }
  }, [cacheKey]);
  const accept = useCallback((data) => {
    server.current = data;
    if (mounted.current) setAttempt(data);
  }, []);
  const flush = useCallback(async () => {
    while (pending.current && server.current?.status === "active") {
      const item = pending.current;
      const current = server.current;
      if (item.questionId !== current.question.id)
        throw new Error(
          "A local answer belongs to another question. Reload the server state before continuing.",
        );
      if (item.revision !== current.revision) {
        if (
          JSON.stringify(current.answers[item.questionId]) ===
          JSON.stringify(item.answer)
        ) {
          pending.current = null;
          persist();
          break;
        }
        throw new Error(
          "Newer answers exist on the server. Choose Reload saved answers to avoid overwriting them.",
        );
      }
      if (!navigator.onLine)
        throw new Error(
          "Offline. Your answer is buffered in this browser; the timer continues.",
        );
      setSaveState("Saving…");
      const { data } = await api.patch(`/attempts/${id}`, {
        revision: current.revision,
        answer: item.answer,
      });
      if (pending.current === item) pending.current = null;
      else if (pending.current?.questionId === item.questionId)
        pending.current.revision = data.revision;
      persist();
      accept(data);
    }
    if (mounted.current) setSaveState("Saved");
  }, [id, persist, accept]);
  const enqueue = useCallback((work) => {
    const operation = chain.current.catch(() => {}).then(work);
    chain.current = operation;
    operation.catch((error) => {
      if (mounted.current) {
        setError(
          error.message && !error.response
            ? error.message
            : errorMessage(error),
        );
        setSaveState(navigator.onLine ? "Save failed" : "Offline");
      }
    });
    return operation;
  }, []);
  const refresh = useCallback(async () => {
    if (!navigator.onLine || server.current?.status === "finalized")
      return server.current;
    if (pending.current && server.current) await flush();
    const { data } = await api.get(`/attempts/${id}`);
    accept(data);
    return data;
  }, [id, accept, flush]);
  useEffect(() => {
    let cancelled = false;
    mounted.current = true;
    async function initialize() {
      try {
        const { data } = await api.get(`/attempts/${id}`);
        if (!mounted.current || cancelled) return;
        accept(data);
        try {
          const saved = JSON.parse(localStorage.getItem(cacheKey) || "null");
          if (saved && data.status === "active") {
            pending.current = saved;
            setSaveState("Unsaved changes");
            await enqueue(flush);
          }
        } catch (error) {
          setError(error.message);
        }
      } catch (error) {
        if (mounted.current && !cancelled) setError(errorMessage(error));
      }
    }
    initialize();
    const reconnect = () => {
      setOnline(true);
      enqueue(refresh).catch(() => {});
    };
    const disconnect = () => {
      setOnline(false);
      setSaveState("Offline");
    };
    const focus = () => {
      if (document.visibilityState === "visible")
        enqueue(refresh).catch(() => {});
    };
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", disconnect);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", focus);
    const interval = setInterval(() => enqueue(refresh).catch(() => {}), 20000);
    return () => {
      cancelled = true;
      mounted.current = false;
      clearTimeout(timer.current);
      clearInterval(interval);
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", focus);
    };
  }, [id, cacheKey, accept, enqueue, flush, refresh]);
  function answer(value) {
    const current = server.current;
    if (!current || current.status !== "active") return;
    pending.current = {
      questionId: current.question.id,
      answer: value,
      revision: current.revision,
    };
    persist();
    setSaveState(online ? "Unsaved changes" : "Offline");
    setError("");
    setAttempt({
      ...current,
      answers: { ...current.answers, [current.question.id]: value },
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => enqueue(flush).catch(() => {}),
      current.question.type.endsWith("mcq") ? 0 : 650,
    );
  }
  async function update(payload) {
    setBusy(true);
    try {
      await enqueue(async () => {
        await flush();
        const { data } = await api.patch(`/attempts/${id}`, {
          revision: server.current.revision,
          ...payload,
        });
        accept(data);
        setError("");
      });
    } finally {
      setBusy(false);
    }
  }
  async function submit(timeout = false) {
    setBusy(true);
    try {
      await enqueue(async () => {
        if (!timeout) await flush();
        const { data } = await api.post(`/attempts/${id}/submit`);
        pending.current = null;
        persist();
        accept(data);
        setError("");
      });
    } finally {
      setBusy(false);
    }
  }
  async function discardLocal() {
    pending.current = null;
    persist();
    setError("");
    try {
      await enqueue(refresh);
      setSaveState("Saved");
    } catch {
      /* Error state is handled by the queue. */
    }
  }
  return {
    attempt,
    error,
    saveState,
    online,
    busy,
    answer,
    update,
    submit,
    reload: () => enqueue(refresh).catch(() => {}),
    discardLocal,
  };
}
