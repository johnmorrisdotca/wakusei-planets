# Space view transitions

The space demo and its full-screen view share one **Camera move** control. The planets view's camera sway (item 8 in its transitions list) shifts the picture by a few pixels. The space view uses the angle control to change the line of sight around the body.

| When | What happens |
| --- | --- |
| **NEW** First visit | Once the view is ready, the camera circles the Earth at six degrees a second for up to a minute. A saved view, a date or a paused link skips the opening turn. |
| **NEW** Camera move | The angle control circles the body in the middle at a fixed distance. The stars follow the camera. The clock, spin and satellites follow the chosen time. |
| **NEW** Tap, drag, pinch, wheel or key | The turn stops at the current angle. Input during loading cancels the opening turn too. Only a deliberate start sets it going again. |
| **NEW** Tab hidden | The turn stops. Returning to the tab keeps the last angle. |
| **NEW** Reduced motion | The turn stops and the button is disabled. Changing the preference back enables the button and leaves the camera still. |
