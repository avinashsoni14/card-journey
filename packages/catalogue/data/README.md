# Catalogue data

One YAML file per card in `cards/`, plus `merchants.yaml` and `offers/`.

Card rules are read from each issuer's official product page or T&C, which is the
file's `source_url`, on the `last_verified` date. Third-party blogs are never a source.

Conventions:

- A comment at the top of each card file names the source and lists what is
  **not modelled** (for example EMI exclusions, or caps the engine cannot express yet).
- A card counts as verified only if it says `rewards_verified: true`; a file without the flag
  is treated as not verified.
- A field the source did not state is marked `# unverified:` on its line.
- Rules that share one cap use the **same rule id**, so they draw on the same
  `reward_used` bucket (for example HDFC Millennia's 5% partners).
- A merchant rule only works for merchants listed in `merchants.yaml`.
- A card can be **listed before its rewards are verified**, so users can find and save it:
  set `rewards_verified: false`, `base_rate: 0` and no `rules`. The engine leaves it out of
  comparisons with a warning. Its name, issuer and fee still come from the bank's own card page
  (`source_url`). Never put estimated or third-party rates in a card file.
