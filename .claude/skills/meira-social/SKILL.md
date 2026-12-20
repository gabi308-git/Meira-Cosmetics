---
name: meira-social
description: Meira Cosmetics (Meira Salem, @me_by_meira, mebymeira.co.il) brand design system for Instagram and social content. Use for ANY visual or written content for Meira or her clinic — Instagram posts, carousels, stories, Reels covers, highlight covers, Facebook/WhatsApp status images, ads, captions, hashtags, gift card or promo graphics, announcements. Holds the colours, fonts, layouts, voice and rules, plus a studio that renders the templates to exact-size PNGs.
---

# Meira Cosmetics: social design system

Every piece of social content for Meira follows this file. Do not invent new colours, fonts or styles; if something is missing, extend the system in the same spirit and add it here.

The brand is the same as the website https://mebymeira.co.il (repo `gabi308-git/Meira-Cosmetics`). If the site's `styles.css` and this file disagree, the site wins: update this file.

A browsable copy of this system (tokens, brand book, cover) lives on claude.ai as the "Meira Cosmetics" design system: https://claude.ai/artifact/UJS5RTY6T6n6MiSLLLYTmL (slug `dd15d778-f0ba-4c2c-a6fc-692f9a6ad7db`). When you change colours, fonts or rules here, update it too.

## 1. Brand in one line
A boutique facial-treatment clinic in Herzliya. Calm, warm, professional, personal. Meira Salem, cosmetician, social worker (עו״ס) and aromatherapist. Tagline: **"קשובה לעור שלך."** Logo lockup: **ME / SKIN AND SOUL CARE**.

Feel: natural light, wood, plants, ceramics, lots of air. Restrained and clean, never glossy, loud or "salon sale" looking.

## 2. Colour tokens

| Token | HEX | Use |
|---|---|---|
| paper | `#FCFBF8` | Main background, warm white |
| cream | `#F5F1EA` | Ivory background, cards |
| sand | `#ECE9DF` | Sage-beige background, second surface |
| sage-light | `#E4E5D7` | Pale sage panels, chips |
| sage | `#A9AE95` | Decorative only (sprig, lines), never for text |
| sage-dark | `#616650` | Labels and kickers, small accent text (passes contrast on light) |
| greige | `#B4AEA4` | Thin lines, dividers |
| walnut | `#7A5A43` | Accent, highlights, numbers |
| walnut-dark | `#5E4433` | Accent text on light |
| ink | `#2E2C27` | Main text, dark backgrounds, buttons |
| muted | `#5B5850` | Body text on light |
| champagne | `#D6C4A0` | Fine details on ink (gift card frame, kicker) |
| ink-text | `#F2EEE6` | Text on ink |

Themes: **paper** (default), **sand**, **ink** (dark, premium; for gift card, CTA and end slides).
Never: pure black `#000`, pure white text on photos without a shade, neon or bright pink, blue, gradients in loud colours. Use at most one accent (walnut) per slide.

## 3. Typography
- **Heebo**, 500 or 700: Hebrew headlines.
- **Assistant**, 400 or 600: Hebrew body, captions on graphics, buttons.
- **Montserrat**, 300 or 400, wide letter spacing, uppercase: the logo and English kickers only (`GIFT CARD`, `SKIN AND SOUL CARE`, `ME`).

Scale for 1080px-wide canvases: headline 84–110px, subhead 44–52px, body 38–42px, label/kicker 28–30px (bold, sage-dark), small 26px. Line height: headlines 1.15, body 1.5. Hebrew is RTL and right-aligned. Keep each headline to 2–3 lines and body to 4–5 lines per slide.

## 4. Formats and safe zones

| Format | Size | Notes |
|---|---|---|
| post | 1080×1350 (4:5) | Default for feed posts and carousels. The profile grid crops to 3:4, so keep text 60px from top and bottom |
| square | 1080×1080 | Only when asked |
| story | 1080×1920 (9:16) | Stories and Reels covers. Keep text out of the top 250px and bottom 340px. For a Reels cover, keep the key text inside the central 1080×1350 too |
| gbp | 1200×900 (4:3) | Google Business Profile post image. Keep key text away from the edges; Google may crop slightly |

Margins: 96px on the sides (post/square), 110px on story. Carousels: 3–8 slides, slide 1 hooks, the last slide is the CTA. A small page counter (`2/6`) sits bottom-left.

## 5. Components
- **Label (kicker):** short Hebrew label above a headline, Assistant 700, sage-dark, for example "טיפ מקצועי", "טיפולים", "לפני ואחרי".
- **Headline:** Heebo, ink. One idea only.
- **Body:** Assistant, muted.
- **Number:** big walnut number (`01`) for tip lists.
- **CTA pill:** ink background, ink-text, Assistant 700, rounded. Default text "לתיאום בוואטסאפ". The line under it is "054-307-0902 · הרצליה".
- **Logo:** "ME" (Montserrat 300, tracking 0.22em) with "SKIN AND SOUL CARE" under it (Montserrat 400, tracking 0.4em). Put it small at the top or bottom centre, never stretched or recoloured outside ink, ink-text or champagne.
- **Sprig:** thin line-art leaf branch (the `sprig` path in `studio/studio.js`). Decorative, sage or champagne at 25–35% opacity, at the corner of a slide.
- **Photo:** full-bleed or top 58%, with object-fit cover and a soft dark gradient under any text on it. Real photos of Meira and the clinic always come before AI images.

## 6. Voice and copy
- Hebrew, warm, professional, short sentences. Meira speaks in first person ("אני", "קצת עליי", "בקליניקה שלי").
- In RTL text on graphics, wrap Latin runs that start or end with symbols (@handles, URLs) in Unicode isolates `\u2066…\u2069`, or they render reversed (`me_by_meira@`).
- Address the audience in **plural or neutral** forms (בוחרים, מקבלים, מוזמנים), not singular feminine ("את", "תבחרי"). The site was changed to plural on purpose.
- Lead with expertise and care: diagnosis first, a personal plan, close follow-up to the result.
- Emoji: none on graphics. In captions at most 1–2, soft (🤍 🌿 ✨).
- Every caption ends with a clear next step: "לתיאום פגישת ייעוץ: קישור בביו / וואטסאפ 054-307-0902".
- Hashtags: 5–10, mix of local and topic: #קוסמטיקאיתבהרצליה #טיפוליפנים #הרצליה #פיגמנטציה #אנטיאייג׳ינג #שיקוםעור #IPL #טיפוחהעור #קליניקהבוטיק #mebymeira.

Treatments (use these names): פיגמנטציה · אנטי-אייג׳ינג · שיקום עור ואקנה · IPL · ארומתרפיה · מומלצים לבית.
Contact: WhatsApp https://wa.link/dj3btv · 054-307-0902 · Instagram @me_by_meira · site mebymeira.co.il · Herzliya.

## 7. Rules (must keep)
- **Consent:** never put a client's face in content without her written consent. Ask the user to confirm consent when a client is identifiable.
- **No invented content:** never write testimonials, reviews, results, prices or before/after claims that the user did not supply. Leave a clear placeholder instead.
- No medical promises ("מעלים לגמרי", "תוצאה מובטחת"). Say "משפר", "מסייע", "לפי אבחון אישי".
- Don't take photos or videos from Instagram yourself; use files the user provides or the site's `images/` folder.
- AI-generated faces are allowed only as illustrations and must look like varied, real, typical Israeli women of the right age for the treatment.

## 8. Rendering images with the studio
The `studio/` folder renders the layouts on a canvas at exact size and saves PNGs.

1. Start the server (Perl, no install needed). The `--media` folder is where the photos are, for example the site's `images` folder:
   ```bash
   perl "<skill dir>/studio/serve.pl" --port 8130 --media "<repo>/images" --out "<output folder>"
   ```
   Run it in the background. Output defaults to `studio/out/`.
2. Open `http://localhost:8130/` in the built-in browser (preview_start with `url`).
3. Put a spec in the textarea (or call `window.renderSpec(spec)` from javascript_tool), press **Render**, check the previews, then **Save all** (writes PNGs to the output folder) or download them one by one.

Spec format:
```json
{
  "name": "pigmentation-tips",
  "format": "post",
  "theme": "paper",
  "slides": [
    { "layout": "cover", "photo": "/media/treatments/pigmentation.jpg", "label": "טיפ מקצועי", "title": "3 דברים שחשוב לדעת על פיגמנטציה" },
    { "layout": "tip", "num": "01", "title": "הגנה מהשמש כל יום", "body": "גם בחורף וגם בבית. זה הבסיס לכל טיפול." },
    { "layout": "treatment", "photo": "/media/treatments/ipl.jpg", "label": "טיפולים", "title": "IPL", "body": "טיפול באור לאיחוד גוון העור." },
    { "layout": "quote", "text": "<only a real quote the user supplied>", "name": "<name>" },
    { "layout": "statement", "label": "קצת עליי", "title": "קשובה לעור שלך." },
    { "layout": "cta", "title": "רוצים להתחיל?", "body": "פגישת ייעוץ ואבחון עור אישי", "button": "לתיאום בוואטסאפ" }
  ]
}
```
Layouts: `cover` (full photo and headline), `tip` (number, headline, body), `treatment` (photo top, text below), `quote`, `statement` (big centred line), `cta` (ink end slide). Any slide can override `theme`. `format`: `post`, `square`, `story`, `gbp`.

When finished, show the PNGs to the user and give the caption and hashtags as text next to them.
