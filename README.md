[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Joppy26/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/Joppy26/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

# First to Pass: Longest Palindromic Substring

Entry for the make.fun bounty
[u-hazel-marten-61-8892-first-to-pass-longest-627f8a95](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95).

For each line of the input file, the program writes one integer: the length
of the longest palindromic substring of that line. Characters are compared
exactly as written, so letter case, spaces and punctuation all count
(`Abba` answers 2, ` aba ` answers 5), and an empty line answers 0.

## Problem restated

A palindrome reads the same forwards and backwards. A substring is a
contiguous slice of the line, not a subsequence: characters may not be
skipped or reordered. The task is not to print the palindrome itself,
only its length, and not once for the whole file but once per line, in
the same order the lines appear in the input.

That per-line framing matters for edge cases:

- An empty line is a real test case and answers `0`, it is not skipped.
- A single character is a palindrome of length `1`.
- A line with no repeated structure still answers `1`, because every
  individual character is trivially a palindrome.
- The whole line may itself be the answer, in which case the answer is
  simply the line's length.
- Leading and trailing spaces are characters like any others, so they
  can extend a palindrome (` aba `) or break one (`abba `).

## Approach

Manacher's algorithm in its odd/even radii form, which runs in linear time
per line. Two radius arrays are computed directly over the line's bytes:
one for odd-length palindromes centred on a character, one for even-length
palindromes centred between two characters. No sentinel or marker
characters are inserted into the text, because input lines may themselves
contain characters such as `^`, `#` and `$` that the classic
transformed-string formulation uses as markers. Working on raw bytes is
exact because the input is printable ASCII, where one character is one
byte. Lines of up to 5,000 characters and files of up to 20,000 lines are
handled well inside the time caps.

### Why not expand around every centre naively?

Expanding around each centre and comparing outwards is the obvious
solution, and it is correct, but its worst case is quadratic: a line of
5,000 identical characters makes every centre expand thousands of steps,
for roughly twelve and a half million comparisons on one line, and a
20,000-line file of such lines multiplies that again. "First to pass"
bounties reward the entry that clears the hidden tests inside the time
cap, so the worst case, not the average case, is the one to design for.

### How Manacher's algorithm avoids the repeated work

The key observation is symmetry. Once a large palindrome is known, the
palindromic structure inside it mirrors itself: the radius at a centre
on the right half is at least the radius at the mirrored centre on the
left half, capped by the distance to the known palindrome's edge. So
each centre starts from that mirrored lower bound and only compares
characters beyond the furthest reach seen so far. Because that furthest
reach only moves forward across the whole scan, the total number of
character comparisons per line is linear even though individual centres
still expand.

Concretely, the implementation tracks `left` and `right`, the bounds of
the palindrome that reaches furthest right so far:

- If the current centre `i` lies beyond `right`, nothing is known and
  expansion starts from the minimum radius.
- If `i` lies inside, the mirror centre's radius seeds the expansion,
  clipped so the seeded part never claims characters past `right`.
- After expanding, if this centre reaches further right than before,
  `left` and `right` move to the new bounds.

### Why two passes, odd and even?

Every palindrome has either a central character (odd length: `aba`,
`racecar`) or a central gap between two characters (even length:
`abba`, `noon`). Handling both with one transformed string is the
textbook trick, but the transformation needs marker characters that
cannot appear in the input. Printable ASCII input can contain every
usual marker, so this entry runs the same scan twice instead:

- `odd[i]` counts the odd palindromes centred at `i`; the longest spans
  `2 * odd[i] - 1` characters.
- `even[i]` is the radius of the even palindromes centred between
  `i - 1` and `i`; the longest spans `2 * even[i]` characters.

The answer is the maximum length seen across both passes. Two small
short-circuits keep easy lines cheap: an empty line returns `0`
immediately, and as soon as the best length equals the full line length
the remaining pass is skipped, because nothing can beat the whole line.

### Input and output handling

The input file is split on LF; the empty piece after the final LF is not a
line and is dropped, while empty lines inside the file answer 0. A file
that does not end with LF is still handled: the trailing partial piece
is treated as its last line. Answers are written one per line, each
terminated by LF, to a file whose name is the input basename with an
`.out` suffix. Nothing is read from standard input and nothing is
printed to standard output; the files are the whole interface.

## Worked examples

| Line | Answer | Longest palindromic substring |
| --- | ---: | --- |
| `babad` | 3 | `bab` (or `aba`) |
| `cbbd` | 2 | `bb` |
| `forgeeksskeegfor` | 10 | `geeksskeeg` |
| `a` | 1 | `a` |
| *(empty)* | 0 | *(none)* |
| `Abba` | 2 | `bb`, because `A` and `a` differ |
| ` aba ` | 5 | the whole line, spaces included |
| `aaaa` | 4 | the whole line |
| `abc` | 1 | any single character |

## Complexity

- Time: `O(n)` per line, `O(total input size)` for the file, where the
  constant is small: at most two linear scans with a few integer
  operations per character.
- Memory: `O(n)` per line for the two `Int32Array` radius arrays, freed
  between lines; the input file itself is held once as a buffer.
- Worst case by design: a 5,000-character line of one repeated
  character, the input that breaks naive centre expansion, is exactly
  the input where mirroring helps most, so it stays linear.

## Run

Requires Node.js 22 (which runs TypeScript directly). The program reads the
only file in `MAKEFUN_INPUT_DIR` (fallback `/input`) and writes the answers
to `<same-basename>.out` in `MAKEFUN_OUTPUT_DIR` (fallback `/output`):

```sh
mkdir -p in out
printf 'babad\ncbbd\nforgeeksskeegfor\na\n\n' > in/example.in
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/example.out
# 3
# 2
# 10
# 1
# 0
```

The environment variables exist so the same file runs unchanged in the
MakeFun sandbox, where the directories are `/input` and `/output`, and
in a local checkout, where pointing them at scratch folders keeps test
files out of the repository.

## License

MIT, see [LICENSE](LICENSE).
