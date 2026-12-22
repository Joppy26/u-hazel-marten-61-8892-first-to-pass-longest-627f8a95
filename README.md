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

The input file is split on LF; the empty piece after the final LF is not a
line and is dropped, while empty lines inside the file answer 0.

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

## License

MIT, see [LICENSE](LICENSE).
