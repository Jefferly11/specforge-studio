export interface DiffLine {
  type: "context" | "add" | "remove";
  text: string;
}

/**
 * Computes a clean readable line diff (LCS-based) for Before/After Improviser previews.
 */
export function computeLineDiff(beforeText: string, afterText: string): DiffLine[] {
  const a = beforeText.split("\n");
  const b = afterText.split("\n");
  const m = a.length;
  const n = b.length;

  // Keep matrix bounded for fast client-side diffing
  if (m * n > 250000) {
    return [
      ...a.slice(0, 12).map((text) => ({ type: "remove" as const, text })),
      ...b.slice(0, 18).map((text) => ({ type: "add" as const, text })),
    ];
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: "context", text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "remove", text: a[i] });
      i++;
    } else {
      result.push({ type: "add", text: b[j] });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: "remove", text: a[i++] });
  }
  while (j < n) {
    result.push({ type: "add", text: b[j++] });
  }

  // Collapse long unchanged context blocks so the diff stays scannable
  const focused: DiffLine[] = [];
  for (let idx = 0; idx < result.length; idx++) {
    const line = result[idx];
    if (line.type !== "context") {
      focused.push(line);
      continue;
    }
    const nearChange =
      result.slice(Math.max(0, idx - 1), Math.min(result.length, idx + 2)).some((l) => l.type !== "context");
    if (nearChange) {
      focused.push(line);
    }
  }
  return focused.length > 0 ? focused : result.slice(0, 20);
}
