/**
 * Countries in the phone picker. Names are in messages/auth.*.json, flags in
 * public/flags. To add one: an entry here, a name per language and a flag.
 */
export const countries = [
  { code: "ir", dial: "+98" },
  { code: "de", dial: "+49" },
  { code: "gb", dial: "+44" },
  { code: "us", dial: "+1" },
  { code: "ca", dial: "+1" },
  { code: "tr", dial: "+90" },
  { code: "ae", dial: "+971" },
  { code: "fr", dial: "+33" },
  { code: "nl", dial: "+31" },
  { code: "se", dial: "+46" },
] as const;

export type CountryCode = (typeof countries)[number]["code"];

export const defaultCountry: CountryCode = "ir";

export function getCountry(code: CountryCode) {
  return countries.find((country) => country.code === code) ?? countries[0];
}
