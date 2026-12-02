---
name: Ming
description: Trang nhỏ để mọi người biết dạo này tôi đang làm gì.
colors:
  void-black: "#000"
  ink-card: "#0c0c0c"
  ink-card-raised: "#161616"
  hairline: "#232323"
  hairline-bright: "#4a4a4a"
  chalk-text: "#f5f5f5"
  ash-muted: "#8f8f8f"
  signal-white: "#fff"
  pressed-silver: "#d9d9d9"
  phosphor-green: "#8bf0a8"
  paper-light: "#fafafa"
  paper-card-light: "#fff"
  paper-card-raised-light: "#efefef"
  hairline-light: "#e3e3e3"
  hairline-bright-light: "#b9b9b9"
  ink-text-light: "#0a0a0a"
  graphite-muted-light: "#6a6a6a"
  forest-green-light: "#17803f"
  spectrum-coral: "#ff5f6d"
  spectrum-amber: "#ffc371"
  spectrum-mint: "#8bf0a8"
  spectrum-sky: "#4fd1ff"
  spectrum-violet: "#a78bfa"
  spectrum-orchid: "#ff7ad9"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 6vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Be Vietnam Pro, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5.2vw, 3.8rem)"
    fontWeight: 800
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 4vw, 2.4rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 600
  body:
    fontFamily: "Be Vietnam Pro, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.78rem"
    fontWeight: 400
rounded:
  thumb: "0.6rem"
  disclosure: "0.8rem"
  card: "1rem"
  portrait: "1.25rem"
  pill: "999px"
spacing:
  gutter: "1.25rem"
  grid-gap: "1rem"
  card-pad: "1.4rem"
  section: "4.5rem"
  container: "68rem"
components:
  button-primary:
    backgroundColor: "{colors.signal-white}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.pill}"
    padding: "0.62rem 1.3rem"
    height: "2.7rem"
  button-primary-hover:
    backgroundColor: "{colors.pressed-silver}"
    textColor: "{colors.void-black}"
  button-line:
    backgroundColor: "rgba(255,255,255,.055)"
    textColor: "{colors.chalk-text}"
    rounded: "{rounded.pill}"
    padding: "0.62rem 1.3rem"
    height: "2.7rem"
  card:
    backgroundColor: "{colors.ink-card}"
    textColor: "{colors.chalk-text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  pill:
    textColor: "{colors.ash-muted}"
    rounded: "{rounded.pill}"
    padding: "0.1rem 0.6rem"
  toggle-round:
    backgroundColor: "rgba(255,255,255,.055)"
    textColor: "{colors.chalk-text}"
    rounded: "{rounded.pill}"
    size: "2.4rem"
  toast:
    backgroundColor: "{colors.signal-white}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.pill}"
    padding: "0.6rem 1.1rem"
---

# Design System: Ming

## Overview

**Creative North Star: "The Night Terminal"**

Ming's page is a terminal screen late at night. The ground is true black, the type is chalk-white, and everything else is built from hairlines, monospace labels with a `// ` prefix, a blinking caret and animated ASCII art. Structure comes from thin 1px borders on near-black cards, not from colored surfaces. Light mode is the same terminal printed on paper: off-white ground, ink text, the same hairline logic.

Color never fills an area. It arrives as light: a slowly flowing six-hue spectrum clipped into headline text, a phosphor-green accent on eyebrows and active chips, and colored glows behind hovered buttons. Visitors can turn the spectrum off (`data-color="off"`) and the page stays complete in pure monochrome.

The page is playful and dense with toys: bouncing buttons, frosted-glass controls, reveal-on-scroll, a fanned hand of game cards. That energy level is intentional and new work should match it, not tone it down. All motion has an off switch (`data-motion="off"` and `prefers-reduced-motion`), and every animated element has a static fallback.

**Key Characteristics:**
- True black (light: off-white) ground, near-black cards, 1px hairlines for structure.
- Heavy display type (800 weight, tight negative tracking) in Bricolage Grotesque and Be Vietnam Pro.
- Monospace (JetBrains Mono) for metadata, timestamps, terminal panels and `// ` eyebrows.
- Color only as light on text, glows and small accents, never as a filled background.
- Pill-shaped controls, soft 1rem cards, frosted-glass secondary buttons.
- Lively, springy motion that can always be switched off.

## Colors

A monochrome terminal palette lit by one phosphor-green accent and a six-hue spectrum that lives only in text and glows.

### Primary
- **Signal White** (`signal-white`): the primary button fill, active language chip, toast and brand mark in dark mode. In light mode the same role inverts to ink (`--white` flips to #0a0a0a), so "the brightest thing" is always the action.
- **Phosphor Green** (`phosphor-green`, light: `forest-green-light`): the single accent. The `// ` before every eyebrow, the selected weather chip, and the colored glow under hovered glass buttons.

### Tertiary
- **The Spectrum** (`spectrum-coral`, `spectrum-amber`, `spectrum-mint`, `spectrum-sky`, `spectrum-violet`, `spectrum-orchid`): flowing gradient clipped into h1, h2, the brand name and the active nav link, cycling over 5–10s. Sections rotate between three trios of these hues. Light mode uses deeper versions (#e11d48, #d97706, #16a34a, #0284c7, #7c3aed, #c026d3). Also used for text selection (violet).

### Neutral
- **Void Black** (`void-black`) / **Paper Light** (`paper-light`): page ground.
- **Ink Card** (`ink-card`) / **Paper Card** (`paper-card-light`): cards, panels, disclosures, FAQ items.
- **Ink Card Raised** (`ink-card-raised`) / `paper-card-raised-light`: top of the featured-card gradient and secondary fills.
- **Hairline** (`hairline`) / `hairline-light`: default 1px borders, dividers, timeline rule.
- **Hairline Bright** (`hairline-bright`) / `hairline-bright-light`: hovered borders, featured cards, outlined "ghost" display numerals and the giant footer wordmark.
- **Chalk Text** (`chalk-text`) / **Ink Text** (`ink-text-light`): body and heading text.
- **Ash Muted** (`ash-muted`) / **Graphite Muted** (`graphite-muted-light`): secondary copy, leads, metadata, inactive nav.

### Named Rules
**The Light-Not-Paint Rule.** Color appears as light (text gradients, glows, small accents), never as a filled background, colored section or large gradient panel. Large surfaces stay black/white and their card neutrals.

**The Spectrum Kill-Switch Rule.** Every use of the spectrum must sit behind `:root:not([data-color="off"])` and leave a correct monochrome fallback underneath.

## Typography

**Display Font:** Bricolage Grotesque (with Be Vietnam Pro, system-ui)
**Body Font:** Be Vietnam Pro (with system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, Menlo, Consolas)

**Character:** A chunky, slightly quirky grotesque for headlines over a clean Vietnamese-ready sans for reading, with a monospace layer that gives the terminal voice. Be Vietnam Pro carries full Vietnamese diacritics, which is why it backs every heading stack.

### Hierarchy
- **Display** (800, clamp(2.2rem, 6vw, 3.6rem), 1.1): the hero h1 greeting only.
- **Headline** (800, clamp(2.2rem, 5.2vw, 3.8rem), 1.22): group headers (Về Ming, Sở thích, Chơi và xem…), balanced wrapping.
- **Section** (800, clamp(1.7rem, 4vw, 2.4rem), 1.15): h2 inside each section, preceded by a large outlined two-digit counter (01, 02…).
- **Title** (600, 1.15rem): card titles and stats.
- **Body** (400, 1rem, 1.75): paragraphs; leads cap at ~36rem, sub-copy at ~34rem, timeline at 44rem.
- **Label** (400, 0.78rem, mono): timestamps, card kickers, terminal panel heads, language toggle.

### Named Rules
**The Heavy-Head Rule.** Headings are 800 weight with negative tracking (-0.02em to -0.05em). Never a light or regular-weight heading.

**The Outline Echo Rule.** Oversized decorative type (section counters, the footer "Ming", quote marks, the mega word) is transparent with a 1px `hairline-bright` stroke, never filled.

## Layout

A single centered column, max 68rem wide with 1.25rem side gutters. Sections breathe with 4.5rem vertical padding. Content inside sections uses auto-fit grids (`minmax(15rem, 1fr)` for cards, 1rem gap; `minmax(10rem, 1fr)` in the footer). Reading blocks cap their width (leads 36rem, FAQ 46rem, timeline 44rem).

The top bar is sticky, hides on scroll down, and collapses to a mini floating nav. Below 68rem the nav wraps to its own horizontally scrolling row. Breakpoints in use: 40rem, 48rem, 68rem. Safe-area insets are respected on every fixed element. Mobile is a first-class target: buttons keep a 2.7rem minimum height and hover-only hints are hidden on touch devices.

## Elevation & Depth

Mostly flat and tonal: depth comes from card-on-black contrast and hairline borders. Shadows are soft, colored by the theme foreground (`rgba(var(--fx), …)`) so they read as glow in dark mode and shade in light mode. Frosted glass (`backdrop-filter: blur(8–12px)`) marks secondary floating controls.

### Shadow Vocabulary
- **Panel lift** (`box-shadow: 0 24px 60px -24px rgba(var(--fx),.08)`): terminal panels.
- **Portrait glow** (`box-shadow: 0 30px 70px -30px rgba(var(--fx),.14)`): the profile photo.
- **Button glow** (`box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 10px 24px -12px rgba(var(--fx),.55)`): primary buttons; on hover adds a 4px soft ring.
- **Accent glow** (`box-shadow: 0 12px 30px -16px var(--acc)`): hovered glass buttons and toggles.
- **Card stack** (`box-shadow: 0 14px 30px -14px rgba(0,0,0,.7)`): the fanned game cards.

### Named Rules
**The Flat-At-Rest Rule.** Cards are flat at rest; they lift (translateY(-3px)) and brighten their border on hover rather than carrying a resting shadow.

## Shapes

Soft and friendly. Every interactive control is a full pill (999px): buttons, chips, pills, toggles, the language switch, toasts. Containers use a 1rem radius (cards, panels, game cards), FAQ disclosures 0.8rem, thumbnails 0.6rem, the portrait 1.25rem. Dots and timeline nodes are circles. Borders are always 1px. Photos are grayscale at rest and regain color on hover.

## Components

### Buttons
Bouncy and confident.
- **Shape:** full pill (999px), min-height 2.7rem.
- **Primary:** foreground-colored vertical gradient fill with background-colored text, 600 weight, 0.62rem × 1.3rem padding, inner top highlight and soft glow.
- **Line (secondary):** frosted glass fill (`--glass`), `--edge` border, text color; hover brightens border and adds a green accent glow.
- **Hover / Active:** hover deepens glow; press scales to 0.96 with the springy `--ease-pop` curve. Icons inside buttons do small playful moves (arrow nudges, mail flap, typing dots, check draw-in).
- **Disabled:** 50% opacity.

### Chips / Pills
- **Style:** transparent fill, 1px hairline border, muted 0.75–0.85rem text, full pill.
- **State:** selected chips fill with the accent (weather chips) or signal white (language switch).

### Cards / Containers
- **Corner Style:** 1rem.
- **Background:** `ink-card`; featured cards fade from `ink-card-raised` down to `ink-card`.
- **Shadow Strategy:** flat at rest (see Elevation).
- **Border:** 1px `hairline`, `hairline-bright` on hover/featured.
- **Internal Padding:** 1.4rem. Kicker label in mono above a 600-weight title and muted body.

### Terminal Panel (signature)
A card with a mono header strip (three grey dots and a filename) over a `pre` block in JetBrains Mono at 0.85rem/1.9, with a blinking block caret. This is the visual core of the North Star.

### Navigation
Sticky bar on a 93% opaque background with a bottom hairline. Brand: a white rounded square with the initial plus the name in spectrum text. Links are muted 0.9rem; hover and active go to full foreground, active link gets the spectrum. Round 2.4rem glass toggles hold theme, color, motion and language controls; the theme toggle is a custom day/night switch.

### Timeline / Diary Log
Left 1px rule with hollow circular nodes; each entry has a mono timestamp, a 600-weight title and muted body.

### Toast
Pill in signal white with background-colored text, bottom-center, slides up 16px and fades in.

## Do's and Don'ts

### Do:
- **Do** keep the ground true black (#000) in dark mode and #fafafa in light mode, and build structure with 1px hairlines.
- **Do** put color only into text gradients, glows and small accents, behind the `data-color` switch.
- **Do** use 800-weight headings with negative tracking and mono labels for metadata, from the existing three families (Bricolage Grotesque, Be Vietnam Pro, JetBrains Mono).
- **Do** make every new control a pill and every new container a 1rem-radius card.
- **Do** match the current motion energy (springy presses, reveals, playful icon moves) and give every animation a `data-motion="off"` / reduced-motion fallback.
- **Do** define colors through the theme variables (`--bg`, `--card`, `--line`, `--text`, `--muted`, `--white`, `--fx`) so light mode works for free.

### Don't:
- **Don't** use large colored backgrounds or big gradient panels; surfaces stay black/white and card neutrals.
- **Don't** fill oversized decorative type; it stays an outline stroke.
- **Don't** hardcode dark-only colors that break in light mode.
