// Decides which yearly wraps an export can support, and how each is worded.
(root => {
  const W = root.Wrapped = root.Wrapped || {};
  const DAY = 864e5, STUB = 31;
  const month = (t, locale) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(t);
  function offer(first, last, locale = 'en', now = Date.now()) {
    const y0 = new Date(first).getFullYear(), y1 = new Date(last).getFullYear(), out = [];
    for (let year = y0; year <= y1; year++) {
      const jan = new Date(year, 0, 1).getTime(), next = new Date(year + 1, 0, 1).getTime();
      if (year === y0 && y1 > y0 && next - first <= STUB * DAY && last - next > next - first) continue;
      const from = Math.max(jan, first), to = Math.min(next - 1, last);
      const early = from - jan < 7 * DAY, late = next - to < 7 * DAY;
      const a = month(from, locale), b = month(to, locale);
      out.push({ year, start: jan, end: next, from: early ? jan : new Date(from).setHours(0, 0, 0, 0), to, full: early && late,
        days: Math.max(1, Math.round((new Date(to).setHours(24, 0, 0, 0) - (early ? jan : new Date(from).setHours(0, 0, 0, 0))) / DAY)),
        label: early && (late || year === new Date(now).getFullYear()) ? `Your ${year}${late ? '' : ' so far'}` : `Your ${a === b ? a : a + ' to ' + b} ${year}` });
    }
    // Default to the newest year, unless it has barely begun.
    const best = out.length > 1 && out.at(-1).days <= STUB ? out.at(-2) : out.at(-1);
    best.default = true;
    return out;
  }
  W.period = { offer };
})(typeof window === 'undefined' ? globalThis : window);
