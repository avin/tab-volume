---
name: tab-volume-testing
description: Verify Tab Volume popup interactions, Chrome tab audio capture, profile persistence, and DSP changes.
---

# Verify the extension

1. Run `npm run check` and `npm run build` for code changes. Load the fresh `dist` as an unpacked Chrome extension when checking browser behavior.
2. Invoke the extension from the toolbar on an HTTP or HTTPS tab playing a local synthetic tone. Use a real action invocation for capture checks because opening `popup.html` directly does not grant active-tab access. For UI changes, check accessible controls with the keyboard in the real popup.
3. For profile or capture changes, verify the affected paths with separate tabs. Check that opening the popup on a second same-host tab applies the saved profile, editing updates already captured tabs of that host, bypass affects one tab, and settings survive a restart. Use a different hostname to check isolation or cross-host navigation.
4. For audio graph or DSP changes, check the resulting signal with a synthetic tone or impulse. A checked switch or a saved setting alone does not establish that the effect is audible or changes the signal as intended.

Report the Chrome version, scenarios exercised, and verification limits. Keep temporary browser fixtures outside the project unless a repeatable regression test is needed.
