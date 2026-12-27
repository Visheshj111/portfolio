# Studio camera study

Run `npm ci` and `npm run dev` here. This standalone Vite prototype leaves the Next.js homepage in place.

The camera moves through a sunlit studio. HTML captions follow the camera playhead. The screens are workflow illustrations.

| Scroll | View | Caption |
| --- | --- | --- |
| 0% | Wide opening on the desk | Vishesh Jangid · Full-stack developer |
| 25% | Glide right and inward to a wide screen | API Rate Limiting Gateway |
| 50% | Cross right to a portrait panel | Claude Usage |
| 75% | Arc outward toward a map display | ELD Trip Planner |
| 100% | Settle at eye level on the final display | Olivier |

The header links to the project directory, GitHub and résumé. Skip 3D switches to the same directory.

References for the 3D viewport and spatial navigation

- [Codex Modeling Studio](https://developers.openai.com/showcase/codex-modeling-studio)
- [Bruno Simon](https://bruno-simon.com/)

Run `node desk.mjs` from this directory to rebuild the original desk model in `public/desk.glb`.

## Rendering modes

The project directory loads without Three.js when reduced motion is enabled, WebGL 2 is unavailable, or the URL ends in `#projects`. Changing the system motion preference also switches views while the studio is open.

On narrow screens (800 CSS pixels or less) and devices with a coarse primary pointer, the studio skips bloom, caps pixel ratio at 1.25, uses 512 px shadows and scales display textures to 60% per axis. Other screens use a 1.5 cap and 1024 px shadows. Both modes render on demand.

The desk generator applies Meshopt compression. Rebuild the GLB after geometry changes and commit the generated file alongside the source.

## Desk controls

Select the lamp to switch between daylight and night for this gallery visit. The monitor moves to the first project. Select the cat to wake it or let it sleep. Each control accepts touch, mouse, Enter and Space. Only fine pointers move the camera, and only in the opening scene.

The books open Skills, with an expandable example and repository link for each project. The framed flower opens About Me. Both panels are also available in the plain directory. Close with Escape, the close button or the backdrop.

The keyboard opens a portfolio terminal. Type or tap `help`, `about`, `projects`, `skills`, `resume`, `contact` or `clear`. Up and Down recall commands. History stays in memory until the panel closes. Commands only display portfolio content and links.
