import { formatCount, formatNumber, formatPercent } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import type { ExamInfo } from "@/types/exam";
import { AttemptsCard } from "./attempts-card";

type Props = {
  locale: Locale;
  course: string;
  info: ExamInfo;
  text: ExamContent;
  hrefs: { start: string; course: string; certificate: string | null };
};

/** "6 hours", or "90 minutes" when it is not a whole number of hours. */
function waitLabel(locale: Locale, text: ExamContent, seconds: number) {
  const hours = seconds / 3600;
  return Number.isInteger(hours)
    ? formatCount(locale, text.intro.waitHours, hours)
    : formatCount(locale, text.intro.waitMinutes, Math.ceil(seconds / 60));
}

/** The exam before it starts: what it asks, the rules and where you stand. */
export function ExamIntro({ locale, course, info, text, hrefs }: Props) {
  const { rules } = info;
  const num = (value: number) => formatNumber(locale, value);
  const minutes = num(Math.round(rules.timeLimitSeconds / 60));
  const wait = waitLabel(locale, text, rules.cooldownSeconds);
  const intro = text.intro;

  const lead = (rules.certificate ? intro.leadCertificate : intro.lead)
    .replace("{count}", num(rules.questionsCount))
    .replace("{course}", course);

  const facts = [
    [intro.facts.questions, num(rules.questionsCount)],
    [intro.facts.time, intro.facts.timeValue.replace("{minutes}", minutes)],
    [intro.facts.pass, formatPercent(locale, rules.passPercent)],
    [intro.facts.attempts, num(rules.maxAttempts)],
  ];

  const lines = [
    intro.rules.kinds,
    intro.rules.change,
    intro.rules.timeUp.replace("{minutes}", minutes),
    intro.rules.attempts
      .replaceAll("{attempts}", num(rules.maxAttempts))
      .replace("{wait}", wait),
  ];

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-16">
        <section className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-muted">{course}</p>
            <h1 className="text-[32px] leading-[1.1] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[44px]">
              {info.title}
            </h1>
            <p className="max-w-[560px] text-[17px] leading-[1.5] text-muted rtl:leading-[1.9]">
              {lead}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-1 rounded-md border border-border px-4 py-3.5"
              >
                <dd className="tabular text-xl font-bold">{value}</dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{intro.rulesTitle}</h2>
            <ul className="flex max-w-[620px] list-disc flex-col gap-2 ps-5 leading-[1.5] text-muted rtl:leading-[1.9]">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </section>
        <AttemptsCard
          locale={locale}
          text={text.attempts}
          wait={text.wait}
          info={info}
          cooldownLabel={wait}
          hrefs={hrefs}
        />
      </div>
    </main>
  );
}
