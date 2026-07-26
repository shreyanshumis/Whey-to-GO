export type TimezoneCountry = {
  countryCode: string;
  countryName: string;
  flag: string;
  timezones: Array<{
    label: string;
    value: string;
  }>;
};

export const TIMEZONE_COUNTRIES = [
  {
    countryCode: "IN",
    countryName: "India",
    flag: "🇮🇳",
    timezones: [{ label: "India Standard Time", value: "Asia/Kolkata" }]
  },
  {
    countryCode: "US",
    countryName: "United States",
    flag: "🇺🇸",
    timezones: [
      { label: "Eastern Time", value: "America/New_York" },
      { label: "Central Time", value: "America/Chicago" },
      { label: "Mountain Time", value: "America/Denver" },
      { label: "Pacific Time", value: "America/Los_Angeles" },
      { label: "Alaska Time", value: "America/Anchorage" },
      { label: "Hawaii Time", value: "Pacific/Honolulu" }
    ]
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    timezones: [{ label: "United Kingdom Time", value: "Europe/London" }]
  },
  {
    countryCode: "CA",
    countryName: "Canada",
    flag: "🇨🇦",
    timezones: [
      { label: "Newfoundland Time", value: "America/St_Johns" },
      { label: "Atlantic Time", value: "America/Halifax" },
      { label: "Eastern Time", value: "America/Toronto" },
      { label: "Central Time", value: "America/Winnipeg" },
      { label: "Mountain Time", value: "America/Edmonton" },
      { label: "Pacific Time", value: "America/Vancouver" }
    ]
  },
  {
    countryCode: "AU",
    countryName: "Australia",
    flag: "🇦🇺",
    timezones: [
      { label: "Western Time", value: "Australia/Perth" },
      { label: "Central Time", value: "Australia/Adelaide" },
      { label: "Eastern Time", value: "Australia/Sydney" }
    ]
  },
  {
    countryCode: "AE",
    countryName: "United Arab Emirates",
    flag: "🇦🇪",
    timezones: [{ label: "Gulf Standard Time", value: "Asia/Dubai" }]
  },
  {
    countryCode: "SG",
    countryName: "Singapore",
    flag: "🇸🇬",
    timezones: [{ label: "Singapore Time", value: "Asia/Singapore" }]
  },
  {
    countryCode: "DE",
    countryName: "Germany",
    flag: "🇩🇪",
    timezones: [{ label: "Central European Time", value: "Europe/Berlin" }]
  },
  {
    countryCode: "FR",
    countryName: "France",
    flag: "🇫🇷",
    timezones: [{ label: "Central European Time", value: "Europe/Paris" }]
  },
  {
    countryCode: "JP",
    countryName: "Japan",
    flag: "🇯🇵",
    timezones: [{ label: "Japan Standard Time", value: "Asia/Tokyo" }]
  },
  {
    countryCode: "NP",
    countryName: "Nepal",
    flag: "🇳🇵",
    timezones: [{ label: "Nepal Time", value: "Asia/Kathmandu" }]
  },
  {
    countryCode: "PK",
    countryName: "Pakistan",
    flag: "🇵🇰",
    timezones: [{ label: "Pakistan Standard Time", value: "Asia/Karachi" }]
  },
  {
    countryCode: "BD",
    countryName: "Bangladesh",
    flag: "🇧🇩",
    timezones: [{ label: "Bangladesh Standard Time", value: "Asia/Dhaka" }]
  },
  {
    countryCode: "LK",
    countryName: "Sri Lanka",
    flag: "🇱🇰",
    timezones: [{ label: "Sri Lanka Standard Time", value: "Asia/Colombo" }]
  },
  {
    countryCode: "ZA",
    countryName: "South Africa",
    flag: "🇿🇦",
    timezones: [{ label: "South Africa Standard Time", value: "Africa/Johannesburg" }]
  },
  {
    countryCode: "BR",
    countryName: "Brazil",
    flag: "🇧🇷",
    timezones: [{ label: "Brasilia Time", value: "America/Sao_Paulo" }]
  }
] as const satisfies readonly TimezoneCountry[];

export const TIMEZONE_VALUES = TIMEZONE_COUNTRIES.flatMap((country) => country.timezones.map((timezone) => timezone.value));
const TIMEZONE_ALIASES = ["Asia/Calcutta"] as const;

export function isSupportedTimezone(value: string): boolean {
  return (TIMEZONE_VALUES as readonly string[]).includes(value) || (TIMEZONE_ALIASES as readonly string[]).includes(value);
}

export function normalizeTimezone(value: string | null | undefined): string {
  if (value === "IST" || value === "Asia/Calcutta") {
    return "Asia/Kolkata";
  }

  if (value && isSupportedTimezone(value)) {
    return value;
  }

  return "Asia/Kolkata";
}

export function findTimezoneCountryCode(timezone: string): string {
  return TIMEZONE_COUNTRIES.find((country) => country.timezones.some((item) => item.value === timezone))?.countryCode ?? "IN";
}
