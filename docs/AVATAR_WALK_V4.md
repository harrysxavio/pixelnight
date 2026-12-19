# Avatar walk cycle V4

The playable avatar now uses a 32-pose side-facing walk cycle, packed as 32 RGBA cells of 128 x 128 pixels in `web/assets/hero-walk-v3.png`. The runtime advances the atlas by the avatar's traveled distance, keeping footfalls tied to movement. The existing idle/action pose atlas remains in use when the avatar stops or reacts.

The cycle uses alternating planted feet, passing poses, mild body compression and secondary motion in the scarf, backpack and lantern. The attached gait references were used for the sequence's clear weight transfer and full-cycle continuity; this sheet is original game art, not a copy of the reference.

To replace a local/server checkout, pull `feature/first-playable` and refresh the running web app so the browser fetches the new asset. No server deployment was performed from this commit.
