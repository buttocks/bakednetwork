# Inherited legacy audio panel — investigation hold

The native-control audit and preview establish that the old "Audio Notifications Settings" panel exists alongside "Audio notifications" even on native-only channels. Gallios_Lair has zero inline JS and no external JS, but still reports both panels. This is evidence of inherited site behavior, not a proven source location or proof that duplicate sound handlers are active.

Preview run 46780371123: MTV, Wrestling and WID2 all reported the old panel present but no matching legacy audioNotice object or exact five archived callbacks. The experimental retirement module did not modify any live channel and is not approved for deployment. Do not hide the panel with CSS or remove unrelated callbacks. Treat the unresolved inherited panel as a separate upstream blocker; preserve the single-native-panel acceptance requirement. No permanent migration may be called fully verified while its audio gate fails.

WID main exact recovered CSS and combined stylesheet candidate are staged for review, not production. Continue source recovery and candidate preparation independently of the inherited audio blocker.
