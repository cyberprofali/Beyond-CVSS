# Beyond-CVSS

Which goes first, a 9.8 on an isolated lab system or a 6.5 on an exposed gateway with known exploitation?

**Offline prototype** · [Read the scoring function](model.js) · [Check the test cases](test.js)

Download the repository ZIP from **Code**, extract it and open **index.html** in a browser. Keep the JavaScript files beside the HTML. Edit the gateway example, turn off known exploitation and compare the queue. Export JSON to keep the inputs. Reloading restores the examples.

| Example | Base | Local points | Queue |
|---|---:|---:|---|
| External gateway | 6.5 | 73 | P1 |
| Isolated lab | 9.8 | 49 | P3 |

## Try a counterfactual

Remove the known-exploitation flag from the gateway and save. Its score falls to 48. Both entries become P3 and the lab moves ahead by one point. Turn the flag back on and the gateway returns to P1. This is the policy choice to challenge during a review.

## Decision rules

Round five times the CVSS base score to the nearest integer, rounding ties up. Add 25 for known exploitation, 15 for external exposure and 10 for business criticality. The queue sorts by priority and then points.

- P1 at 75 points or when known exploitation combines with either exposure or criticality.
- P2 at 50 points or any remaining known exploitation.
- P3 at 25 points. P4 covers the rest.

These are illustrative policy choices. The points are separate from CVSS and have no statistical calibration. Use one CVSS version per batch. Verify each flag and record missing evidence separately. Unchecked boxes count as false. Dependencies, mitigations, regulatory deadlines and incident response can override this order. Have an accountable reviewer make the final decision.

## Check the model

From the repository root, run `node test.js && node interaction.test.js` with Node 20 or later. No packages are required. Tests cover all 808 combinations of one-decimal base scores and the three flags. The interaction tests exercise the queue, editing and export with a simulated DOM.

## Data handling

Use fictional findings only. The app keeps the queue in memory. Export writes a plain-text JSON file containing the names, base scores and flags in queue order. Scores and priorities are recalculated on screen. The prototype has no import function. Clearing the list does not erase downloaded files.

## License

[MIT License](LICENSE)
