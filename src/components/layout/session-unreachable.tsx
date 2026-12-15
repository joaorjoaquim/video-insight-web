"use client";
import { useT } from "../../lib/i18n";
import { MessagePage } from "./message-page";

/** Shown in place of a private page when the session check got no answer. */
export default function SessionUnreachable() {
  const t = useT();

  return (
    <MessagePage role="alert" title={t("session.unreachable.title")} text={t("session.unreachable.text")}>
      <button type="button" className="outline-button mt-6" onClick={() => window.location.reload()}>
        {t("common.retry")}
      </button>
    </MessagePage>
  );
}
