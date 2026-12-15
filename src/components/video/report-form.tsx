"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useKeyboardInset } from "../../hooks/use-keyboard-inset";
import { useI18n, useT } from "../../lib/i18n";
import { LOCALE_TAG } from "../../lib/i18n/config";
import { sharedApiUrl } from "../../lib/shared";
import { Sheet } from "../ui/sheet";

const REASONS = ["rights", "harmful", "other"] as const;
const EMPTY = { reason: "", message: "", contact: "" };

type Report = typeof EMPTY;
type Progress = "writing" | "sending" | "sent" | "failed" | "limited";

/** Without the app's own client, which refuses whoever has no session. */
async function sendReport(shareId: string, { reason, message, contact }: Report): Promise<Progress> {
  try {
    const { ok, status } = await fetch(`${sharedApiUrl(shareId)}/report`, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, message, contact: contact.trim() || undefined }),
    });
    if (ok) return "sent";
    return status === 429 ? "limited" : "failed";
  } catch {
    return "failed";
  }
}

interface ReportFormProps {
  shareId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClosed: () => void;
}

export default function ReportForm({ shareId, open, onOpenChange, onClosed }: ReportFormProps) {
  const t = useT();
  const lang = LOCALE_TAG[useI18n().locale];
  const [report, setReport] = useState(EMPTY);
  const [progress, setProgress] = useState<Progress>("writing");

  const send = async () => {
    if (progress === "sending") return;
    setProgress("sending");
    setProgress(await sendReport(shareId, report));
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={<span lang={lang}>{t("report.title")}</span>}
      closeLabel={t("auth.close")}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        if (progress === "sent") {
          setReport(EMPTY);
          setProgress("writing");
        }
        onClosed();
      }}
    >
      {/* The sheet is drawn outside the page, so it does not inherit its language. */}
      <div lang={lang}>
        {progress === "sent" ? (
          <Received />
        ) : (
          <Fields
            report={report}
            progress={progress}
            onChange={(patch) => setReport((current) => ({ ...current, ...patch }))}
            onSend={send}
          />
        )}
      </div>
    </Sheet>
  );
}

interface FieldsProps {
  report: Report;
  progress: Progress;
  onChange: (patch: Partial<Report>) => void;
  onSend: () => void;
}

function Fields({ report, progress, onChange, onSend }: FieldsProps) {
  const t = useT();
  const formRef = useRef<HTMLFormElement>(null);
  useKeyboardInset(formRef);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSend();
  };

  return (
    <form ref={formRef} onSubmit={submit}>
      <p className="text-[15px] text-[var(--ink-2)]">{t("report.text")}</p>
      <fieldset className="mt-3">
        <legend className="sr-only">{t("report.title")}</legend>
        {REASONS.map((reason) => (
          <label key={reason} className="choice">
            <input
              type="radio"
              name="reason"
              value={reason}
              required
              checked={report.reason === reason}
              onChange={() => onChange({ reason })}
            />
            {t(`report.reason.${reason}`)}
          </label>
        ))}
      </fieldset>

      <label htmlFor="report-message" className="field-label mt-4">
        {t("report.message")}
      </label>
      <textarea
        id="report-message"
        className="field"
        required
        maxLength={1000}
        value={report.message}
        onChange={(event) => onChange({ message: event.target.value })}
        // Only spaces is nothing written, and then the browser asks for it.
        onBlur={() => onChange({ message: report.message.trim() })}
      />

      <label htmlFor="report-contact" className="field-label mt-4">
        {t("report.contact")}
      </label>
      <input
        id="report-contact"
        className="field"
        maxLength={200}
        autoComplete="email"
        autoCapitalize="none"
        value={report.contact}
        onChange={(event) => onChange({ contact: event.target.value })}
      />

      {(progress === "failed" || progress === "limited") && (
        <p role="alert" className="field-error form-error">
          {t(`report.${progress}`)}
        </p>
      )}
      <button
        type="submit"
        className="composer-button mt-5 w-full"
        aria-disabled={progress === "sending"}
        aria-busy={progress === "sending"}
      >
        {t("report.send")}
      </button>
    </form>
  );
}

function Received() {
  const t = useT();
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <p ref={ref} role="status" tabIndex={-1} className="auth-notice">
      {t("report.sent")}
    </p>
  );
}
