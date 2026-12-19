# Monthbook
[Open the cost audit](https://melvyncodes.github.io/aws-cost-audit/)

Inspect which services contributed to a monthly change in a saved AWS Cost Explorer response. The synthetic sample increases by $43.50. EC2 contributes $40, Lambda adds $8 and S3 offsets $4.50. Open a local JSON file to replace the sample. Refresh to reset. No account, billing calls, telemetry or storage.

## Input and arithmetic
Use two complete consecutive calendar months in one response grouped only by SERVICE. Use USD UnblendedCost. A continuation token means the response is incomplete. Consult the [AWS response schema](https://docs.aws.amazon.com/aws-cost-management/latest/APIReference/API_GetCostAndUsage.html). Missing services count as zero in that month. Credits can be negative. Estimated months are labeled. Values support up to ten integer and twelve fractional digits. The model sums before rounding for display. Filters used to produce a report affect what the totals mean. This explains observed costs, not their operational cause.

## Run
From this folder run `py -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Run `node --test` with Node 22 or newer. Start with sample.json, audit.mjs and app.mjs.

## Design references
The UK Government Digital Service assigns distinct roles to ink, surfaces, links and focus. This ledger uses its published #0b0c0c text, #f4f8fb canvas, white paper, #1a65a6 action and yellow focus halo. GDS Transport is restricted to government services; Arial supplies a locally available alternative. The net-change line uses a custom dark green for either sign. [Colour](https://design-system.service.gov.uk/styles/colour/) · [Typeface](https://design-system.service.gov.uk/styles/typeface/)

IBM Carbon's productive type guidance inspired compact numeric columns with tabular figures and a stronger summary above the detail. Carbon uses IBM Plex; the audit keeps its single Arial family throughout. [IBM Carbon typography](https://carbondesignsystem.com/elements/typography/overview/)