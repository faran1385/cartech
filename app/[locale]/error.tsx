"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

// Kept here so the error screen does not ship the whole dictionary to the client.
const copy = {
  en: { title: "Something went wrong", retry: "Try again" },
  fa: { title: "مشکلی پیش آمد", retry: "تلاش دوباره" },
};

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { locale } = useParams<{ locale: string }>();
  const text = copy[isLocale(locale) ? locale : defaultLocale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-center gap-5 py-24 text-center">
      <h1 className="text-2xl font-bold">{text.title}</h1>
      <Button onClick={() => retry()}>{text.retry}</Button>
    </Container>
  );
}
