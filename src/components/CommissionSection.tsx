import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Sparkles } from 'lucide-react';
import { PageConfig } from '../types/studio';
import { submitCommissionRequest, trackAnalyticsEvent } from '../utils/analytics';

interface CommissionSectionProps {
  config: PageConfig;
  headingFont: string;
  cardCorner: string;
}

export const CommissionSection: React.FC<CommissionSectionProps> = ({
  config,
  headingFont,
  cardCorner,
}) => {
  const isAr = config.language === 'ar';
  const comm = config.commission;
  const isSwiss = config.layoutEngine === 'swiss-grid';

  const materials =
    comm?.materials && comm.materials.length > 0
      ? comm.materials
      : isAr
      ? ['خزف الفسطاط', 'نحاس مطروق يدوياً', 'خشب طبيعي']
      : ['Stoneware Clay', 'Hammered Brass', 'Natural Wood'];
  const dimensions =
    comm?.dimensions && comm.dimensions.length > 0
      ? comm.dimensions
      : isAr
      ? ['مقاس مكتبي (٢٥ سم)', 'مقاس متوسط (٤٥ سم)', 'قطعة عرض (+٨٠ سم)']
      : ['Compact (25 cm)', 'Medium (45 cm)', 'Statement (80+ cm)'];
  const budgetRanges =
    comm?.budgetRanges && comm.budgetRanges.length > 0
      ? comm.budgetRanges
      : isAr
      ? ['١,٥٠٠ – ٣,٥٠٠ ج.م', '٣,٥٠٠ – ٧,٥٠٠ ج.م', '+٧,٥٠٠ ج.م']
      : ['$90 – $180', '$180 – $400', '$400+ Bespoke'];

  const [material, setMaterial] = useState(materials[0] || '');
  const [dimension, setDimension] = useState(dimensions[0] || '');
  const [budget, setBudget] = useState(budgetRanges[0] || '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!materials.includes(material)) setMaterial(materials[0] || '');
    if (!dimensions.includes(dimension)) setDimension(dimensions[0] || '');
    if (!budgetRanges.includes(budget)) setBudget(budgetRanges[0] || '');
  }, [materials, dimensions, budgetRanges, material, dimension, budget]);

  const sectionTitle =
    comm?.sectionTitle ||
    (isAr ? 'اطلب تنفيذ قطعة فنية مخصصة لك' : 'Commission a Bespoke Piece');
  const sectionSubtitle =
    comm?.sectionSubtitle ||
    (isAr
      ? 'اختر الخامة والمقاس والميزانية المناسبة، وأرسل تفاصيل طلبك مباشرة لورشة الاستوديو.'
      : 'Configure your preferred material, dimensions, and budget tier to request a custom creation.');
  const deliveryNote =
    comm?.deliveryNote ||
    (isAr
      ? 'مدة التنفيذ اليدوي المتوقعة: ١٠ إلى ١٨ يوم عمل مع شحن مؤمّن.'
      : 'Estimated handcrafting time: 10–18 business days with insured delivery.');
  const submitLabel =
    comm?.submitLabel || (isAr ? 'إرسال طلب التنفيذ الخاص' : 'Send Commission Request');

  const whatsappDigest = [
    isAr
      ? `مرحباً ${config.brandName}، أود طلب تنفيذ قطعة فنية مخصصة:`
      : `Hello ${config.brandName}, I would like to request a custom commission:`,
    `${isAr ? 'الاسم' : 'Name'}: ${name || '-'}`,
    `${isAr ? 'الهاتف' : 'Phone'}: ${phone || '-'}`,
    `${isAr ? 'الخامة' : 'Material'}: ${material}`,
    `${isAr ? 'المقاس' : 'Dimensions'}: ${dimension}`,
    `${isAr ? 'الميزانية' : 'Budget'}: ${budget}`,
    targetDate ? `${isAr ? 'تاريخ التسليم المطلوب' : 'Target Date'}: ${targetDate}` : '',
    notes ? `${isAr ? 'ملاحظات' : 'Notes'}: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const waClean = (config.whatsappNumber || '').replace(/[^\d]/g, '');
  const whatsappUrl = waClean
    ? `https://wa.me/${waClean}?text=${encodeURIComponent(whatsappDigest)}`
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !phone.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى كتابة الاسم ورقم الهاتف للتواصل معك.'
          : 'Please enter your name and phone number.'
      );
      return;
    }
    setSubmitting(true);
    const res = await submitCommissionRequest({
      storeName: config.brandName || 'Tiraz Studio',
      name: name.trim(),
      phone: phone.trim(),
      material,
      dimension,
      budget,
      targetDate: targetDate.trim(),
      notes: notes.trim(),
    });
    setSubmitting(false);
    if (res.ok) {
      setSubmitted(true);
    } else {
      setErrorMsg(
        isAr
          ? 'تعذر حفظ الطلب على السيرفر، يمكنك إرساله مباشرة عبر واتساب.'
          : 'Could not save to server; please send directly via WhatsApp.'
      );
    }
  };

  return (
    <section
      id="commission"
      className="border-b py-16 lg:py-20"
      style={{ borderColor: config.colors.border }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-8 max-w-2xl">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide" style={{ color: config.colors.accent }}>
            <Sparkles className="h-4 w-4" />
            <span>{isAr ? 'تصميم حسب الطلب' : 'BESPOKE COMMISSION BUILDER'}</span>
          </div>
          <h2
            className="tiraz-heading font-bold leading-tight"
            style={{ fontFamily: `'${headingFont}', sans-serif`, fontSize: 'clamp(1.4rem, 2.3vw, 2rem)' }}
          >
            {sectionTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: config.colors.mutedText }}>
            {sectionSubtitle}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rouh-reveal grid grid-cols-1 gap-8 border p-6 lg:grid-cols-12 lg:p-8"
          style={{
            backgroundColor: config.colors.surface,
            borderColor: config.colors.border,
            borderRadius: cardCorner,
          }}
        >
          {/* Left 7 columns: Material, Dimension, Budget chips */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="mb-2.5 text-xs font-bold" style={{ color: config.colors.text }}>
                1. {isAr ? 'اختر الخامة الأساسية' : 'Choose Primary Material'}
              </p>
              <div className="flex flex-wrap gap-2">
                {materials.map((m) => {
                  const active = material === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMaterial(m)}
                      className="cursor-pointer border px-3.5 py-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? config.colors.accent : config.colors.background,
                        color: active ? config.colors.accentText : config.colors.text,
                        borderColor: active ? config.colors.accent : config.colors.border,
                        borderRadius: isSwiss ? '0px' : '10px',
                      }}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-bold" style={{ color: config.colors.text }}>
                2. {isAr ? 'اختر المقاس التقريبي' : 'Select Target Dimensions'}
              </p>
              <div className="flex flex-wrap gap-2">
                {dimensions.map((d) => {
                  const active = dimension === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDimension(d)}
                      className="cursor-pointer border px-3.5 py-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? config.colors.accent : config.colors.background,
                        color: active ? config.colors.accentText : config.colors.text,
                        borderColor: active ? config.colors.accent : config.colors.border,
                        borderRadius: isSwiss ? '0px' : '10px',
                      }}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-bold" style={{ color: config.colors.text }}>
                3. {isAr ? 'نطاق الميزانية التقديري' : 'Estimated Budget Tier'}
              </p>
              <div className="flex flex-wrap gap-2">
                {budgetRanges.map((b) => {
                  const active = budget === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className="cursor-pointer border px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors"
                      style={{
                        backgroundColor: active ? config.colors.accent : config.colors.background,
                        color: active ? config.colors.accentText : config.colors.text,
                        borderColor: active ? config.colors.accent : config.colors.border,
                        borderRadius: isSwiss ? '0px' : '10px',
                      }}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="border px-4 py-3 text-xs leading-relaxed"
              style={{
                backgroundColor: config.colors.background,
                borderColor: config.colors.border,
                color: config.colors.mutedText,
                borderRadius: isSwiss ? '0px' : '10px',
              }}
            >
              <strong style={{ color: config.colors.text }}>
                {isAr ? 'ملخص الاختيار: ' : 'Summary: '}
              </strong>
              {material} · {dimension} · {budget}
              <div className="mt-1 text-[11px] opacity-85">{deliveryNote}</div>
            </div>
          </div>

          {/* Right 5 columns: Client Info + Actions */}
          <div className="space-y-3.5 lg:col-span-5">
            {submitted ? (
              <div
                className="flex h-full flex-col justify-between space-y-4 border p-5"
                style={{
                  backgroundColor: config.colors.background,
                  borderColor: config.colors.accent,
                  borderRadius: isSwiss ? '0px' : '12px',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold" style={{ color: config.colors.accent }}>
                    <CheckCircle2 className="h-5 w-5" />
                    <span>
                      {isAr ? 'تم تسجيل طلب التنفيذ بنجاح' : 'Commission Request Received'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: config.colors.mutedText }}>
                    {isAr
                      ? `شكراً يا ${name}، تم حفظ مواصفات قطعتك (${material} · ${dimension}) في لوحة تحكم الاستوديو.`
                      : `Thank you ${name}, your specification (${material} · ${dimension}) has been saved to the studio dashboard.`}
                  </p>
                </div>

                <div className="space-y-2">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackAnalyticsEvent('whatsapp_click', `Commission: ${name}`)}
                      className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white"
                      style={{
                        backgroundColor: '#16a34a',
                        borderRadius: isSwiss ? '0px' : '10px',
                      }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>
                        {isAr ? 'تأكيد سريع عبر واتساب' : 'Fast-Track via WhatsApp'}
                      </span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="w-full cursor-pointer border px-4 py-2 text-xs font-semibold"
                    style={{
                      borderColor: config.colors.border,
                      color: config.colors.text,
                      borderRadius: isSwiss ? '0px' : '10px',
                    }}
                  >
                    {isAr ? 'تقديم طلب آخر' : 'Submit Another Request'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: config.colors.text }}>
                      {isAr ? 'الاسم الكامل' : 'Your Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isAr ? 'مثال: سلمى محمود' : 'e.g. Salma Mahmoud'}
                      className="w-full border px-3 py-2 text-xs outline-none"
                      style={{
                        backgroundColor: config.colors.background,
                        borderColor: config.colors.border,
                        color: config.colors.text,
                        borderRadius: isSwiss ? '0px' : '8px',
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: config.colors.text }}>
                      {isAr ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'} *
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 100 000 0000"
                      className="w-full border px-3 py-2 text-xs outline-none"
                      style={{
                        backgroundColor: config.colors.background,
                        borderColor: config.colors.border,
                        color: config.colors.text,
                        borderRadius: isSwiss ? '0px' : '8px',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold" style={{ color: config.colors.text }}>
                    {isAr ? 'موعد التسليم المفضل (اختياري)' : 'Preferred Target Date (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    placeholder={isAr ? 'مثال: خلال أسبوعين / قبل مناسبة خاصة' : 'e.g. Within 2 weeks'}
                    className="w-full border px-3 py-2 text-xs outline-none"
                    style={{
                      backgroundColor: config.colors.background,
                      borderColor: config.colors.border,
                      color: config.colors.text,
                      borderRadius: isSwiss ? '0px' : '8px',
                    }}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold" style={{ color: config.colors.text }}>
                    {isAr ? 'نقش مخصص أو تفاصيل التصميم' : 'Engraving or Custom Notes'}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب الألوان المفضلة أو الاسم المطلوب نقشه أو مكان العرض...'
                        : 'Describe color preferences, engraving text, or display setting...'
                    }
                    className="w-full border px-3 py-2 text-xs outline-none"
                    style={{
                      backgroundColor: config.colors.background,
                      borderColor: config.colors.border,
                      color: config.colors.text,
                      borderRadius: isSwiss ? '0px' : '8px',
                    }}
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-500">{errorMsg}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 cursor-pointer px-4 py-2.5 text-xs font-bold transition-transform hover:scale-[1.01] disabled:opacity-60"
                    style={{
                      backgroundColor: config.colors.accent,
                      color: config.colors.accentText,
                      borderRadius: isSwiss ? '0px' : '10px',
                    }}
                  >
                    {submitting
                      ? isAr
                        ? 'جاري الحفظ...'
                        : 'Submitting...'
                      : submitLabel}
                  </button>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackAnalyticsEvent('whatsapp_click', `Commission Draft: ${material}`)}
                      className="inline-flex items-center justify-center gap-1.5 border px-3.5 py-2.5 text-xs font-bold transition-opacity hover:opacity-85"
                      style={{
                        borderColor: config.colors.border,
                        color: config.colors.text,
                        borderRadius: isSwiss ? '0px' : '10px',
                      }}
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{isAr ? 'واتساب مباشر' : 'WhatsApp'}</span>
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
};
