# Accessibility audit

An audit of TaskFlow against WCAG 2.1, levels A and AA, on 25 December 2026. It also covers what WCAG 2.2
adds, because that is the target of the app.

**Result:** of the 50 criteria in WCAG 2.1, 35 pass, 2 had problems that are now fixed, and 13 do not apply. Of
the 6 that WCAG 2.2 adds, 2 pass, 1 is fixed and 3 do not apply. No failure is known to be left. A person still
has to do the checks under [Still to check](#still-to-check).

## How it was checked

All checks ran in Chromium on the built app.

- **Scan:** axe on the board, the dialogs, open menus, messages, filters and a 320 px screen, in the light and
  the dark theme. Its only notes were advice about where open menus sit, which is not part of WCAG.
- **Keyboard:** through every control, forwards and backwards.
- **Accessibility tree:** the names, roles and states that the browser hands to a screen reader.
- **Contrast:** measured, also under the pointer and during a drag.
- **Size:** 200% zoom, text at 200%, wider text spacing, and widths of 320, 375, 640, 667 and 1280 px.

## WCAG 2.1, levels A and AA

| Criterion                              | Level | Result         | What we found                                                                                                                                            | How it was checked                      |
| -------------------------------------- | ----- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 1.1.1 Non-text content                 | A     | Pass           | Every icon button has a name. Icons beside text are hidden from screen readers.                                                                          | Scan, accessibility tree                |
| 1.2.1 Audio-only and video-only        | A     | Not applicable | No audio or video.                                                                                                                                       | Code                                    |
| 1.2.2 Captions, recorded               | A     | Not applicable | No audio or video.                                                                                                                                       | Code                                    |
| 1.2.3 Audio description or alternative | A     | Not applicable | No audio or video.                                                                                                                                       | Code                                    |
| 1.2.4 Captions, live                   | AA    | Not applicable | No audio or video.                                                                                                                                       | Code                                    |
| 1.2.5 Audio description                | AA    | Not applicable | No audio or video.                                                                                                                                       | Code                                    |
| 1.3.1 Info and relationships           | A     | Pass           | Columns are named regions with a heading and a list. Fields have linked labels.                                                                          | Scan, accessibility tree                |
| 1.3.2 Meaningful sequence              | A     | Pass           | The order in the page is the order on the screen.                                                                                                        | Accessibility tree, keyboard            |
| 1.3.3 Sensory characteristics          | A     | Pass           | No text relies on shape, colour or place.                                                                                                                | Reading the texts                       |
| 1.3.4 Orientation                      | AA    | Pass           | Works upright and sideways.                                                                                                                              | 667 x 375 and 375 x 667 px              |
| 1.3.5 Identify input purpose           | AA    | Not applicable | No field asks for details about the user.                                                                                                                | Code                                    |
| 1.4.1 Use of colour                    | A     | Pass           | Priority, overdue and errors are also written as text.                                                                                                   | By eye                                  |
| 1.4.2 Audio control                    | A     | Not applicable | No sound.                                                                                                                                                | Code                                    |
| 1.4.3 Contrast, minimum                | AA    | Fixed          | Grey text on a card under the pointer had 4.34 to 1 in the light theme. It now turns to the main text colour.                                            | Scan in both themes, E2E-42, E2E-43     |
| 1.4.4 Resize text                      | AA    | Pass           | Nothing is lost with text at 200%.                                                                                                                       | Text at 200%, and 200% zoom             |
| 1.4.5 Images of text                   | AA    | Pass           | All text is real text.                                                                                                                                   | Code                                    |
| 1.4.10 Reflow                          | AA    | Pass           | No sideways scrolling at 320 px. The dialog scrolls to every field at 320 x 256 px, which equals 400% zoom.                                              | 320 px wide, E2E-40                     |
| 1.4.11 Non-text contrast               | AA    | Pass           | Field borders have at least 3.15 to 1, and focus rings at least 3.19 to 1.                                                                               | Measured from the theme colours         |
| 1.4.12 Text spacing                    | AA    | Fixed          | With wider spacing, the column buttons ran off a 320 px screen and the due date filter lost its last letter. The buttons now wrap, and the filter grows. | Spacing values of the criterion, E2E-42 |
| 1.4.13 Content on hover or focus       | AA    | Pass           | The tooltip can be pointed at, stays, and closes with Escape.                                                                                            | Mouse and keyboard                      |
| 2.1.1 Keyboard                         | A     | Pass           | Every action works by keyboard, moving a card included.                                                                                                  | E2E-07 and the drag tests               |
| 2.1.2 No keyboard trap                 | A     | Pass           | Escape leaves every dialog and menu. See the remark on messages below.                                                                                   | Keyboard                                |
| 2.1.4 Character key shortcuts          | A     | Not applicable | No shortcuts with a single letter.                                                                                                                       | Code                                    |
| 2.2.1 Timing adjustable                | A     | Pass           | No task has a time limit. The one message with a button goes after 10 seconds, and the same button stays in the filter bar.                              | Waiting it out                          |
| 2.2.2 Pause, stop, hide                | A     | Not applicable | Nothing moves or updates by itself.                                                                                                                      | Code                                    |
| 2.3.1 Three flashes                    | A     | Pass           | Nothing flashes.                                                                                                                                         | By eye                                  |
| 2.4.1 Bypass blocks                    | A     | Pass           | Landmarks and a heading on each column.                                                                                                                  | Accessibility tree                      |
| 2.4.2 Page titled                      | A     | Pass           | The title is TaskFlow.                                                                                                                                   | Scan                                    |
| 2.4.3 Focus order                      | A     | Pass           | Follows the screen. Focus returns to a sensible place after each dialog.                                                                                 | Keyboard, E2E-07                        |
| 2.4.4 Link purpose                     | A     | Not applicable | No links.                                                                                                                                                | Code                                    |
| 2.4.5 Multiple ways                    | AA    | Not applicable | The app is one page.                                                                                                                                     | Code                                    |
| 2.4.6 Headings and labels              | AA    | Pass           | Each says what it is for.                                                                                                                                | Accessibility tree                      |
| 2.4.7 Focus visible                    | AA    | Pass           | Every control shows a ring.                                                                                                                              | Keyboard, by eye                        |
| 2.5.1 Pointer gestures                 | A     | Pass           | No gesture needs a path or two fingers.                                                                                                                  | Code                                    |
| 2.5.2 Pointer cancellation             | A     | Pass           | Buttons act on release. Escape cancels a drag.                                                                                                           | Mouse, drag tests                       |
| 2.5.3 Label in name                    | A     | Pass           | Each name contains the text on the button.                                                                                                               | Accessibility tree                      |
| 2.5.4 Motion actuation                 | A     | Not applicable | The app does not use movement of the device.                                                                                                             | Code                                    |
| 3.1.1 Language of page                 | A     | Pass           | Set to English.                                                                                                                                          | Scan                                    |
| 3.1.2 Language of parts                | AA    | Pass           | All of the app's own text is English. Task texts belong to the user.                                                                                     | Reading the texts                       |
| 3.2.1 On focus                         | A     | Pass           | Focus alone changes nothing except a tooltip.                                                                                                            | Keyboard                                |
| 3.2.2 On input                         | A     | Pass           | Search and filters change the list and leave the focus alone.                                                                                            | Keyboard                                |
| 3.2.3 Consistent navigation            | AA    | Not applicable | The app is one page.                                                                                                                                     | Code                                    |
| 3.2.4 Consistent identification        | AA    | Pass           | The same action has the same name everywhere.                                                                                                            | Reading the texts                       |
| 3.3.1 Error identification             | A     | Pass           | The error is text, linked to its field, and the field gets the focus.                                                                                    | Accessibility tree                      |
| 3.3.2 Labels or instructions           | A     | Pass           | Every field has a visible label.                                                                                                                         | By eye                                  |
| 3.3.3 Error suggestion                 | AA    | Pass           | The error says what to do: "Enter a title."                                                                                                              | By eye                                  |
| 3.3.4 Error prevention                 | AA    | Pass           | Deleting a task asks first.                                                                                                                              | Delete tests                            |
| 4.1.1 Parsing                          | A     | Pass           | Always met in HTML, by the 2023 note in WCAG 2.1. WCAG 2.2 no longer has it.                                                                             | None needed                             |
| 4.1.2 Name, role, value                | A     | Pass           | Every control has a name, a role and its state.                                                                                                          | Scan, accessibility tree                |
| 4.1.3 Status messages                  | AA    | Pass           | The number of matches, messages and card moves are in live regions.                                                                                      | Code, drag tests                        |

## Added by WCAG 2.2

| Criterion                       | Level | Result         | What we found                                                                                                                     | How it was checked         |
| ------------------------------- | ----- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| 2.4.11 Focus not obscured       | AA    | Fixed          | On a phone, tabbing backwards put cards behind the column buttons. The page now stops below them.                                 | Keyboard at 375 px, E2E-42 |
| 2.5.7 Dragging movements        | AA    | Pass           | The Status field in the dialog moves a card without dragging.                                                                     | Task tests                 |
| 2.5.8 Target size               | AA    | Pass           | Targets are 24 px or more, or have the space the criterion asks for. That is the case for the 20 px button that closes a message. | Measured                   |
| 3.2.6 Consistent help           | A     | Not applicable | The app has no help pages or contacts.                                                                                            | Code                       |
| 3.3.7 Redundant entry           | A     | Not applicable | No process has more than one step.                                                                                                | Code                       |
| 3.3.8 Accessible authentication | AA    | Not applicable | No sign-in.                                                                                                                       | Code                       |

## Remark on messages

A message that stays until it is closed, such as the one about a board that could not be read, sits at the end of
the page. While it is open, Tab goes from the message back to the control before it, and does not leave the page.
Shift and Tab leads away from it, and Enter on its close button removes it, so 2.1.2 is met. It is still a nuisance,
and is followed up in TAS-92.

## Still to check

These need a person or a device. TAS-51 covers the phone, and TAS-93 the rest:

- **A real screen reader**, such as VoiceOver, NVDA or TalkBack: that names, errors, messages and card moves are
  read out well (1.3.1, 3.3.1, 4.1.2, 4.1.3).
- **A real phone**: touch, dragging and the keyboard on the screen (2.5.1, 2.5.7, 2.5.8).
- **Firefox and Safari**: focus, the date field and zoom (1.4.4, 1.4.10, 2.4.7).
