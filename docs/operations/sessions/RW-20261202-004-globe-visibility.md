# Globe visibility follow-up

- User reported a dark/black globe on the deployed site.
- User can visually test only through Vercel after merge; Arena preview is not their acceptance path. Merge the agreed fix before requesting deployed visual verification. Do not equate merge with successful deployment.
- Disabled solar globe lighting in the starter harness so generalized geography remains readable regardless of scene time. This addresses a plausible cause, not a browser-confirmed diagnosis.
- Added a source regression assertion that starter globe lighting stays disabled.
- Validation: focused pack suite passed (6 tests); production build passed (159 modules); diff whitespace check passed.
- Pending: Vercel deployment and user visual confirmation; real-browser external-network-disabled acceptance remains unverified.
- Historical provider report remains excluded and untouched.
