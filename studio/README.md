# Studio camera study

Run `npm ci` and `npm run dev` here. This standalone Vite prototype leaves the Next.js homepage in place.

The camera moves through a sunlit studio. HTML captions follow the camera playhead. The screens show project screenshots. Enlarge preview opens a larger view, and selecting that image opens the full-size WebP.

| Scroll | View | Caption |
| --- | --- | --- |
| 0% | Wide opening on the desk | Vishesh Jangid · Full-stack developer |
| 20% | Glide right and inward to a wide screen | API Rate Limiting Gateway |
| 40% | Cross right to a portrait panel | Claude Usage |
| 60% | Arc outward toward the daily log | ELD Trip Planner |
| 80% | Settle at eye level on the final display | Olivier |
| 100% | Lift a letter from the envelope | Experience and contact |

The header links to the project directory, GitHub and résumé. Skip 3D switches to the same directory.

References for the 3D viewport and spatial navigation

- [Codex Modeling Studio](https://developers.openai.com/showcase/codex-modeling-studio)
- [Bruno Simon](https://bruno-simon.com/)

## Editing the Digital Atelier

Open `art/Digital Atelier.blend` in Blender 4.5 LTS. Keep the animation pivots listed in `art/export.py` for the cat, plants and terminal. After saving your changes, run these commands from `studio` with Blender on your PATH.

```sh
blender -b "art/Digital Atelier.blend" --python-exit-code 1 --python art/export.py
node desk.mjs
```

The background export batches objects by material, preserving the editable file. The intermediate `art/atelier.raw.glb` stays local. To regenerate the original scene from scratch, run `blender -b --factory-startup --python-exit-code 1 --python art/atelier.py` before exporting. This overwrites the .blend file, including any manual edits.

## Rendering modes

The project directory loads without Three.js when reduced motion is enabled, WebGL 2 is unavailable, or the URL ends in `#projects`. Changing the system motion preference also switches views while the studio is open.

On narrow screens (800 CSS pixels or less) and devices with a coarse primary pointer, the studio skips bloom, caps pixel ratio at 1.25, uses 512 px shadows and keeps the original project screenshots. Other screens use a 1.5 cap and 1024 px shadows. Both modes render on demand.

The Blender export samples 32 rays per vertex to bake short-range ambient occlusion into vertex colors. Daylight, lamp light and shadows remain dynamic. The desk generator applies Meshopt compression. Rebuild the GLB after geometry changes and commit the generated file alongside the source.

## Desk controls

The footer pause button freezes ambient motion while keeping the desk controls available. The opening scene requests animation frames about 17 times per second on desktop and 10 on compact devices. Ambient updates stop when a panel opens, a project or contact scene is active, or the tab is hidden.

Select the lamp to switch between daylight and night for this gallery visit. The monitor moves to the first project. Select the cat to wake it or let it sleep. Each control accepts touch, mouse, Enter and Space. Only fine pointers move the camera, and only in the opening scene.

The books open Skills, with an expandable example and repository link for each project. The framed flower opens About Me. Both panels are also available in the plain directory. Close with Escape, the close button or the backdrop.

The keyboard opens a portfolio terminal. Type or tap `help`, `about`, `projects`, `skills`, `resume`, `contact` or `clear`. Up and Down recall commands. History stays in memory until the panel closes. Commands only display portfolio content and links.

## Project previews

The gateway preview uses the gateway repository’s docs/gateway.png, and Claude Usage uses public/work/claude-usage.png from the portfolio. ELD Trip Planner shows its local frontend rendering a sample daily log with a fixture response. Olivier shows its React dashboard with synthetic leads in isolated browser storage. These are static captures, not live sessions.

Keep the WebPs under public/previews named after the project IDs. The gallery starts decoding them after the first desk frame. The directory uses lazy-loaded images.
