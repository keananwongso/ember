const APP_TIME_ZONE = "America/Vancouver";

export function getDateKey(date: Date, timeZone = APP_TIME_ZONE) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getTodayKey(timeZone = APP_TIME_ZONE) {
  return getDateKey(new Date(), timeZone);
}

export function getYesterdayKey(timeZone = APP_TIME_ZONE) {
  const now = new Date();
  now.setDate(now.getDate() - 1);

  return getDateKey(now, timeZone);
}

export function isSameLocalDate(dateString: string, dateKey: string, timeZone = APP_TIME_ZONE) {
  return getDateKey(new Date(dateString), timeZone) === dateKey;
}

export function getGreeting(date = new Date(), timeZone = APP_TIME_ZONE) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      hour12: false,
    }).format(date),
  );

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
}

export function getRelativeTimeLabel(dateString: string, timeZone = APP_TIME_ZONE) {
  const target = new Date(dateString);
  const todayKey = getTodayKey(timeZone);
  const yesterdayKey = getYesterdayKey(timeZone);

  if (getDateKey(target, timeZone) === todayKey) {
    return "today";
  }

  if (getDateKey(target, timeZone) === yesterdayKey) {
    return "yesterday";
  }

  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - target.getTime());
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 6) {
    return `${diffDays} days ago`;
  }

  if (diffDays <= 13) {
    return "this week";
  }

  if (diffDays <= 45) {
    return "this month";
  }

  return "earlier";
}
