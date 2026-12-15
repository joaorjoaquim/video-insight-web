"use client";
import { useState } from "react";
import { exportAccount } from "../../lib/api/account";
import { useT } from "../../lib/i18n";

type State = { step: "idle" | "done" | "failed" } | { step: "reading"; videos: number };

function save(content: object): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `summaryvideos-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function DownloadData() {
  const t = useT();
  const [state, setState] = useState<State>({ step: "idle" });
  const isReading = state.step === "reading";

  const download = async () => {
    if (isReading) return;
    setState({ step: "reading", videos: 0 });
    try {
      save(await exportAccount((videos) => setState({ step: "reading", videos })));
      setState({ step: "done" });
    } catch {
      setState({ step: "failed" });
    }
  };

  return (
    <>
      <button type="button" className="outline-button" aria-disabled={isReading} onClick={download}>
        {t("account.download")}
      </button>
      <p role="status" className="mt-2 min-h-6 text-[15px] text-[var(--ink-2)]">
        {state.step === "reading" &&
          (state.videos
            ? t("account.download.progress").replace("{n}", String(state.videos))
            : t("account.download.start"))}
        {state.step === "done" && t("account.download.done")}
      </p>
      {state.step === "failed" && (
        <p role="alert" className="field-error">
          {t("account.download.failed")}
        </p>
      )}
    </>
  );
}
