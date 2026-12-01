/* ==========================================================================
   Rouh Control Studio — Core State Manager & Database Integration Engine
   ========================================================================== */

(function (global) {
  const DEFAULT_STATE = {
    theme: "aswan-clay",
    paletteId: null,
    typography: "heritage",
    layout: "grid",
    motion: "smooth-up",
    tilt3D: true,
    shineEffect: true,
    smoothScroll: true,
    marqueeEnabled: false,
    marqueeText: "أهلاً بكم في معرضنا الفني — قطع يدوية صُنعت بشغف في مصر",
    borderRadius: "14px",
    gridGap: "24px",
    accentColor: null,
    showArtistStory: true,
    lang: "ar"
  };

  let state = { ...DEFAULT_STATE };

  function applyStateToDom(nextState) {
    const root = document.documentElement;
    state = { ...DEFAULT_STATE, ...nextState };

    if (state.paletteId && typeof global.applyRouhPalette === "function") {
      global.applyRouhPalette(state.paletteId);
    } else if (state.theme) {
      root.setAttribute("data-theme", state.theme);
      ["--bg-main", "--bg-secondary", "--bg-card", "--accent-secondary", "--accent-primary", "--text-primary", "--text-secondary", "--border-color"].forEach((prop) => {
        root.style.removeProperty(prop);
      });
    }

    if (state.accentColor) {
      root.style.setProperty("--accent-primary", state.accentColor);
    }

    if (state.typography) {
      root.setAttribute("data-typography", state.typography);
    }

    if (state.layout) {
      root.setAttribute("data-layout", state.layout);
    }

    root.setAttribute("data-motion", state.motion || "smooth-up");
    root.setAttribute("data-tilt", state.tilt3D ? "on" : "off");
    root.setAttribute("data-shine", state.shineEffect ? "on" : "off");
    root.style.scrollBehavior = state.smoothScroll ? "smooth" : "auto";

    if (global.RouhMotionEngine && typeof global.RouhMotionEngine.setMotionStyle === "function") {
      global.RouhMotionEngine.setMotionStyle(state.motion || "smooth-up");
    }

    if (state.borderRadius) {
      root.style.setProperty("--card-radius", state.borderRadius);
    }

    if (state.gridGap) {
      root.style.setProperty("--grid-gap", state.gridGap);
    }

    if (state.lang) {
      root.setAttribute("lang", state.lang);
      root.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
    }

    const storyEl = document.querySelector("[data-rouh-artist-story]");
    if (storyEl) {
      storyEl.style.display = state.showArtistStory ? "" : "none";
    }

    return { ...state };
  }

  const RouhControlStudio = {
    getState() {
      return { ...state };
    },
    setTheme(themeSlug) {
      return applyStateToDom({ ...state, theme: themeSlug, paletteId: null });
    },
    setPalette(paletteId) {
      return applyStateToDom({ ...state, paletteId, theme: paletteId });
    },
    setTypography(persona) {
      return applyStateToDom({ ...state, typography: persona });
    },
    setLayout(layout) {
      return applyStateToDom({ ...state, layout });
    },
    setMotion(motionStyle) {
      return applyStateToDom({ ...state, motion: motionStyle });
    },
    setTilt3D(enabled) {
      return applyStateToDom({ ...state, tilt3D: Boolean(enabled) });
    },
    setMarquee(enabled, text) {
      return applyStateToDom({
        ...state,
        marqueeEnabled: Boolean(enabled),
        marqueeText: typeof text === "string" ? text : state.marqueeText
      });
    },
    setBorderRadius(radiusPx) {
      const val = typeof radiusPx === "number" ? `${radiusPx}px` : String(radiusPx);
      return applyStateToDom({ ...state, borderRadius: val });
    },
    setGridGap(gapPx) {
      const val = typeof gapPx === "number" ? `${gapPx}px` : String(gapPx);
      return applyStateToDom({ ...state, gridGap: val });
    },
    setAccentColor(hex) {
      return applyStateToDom({ ...state, accentColor: hex });
    },
    setLanguage(lang) {
      return applyStateToDom({ ...state, lang: lang === "en" ? "en" : "ar" });
    },
    reset() {
      return applyStateToDom({ ...DEFAULT_STATE });
    },
    loadFromDatabase(jsonOrObject) {
      try {
        const parsed =
          typeof jsonOrObject === "string" ? JSON.parse(jsonOrObject) : jsonOrObject;
        if (!parsed || typeof parsed !== "object") return { ...state };

        const normalized = {
          theme: parsed.theme || parsed.rouhThemeId || state.theme,
          paletteId:
            parsed.paletteId ||
            (typeof parsed.theme === "string" && /^p\d{2}$/.test(parsed.theme)
              ? parsed.theme
              : null),
          typography: parsed.typography || parsed.typographyPersona || state.typography,
          layout: parsed.layout || parsed.storeLayout || state.layout,
          motion: parsed.motion || parsed.motionStyle || state.motion,
          tilt3D: typeof parsed.tilt3D === "boolean" ? parsed.tilt3D : state.tilt3D,
          shineEffect: typeof parsed.shineEffect === "boolean" ? parsed.shineEffect : state.shineEffect,
          smoothScroll: typeof parsed.smoothScroll === "boolean" ? parsed.smoothScroll : state.smoothScroll,
          marqueeEnabled: typeof parsed.marqueeEnabled === "boolean" ? parsed.marqueeEnabled : state.marqueeEnabled,
          marqueeText: typeof parsed.marqueeText === "string" ? parsed.marqueeText : state.marqueeText,
          borderRadius:
            parsed.borderRadius ||
            (typeof parsed.cardRadius === "number" ? `${parsed.cardRadius}px` : state.borderRadius),
          gridGap:
            parsed.gridGap && typeof parsed.gridGap === "string"
              ? parsed.gridGap
              : typeof parsed.gridGap === "number"
              ? `${parsed.gridGap}px`
              : state.gridGap,
          accentColor: parsed.accentColor || parsed.customAccent || (parsed.colors && parsed.colors.accent) || null,
          showArtistStory:
            typeof parsed.showArtistStory === "boolean"
              ? parsed.showArtistStory
              : state.showArtistStory,
          lang: parsed.lang || parsed.language || state.lang
        };

        return applyStateToDom(normalized);
      } catch (err) {
        console.error("[RouhControlStudio] Failed to load config:", err);
        return { ...state };
      }
    },
    saveToDatabase() {
      return JSON.stringify(state);
    }
  };

  global.RouhControlStudio = RouhControlStudio;
})(typeof window !== "undefined" ? window : globalThis);
