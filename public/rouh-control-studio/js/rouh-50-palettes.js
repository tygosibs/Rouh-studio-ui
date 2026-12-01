/* ==========================================================================
   Rouh Control Studio — 50 Curated 5-Color Palettes & Dynamic Applicator
   Order inside colors: [bgMain, bgSecondary, accentSecondary, accentPrimary, textPrimary]
   ========================================================================== */

(function (global) {
  const ROUH_50_PALETTES = [
    { id: "p01", name: "Warm Terracotta", colors: ["#FAF6F0", "#F0E6D8", "#E09F67", "#B85042", "#2C221E"] },
    { id: "p02", name: "Mediterranean Sea", colors: ["#F4F9F9", "#E3F0F2", "#76C7C0", "#1D5B79", "#132A3A"] },
    { id: "p03", name: "Royal Desert Gold", colors: ["#FBF9F5", "#F2ECE1", "#D4AF37", "#8C6239", "#1F1A14"] },
    { id: "p04", name: "Olive & Linen", colors: ["#F7F8F3", "#EAECE2", "#A3B18A", "#588157", "#243022"] },
    { id: "p05", name: "Midnight Velvet", colors: ["#121212", "#1E1E1E", "#BB86FC", "#03DAC6", "#F5F5F5"] },
    { id: "p06", name: "Soft Blush & Clay", colors: ["#FDF8F7", "#F6EAE8", "#E5989B", "#B5838D", "#3D2C2E"] },
    { id: "p07", name: "Nordic Slate", colors: ["#F8FAFC", "#E2E8F0", "#94A3B8", "#334155", "#0F172A"] },
    { id: "p08", name: "Saffron & Indigo", colors: ["#FAF8F5", "#EFECE6", "#F4A261", "#264653", "#1D2D35"] },
    { id: "p09", name: "Botanical Mist", colors: ["#F2F7F4", "#E1ECE6", "#74C69D", "#2D6A4F", "#1B3B2B"] },
    { id: "p10", name: "Espresso & Cream", colors: ["#F9F5F0", "#EDE4D8", "#B08968", "#7F5539", "#3B281E"] },
    { id: "p11", name: "Kyoto Matcha", colors: ["#F6F7F2", "#E8EBDF", "#95A78D", "#4F6D4A", "#232E21"] },
    { id: "p12", name: "Coral Reef", colors: ["#FFF9F8", "#FCECE9", "#FF8FA3", "#E05A47", "#381D1A"] },
    { id: "p13", name: "Obsidian & Copper", colors: ["#141210", "#211D1A", "#E09F5A", "#C86D3B", "#F5EFE6"] },
    { id: "p14", name: "Provence Lavender", colors: ["#F9F7FB", "#EFEBF5", "#B8A9C9", "#6247AA", "#261C42"] },
    { id: "p15", name: "Canyon Sunset", colors: ["#FCF6F2", "#F5E6DC", "#F28482", "#C8553D", "#331C17"] },
    { id: "p16", name: "Arctic Ice", colors: ["#F5FAFD", "#E4F1F8", "#64B5F6", "#1976D2", "#0D2B45"] },
    { id: "p17", name: "Amber & Charcoal", colors: ["#1A1A1A", "#262626", "#FBBF24", "#D97706", "#FAFAFA"] },
    { id: "p18", name: "Rosewood Gallery", colors: ["#FAF5F6", "#F0E4E6", "#C97C86", "#8A3B46", "#2E1518"] },
    { id: "p19", name: "Sandstone Minimal", colors: ["#F7F5F2", "#EBE7E0", "#C2B8A3", "#7D7463", "#2B2823"] },
    { id: "p20", name: "Emerald Palace", colors: ["#0D1F1A", "#153028", "#D4AF37", "#10B981", "#ECFDF5"] },
    { id: "p21", name: "Aegean Blue", colors: ["#F4F8FB", "#E3EEF6", "#5C9EAD", "#2B59C3", "#15294B"] },
    { id: "p22", name: "Ochre & Umber", colors: ["#FBF8F1", "#F2EAD9", "#DDA15E", "#BC6C25", "#283618"] },
    { id: "p23", name: "Plum & Pearl", colors: ["#FAF7F9", "#F0E8EE", "#B56576", "#6D597A", "#2B2130"] },
    { id: "p24", name: "Turquoise Oasis", colors: ["#F2FAFA", "#E0F2F2", "#48CAE4", "#0096C7", "#023E8A"] },
    { id: "p25", name: "Monochrome Ink", colors: ["#FFFFFF", "#F4F4F5", "#A1A1AA", "#18181B", "#09090B"] },
    { id: "p26", name: "Marrakech Spice", colors: ["#FDF7F2", "#F7E9DE", "#E76F51", "#9B2226", "#370617"] },
    { id: "p27", name: "Sage & Eucalyptus", colors: ["#F4F7F5", "#E4ECE7", "#84A98C", "#52796F", "#2F3E46"] },
    { id: "p28", name: "Deep Sapphire", colors: ["#0B132B", "#1C2541", "#5BC0BE", "#3A506B", "#F0F4F8"] },
    { id: "p29", name: "Honey & Beeswax", colors: ["#FFFDF7", "#FAF3E0", "#F4D35E", "#EE964B", "#2B2118"] },
    { id: "p30", name: "Teal & Rust", colors: ["#F7F9F9", "#E8EFEF", "#E07A5F", "#3D405B", "#1D1E2C"] },
    { id: "p31", name: "Charcoal & Mint", colors: ["#181C1B", "#222826", "#6EE7B7", "#10B981", "#F3F4F6"] },
    { id: "p32", name: "Vintage Sepia", colors: ["#F6F1E9", "#E8DFD1", "#B09B71", "#705C3D", "#2E2518"] },
    { id: "p33", name: "Peacock Feather", colors: ["#F2F8F9", "#E1EFF2", "#2A9D8F", "#264653", "#14262E"] },
    { id: "p34", name: "Burgundy & Gold", colors: ["#1C0E13", "#2B161E", "#E2B49A", "#9E1B32", "#FDF2F4"] },
    { id: "p35", name: "Alabaster & Bronze", colors: ["#FAF8F5", "#EFECE6", "#A98467", "#6C584C", "#2B231D"] },
    { id: "p36", name: "Spring Blossom", colors: ["#FFF9FB", "#FCEEF3", "#F4ACB7", "#D8576C", "#3D1C22"] },
    { id: "p37", name: "Fjord Blue", colors: ["#F3F7FA", "#E2ECF2", "#6C91BF", "#2E5077", "#162638"] },
    { id: "p38", name: "Cinnamon & Sugar", colors: ["#FBF7F4", "#F2E6DF", "#D4A373", "#9C6644", "#362216"] },
    { id: "p39", name: "Neon Cyber Gallery", colors: ["#0D0D12", "#16161F", "#00F5D4", "#F15BB5", "#FFFFFF"] },
    { id: "p40", name: "Tuscan Vineyard", colors: ["#F9F6F7", "#EFE8EA", "#A44A3F", "#582F0E", "#241306"] },
    { id: "p41", name: "Misty Morning", colors: ["#F6F8F9", "#E9EEF0", "#90A4AE", "#455A64", "#1C2529"] },
    { id: "p42", name: "Paprika & Cream", colors: ["#FCF9F5", "#F5EDE1", "#E26D5C", "#723D46", "#2B171A"] },
    { id: "p43", name: "Jade & Ivory", colors: ["#F7FAF8", "#E8F2EC", "#52B788", "#1B4332", "#0F261C"] },
    { id: "p44", name: "Royal Amethyst", colors: ["#16111D", "#221A2E", "#C77DFF", "#7B2CBF", "#F8F5FC"] },
    { id: "p45", name: "Sunbaked Brick", colors: ["#FAF5F2", "#F0E3DC", "#D66853", "#7D4E57", "#211522"] },
    { id: "p46", name: "Coastal Driftwood", colors: ["#F7F6F2", "#EBE8E0", "#A5A58D", "#6B705C", "#282A22"] },
    { id: "p47", name: "Cobalt & Canary", colors: ["#F5F8FF", "#E6EEFF", "#FACC15", "#1D4ED8", "#111827"] },
    { id: "p48", name: "Velvet Night", colors: ["#101014", "#1A1A22", "#818CF8", "#4F46E5", "#F9FAFB"] },
    { id: "p49", name: "Fig & Honey", colors: ["#FAF6F8", "#F0E6EB", "#E0A96D", "#5E304B", "#26131E"] },
    { id: "p50", name: "Pure Minimalist", colors: ["#FFFFFF", "#F9FAFB", "#9CA3AF", "#111827", "#000000"] }
  ];

  function applyRouhPalette(paletteId) {
    const palette = ROUH_50_PALETTES.find((p) => p.id === paletteId);
    if (!palette) return null;

    const root = document.documentElement;
    root.removeAttribute("data-theme");
    root.style.setProperty("--bg-main", palette.colors[0]);
    root.style.setProperty("--bg-secondary", palette.colors[1]);
    root.style.setProperty("--bg-card", palette.colors[0] === "#FFFFFF" ? "#FFFFFF" : palette.colors[1]);
    root.style.setProperty("--accent-secondary", palette.colors[2]);
    root.style.setProperty("--accent-primary", palette.colors[3]);
    root.style.setProperty("--text-primary", palette.colors[4]);
    root.style.setProperty("--text-secondary", palette.colors[4] + "B3");
    root.style.setProperty("--border-color", palette.colors[4] + "26");
    return palette;
  }

  global.ROUH_50_PALETTES = ROUH_50_PALETTES;
  global.applyRouhPalette = applyRouhPalette;
})(typeof window !== "undefined" ? window : globalThis);
