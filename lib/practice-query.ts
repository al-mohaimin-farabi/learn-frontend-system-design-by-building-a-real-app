// Lets you practise on a bad network: add ?fail=100 or ?delay=3000 to the page address
// and the shop's own requests carry it along to the fake API.
// Browser only: it reads the address of the page that is open.
export function practiceQuery() {
  const page = new URLSearchParams(window.location.search);
  const forwarded = new URLSearchParams();
  for (const name of ["delay", "fail"]) {
    const value = page.get(name);
    if (value) forwarded.set(name, value);
  }
  const query = forwarded.toString();
  return query ? `?${query}` : "";
}

// The same, added to the end of an address that may already have a query string.
export function withPracticeParams(url: string) {
  const extra = practiceQuery();
  if (!extra) return url;
  return url + (url.includes("?") ? `&${extra.slice(1)}` : extra);
}
