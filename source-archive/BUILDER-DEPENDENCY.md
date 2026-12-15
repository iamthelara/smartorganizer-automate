# Local native FLO toolkit

All development scripts use [iamthelara/automate-builder](https://github.com/iamthelara/automate-builder). Install it once using its README; it contains the native codec and block definitions. No separate upstream checkout is needed. The root folder is `automate-builder`, and the API remains under `src/flo/`.

The native codec and schemas are derived from the pinned revision recorded in the toolkit's CREDITS.md and its retained MIT notice. Always verify byte-exact round trips and test generated flows on Android.
