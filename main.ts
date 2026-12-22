// Longest palindromic substring length, one answer per input line.
//
// Reads the only file in MAKEFUN_INPUT_DIR (fallback /input) and writes
// <same-basename>.out in MAKEFUN_OUTPUT_DIR (fallback /output).
// Characters are compared exactly: case, spaces and punctuation all count,
// so "Abba" answers 2 ("bb") and " aba " answers 5. An empty line answers 0.
//
// Algorithm: Manacher's algorithm in its odd/even radii form, O(n) per line.
// No sentinel/marker characters are inserted into the text, because input
// lines may themselves contain characters like ^, # and $ that the classic
// transformed-string formulation uses as markers. Instead two radius arrays
// are computed directly over the line's bytes:
//   odd[i]  = radius count of odd palindromes centred at i
//             (longest such palindrome has length 2*odd[i]-1)
//   even[i] = radius of even palindromes centred between i-1 and i
//             (longest such palindrome has length 2*even[i])
// Working on the raw bytes is exact here because the input is printable
// ASCII: one character is one byte.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(line: Buffer): number {
  const n = line.length;
  if (n === 0) return 0;

  let best = 1;

  // Odd-length palindromes.
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1; // [left, right] is the rightmost-reaching palindrome so far
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (i - k >= 0 && i + k < n && line[i - k] === line[i + k]) k++;
    odd[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }
  // The whole line is already the answer; nothing can beat it. This skips
  // the even pass on whole-line palindromes and single-character runs.
  if (best === n) return best;

  // Even-length palindromes.
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (i - k - 1 >= 0 && i + k < n && line[i - k - 1] === line[i + k]) k++;
    even[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  // Sorted so the choice is deterministic across runs and filesystems.
  const files = readdirSync(inputDir)
    .filter((name) => !name.startsWith("."))
    .sort();
  if (files.length === 0) {
    throw new Error(`no input file found in ${inputDir}`);
  }
  const inputName = files[0];
  const data = readFileSync(join(inputDir, inputName));

  // Split on LF (10). Every line ends with LF, so the piece after the final
  // LF is not a line and is dropped; empty pieces inside are empty lines.
  const answers: string[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      answers.push(String(longestPalindromeLength(data.subarray(start, i))));
      start = i + 1;
    }
  }
  // If the file somehow lacks a trailing LF, the remaining piece is a line.
  if (start < data.length) {
    answers.push(String(longestPalindromeLength(data.subarray(start))));
  }

  const base = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, `${base}.out`),
    answers.length === 0 ? "" : answers.join("\n") + "\n",
  );
}

main();
