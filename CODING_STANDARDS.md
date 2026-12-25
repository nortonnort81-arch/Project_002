# Coding standards

Judgement calls for review. Anything mechanical belongs in `npm run check` or the tests, not here.

## Tests

- **Seam tests assert only the fields under test.** Pick the fields from each Star or Link (`stars.map(({ id, kind, title }) => ...)`) rather than comparing whole Stars or a whole Star Map, so a later ticket that adds a field leaves earlier tests untouched.
- **Tests drive one of the two seams**: `scan(repo)` on a throwaway git repo, or the running server. A test that imports anything else from `src/` or `page/` is reaching past the seam.

## Page

- **Only `page/render.js` knows how a Star looks**: colours, radii, shapes, labels. The model and layout deal in ids, kinds and positions, so a 3D renderer can replace the SVG one later.
- **Colours come from the page's CSS variables** where one exists (`var(--line)`, `var(--ink)`), so the theme changes in one place.

## Names

- **Use the words in `GLOSSARY.md`**: Star, Link, Star Map, Skill run. Say Skill run, never invocation or skill call.
