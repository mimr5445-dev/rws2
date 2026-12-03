# Altitude-dependent darkness investigation

User reports darkness disappears only on zoom-in, after the solar-lighting fix. This makes solar lighting alone an insufficient explanation. Actual deployed root cause remains unconfirmed.

The starter harness now disables ground atmosphere, sky atmosphere and fog as a diagnostic isolation of altitude-sensitive scattering. Stars remain independent. No geographic data or renderer core defaults changed.

Validation: 6 focused pack tests passed; production build passed (159 modules); git diff --check passed. Source assertions guard the diagnostic settings, not pixel output.

Acceptance remains pending a Vercel deployment and user comparison at world and close range. The user can inspect only the post-merge Vercel site. Do not claim a visual fix, successful deployment or offline browser acceptance from build/tests alone.
