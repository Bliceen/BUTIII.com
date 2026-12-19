/**
 * Destination countries and regions for the quote form: ISO 3166-1 alpha-2, inhabited only.
 * Names come from Intl.DisplayNames in the visitor's language (CLDR), never hand-written.
 * [CONFIRM WITH OWNER] remove any destination BUTIII cannot ship to.
 */
export const REGIONS = (
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM " +
  "FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM " +
  "JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO " +
  "MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT " +
  "PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL " +
  "TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

/** The owner's main markets, listed first. */
export const MAIN_MARKETS = ["CN", "HK", "VN"] as const;

/** Each language's home region, added to the top group when it is not already there. */
const HOME: Record<string, string> = {
  "zh-CN": "CN",
  "zh-HK": "HK",
  "zh-TW": "TW",
  ja: "JP",
  ko: "KR",
  th: "TH",
  vi: "VN",
  ru: "RU",
  de: "DE",
  fr: "FR",
  it: "IT",
};

export type Region = { code: string; name: string };

/** Top group (main markets + the visitor's home region) and the rest, alphabetical in their language. */
export function regionOptions(locale: string): { top: Region[]; rest: Region[] } {
  const names = new Intl.DisplayNames([locale], { type: "region", fallback: "code" });
  const name = (code: string) => names.of(code) ?? code;
  const topCodes: string[] = [...MAIN_MARKETS];
  const home = HOME[locale];
  if (home && !topCodes.includes(home)) topCodes.push(home);
  const collator = new Intl.Collator(locale);
  return {
    top: topCodes.map((code) => ({ code, name: name(code) })),
    rest: REGIONS.filter((c) => !topCodes.includes(c))
      .map((code) => ({ code, name: name(code) }))
      .sort((a, b) => collator.compare(a.name, b.name)),
  };
}
