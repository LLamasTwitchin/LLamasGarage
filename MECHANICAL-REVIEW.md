# Mechanical evidence review

Use one question per assembly. Replace the bracketed fields and give each reviewer the same public vehicle scope. Omit private vehicle identifiers, personal records and credentials.

## Grok Build · source collection

> For [year, market, model, engine, drive], test the claim [assembly and dimension]. Find the manufacturer table and a second publication. Challenge the claim with the closest conflicting variant. Save an early checkpoint in [research file] and update it in place. For each row give document, direct URL, printed and PDF page, table, axes in order, values with original units, equipment limits, and whether you read the table. Separate inaccessible leads. Identify what would disprove the claim. Stop after primary evidence and corroboration. Make no application edits or releases.

## Perplexity · independent cross-check

> Find [measurement] independently for [scope]. Check market and model year in the document. Compare the manual with the brochure and identify missing trim or wheel distinctions. Give links, pages, paired values and conflicting rows. Flag unreadable tables. Do not fill gaps from adjacent years.

## DeepSeek · numerical review

> Given [anonymous measurements, units and displayed precision], propose edge tests for swapped axes, mixed variants, missing data and rounding. Distinguish independent rounding from one-way conversion. Explain how to reject a false match. Keep installed equipment unknown. No web lookup needed.

## Integration and release

1. Open each original table. Check the column headings, legend and footnotes visually when extraction fails. Multiple mirrors of one manual count once.
2. Record accepted, rejected and unresolved claims. Keep each variant together. Prefer the published metric dimensions when modeling in millimeters. Compare displayed precision separately from manufacturing tolerances.
3. Check the source binding, profile, assembled centers, displayed readings and export. Regenerate the workshop index when geometry changes. Exercise other vehicles and detail levels. Leave physical verification flags unchanged without vehicle evidence.
4. Review the changed files against the current branch, run the regression checks, publish and inspect the deployed comparison.

## Worked decision · US 2011 Kia Sorento XM

Grok located the [US manual, 8-2 and 8-3](https://cdn.dealereprocess.org/cdn/servicemanuals/kia/2011-sorento.pdf#page=386). Perplexity flagged a Canadian manual and identified the [US brochure, PDF pages 21–22](https://www.auto-brochures.com/makes/Kia/Sorento/Kia_US%20Sorento_2011-2.pdf#page=21). Visual review of the US brochure confirmed the LX and EX wheel examples. The US manual supplies one front/rear pair. Neither table establishes a wheel-specific correction or the equipment on an individual vehicle.

DeepSeek suggested testing all three dimensions together. Its proposed inch-to-mm rounding direction agrees here after rounding, but a one-way rule cannot generally recover lost precision. Use the published metric row directly and check its displayed inch equivalents in scripts/check-measurements.cjs.

| Dimension | Model input in mm | Published inches |
| --- | ---: | ---: |
| Front tread | 1618 | 63.7 |
| Rear tread | 1621 | 63.8 |
| Wheelbase | 2700 | 106.3 |

The simulator interprets tread as lateral wheel-center spacing. The manual gives no measurement procedure in this table. The model remains illustrative.
