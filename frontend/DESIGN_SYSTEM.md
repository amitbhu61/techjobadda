# Techcareeradda Professional Design System

## Overview
This document defines the unified design system for the Techcareeradda application, ensuring consistency and professional appearance across all pages and components.

---

## Color Palette

### Primary Brand Colors
- **Primary Color**: `#4f46e5` (Indigo)
  - Use for: Main CTAs, navigation active states, primary buttons
  - Tailwind: `cl-primary-600`
  
- **Primary Dark**: `#3730a3` (Deep Indigo)
  - Use for: Hover states, darker emphasis
  - Tailwind: `cl-primary-800`

### Accent Colors
- **Accent Color**: `#7c3aed` (Purple)
  - Use for: Secondary CTAs, highlights, special features
  - Tailwind: `cl-accent-600`
  
- **Accent Dark**: `#6d28d9` (Deep Purple)
  - Use for: Hover states on accent elements
  - Tailwind: `cl-accent-700`

### Neutral Palette
- **Neutral-50** `#f9fafb` - Very light backgrounds
- **Neutral-100** `#f3f4f6` - Light backgrounds
- **Neutral-200** `#e5e7eb` - Borders, dividers
- **Neutral-400** `#9ca3af` - Secondary text
- **Neutral-600** `#4b5563` - Body text
- **Neutral-700** `#374151` - Heading text
- **Neutral-800** `#1f2937` - Dark text
- **Neutral-900** `#111827` - Darkest text

### Semantic Colors
- **Success**: `#10b981` (Green)
- **Warning**: `#f59e0b` (Amber)
- **Error**: `#ef4444` (Red)

---

## Typography

### Font Family
- **Primary Font**: Inter
- **Display Font**: Sora (for larger headings)

### Font Weights & Sizes

**Headings**
- H1: 2.25rem (36px) - Font Bold (700)
- H2: 1.875rem (30px) - Font Bold (700)
- H3: 1.5rem (24px) - Font Bold (700)
- H4: 1.25rem (20px) - Font Semibold (600)
- H5: 1.125rem (18px) - Font Semibold (600)
- H6: 1rem (16px) - Font Semibold (600)

**Body Text**
- Large: 1.125rem (18px) - Regular (400)
- Body: 1rem (16px) - Regular (400)
- Small: 0.875rem (14px) - Regular (400)
- Extra Small: 0.75rem (12px) - Regular (400)

**Emphasis**
- Semibold for medium emphasis
- Bold for strong emphasis

---

## Buttons

### Primary Button
```css
Background: Linear gradient from Primary (600) to Accent (600)
Text Color: White
Padding: px-6 py-3
Border Radius: lg (8px)
Shadow: cl-md
Hover: shadow-cl-lg + scale-105
Font Weight: Semibold
```
Use for: Main calls-to-action, form submissions

### Secondary Button
```css
Background: White
Text Color: Primary (600)
Border: 2px Primary (300)
Padding: px-6 py-3
Border Radius: lg (8px)
Shadow: cl-sm
Hover: bg-Primary (50) + border-Primary (400) + shadow-cl-md
Font Weight: Semibold
```
Use for: Alternative actions, less important CTAs

### Ghost Button
```css
Background: Transparent
Text Color: Primary (600)
Padding: px-6 py-3
Border Radius: lg (8px)
Hover: bg-Primary (50)
Font Weight: Semibold
```
Use for: Links, tertiary actions

---

## Cards

### Standard Card
```css
Background: White
Border: 1px Neutral-100
Border Radius: xl (12px)
Padding: 1.5rem (24px)
Shadow: cl-sm
Hover: shadow-cl-md + transition-all
```

### Gradient Card
```css
Background: Linear gradient from Primary to Accent
Text Color: White
Border Radius: xl (12px)
Padding: 2rem (32px)
Shadow: cl-md
```

---

## Shadows

- **Shadow SM**: `0 1px 3px rgba(79, 70, 229, 0.1)`
- **Shadow MD**: `0 4px 12px rgba(79, 70, 229, 0.12)`
- **Shadow LG**: `0 12px 30px rgba(79, 70, 229, 0.15)`

---

## Border Radius

- **sm**: 4px
- **md**: 6px
- **lg**: 8px
- **xl**: 12px
- **2xl**: 16px
- **full**: 9999px (circles)

---

## Navigation Styling

### Header
- Background: White with backdrop blur
- Border: 1px Neutral-200
- Shadow: cl-sm
- Active Item: Primary (600) text + Primary (50) background
- Inactive Item: Neutral (600) text + hover to Primary

### Mobile Menu
- Consistent with desktop navigation
- Icon + text labels
- Smooth collapse/expand animations

---

## Page Layouts

### Hero Sections
- Gradient background: Primary to Accent
- Full width container
- Centered content
- Large typography
- CTA buttons in primary style

### Content Sections
- Max-width: 80rem (1280px)
- Padding: 2rem (md) to 4rem (lg)
- Background: Neutral-50 or White
- Use cards for grouped content

### Footer
- Background: Gradient from Neutral-900 to Neutral-800
- Text: White/Light Gray
- Links: Interactive with hover effects
- Social icons: Hover to Primary colors

---

## Form Elements

### Input Fields
- Border: 1px Neutral-200
- Padding: px-4 py-2.5
- Border Radius: lg (8px)
- Focus: Ring-2 Primary-500 + border-transparent
- Background: White
- Font Weight: Regular (400)

### Labels
- Font Size: 0.875rem (14px)
- Font Weight: Semibold (600)
- Color: Neutral-700

---

## Components

### Badges
- Background: Primary-100
- Text: Primary-700
- Padding: px-3 py-1
- Border Radius: full
- Font Weight: Medium

### Tooltips
- Background: Neutral-900
- Text: White
- Padding: px-3 py-2
- Border Radius: md
- Font Size: 0.875rem

### Alerts
- Success: Green border/background with Green text
- Warning: Amber border/background with Amber text
- Error: Red border/background with Red text
- Info: Primary border/background with Primary text

---

## Spacing System

Based on 0.25rem (4px) units:
- 0: 0
- 1: 0.25rem
- 2: 0.5rem
- 3: 0.75rem
- 4: 1rem
- 6: 1.5rem
- 8: 2rem
- 12: 3rem
- 16: 4rem
- 20: 5rem
- 24: 6rem

---

## Animations

### Fade In
Duration: 0.6s
Easing: ease-out
From: opacity 0
To: opacity 1

### Slide Up
Duration: 0.8s
Easing: ease-out
From: translate(0, 20px) + opacity 0
To: translate(0, 0) + opacity 1

### Scale In
Duration: 0.5s
Easing: ease-out
From: scale(0.95) + opacity 0
To: scale(1) + opacity 1

### Pulse
Duration: 2s
Loop: infinite
Effect: Opacity 1 → 0.5 → 1

---

## Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet (sm)**: 640px - 767px
- **Laptop (md)**: 768px - 1023px
- **Desktop (lg)**: 1024px+

---

## Accessibility

1. **Color Contrast**
   - Text on backgrounds must have 4.5:1 contrast ratio (WCAG AA)
   - Large text (18px+) must have 3:1 ratio

2. **Focus States**
   - Always provide visible focus indicators
   - Use outline or ring classes

3. **Icons**
   - Pair icons with text labels when possible
   - Use aria-labels for icon-only buttons

4. **Form Accessibility**
   - Always associate labels with inputs
   - Use proper ARIA attributes
   - Indicate required fields clearly

---

## Implementation Examples

### Primary CTA Button
```tsx
<button className="px-6 py-3 bg-gradient-cl text-white font-semibold rounded-lg shadow-cl-md hover:shadow-cl-lg transition-all duration-300 hover:scale-105">
  Get Started
</button>
```

### Page Hero Section
```tsx
<section className="relative bg-gradient-cl text-white overflow-hidden">
  <div className="max-w-7xl mx-auto px-4 lg:px-6 py-20 text-center">
    <h1 className="text-4xl font-bold mb-4">Your Heading</h1>
    <p className="text-xl mb-8 opacity-90">Your description</p>
    <button className="px-6 py-3 bg-white text-cl-primary-600 font-semibold rounded-lg hover:shadow-cl-lg">
      Learn More
    </button>
  </div>
</section>
```

### Standard Card
```tsx
<div className="card-cl">
  <h3 className="text-xl font-bold text-cl-neutral-900 mb-3">Title</h3>
  <p className="text-cl-neutral-600">Content</p>
</div>
```

---

## Pages Applied

- ✅ Header & Navigation
- ✅ Footer
- ⏳ Home Page
- ⏳ Jobs Page
- ⏳ Resume Builder
- ⏳ Tools Page
- ⏳ About Page
- ⏳ Contact Page
- ⏳ Login/Register Pages
- ⏳ User Profile Page
- ⏳ Referral Jobs Page
- ⏳ Chat Widget

---

## Maintenance Notes

- Always use `cl-*` prefixed Tailwind classes for Techcareeradda brand colors
- Never mix gradient colors - stick to Primary + Accent gradient
- Maintain consistent shadow depths throughout
- Test all components on mobile, tablet, and desktop views
- Ensure WCAG AA accessibility compliance for all components
