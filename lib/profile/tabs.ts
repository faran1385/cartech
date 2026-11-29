export const profileTabs = ["courses", "certificates", "account"] as const;

export type ProfileTab = (typeof profileTabs)[number];

export function toProfileTab(value: string | null): ProfileTab {
  return profileTabs.find((tab) => tab === value) ?? "courses";
}

/**
 * Keeps the open tab in the URL (?tab=account) without a trip to the server.
 * Next syncs useSearchParams with replaceState. Client only.
 */
export function showProfileTab(tab: ProfileTab) {
  const url = new URL(window.location.href);
  if (tab === "courses") url.searchParams.delete("tab");
  else url.searchParams.set("tab", tab);
  window.history.replaceState(null, "", url);
}
