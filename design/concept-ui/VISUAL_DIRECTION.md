# Dayflow — Visual Direction

Version 1.1 · Mobile iOS / Android · AI coding agent handoff

## 1. Design intent
Dayflow is a personal task management app. Use Soft Minimalism, Pastel Bento UI and soft flat design. The experience should feel calm, focused, approachable, contemporary and premium, not like a dense enterprise dashboard. Use typography, rounded geometry, tonal surfaces and whitespace as the identity. Visual density is medium-low; decoration is functional. Preserve the reference's visual language, not its content or screen structure.

## 2. Color system
| Token | HEX | Role |
|---|---|---|
| Canvas | #F4F3F1 | Warm off-white app background |
| Surface | #FAFAF8 | Neutral cards and controls |
| Ink | #1C1E1B | Primary text, icons and actions |
| Secondary text | #62645E | Supporting text |
| Muted | #92948C | Decorative or disabled content only; darken for readable labels |
| Sage | #DFE8CD | Daily overview / progress |
| Powder blue | #D4E0F6 | Planning and analytics |
| Lavender | #E6DDF2 | Routines / secondary modules |
| Cream | #F1EAD8 | Supporting metrics and upcoming items |
| Mint | #DFEBE3 | Positive status |
| Sage accent | #91A386 | Decorative progress marks |
| Blue accent | #96A9C9 | Decorative charts |

Suggested distribution: canvas 40%, sage 15%, blue 12%, lavender 10%, cream 8%, neutral surface 10%, dark accents 5%. This is a compositional guide, not a quota. Near-black is the interaction color; pastel is the content surface color. Do not assign a different saturated CTA color to each module. Use translucent white (20–60%) for nested surfaces and 60–90% for contextual controls. Optional extremely subtle tonal gradients: sage #E8EDD9 to #DCE6C7; blue #DCE7F8 to #CDD9F0. Avoid dramatic gradients, neon and glass-like blur. Use text and icon cues as well as color for statuses. Darken foreground or chart strokes when contrast is insufficient.

## 3. Typography
Primary typeface: Manrope, with system sans-serif fallback. Alternatives: Satoshi, Plus Jakarta Sans, Inter. Prefer one family throughout; use a font with Vietnamese glyph support if localized. Geometric/humanist sans, rounded letterforms, restrained weight. Hierarchy through size before weight. Use sentence case. Large numbers are regular weight, with smaller units aligned to baseline. Use tabular numerals for changing or aligned data where supported.

| Role | Size (logical px) | Weight | Line height | Tracking |
|---|---:|---:|---:|---:|
| Display metric | 64–72 | 400 | 1.0 | -0.04em |
| Large metric | 32–40 | 400 | 1.1 | -0.03em |
| Page heading | 32–36 | 400 | 1.05–1.15 | -0.04em |
| Section heading | 20–24 | 500 | 1.2 | -0.02em |
| Card title | 16–18 | 500–600 | 1.3 | -0.01em |
| Body | 14–16 | 400 | 1.45 | 0 |
| Button label | 13–15 | 500 | 1.2 | 0 |
| Supporting text | 12–13 | 400 | 1.4 | 0 |
| Micro label | 11–12 | 400 | 1.3 | 0 |

Avoid all-bold headings, heavy 700–900 metrics and excessive uppercase. Support dynamic type and wrapping; never clip text to preserve a fixed composition.

## 4. Geometry, borders and elevation
Use generous rounded rectangles, optionally continuous corners when the platform supports them. Radius scale: 8 small utility, 16 inner element, 16 nested card, standard card, horizontal row and hero surface; 32–40 bottom navigation, 20–24 input, 20 or full capsule for buttons, 999 pill, 50% circle (equal width and height). Default border width 0, no outline. Optional subtle 1px neutral border at 5–10% black opacity only when surface separation requires it. Use tonal contrast, whitespace and shape separation instead. Focus/error boundaries must be clearly visible and are exempt from the borderless default.

Default shadow none. Optional subtle shadow 0 2px 8px rgba(0,0,0,0.03); floating overlay shadow 0 4px 16px rgba(0,0,0,0.06). Do not apply elevation to every card. Avoid heavy outlines, sharp geometry and raised skeuomorphic surfaces.

## 5. Spacing and composition
4px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48. Screen horizontal inset 16–20; card gap 8–12; card padding 16 (all card types); nested gap 6–8; section gap 24–32; icon/text gap 8–12. Minimum touch target 44×44 logical units (prefer 48×48 on Android). Use safe areas and scrollable content; bottom navigation must not obscure content. Compact gaps between cards, generous interior padding. Modular bento layout: full-width hero, optional two-column 50/50 or 55/45 supporting cards, full-width horizontal rows. Reflow to one column on narrow screens or large text settings. Do not force fixed card heights if content grows.

## 6. Buttons and controls
| Variant | Fill / foreground | Shape | Size |
|---|---|---|---|
| Primary action | Ink / white | Circle or capsule, no border | 56–64 circle; text button >=48 high |
| Secondary | Off-white or #E4E4E0 / ink | Circle or capsule, no border | 44–56 |
| Utility | #FAFAF8 / ink | Circle, no border | 44–52 |
| Contextual | White 60–90% / ink | Circle, no border | 44–52 |
| Navigation trailing | #EAEAE7 / ink | Circle, no border | 44–48 |
| Selected navigation | Ink / white | Circle, no border | 48–56 |

Center icons optically; primary icon 20–24, utility 18–22; text weight 500. No default shadow. Default ink #1C1E1B; hover (where supported) #363934; pressed #080908 with optional subtle 0.98 scale; disabled #DADAD6 with muted foreground. Keep touch target stable when animating. Focus ring: visible 2px contrasting outline with offset. Motion 120–200ms, ease-out, no bounce or glow; honor reduced motion. Inputs: neutral fill, 20–24 radius, readable persistent label, visible focus/error state. Checkboxes and completion controls: rounded outline, clear checkmark and accessible state; completed tasks remain readable. Status pills: mint for completed, neutral for pending, clear text for overdue; do not rely on color alone.

## 7. Card patterns
### Hero overview
Pastel full-width card, radius 16, padding 16. Top context label and small status dot, optional circular utility action. Oversized regular-weight focal metric (e.g. 8 / 12 tasks), small explanatory label, optional sparkline. Nested lighter cards (radius 16, padding 16) for secondary metrics (e.g. Today, Upcoming, Completed). Avoid redundant labels and decorative metrics.
### Supporting metrics
Radius 16, padding 16, pastel fill, minimal icon plus context label, large regular number and small unit. Pair in a two-column layout only when content fits.
### Horizontal task rows
Leading circular icon or completion control + left-aligned title and metadata + optional status pill + trailing circular action. Surface neutral or restrained pastel; radius 16, padding 16. No internal divider by default. Example: Write project brief · Today, 10:00 · In progress. Preserve long titles with wrapping. For dense lists, use simpler rows rather than forcing every task into a large card.
### Empty states and overlays
Use simple icon, concise sentence-case heading and one clear CTA. Use neutral rounded sheets or dialogs, restrained elevation, comfortable padding. These are extensions of the visual language, not observed reference components.

## 8. Iconography
Use one icon family, preferably Phosphor (regular and fill variants); Lucide is an alternative. 24×24 grid, 1.5–2px strokes, rounded caps and joins, minimal geometry. Near-black default, white on dark active surfaces. Selective solid icons for meaningful emphasis; avoid mixing unrelated icon packs and decorative duotone. Icons must have accessible names when interactive.

## 9. Navigation and filters
Floating bottom navigation capsule, 64–80 high, radius 32–40 or full, pastel surface linked to screen theme. Dark circular active item with white icon; inactive items near-black on transparent surface. No top border. Optional More action in a lighter circle. Suggested destinations (illustrative): Today, Plan, Progress, Profile, More. Provide accessible labels and visible text labels when needed for discoverability. Segmented control: pale lavender/neutral capsule track, white active capsule, regular 12–14 text, no underline or heavy border. Example: Day / Week / Month. Respect touch targets and allow wrapping or alternative layout when needed.

## 10. Data visualization
Use sparklines or lightweight line charts for genuine trends in task completion or focus time. Rounded 2–3px strokes, muted tonal accent, optional 0–22% area gradient, sparse low-opacity dashed gridlines, small readable axis labels, highlight only meaningful points. No dense grid or unnecessary legends. Do not smooth in ways that misrepresent data; use discrete bars or steps where appropriate. Provide accessible text summaries and sufficient contrast for meaningful marks.

## 11. Screen application examples (not product requirements)
- Today: airy two-line heading, dark circular add action, sage overview, nested progress metrics, compact task rows, pastel bottom navigation.
- Planning: blue or neutral overview, segmented period switch, upcoming tasks in cream/neutral rows.
- Progress: powder-blue focal metric, subtle chart, lavender and cream supporting metrics.
- Task detail / editor: neutral canvas, clear title, soft rounded inputs, dark capsule save action.
Use only features required by the actual product brief. Do not invent functionality to fill a bento layout.

## 12. Do / Don't
| Do | Don't |
|---|---|
| Muted pastel surfaces and warm canvas | Neon or saturated surfaces |
| Oversized regular-weight metrics | Heavy bold metrics |
| Circular icon buttons and capsules | Square icon buttons |
| Generous rounded geometry | Sharp card corners |
| Tonal surface separation | Heavy card borders |
| Minimal elevation | Heavy shadows |
| Functional whitespace | Dense decoration |
| Consistent icon family | Mixed icon styles |
| Sentence case | Excessive uppercase |
| Near-black primary actions | Random colorful CTAs |
| Subtle gradients | Dramatic multicolor gradients |

## 13. AI implementation contract
1. Read this document and design-tokens.json before creating or modifying UI. Use semantic tokens rather than hardcoded colors or arbitrary radii. The JSON provides chosen defaults within the ranges above.
2. Preserve the existing product functionality, information architecture and platform conventions unless explicitly instructed otherwise. Build reusable primitives and variants before composing screens.
3. Maintain the soft, calm visual identity across new screens; use no more than one dominant action per local context. Pastels organize content; they do not replace functional hierarchy.
4. Prioritize accessibility over aesthetic rules: WCAG AA contrast targets (4.5:1 normal text, 3:1 large text and meaningful UI graphics), dynamic text, screen reader labels, focus order, reduced motion, safe areas. Verify contrast on actual composited surfaces. Do not use muted decorative tokens for essential labels without adjustment.
5. Check default, pressed, focus, disabled, selected, loading, empty, error and long-content states. Use responsive layouts; avoid clipping and overlapping navigation.
6. Deliver coherent production UI, not a static mockup. Do not add unrequested features or copy unrelated reference content. If an existing component conflicts with these guidelines, document the conflict and adapt deliberately.

## 14. Provenance and scope
The palette, typeface selection, dimensions and state rules are proposed implementation values inferred from the supplied visual reference, not verified original design tokens. Manrope is a recommended substitute, not an identified original font. Color distribution, interaction states, input styling and productivity examples are design extensions. Light mode is the defined scope; dark mode requires a separately validated palette. Values are logical units, mapped to platform conventions. This is a visual direction, not a complete product specification.
