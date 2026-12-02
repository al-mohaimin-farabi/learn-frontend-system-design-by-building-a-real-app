# Decision records

A decision record (an ADR) is a short note that answers one question a new developer will ask: **why is it like this?** The code shows what was built. These notes keep the reason, so nobody has to guess it, and nobody undoes it by accident.

Write one when a choice would be hard to reverse, when you picked between real options, or when you can already hear someone asking "why didn't you just...". Keep it to one page. Never rewrite an old record: write a new one that replaces it, and change the old one's status to "Replaced by NNNN".

| Record                                | Decision                                                       | Step |
| ------------------------------------- | -------------------------------------------------------------- | ---- |
| [0001](0001-feature-folders.md)       | Group code by feature, with one public door per feature        | 8.1  |
| [0002](0002-theme-tokens.md)          | Colours are tokens, and the theme is chosen before first paint | 8.2  |
| [0003](0003-feature-flags.md)         | Feature flags are decided on the server, per visitor           | 8.3  |
| [0004](0004-config-driven-home.md)    | The home page is drawn from a config file                      | 8.4  |
| [0005](0005-error-reporting.md)     | Errors are reported by the browser, validated by the server    | 9.1  |
| [0006](0006-web-vitals.md)           | Web Vitals come from real visitors, and we read the p75        | 9.2  |
| [0007](0007-testing-strategy.md)    | Unit tests for logic, end-to-end tests for the money path      | 9.4  |
| [0008](0008-ci.md)                  | Every pull request must pass lint, type-check, test and build  | 9.5  |

## Template

Copy this into `NNNN-short-title.md`, using the next number in the table.

```md
# NNNN. Title in plain words

Status: Accepted | Replaced by NNNN
Date: YYYY-MM-DD

## Context

What was true, and what hurt. Facts, not opinions.

## Decision

What we do, in the present tense.

## Consequences

What gets easier, and what we pay for it.

## Alternatives rejected

The other real options, and the one reason each lost.
```

Each feature folder also has its own `README.md`: what it owns, its public API, what it must not import and how to try it by hand. See `features/`.
