# 🎨 Rouh Control Studio | استوديو روح التحكم

**Rouh Control Studio** is an open-source, lightweight, and modular storefront & landing page customization engine built specifically for **Egyptian & Arab artisans, independent artists, and handmade craft marketplaces**.

It acts as a non-intrusive visual layer on top of any existing e-commerce backend, empowering vendors to customize their storefront's layout, color identity, and bilingual typography in real time via a floating drawer UI—without touching core backend logic.

---

## ✨ Key Features

- **85+ Curated Color Identities:**
  - **35 Full Contrast-Balanced Themes:** Includes Egyptian heritage themes (*Aswan Clay, Nubian Soul, Fatimid Midnight, Siwa Salt*) alongside global styles (*Luxury, Cyberpunk, Retro, Forest, Synthwave, Nord, Dracula, and more*).
  - **50 Handpicked 5-Color Palettes:** Instant dynamic palette switcher (*Warm Terracotta, Mediterranean Sea, Royal Desert Gold, Kyoto Matcha, Obsidian & Copper, etc.*) with live search and custom accent color picker.
- **Bilingual Typography Engine (Arabic & English):**
  - **14 Paired Google Fonts** (7 Arabic + 7 English) with automatic `RTL` / `LTR` direction switching.
  - **5 Ready-to-Use Typographic Personalities:** *Heritage, Luxury, Modern, Handmade, and Artistic*.
- **4 Distinct Storefront Layouts:**
  - `Grid` — Classic responsive e-commerce product grid.
  - `Masonry` — Dynamic art gallery cascading columns.
  - `Editorial` — Luxury magazine storytelling lookbook.
  - `Bento` — Modern asymmetric showcase grid.
- **Floating Control Drawer UI:**
  - Isolated (Scoped CSS) slide-in customizer panel with live preview, border-radius & spacing sliders, and instant reset.
- **Zero-Risk JSON State Export:**
  - Compiles all vendor visual customizations into a single lightweight JSON payload ready to be saved in any SQL/NoSQL database column.

---

## 🚀 Quick Start & Integration

### 1. Include Bilingual Google Fonts in `<head>`
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;600;700&family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;700&family=Caveat:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,400&family=DM+Sans:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=Lemonada:wght@400;600;700&family=Playfair+Display:ital,wght@0,500;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Readex+Pro:wght@300;400;600;700&family=Syne:wght@500;700&display=swap" rel="stylesheet">
```

### 2. Link Core Styles & Engine Scripts
```html
<!-- Stylesheets -->
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-35-themes.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-typography.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-layouts.css">
<link rel="stylesheet" href="/rouh-control-studio/css/rouh-drawer.css">

<!-- Core Engine & 50 Palettes -->
<script src="/rouh-control-studio/js/rouh-50-palettes.js"></script>
<script src="/rouh-control-studio/js/rouh-studio.js"></script>
```

### 3. Load & Export Vendor Settings (Database Integration)
```javascript
// 1. Load saved vendor configuration from your backend API when a customer visits the store
const savedVendorConfig = '{"theme":"fatimid-dark","typography":"luxury","layout":"editorial","borderRadius":"12px","lang":"ar"}';
RouhControlStudio.loadFromDatabase(savedVendorConfig);

// 2. Export updated settings as JSON when the artisan clicks "Save" in the drawer
const jsonToSave = RouhControlStudio.saveToDatabase();
// Send `jsonToSave` to your existing backend API (PHP, Node.js, Laravel, etc.)
```

---

## 📂 Repository Structure

```text
rouh-control-studio/
├── css/
│   ├── rouh-35-themes.css     # 35 complete contrast-balanced color themes
│   ├── rouh-typography.css    # 14 Arabic & English font pairings + RTL/LTR rules
│   ├── rouh-layouts.css       # Grid, Masonry, Editorial, and Bento layouts
│   └── rouh-drawer.css        # Scoped styles for the floating control studio UI
├── js/
│   ├── rouh-50-palettes.js    # 50 curated 5-color palettes & dynamic applicator
│   └── rouh-studio.js         # Core state manager, UI controller & JSON exporter
├── src/                       # Interactive React + TypeScript Studio Application
├── index.html                 # Live interactive demo & control studio preview
└── README.md
```

---

## 🛠️ Tech Stack & Compatibility

- **Vanilla HTML5, CSS3 (CSS Custom Properties), and ES6+ JavaScript** — zero framework lock-in.
- Compatible with **React, Next.js, Vue, Laravel, PHP, WordPress, and static sites**.
- Full **RTL (Arabic)** and **LTR (English)** support out of the box.

---

## 🤝 Contributing & License

Built with pride in Egypt 🇪🇬 to empower local artisans, crafters, and independent artists with world-class digital storefronts.  
Licensed under the **MIT License** — free to use, modify, and integrate into commercial and open-source projects.
