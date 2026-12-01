import React, { useState } from 'react';
import { Check, Globe, RotateCcw, Type } from 'lucide-react';
import {
  ALL_AR_FONTS,
  ALL_EN_FONTS,
  FONT_WEIGHT_OPTIONS,
  TYPOGRAPHY_PERSONAS,
} from '../data/i18n';
import { applyTypographyPersona, switchConfigLanguage } from '../data/themes';
import { PageConfig, UiLanguage } from '../types/studio';

interface TypographyStudioControlsProps {
  config: PageConfig;
  uiLang: UiLanguage;
  onChange: (updater: (prev: PageConfig) => PageConfig) => void;
  compact?: boolean;
}

export const TypographyStudioControls: React.FC<TypographyStudioControlsProps> = ({
  config,
  uiLang,
  onChange,
  compact = false,
}) => {
  const isAr = uiLang === 'ar';
  const [scriptTab, setScriptTab] = useState<'ar' | 'en'>(
    config.language === 'en' ? 'en' : 'ar'
  );
  const [slotTab, setSlotTab] = useState<'heading' | 'body'>('heading');

  const headingWeight = config.headingWeight ?? 700;
  const bodyWeight = config.bodyWeight ?? 400;
  const headingScale = config.headingScale ?? 100;
  const bodyScale = config.bodyScale ?? 100;

  const activeFontList = scriptTab === 'ar' ? ALL_AR_FONTS : ALL_EN_FONTS;
  const currentFontId =
    scriptTab === 'ar'
      ? slotTab === 'heading'
        ? config.arHeadingFont
        : config.arBodyFont
      : slotTab === 'heading'
      ? config.enHeadingFont
      : config.enBodyFont;

  const setFontForSlot = (fontId: string) => {
    onChange((prev) => {
      if (scriptTab === 'ar') {
        return slotTab === 'heading'
          ? { ...prev, arHeadingFont: fontId }
          : { ...prev, arBodyFont: fontId };
      }
      return slotTab === 'heading'
        ? { ...prev, enHeadingFont: fontId }
        : { ...prev, enBodyFont: fontId };
    });
  };

  const previewHeadingFont =
    scriptTab === 'ar'
      ? `'${config.arHeadingFont}', '${config.enHeadingFont}', serif`
      : `'${config.enHeadingFont}', '${config.arHeadingFont}', sans-serif`;
  const previewBodyFont =
    scriptTab === 'ar'
      ? `'${config.arBodyFont}', '${config.enBodyFont}', sans-serif`
      : `'${config.enBodyFont}', '${config.arBodyFont}', sans-serif`;

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* 1. Active Storefront Language & Script Selector */}
      <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-950/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
            <Globe className="h-3.5 w-3.5" />
            <span>{isAr ? 'لغة الصفحة الحالية' : 'Active Page Language'}</span>
          </div>
          <span className="text-[10px] text-stone-500 dark:text-stone-400">
            {config.language === 'ar' ? 'RTL · عربي' : 'LTR · English'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-800 dark:bg-stone-900">
          {(
            [
              { id: 'ar', label: 'العربية (RTL)' },
              { id: 'en', label: 'English (LTR)' },
            ] as const
          ).map((langOpt) => {
            const active = config.language === langOpt.id;
            return (
              <button
                key={langOpt.id}
                type="button"
                onClick={() => {
                  setScriptTab(langOpt.id);
                  onChange((prev) => switchConfigLanguage(prev, langOpt.id));
                }}
                className={`cursor-pointer rounded-md py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-stone-900 text-white shadow-xs dark:bg-stone-100 dark:text-stone-950'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {langOpt.label}
              </button>
            );
          })}
        </div>

        {/* Script Tab Switcher: Edit Arabic Fonts vs English Fonts */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
            {isAr ? 'تخصيص خطوط:' : 'Configure Fonts For:'}
          </span>
          <div className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-800 dark:bg-stone-900">
            <button
              type="button"
              onClick={() => setScriptTab('ar')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                scriptTab === 'ar'
                  ? 'bg-amber-600 text-white'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
              }`}
            >
              {isAr ? 'الخطوط العربية' : 'Arabic Fonts'}
            </button>
            <button
              type="button"
              onClick={() => setScriptTab('en')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                scriptTab === 'en'
                  ? 'bg-amber-600 text-white'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
              }`}
            >
              {isAr ? 'الخطوط الإنجليزية' : 'English Fonts'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Live Specimen Card */}
      <div
        dir={scriptTab === 'ar' ? 'rtl' : 'ltr'}
        className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-semibold text-stone-500 dark:text-stone-400">
          <span>
            {scriptTab === 'ar'
              ? `${config.arHeadingFont} + ${config.arBodyFont}`
              : `${config.enHeadingFont} + ${config.enBodyFont}`}
          </span>
          <span dir="ltr" className="font-mono tabular-nums">
            H:{headingWeight}/{headingScale}% · B:{bodyWeight}/{bodyScale}%
          </span>
        </div>
        <p
          className="leading-snug text-stone-900 dark:text-stone-50"
          style={{
            fontFamily: previewHeadingFont,
            fontWeight: headingWeight,
            fontSize: `${(1.15 * headingScale) / 100}rem`,
          }}
        >
          {scriptTab === 'ar'
            ? config.brandName || 'دار طراز للحرف والتصميم المعاصر'
            : config.brandName && !/[\u0600-\u06FF]/.test(config.brandName)
            ? config.brandName
            : 'Tiraz Contemporary Craft Atelier'}
        </p>
        <p
          className="mt-1.5 leading-relaxed text-stone-600 dark:text-stone-300"
          style={{
            fontFamily: previewBodyFont,
            fontWeight: bodyWeight,
            fontSize: `${(0.8 * bodyScale) / 100}rem`,
          }}
        >
          {scriptTab === 'ar'
            ? 'هكذا يظهر العنوان الرئيسي ونص الوصف داخل صفحة الهبوط بسمك وحجم الخط المحدد.'
            : 'Live preview of your heading and body typeface, thickness, and proportional scale.'}
        </p>
      </div>

      {/* 3. Font Weight / Thickness Controls (Heading & Body) */}
      <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 dark:border-stone-800 dark:bg-stone-950/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
            <Type className="h-3.5 w-3.5" />
            <span>{isAr ? 'سُمك الخط (Font Weight)' : 'Font Weight & Thickness'}</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                headingWeight: 700,
                bodyWeight: 400,
                headingScale: 100,
                bodyScale: 100,
              }))
            }
            className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-stone-500 hover:text-stone-900 dark:text-stone-400"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>{isAr ? 'افتراضي' : 'Default'}</span>
          </button>
        </div>

        {/* Heading Weight */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
            <span>{isAr ? 'سُمك العناوين (Headings)' : 'Heading Thickness'}</span>
            <span className="font-mono text-[10px] tabular-nums text-stone-500">
              {headingWeight}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {FONT_WEIGHT_OPTIONS.map((w) => {
              const active = headingWeight === w.value;
              return (
                <button
                  key={w.value}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, headingWeight: w.value }))
                  }
                  className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] transition-colors ${
                    active
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                  }`}
                  style={{ fontWeight: w.value }}
                >
                  {isAr ? w.labelAr : w.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body Weight */}
        <div className="space-y-1.5 border-t border-stone-200 pt-2.5 dark:border-stone-800">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
            <span>{isAr ? 'سُمك النصوص والفقرات (Body)' : 'Body Copy Thickness'}</span>
            <span className="font-mono text-[10px] tabular-nums text-stone-500">
              {bodyWeight}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {FONT_WEIGHT_OPTIONS.filter((w) => w.forBody).map((w) => {
              const active = bodyWeight === w.value;
              return (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, bodyWeight: w.value }))}
                  className={`cursor-pointer rounded-lg border px-1 py-1.5 text-[10px] transition-colors ${
                    active
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                  }`}
                  style={{ fontWeight: w.value }}
                >
                  {isAr ? w.labelAr : w.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fluid Size Sliders */}
        <div className="space-y-2 border-t border-stone-200 pt-2.5 dark:border-stone-800">
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
              <span>{isAr ? 'حجم العناوين' : 'Headings Scale'}</span>
              <span className="font-mono tabular-nums">{headingScale}%</span>
            </div>
            <input
              type="range"
              min={80}
              max={140}
              step={5}
              value={headingScale}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, headingScale: Number(e.target.value) }))
              }
              className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-semibold text-stone-700 dark:text-stone-300">
              <span>{isAr ? 'حجم النصوص والفقرات' : 'Body Copy Scale'}</span>
              <span className="font-mono tabular-nums">{bodyScale}%</span>
            </div>
            <input
              type="range"
              min={85}
              max={125}
              step={5}
              value={bodyScale}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, bodyScale: Number(e.target.value) }))
              }
              className="mt-1 w-full accent-stone-900 dark:accent-stone-100"
            />
          </div>
        </div>
      </div>

      {/* 4. Visual Font Picker (Headings vs Body in Selected Script) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
            {scriptTab === 'ar'
              ? isAr
                ? 'اختيار شكل الخط العربي'
                : 'Choose Arabic Font Family'
              : isAr
              ? 'اختيار شكل الخط الإنجليزي'
              : 'Choose English Font Family'}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-stone-200 bg-stone-100 p-1 dark:border-stone-800 dark:bg-stone-900">
          <button
            type="button"
            onClick={() => setSlotTab('heading')}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
              slotTab === 'heading'
                ? 'bg-white text-stone-950 shadow-xs dark:bg-stone-800 dark:text-stone-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'
            }`}
          >
            {isAr ? 'خط العناوين' : 'Heading Font'}
          </button>
          <button
            type="button"
            onClick={() => setSlotTab('body')}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
              slotTab === 'body'
                ? 'bg-white text-stone-950 shadow-xs dark:bg-stone-800 dark:text-stone-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'
            }`}
          >
            {isAr ? 'خط النصوص والفقرات' : 'Body Font'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {activeFontList.map((font) => {
            const active = currentFontId === font.id;
            const appliedWeight = slotTab === 'heading' ? headingWeight : bodyWeight;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => setFontForSlot(font.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                    : 'border-stone-200 bg-white text-stone-900 hover:border-stone-400 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 dark:hover:border-stone-700'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-bold">
                      {isAr ? font.nameAr : font.nameEn}
                    </span>
                    <span
                      className={`shrink-0 text-[10px] ${
                        active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      · {isAr ? font.tagAr : font.tagEn}
                    </span>
                  </div>
                  <p
                    dir={scriptTab === 'ar' ? 'rtl' : 'ltr'}
                    className={`mt-1 truncate text-sm ${
                      active ? 'opacity-95' : 'text-stone-700 dark:text-stone-200'
                    }`}
                    style={{
                      fontFamily: `'${font.id}', sans-serif`,
                      fontWeight: appliedWeight,
                    }}
                  >
                    {font.sample}
                  </p>
                </div>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Quick Bilingual Curated Personas */}
      <div className="space-y-2.5 border-t border-stone-200 pt-4 dark:border-stone-800">
        <div>
          <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
            {isAr
              ? 'تنسيقات جاهزة سريعة (عربي + إنجليزي معاً)'
              : 'Quick Paired Typography Presets'}
          </h3>
          <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
            {isAr
              ? 'تطبيق فوري لخط العناوين والنصوص باللغتين معاً في ضغطة واحدة.'
              : 'Apply paired Arabic & English heading/body fonts in one click.'}
          </p>
        </div>

        <div className="space-y-1.5">
          {TYPOGRAPHY_PERSONAS.map((persona) => {
            const active = config.typographyPersona === persona.id;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() =>
                  onChange((prev) => applyTypographyPersona(prev, persona.id))
                }
                className={`w-full cursor-pointer rounded-xl border p-2.5 text-start transition-colors ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                    : 'border-stone-200 bg-white text-stone-900 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold">
                    {isAr ? persona.nameAr : persona.nameEn}
                  </span>
                  <span
                    className={`text-[10px] ${
                      active ? 'opacity-80' : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {persona.arHeading} + {persona.enHeading}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-current/15 pt-1 text-xs">
                  <span style={{ fontFamily: `'${persona.arHeading}', serif` }}>
                    {persona.sampleAr}
                  </span>
                  <span
                    dir="ltr"
                    style={{ fontFamily: `'${persona.enHeading}', serif` }}
                  >
                    {persona.sampleEn}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
