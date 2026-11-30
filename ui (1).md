# UI Specification --- Home & Interiors Discovery Landing Page

## 1. Project Objective

Create a polished, editorial-style landing page for an India-focused
home and interiors discovery platform. Use **https://hynt.co.in/** as
the visual and structural reference.

The page should communicate one clear promise: homeowners can discover
the right professionals, explore real homes for inspiration, and find
products for their home from one place.

This is a design and implementation brief, not a request to reuse HYNT's
logo, copy, proprietary assets, or exact brand identity. Build an
original brand skin while retaining the reference site's overall
experience and information hierarchy.

## 2. Design Direction

-   **Visual character:** premium, contemporary, warm, minimal,
    editorial.
-   **Industry cues:** architecture and interiors magazines, curated
    home portfolios, premium property brands.
-   **Layout:** spacious sections, strong typographic hierarchy,
    generous whitespace, image-led storytelling.
-   **Tone:** confident, helpful, aspirational, not overly
    sales-oriented.
-   **Primary emphasis:** large headline, beautiful home imagery, clear
    discovery paths, and a simple requirement-submission CTA.
-   Avoid generic SaaS dashboard styling, excessive gradients, heavy
    shadows, dense text, and oversized rounded cards everywhere.

### Suggested design tokens

Treat these as a starting point and tune them to the chosen brand
identity.

  Token             Suggested value   Usage
  ----------------- ----------------- ----------------------------------
  Page background   `#FAF9F6`         Warm off-white canvas
  Primary text      `#171717`         Headlines and body text
  Secondary text    `#77736D`         Supporting copy
  Surface           `#FFFFFF`         Cards and navigation
  Subtle surface    `#F1EFEA`         Alternate sections
  Border            `#E8E5DF`         Dividers and card outlines
  Accent            `#B78A62`         Small highlights and primary CTA
  Accent dark       `#8D6748`         Hover and active states

Use the accent sparingly. The photography and typography should provide
most of the visual impact.

### Typography

-   Use a refined sans-serif family such as **Inter**, **Manrope**, or
    **DM Sans** for interface and body text.
-   Optionally pair it with **DM Serif Display** or **Playfair Display**
    for selected editorial headings.
-   Hero heading: bold or semibold, tight line-height, responsive clamp
    sizing.
-   Body copy: 15--17px desktop, 14--16px mobile, comfortable
    line-height.
-   Use letter spacing only for small uppercase labels and section
    eyebrows.

## 3. Page Structure

Build the landing page in this order:

1.  Header / navigation
2.  Hero --- primary value proposition
3.  Trust and activity metrics
4.  Requirement submission prompt
5.  How it works
6.  Discovery feed --- professionals, inspiration, products
7.  Homeowner and professional audience pathways
8.  Final CTA
9.  Footer

The page should feel like one continuous editorial experience. Keep
section transitions subtle and consistent.

## 4. Header / Navigation

### Desktop

-   White or warm off-white background.
-   Logo on the left.
-   Navigation links near the centre or right:
    -   Home
    -   Professionals
    -   Inspiration
    -   Products
    -   How it works
-   Right-side actions:
    -   Log in (text link)
    -   **Get Started** (filled accent button)
-   Header height approximately 76--88px.
-   Keep the header clean, with a subtle bottom border or very light
    shadow.
-   Sticky header is optional; if used, reduce its height slightly after
    scroll.

### Mobile

-   Logo on the left.
-   Compact menu icon on the right.
-   Primary CTA may be placed inside the opened menu or as a compact
    button beside the menu.
-   Use a full-height or dropdown navigation panel with clear tap
    targets.

## 5. Hero Section

### Goal

Immediately explain what the platform does and provide a clear next
action.

### Layout

-   Large, spacious first viewport.
-   Desktop: two-column composition or centred editorial composition
    with a strong image collage.
-   Mobile: stacked layout with heading, description, CTA, then imagery.
-   Use high-quality interior photography: a bright, thoughtfully styled
    living room or a curated collage of real home spaces.
-   The hero image should feel authentic and premium, not like generic
    corporate stock photography.

### Content direction

Eyebrow: `INDIA'S HOME & INTERIORS DISCOVERY PLATFORM`

Headline:
`Planning your home? Find the right people, ideas and products.`

Supporting copy:
`Share what you need, explore inspiring real homes, discover products and connect with professionals — all in one place.`

Primary CTA: `Tell us what you need`

Secondary CTA: `Explore inspiration`

### Hero visual treatment

-   Use a wide interior photograph with a carefully cropped focal point.
-   If using a collage, combine 2--3 images with varied aspect ratios
    and clean spacing.
-   Optional small floating labels over imagery:
    -   Find professionals
    -   Explore real homes
    -   Discover products
-   Floating labels should remain subtle and must not obscure the
    photograph.
-   Add a restrained entrance animation (fade/translate) only; do not
    delay access to the CTA.

## 6. Trust / Activity Metrics

Place a slim proof strip immediately below the hero.

Example metrics (use only verified, current platform data in
production): - `50+` Professionals active daily - `100+` New products -
`200+` New home inspirations

Design: - Three or four evenly spaced metrics. - Large number, small
descriptive label. - Thin vertical separators on desktop; stacked or
two-column layout on mobile. - Do not fabricate numbers. If verified
figures are unavailable, replace this section with factual benefit
statements.

## 7. Requirement Submission Section

### Purpose

Give homeowners a fast, low-friction way to describe their project.

### Visual design

-   Contrasting warm neutral surface or a dark charcoal panel.
-   Short heading, one-line explanation, and a prominent CTA.
-   Optional mini form preview with fields such as:
    -   What are you looking for?
    -   City
    -   Approximate budget
    -   Project timeline
-   Keep the landing-page form short. The full multi-step requirement
    flow can open after clicking the CTA.

Suggested copy: **Tell us what you need. We'll help you find where to
start.**

`Share your location, budget and preferences in about a minute.`

CTA: `Post your requirement`

The form should have clear labels, validation, loading state, success
confirmation, and an accessible error state.

## 8. How It Works

### Section heading

Eyebrow: `A SIMPLE WAY TO GET STARTED`

Heading: `Finding the right professionals, made effortless.`

Supporting copy:
`From sharing your requirements to comparing portfolios and getting in touch, keep the process simple.`

### Three-step layout

**01 --- Post your requirement**\
Share your city, budget, style, project type and timeline.

**02 --- Explore portfolios and reviews**\
Browse relevant professionals, past projects, ratings and customer
feedback.

**03 --- Connect and move forward**\
Send an inquiry and continue the conversation through the available
contact options.

### UI

-   Three horizontal steps on desktop.
-   Vertical stacked steps on mobile.
-   Use large step numerals, short descriptions and optional supporting
    images/icons.
-   A subtle connector line can visually link the steps.
-   Keep all three steps equal in visual weight.

## 9. Discovery Section --- Professionals, Inspiration, Products

### Section heading

Eyebrow: `EXPLORE`

Heading: `Inspiration. Professionals. Products. All in one place.`

Supporting copy:
`Browse by what you need. Explore spaces, discover experts and find products that help bring your ideas to life.`

### Category switcher

Use three prominent tabs or segmented controls: - Professionals -
Inspiration - Products

The active tab should have a clear underline, filled surface, or accent
indicator. Do not make the tabs look like unrelated CTA buttons.

### Professionals content

Show a horizontal or responsive grid of professional profile cards.

Each card may contain: - Large portfolio/project image - Professional or
studio name - Speciality (Interior Designer, Architect, etc.) - City -
Rating/review count, only when available - Short descriptor -
`View profile` link

### Inspiration content

Show an editorial image grid or masonry-style gallery of real home
projects.

Each tile may contain: - Project image - Room type (Living room,
Kitchen, Bedroom, etc.) - Design style - City or project label, where
relevant - Save/bookmark affordance, if supported

Prioritise imagery. Avoid placing long descriptions over photographs.

### Products content

Show product cards with: - Product image - Product name - Category -
Brand or seller - Price, only if available and current -
`Explore product` link

### Interaction

-   Tabs switch the visible content without navigating away, if the data
    is available on the landing page.
-   Cards link to their corresponding detail pages.
-   Add a clear `Explore all` link for each category.
-   On mobile, use a horizontally scrollable card rail or a two-column
    grid where image proportions remain readable.

## 10. Audience Pathways

Create a two-part section that addresses both sides of the marketplace.

### For homeowners

Heading: `Your home journey starts here.`

Copy:
`Find ideas, professionals and products for every stage of your home project.`

CTA: `Post a requirement`

Visual: warm, inviting residential interior image.

### For professionals and brands

Heading: `Build your presence. Reach the right customers.`

Copy:
`Showcase your work, list your business and help homeowners discover what you offer.`

CTA: `List your business`

Visual: designer workspace, material library, architecture studio or
professional portfolio image.

### Layout

-   Two large side-by-side panels on desktop.
-   Stacked panels on mobile.
-   Use distinct imagery but maintain the same typography, spacing and
    CTA system.
-   Make the audience label visible above each heading.

## 11. Final CTA

Use a strong, uncluttered closing section.

Suggested heading: `Your home journey starts here.`

Supporting copy:
`From the first idea to the right professional, take your next step with confidence.`

Primary CTA: `Post a requirement`

Secondary CTA: `I'm a professional`

The primary action should remain visually dominant.

## 12. Footer

### Layout

Use a spacious multi-column footer with:

**Brand column** - Logo - One-sentence platform description - Social
links

**For homeowners** - Post a requirement - Find professionals - Explore
inspiration - Discover products

**For professionals** - List your business - Professional resources -
Contact support

**Company** - About - Blog - Careers - Contact us

**Legal** - Privacy policy - Cookie policy - Terms of service - Takedown
policy

Bottom strip: - Copyright notice - Country/region, if applicable -
Made-in-India note, if appropriate

Use real destinations for every footer link. Do not leave dead `#` links
in production.

## 13. Imagery Guidelines

Photography is a core part of this experience.

Use: - Realistic, premium residential interiors - Natural daylight and
believable material textures - A mix of contemporary Indian homes and
globally familiar interior styles - Wide room shots for hero and
audience panels - Portrait or square crops for cards - Consistent colour
temperature and image treatment

Avoid: - Low-resolution images - Watermarked stock images - Repeating
the same image across multiple cards - Overly artificial CGI unless the
section is explicitly about 3D visualisation - Text-heavy images

Use optimised WebP/AVIF assets, responsive image sizes, descriptive alt
text and lazy loading below the fold. The hero image should be
prioritised for loading.

## 14. Responsive Behaviour

### Desktop --- 1200px and above

-   Full navigation.
-   Wide content container, approximately 1120--1280px.
-   Multi-column hero and card grids.
-   Three-step process in one row.
-   Two-column audience section.

### Tablet --- 768px to 1199px

-   Reduce horizontal padding.
-   Allow navigation to collapse when needed.
-   Use two-column card grids.
-   Stack hero content if the image becomes cramped.
-   Keep headings proportional.

### Mobile --- below 768px

-   Compact header and accessible menu.
-   Single-column hero.
-   Large readable CTA with minimum 44px touch target.
-   Metrics in a compact grid.
-   Vertical how-it-works steps.
-   Horizontally scrollable discovery cards where appropriate.
-   Audience panels stacked.
-   Footer columns collapsed into accordions or stacked groups.
-   No horizontal page overflow.

## 15. Motion and Micro-interactions

Keep motion restrained and purposeful.

-   Header: subtle background/border transition on scroll.
-   Buttons: colour and slight elevation transition on hover.
-   Cards: gentle image zoom or border change on hover.
-   Sections: small fade/translate reveal as they enter viewport.
-   Tabs: smooth active indicator transition.
-   Form: clear focus, validation, loading and success states.

Respect `prefers-reduced-motion`. Avoid parallax-heavy effects, constant
floating animations, scroll hijacking and long intro sequences.

## 16. Accessibility

-   Use semantic `header`, `nav`, `main`, `section` and `footer`
    landmarks.
-   Maintain logical heading order.
-   Provide visible keyboard focus states.
-   Ensure sufficient text/background contrast.
-   Give icon-only controls accessible labels.
-   Use descriptive alt text for meaningful imagery; decorative images
    should have empty alt text.
-   Ensure tabs and mobile navigation are keyboard accessible.
-   Associate form labels and error messages with their fields.
-   Do not communicate state through colour alone.

## 17. Performance and SEO

-   Optimise images and serve responsive variants.
-   Lazy-load below-the-fold images.
-   Avoid large animation libraries for simple transitions.
-   Minimise layout shift by setting image aspect ratios or dimensions.
-   Keep font loading efficient; use only required weights.
-   Add a unique page title and meta description.
-   Add Open Graph metadata.
-   Use relevant structured data only where the business and page
    content qualify.
-   Ensure important landing-page copy is rendered in crawlable HTML.

Suggested title:
`Discover Home Professionals, Interiors & Products | [Brand]`

Suggested description:
`Explore real home interiors, discover products and connect with interior designers, architects and home professionals across India.`

## 18. Functional Requirements

-   Logo navigates to homepage.
-   Header links scroll to sections or open their respective pages.
-   `Tell us what you need` and `Post a requirement` open the
    requirement flow.
-   `Explore inspiration` opens or scrolls to the inspiration feed.
-   Discovery tabs switch the correct content.
-   Professional, inspiration and product cards open the correct detail
    pages.
-   `List your business` opens the professional onboarding flow.
-   Login and signup actions work.
-   Mobile menu opens, closes and supports keyboard interaction.
-   Forms validate input and display success/error feedback.
-   All buttons and links must have real actions; do not use placeholder
    interactions.

## 19. Suggested Component Breakdown

-   `SiteHeader`
-   `MobileNavigation`
-   `HeroSection`
-   `HeroImageCollage`
-   `MetricsStrip`
-   `RequirementCTA`
-   `HowItWorks`
-   `DiscoverySection`
-   `DiscoveryTabs`
-   `ProfessionalCard`
-   `InspirationCard`
-   `ProductCard`
-   `AudiencePathways`
-   `FinalCTA`
-   `SiteFooter`

Build reusable cards and buttons so visual consistency is maintained
across sections.

## 20. Acceptance Checklist

-   [ ] The first viewport clearly communicates the platform's purpose.
-   [ ] The hero has a strong headline, supporting copy and visible
    primary CTA.
-   [ ] Premium home imagery is used consistently.
-   [ ] Metrics are backed by verified data or omitted.
-   [ ] Requirement submission is easy to find.
-   [ ] The three-step process is clear.
-   [ ] Professionals, inspiration and products are distinct discovery
    paths.
-   [ ] Homeowners and professionals have separate CTAs.
-   [ ] The page works at desktop, tablet and mobile widths.
-   [ ] All links, tabs, buttons and forms are functional.
-   [ ] Accessibility, SEO and performance basics are implemented.
-   [ ] The final result feels editorial, premium and image-led rather
    than like a generic SaaS template.

## 21. Implementation Note

Treat the live HYNT website as the reference for the overall
landing-page flow and positioning: a hero promising help finding home
professionals, a proof strip, requirement submission, a three-step
process, a combined professionals/inspiration/products discovery
section, audience-specific calls to action and a compact company footer.

The reference page is JavaScript-rendered, so exact visual measurements
and every interaction may not be observable from a text-only page
inspection. Use the live site in a browser for final visual comparison,
and use this document as the implementation blueprint.
