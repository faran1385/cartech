"use client";

import {
  ChevronDown,
  Download,
  Image as ImageIcon,
  LoaderCircle,
  Printer,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";
import { cn } from "@/lib/cn";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import type { CertificateContent } from "@/lib/i18n/server";
import type { CertificateAction } from "@/types/certificate";
import { CertificateSheet, type SheetData } from "./certificate-sheet";

type Props = {
  /** The page's language: the certificate starts in it. */
  locale: Locale;
  sheets: Record<Locale, SheetData>;
  /** Without the language and extension. */
  fileName: string;
  text: Pick<
    CertificateContent,
    | "title"
    | "language"
    | "downloadPdf"
    | "downloadImage"
    | "print"
    | "exportError"
  >;
};

const actions: readonly CertificateAction[] = ["pdf", "image", "print"];

function isAction(value: string): value is CertificateAction {
  return (actions as readonly string[]).includes(value);
}

/** The certificate with its language choice and its download and print buttons. */
export function CertificateViewer({ locale, sheets, fileName, text }: Props) {
  const [language, setLanguage] = useState(locale);
  const [busy, setBusy] = useState<CertificateAction | null>(null);
  const [failed, setFailed] = useState(false);
  const sheet = useRef<HTMLElement>(null);

  async function run(action: CertificateAction) {
    if (busy) return;
    setFailed(false);
    if (action === "print") {
      await document.fonts.ready;
      window.print();
      return;
    }
    setBusy(action);
    try {
      // Only needed on a click, so it stays out of the page's first load.
      const { downloadCertificate } = await import("@/lib/certificate/export");
      if (!sheet.current) return;
      await downloadCertificate(
        sheet.current,
        action,
        `${fileName}-${language}`,
      );
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  // The profile page links here with ?action=pdf, image or print. It runs once:
  // the parameter is removed, so reloading or coming back does not repeat it.
  const runRequested = useEffectEvent(() => {
    const url = new URL(window.location.href);
    const action = url.searchParams.get("action");
    if (!action) return;
    url.searchParams.delete("action");
    window.history.replaceState(null, "", url);
    if (isAction(action)) void run(action);
  });

  useEffect(() => {
    const timer = setTimeout(() => runRequested(), 100);
    return () => clearTimeout(timer);
  }, []);

  // The paper size, while this page is the one showing.
  useLayoutEffect(() => {
    const style = document.createElement("style");
    style.textContent = "@page { size: A4 landscape; margin: 0 }";
    document.head.append(style);
    return () => style.remove();
  }, []);

  function actionButton(
    action: CertificateAction,
    label: string,
    Icon: LucideIcon,
  ) {
    const pdf = action === "pdf";
    const Shown = busy === action ? LoaderCircle : Icon;
    return (
      <Button
        variant={pdf ? "primary" : "secondary"}
        onClick={() => void run(action)}
        aria-busy={busy === action}
        className={cn(
          "h-12 cursor-pointer rounded-md",
          pdf
            ? "px-[22px] font-bold max-sm:w-full"
            : "px-[18px] hover:border-brand hover:bg-background max-sm:flex-1 max-sm:px-3",
        )}
      >
        <Shown
          className={cn(
            "size-[18px] flex-none",
            busy === action && "animate-spin",
          )}
          strokeWidth={1.75}
          aria-hidden
        />
        {label}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <h1 className="sr-only">{text.title}</h1>

      <div className="flex flex-wrap items-end gap-2.5 sm:gap-3 print:hidden">
        <div className="flex flex-col gap-1.5 max-sm:w-full">
          <span className="text-sm font-bold" aria-hidden>
            {text.language}
          </span>
          <Dropdown
            label={text.language}
            options={locales.map((value) => ({
              value,
              label: localeNames[value],
            }))}
            value={language}
            onChange={setLanguage}
            triggerClassName="flex h-12 w-full min-w-[180px] cursor-pointer items-center justify-between gap-4 rounded-md border border-border bg-background ps-4 pe-3.5 text-base transition-colors hover:border-brand"
          >
            {localeNames[language]}
            <ChevronDown
              className="size-[18px] text-muted"
              strokeWidth={1.75}
              aria-hidden
            />
          </Dropdown>
        </div>
        <span className="flex-auto max-sm:hidden" />
        {actionButton("pdf", text.downloadPdf, Download)}
        {actionButton("image", text.downloadImage, ImageIcon)}
        {actionButton("print", text.print, Printer)}
      </div>

      {failed && (
        <div className="print:hidden">
          <Alert>{text.exportError}</Alert>
        </div>
      )}

      <div className="flex justify-center rounded-2xl bg-surface p-[clamp(12px,3vw,40px)] sm:rounded-3xl print:bg-transparent print:p-0">
        <div className="w-full max-w-[960px] overflow-hidden rounded-[6px] shadow-[0_0_0_1px_var(--border)] print:max-w-none print:rounded-none print:shadow-none">
          <CertificateSheet
            ref={sheet}
            lang={language}
            data={sheets[language]}
          />
        </div>
      </div>
    </div>
  );
}
