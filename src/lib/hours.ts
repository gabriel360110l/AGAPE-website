/** The row of the prayer clock (components/PrayerClock.astro) that is being prayed at [now], in minutes since midnight. */
export function currentHour(box: ParentNode, now = new Date().getHours() * 60 + new Date().getMinutes()) {
  const rows = Array.from(box.querySelectorAll<HTMLAnchorElement>('[data-hour]'));
  return [...rows].reverse().find((r) => Number(r.dataset.min) <= now) ?? rows[rows.length - 1];
}
