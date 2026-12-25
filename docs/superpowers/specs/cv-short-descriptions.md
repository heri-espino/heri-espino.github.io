# CV Short Description Mode

## Goal

Add a customizable short-CV mode that hides entry highlights outside Professional Experience while allowing selected individual entries to keep their descriptions.

## Behavior

- The existing full CV remains the default.
- The control lives inside the existing `Customize CV` panel.
- A `Short CV` toggle hides highlights for all non-Professional Experience entries.
- Professional Experience highlights remain visible in Short CV mode.
- A description picker in the same panel allows individual non-Professional Experience entries to keep their highlights in Short CV mode.
- The picker does not include Professional Experience entries because they are always described in Short CV mode.
- The mode and selected described-entry IDs are browser-local and do not alter `_data/cv.yml`.
- Reading view, paper preview, and browser printing use the same description visibility state.
- Reset returns to the full CV and clears the selected description overrides.
- No-JavaScript rendering remains the full, readable CV.
- The printable layout defaults to LaTeX (10 mm) page margins.
- Academic Europass Minimal defaults to a -8 mm horizontal offset for the shared date/text boundary.
- The Text column position remains at its current 20% default.
