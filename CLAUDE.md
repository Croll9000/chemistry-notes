# Working on this site

## Pictures come from the drawing library
- **Read [drawings.md](drawings.md) before adding or changing any picture.** It lists every finished drawing and lab setup, with the code that shows it.
- If an object is on the list, call its function. Don't draw it again, don't paste its SVG into a page, and don't change its colors or outlines there.
- Show another state with the options of the drawing, such as `burner({on: false})`. If an option is missing, add it to the drawing in `tt-labeq.js`, so that every page gets it.
- If the object is not on the list, stop and ask for a new drawing. It goes into `tt-labeq.js` and `drawings.md` after it is approved, and then pages can use it.
- Build a lab setup with `scene` or `EQ.setup`. Don't place the pieces by hand, because the setups already join at the right points.
- Atoms, ions, molecules and particles come from `tt-cell.js`, `tt-molecule.js` and `particle-kit.js`.

## Before every pull request
Run `node checks/library-drawings.js`. It must say "Every new picture comes from the library." It also runs on each pull request.
If it stops on something that is not an object, such as a shaded part of a graph, write `drawing-ok: reason` in a comment beside it. Every such place is listed in the check's report, so it can be looked at.
