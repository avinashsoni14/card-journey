# Catalogue data

One YAML file per card in `cards/`, plus `merchants.yaml` and `offers/`.

Card rules are read from each issuer's official product page or T&C, which is the
file's `source_url`, on the `last_verified` date. Third-party blogs are never a source.

Conventions:

- A comment at the top of each card file names the source and lists what is
  **not modelled** (for example EMI exclusions, or caps the engine cannot express yet).
- A field the source did not state is marked `# unverified:` on its line.
- Rules that share one cap use the **same rule id**, so they draw on the same
  `reward_used` bucket (for example HDFC Millennia's 5% partners).
- A merchant rule only works for merchants listed in `merchants.yaml`.
