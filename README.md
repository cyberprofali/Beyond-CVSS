# Beyond-CVSS

Which goes first, a 9.8 on an isolated lab system or a 6.5 on an exposed gateway with known exploitation?

Open **index.html** in a browser. Edit the gateway example, turn off known exploitation and compare the queue. Export JSON to keep the inputs. Reloading restores the examples.

| Example | Base | Local points | Queue |
|---|---:|---:|---|
| External gateway | 6.5 | 73 | P1 |
| Isolated lab | 9.8 | 49 | P3 |

## Decision rules

Round five times the CVSS base score to the nearest integer, rounding ties up. Add 25 for known exploitation, 15 for external exposure and 10 for business criticality. The queue sorts by priority and then points.

- P1 at 75 points or when known exploitation combines with either exposure or criticality.
- P2 at 50 points or any remaining known exploitation.
- P3 at 25 points. P4 covers the rest.

These are illustrative policy choices. The points are separate from CVSS and have no statistical calibration. Use one CVSS version per batch. Verify each flag and record missing evidence separately. Unchecked boxes count as false. Dependencies, mitigations, regulatory deadlines and incident response can override this order. Have an accountable reviewer make the final decision.

## Check the model

Run `node test.js` with Node 20+. No dependencies. The export contains the inputs only. Keep sensitive inventory out of demo files.
