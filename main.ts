// Longest palindromic substring length, one answer per input line.
//
// I/O contract (from the kit rules): the grader places a single file in
// MAKEFUN_INPUT_DIR (falling back to /input); answers go to a file with
// the same base name and an .out suffix in MAKEFUN_OUTPUT_DIR (falling
// back to /output). Standard input and output carry nothing.
//
// Comparison is exact: letter case, spaces and punctuation are ordinary
// characters, so "Abba" answers 2 (the inner "bb"), " aba " answers 5,
// and an empty line answers 0. Nothing is trimmed or folded.
//
// Algorithm: Manacher's algorithm in odd/even radii form, linear time
// per line. No sentinel characters are spliced into the text, because a
// line may itself contain ^, # or $, the markers the classic
// transformed-string version relies on. Instead two radius arrays are
// computed directly over the line's bytes:
//   odd[i]  = number of odd palindromes centred at i; the longest of
//             them spans 2*odd[i]-1 characters
//   even[i] = radius of the even palindromes centred between i-1 and
//             i; the longest spans 2*even[i] characters
// Bytes are exact units here because input is printable ASCII, where
// one character occupies one byte.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(line: Buffer): number {
  const n = line.length;
  // Empty line: no characters, so no palindrome; the answer is 0
  // rather than the 1 every non-empty line guarantees itself.
  if (n === 0) return 0;

  // Any single character is a palindrome, so a non-empty line starts
  // with a floor of 1 and only longer finds raise it.
  let best = 1;

  // Odd-length palindromes, centred on a character.
  const odd = new Int32Array(n);
  let left = 0;
  let right = -1; // [left, right] bounds the furthest-reaching palindrome seen
  for (let i = 0; i < n; i++) {
    // Seed the radius from the mirror centre when i is inside the
    // known palindrome; only the part past `right` needs checking.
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
  // The whole line is already a palindrome; no even centre can beat
  // it, so the second pass is skipped in that case.
  if (best === n) return best;

  // Even-length palindromes, centred between two characters.
  // The scan mirrors the odd pass, with two shifts: the minimum
  // radius is 0 (an empty centre is always valid), and the mirror of
  // centre i inside [left, right] sits at left + right - i + 1,
  // because even centres live in the gaps between characters rather
  // than on the characters themselves.
  const even = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (i - k - 1 >= 0 && i + k < n && line[i - k - 1] === line[i + k]) k++;
    even[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    // A whole-line even palindrome cannot be beaten either.
    if (best === n) return best;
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

  // Sorted so the pick is deterministic across runs and filesystems,
  // even though the rules promise exactly one input file.
  const files = readdirSync(inputDir)
    .filter((name) => !name.startsWith("."))
    .sort();
  if (files.length === 0) {
    throw new Error(`no input file found in ${inputDir}`);
  }
  const inputName = files[0];
  const data = readFileSync(join(inputDir, inputName));

  // Split on LF (byte 10). Every line ends with LF, so the piece after
  // the final LF is not a line and is dropped; empty pieces between
  // two LFs are real empty lines and answer 0.
  const answers: string[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      answers.push(String(longestPalindromeLength(data.subarray(start, i))));
      start = i + 1;
    }
  }
  // Defensive: a file without a trailing LF still has a last line.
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
