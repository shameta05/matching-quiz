
export const DEFAULT_TIME_ZONE =
  "Asia/Kuala_Lumpur";

export const DEFAULT_LOCALE =
  "en-MY";

export type DateValue =
  | string
  | number
  | Date
  | null
  | undefined;


// =====================================
// CURRENT DATE AND TIME
// =====================================

export function nowISO(): string {
  return new Date().toISOString();
}


// =====================================
// VALIDATE DATE
// =====================================

export function parseDate(
  value: DateValue
): Date | null {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const date =
    value instanceof Date
      ? new Date(value.getTime())
      : new Date(value);

  if (
    !Number.isFinite(
      date.getTime()
    )
  ) {
    return null;
  }

  return date;
}

export function isValidDate(
  value: DateValue
): boolean {
  return parseDate(value) !== null;
}


// =====================================
// FORMAT DATE
// =====================================

export function formatDate(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE,

  locale = DEFAULT_LOCALE
): string {

  const date = parseDate(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(
    locale,
    {
      day: "2-digit",

      month: "2-digit",

      year: "numeric",

      timeZone,
    }
  ).format(date);
}


// =====================================
// FORMAT TIME
// =====================================

export function formatTime(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE,

  locale = DEFAULT_LOCALE
): string {

  const date = parseDate(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(
    locale,
    {
      hour: "2-digit",

      minute: "2-digit",

      hour12: true,

      timeZone,
    }
  ).format(date);
}


// =====================================
// FORMAT DATE AND TIME
// =====================================

export function formatDateTime(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE,

  locale = DEFAULT_LOCALE
): string {

  const date = parseDate(value);

  if (!date) return "—";

  return `${formatDate(
    date,
    timeZone,
    locale
  )}, ${formatTime(
    date,
    timeZone,
    locale
  )}`;
}


// =====================================
// FORMAT LONG DATE
// =====================================

export function formatLongDate(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE,

  locale = DEFAULT_LOCALE
): string {

  const date = parseDate(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat(
    locale,
    {
      day: "numeric",

      month: "long",

      year: "numeric",

      timeZone,
    }
  ).format(date);
}


// =====================================
// DATE KEY
// =====================================

export function getDateKey(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE
): string {

  const date = parseDate(value);

  if (!date) return "";

  const parts =
    new Intl.DateTimeFormat(
      "en-GB",
      {
        year: "numeric",

        month: "2-digit",

        day: "2-digit",

        timeZone,
      }
    ).formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;
}


// =====================================
// CHECK SAME DAY
// =====================================

export function isSameDay(
  first: DateValue,

  second: DateValue,

  timeZone = DEFAULT_TIME_ZONE
): boolean {

  const firstKey =
    getDateKey(
      first,
      timeZone
    );

  const secondKey =
    getDateKey(
      second,
      timeZone
    );

  return (
    firstKey !== "" &&
    firstKey === secondKey
  );
}

export function isToday(
  value: DateValue,

  timeZone = DEFAULT_TIME_ZONE
): boolean {

  return isSameDay(
    value,
    new Date(),
    timeZone
  );
}


// =====================================
// ELAPSED MINUTES
// =====================================

export function getElapsedMinutes(
  start: DateValue,

  end: DateValue = new Date()
): number | null {

  const startDate =
    parseDate(start);

  const endDate =
    parseDate(end);

  if (!startDate || !endDate) {
    return null;
  }

  const difference =
    endDate.getTime() -
    startDate.getTime();

  if (difference < 0) {
    return null;
  }

  return Math.floor(
    difference / 60000
  );
}


// =====================================
// DURATION
// =====================================

export function formatDuration(
  minutes: number | null
): string {

  if (
    minutes === null ||
    !Number.isFinite(minutes) ||
    minutes < 0
  ) {
    return "—";
  }

  const wholeMinutes =
    Math.floor(minutes);

  const hours =
    Math.floor(
      wholeMinutes / 60
    );

  const remainingMinutes =
    wholeMinutes % 60;

  if (hours === 0) {
    return `${remainingMinutes} min`;
  }

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}


// =====================================
// SORT NEWEST FIRST
// =====================================

export function compareNewestFirst(
  first: DateValue,

  second: DateValue
): number {

  const firstDate =
    parseDate(first);

  const secondDate =
    parseDate(second);

  if (!firstDate && !secondDate) {
    return 0;
  }

  if (!firstDate) return 1;

  if (!secondDate) return -1;

  return (
    secondDate.getTime() -
    firstDate.getTime()
  );
}


// =====================================
// SORT OLDEST FIRST
// =====================================

export function compareOldestFirst(
  first: DateValue,

  second: DateValue
): number {

  const firstDate =
    parseDate(first);

  const secondDate =
    parseDate(second);

  if (!firstDate && !secondDate) {
    return 0;
  }

  if (!firstDate) return 1;

  if (!secondDate) return -1;

  return (
    firstDate.getTime() -
    secondDate.getTime()
  );
}


// =====================================
// DATE RANGE
// =====================================

export function isWithinDateRange(
  value: DateValue,

  start: DateValue,

  end: DateValue
): boolean {

  const date = parseDate(value);

  const startDate = parseDate(start);

  const endDate = parseDate(end);

  if (
    !date ||
    !startDate ||
    !endDate
  ) {
    return false;
  }

  const timestamp =
    date.getTime();

  return (
    timestamp >= startDate.getTime() &&
    timestamp <= endDate.getTime()
  );
}


// =====================================
// REMINDER LABEL
// =====================================

export function formatReminderCount(
  count: number
): string {

  if (
    !Number.isInteger(count) ||
    count <= 0
  ) {
    return "Notify";
  }

  return `Remind (${count})`;
}
