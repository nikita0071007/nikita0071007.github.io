# 3D characters — credits

## Ded Moroz — `ded-moroz.glb`
Based on **Santa Claus (rigged)** from grab3d.com — https://grab3d.com/models/characters/santa-claus/ — CC0 1.0 (public domain, no attribution required).
Changes: red suit recoloured to navy in the base-colour texture (skin, fur and beard untouched), mesh simplified 300k → 45k triangles,
textures 2048 → 1024 px, mesh data quantized (glTF-Transform + meshoptimizer). Clips kept: walk, run.
At runtime the site adds a gold staff with a glowing snowflake, a standing pose taken from the walk clip and a wave on click.

## Goose — `goose.glb`
`white-goose.glb` supplied by the site owner (Nikita Gusev); rigged, clips Idle, Walk, Peck, Call, Fly, Glide. Mesh data quantized.
Keep the licence of its original source with the project.

## Village — `village.glb`
**"Low Poly Winter Village"** by **I'm blendin' it** — https://sketchfab.com/3d-models/low-poly-winter-village-5abe872cf7e34afb8d1c2b47cc7b4fe6 — licensed **CC BY 4.0** (http://creativecommons.org/licenses/by/4.0/).
Attribution is shown in the 3D scene (link in the corner while the scene is on). Changes: meshes merged by material, quantized and
meshopt-compressed; night colours and lit windows set at runtime; the snow bank between the street and the camera is lowered at runtime.

## Fallback
If `goose.glb` cannot load, frost3d.js builds a jointed goose in code (Walk / Idle / Honk clips); if `village.glb` cannot load, the built-in scenery (trees, cabins, fence, lanterns) is used.

## Three.js
GLTFLoader, BufferGeometryUtils and meshopt_decoder in assets/vendor/addons are from three@0.160.0 (MIT, assets/vendor/THREE-LICENSE.txt), imports pointed at the local three.module.min.js.
