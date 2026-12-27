export interface RedirectRule {
  from: string;
  to: string;
}

/** Returns why a redirect list is not usable, or null when it is fine. */
export function redirectRulesProblem(items: unknown): string | null {
  if (!Array.isArray(items)) return "The redirect list is not valid.";

  const targets = new Map<string, string>();
  for (const item of items as Array<Partial<RedirectRule>>) {
    const from = String(item?.from ?? "");
    const to = String(item?.to ?? "");
    if (!/^\/[^\s/?#][^\s?#]*$/.test(from)) {
      return 'The old address must start with "/", for example /old-page.';
    }
    if (/^\/(admin|api|_next|en|am|om)\/?$|^\/(admin|api|_next)\//.test(from)) {
      return `"${from}" is needed by the website and cannot be redirected.`;
    }
    if (!/^\/(?![/\\])\S*$/.test(to) && !/^https?:\/\/[^\s/]+\S*$/.test(to)) {
      return 'The new address must start with "/" or "https://".';
    }
    if (targets.has(from)) return `"${from}" is in the list twice.`;
    targets.set(from, to);
  }

  // A chain that comes back to itself would never open.
  for (const start of targets.keys()) {
    let next = targets.get(start);
    for (let i = 0; next !== undefined && i <= targets.size; i++) {
      const path: string = next.split(/[?#]/)[0] ?? "";
      if (path === start) return `"${start}" would redirect to itself.`;
      next = targets.get(path);
    }
  }
  return null;
}
