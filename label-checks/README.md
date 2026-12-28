# Checks for the Diagram Labeling Builder
- `node label-checks/grade-check.js`: every question with right, wrong, traded and missing labels, and typed names
- `node label-checks/student-check.js URL [width] [students] [first seed]`: students who drag, click, type and press things at random with cards or typing, and then have to be able to finish, match every job, explore and save to the notebook
- `node label-checks/layout-check.js URL`: overlaps, broken words and cut-off words in all four modes at 11 widths
- `node label-checks/make-drawings.js path/to/library/site.js`: copies the lab drawings again into `label-drawings.js` when one of them changes in the asset library
