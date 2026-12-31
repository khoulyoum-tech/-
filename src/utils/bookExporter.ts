import { Language } from '../types';

export interface ExportSection {
  title: string;
  body: string;
  notes?: string[];
  notesHeading?: string;
}

export interface ExternalBookLink {
  id: 'turath_direct' | 'waqfeya' | 'shamela' | 'archive' | 'google_books' | 'islamway_audio' | 'islamway_lessons';
  label: Record<Language, string>;
  url: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerBlobDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function downloadTextFile(filename: string, rawText: string): void {
  const cleanName = filename.endsWith('.txt') ? filename : `${filename}.txt`;
  triggerBlobDownload(cleanName, rawText, 'text/plain;charset=utf-8');
}

function buildPrintableHtmlDocument(
  title: string,
  subtitle: string,
  sections: ExportSection[],
  language: Language,
  forWordDoc = false
): string {
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const langAttr = language === 'ar' ? 'ar' : language === 'fr' ? 'fr' : 'en';
  const align = language === 'ar' ? 'right' : 'left';
  const tocHeading =
    language === 'ar' ? 'فهرس الأبواب والموضوعات' : language === 'fr' ? 'Table des matières' : 'Table of Contents';

  const tocHtml = sections
    .map(
      (sec, idx) =>
        `<li style="margin:6px 0;"><a href="#sec-${idx + 1}" style="color:#0f4c81;text-decoration:none;font-weight:bold;">${idx + 1}. ${escapeHtml(sec.title)}</a></li>`
    )
    .join('');

  const sectionsHtml = sections
    .map((sec, idx) => {
      const paragraphs = sec.body
        .split(/\n{2,}/)
        .map(
          (p) =>
            `<p style="margin:0 0 12px 0;line-height:1.95;font-size:15px;color:#1b2430;white-space:pre-line;">${escapeHtml(p.trim())}</p>`
        )
        .join('');

      const notesHtml =
        sec.notes && sec.notes.length > 0
          ? `<div style="margin-top:12px;padding:12px 14px;background:#f4f8fc;border-${dir === 'rtl' ? 'right' : 'left'}:4px solid #b5892e;border-radius:6px;">
              <div style="font-weight:bold;color:#8a6414;font-size:13px;margin-bottom:6px;">${escapeHtml(
                sec.notesHeading ||
                  (language === 'ar' ? 'أبرز الفوائد والمسائل' : language === 'fr' ? 'Points clés' : 'Key Takeaways')
              )}</div>
              <ul style="margin:0;padding-${dir === 'rtl' ? 'right' : 'left'}:18px;font-size:13.5px;line-height:1.75;color:#243242;">
                ${sec.notes.map((n) => `<li style="margin:3px 0;">${escapeHtml(n)}</li>`).join('')}
              </ul>
            </div>`
          : '';

      return `
        <section id="sec-${idx + 1}" style="margin:24px 0;padding-bottom:18px;border-bottom:1px solid #dce5ef;page-break-inside:avoid;">
          <h2 style="font-size:18px;color:#0f4c81;margin:0 0 10px 0;padding-bottom:6px;border-bottom:2px solid #e6eef7;">
            ${idx + 1}. ${escapeHtml(sec.title)}
          </h2>
          ${paragraphs}
          ${notesHtml}
        </section>
      `;
    })
    .join('');

  const wordNs = forWordDoc
    ? `xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"`
    : '';

  return `<!DOCTYPE html>
<html lang="${langAttr}" dir="${dir}" ${wordNs}>
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 18mm 16mm; }
    body {
      font-family: "Amiri", "Traditional Arabic", "Scheherazade New", Georgia, serif;
      direction: ${dir};
      text-align: ${align};
      background: #ffffff;
      color: #16202a;
      max-width: 820px;
      margin: 0 auto;
      padding: 24px 20px;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <header style="text-align:center;padding:18px 16px;border:2px solid #1d64b3;border-radius:14px;background:#f7fbff;margin-bottom:22px;">
    <h1 style="margin:0 0 8px 0;font-size:24px;color:#0f4c81;">${escapeHtml(title)}</h1>
    <p style="margin:0;font-size:13.5px;color:#8a6414;font-weight:bold;">${escapeHtml(subtitle)}</p>
  </header>
  ${
    sections.length > 1
      ? `<nav style="padding:14px 18px;background:#fafbfd;border:1px solid #dce5ef;border-radius:10px;margin-bottom:20px;">
          <div style="font-size:14px;font-weight:bold;color:#0f4c81;margin-bottom:8px;">${escapeHtml(tocHeading)}</div>
          <ol style="margin:0;padding-${dir === 'rtl' ? 'right' : 'left'}:20px;font-size:13.5px;">${tocHtml}</ol>
        </nav>`
      : ''
  }
  <main>${sectionsHtml}</main>
  <footer style="margin-top:24px;padding-top:12px;border-top:1px solid #dce5ef;text-align:center;font-size:12px;color:#5a6978;">
    تطبيق رفيق المسلم اليومي · المكتبة الرقمية المتكاملة
  </footer>
</body>
</html>`;
}

export function downloadHtmlEbook(
  filename: string,
  title: string,
  subtitle: string,
  sections: ExportSection[],
  language: Language
): void {
  const cleanName = filename.endsWith('.html') ? filename : `${filename}.html`;
  const html = buildPrintableHtmlDocument(title, subtitle, sections, language, false);
  triggerBlobDownload(cleanName, html, 'text/html;charset=utf-8');
}

export function downloadWordDoc(
  filename: string,
  title: string,
  subtitle: string,
  sections: ExportSection[],
  language: Language
): void {
  const cleanName = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  const docHtml = buildPrintableHtmlDocument(title, subtitle, sections, language, true);
  triggerBlobDownload(cleanName, docHtml, 'application/msword;charset=utf-8');
}

export function printOrSaveAsPdf(
  title: string,
  subtitle: string,
  sections: ExportSection[],
  language: Language
): void {
  const html = buildPrintableHtmlDocument(title, subtitle, sections, language, false);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1500);
  };

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // Fallback: save HTML printable book if print dialog blocked
      downloadHtmlEbook(title.replace(/\s+/g, '-'), title, subtitle, sections, language);
    } finally {
      cleanup();
    }
  }, 220);
}

export function getExternalBookLinks(
  titleAr: string,
  authorAr: string,
  turathId?: number
): ExternalBookLink[] {
  const qBook = encodeURIComponent(`${titleAr} ${authorAr}`.trim());
  const qPdf = encodeURIComponent(`${titleAr} ${authorAr} pdf`.trim());
  const qTitleOnly = encodeURIComponent(titleAr.trim());

  const links: ExternalBookLink[] = [];

  if (turathId && turathId > 0) {
    links.push({
      id: 'turath_direct',
      label: {
        ar: 'فتح الكتاب مباشرة (التراث)',
        fr: 'Ouvrir le livre (Turath)',
        en: 'Open Book Direct (Turath)',
      },
      url: `https://app.turath.io/book/${turathId}`,
    });
  }

  links.push(
    {
      id: 'shamela',
      label: {
        ar: turathId ? 'قراءة الكتاب (المكتبة الشاملة)' : 'بحث في المكتبة الشاملة',
        fr: 'Lire sur Shamela',
        en: 'Read on Shamela',
      },
      url:
        turathId && turathId > 0
          ? `https://shamela.ws/book/${turathId}`
          : `https://shamela.ws/search?q=${qTitleOnly}`,
    },
    {
      id: 'waqfeya',
      label: {
        ar: 'تحميل PDF (المكتبة الوقفية)',
        fr: 'PDF (Al-Waqfeya)',
        en: 'PDF (Waqfeya Library)',
      },
      url: `https://waqfeya.net/search.php?word=${qTitleOnly}`,
    },
    {
      id: 'islamway_audio',
      label: {
        ar: 'الدروس الصوتية (طريق الإسلام)',
        fr: 'Cours audio (IslamWay)',
        en: 'Audio Lessons (IslamWay)',
      },
      url: `https://ar.islamway.net/search?domain=default&query=${qBook}&type=lesson`,
    },
    {
      id: 'islamway_lessons',
      label: {
        ar: 'الشروحات والكتب (طريق الإسلام)',
        fr: 'Articles & Livres (IslamWay)',
        en: 'Written Lessons & Books (IslamWay)',
      },
      url: `https://ar.islamway.net/search?domain=default&query=${qTitleOnly}&type=book`,
    },
    {
      id: 'archive',
      label: {
        ar: 'نسخ PDF خارجية (Archive)',
        fr: 'Archive.org (PDF)',
        en: 'Archive.org PDF',
      },
      url: `https://archive.org/search?query=${qPdf}`,
    },
    {
      id: 'google_books',
      label: {
        ar: 'تصفح خارجي (Google Books)',
        fr: 'Google Livres',
        en: 'Google Books',
      },
      url: `https://www.google.com/search?tbm=bks&q=${qBook}`,
    }
  );

  return links;
}

export function getIslamWayCuratedLessons(): {
  id: string;
  title: Record<Language, string>;
  scholar: string;
  format: 'audio' | 'written';
  url: string;
}[] {
  return [
    {
      id: 'iw-1',
      title: { ar: 'دروس شرح كتاب التوحيد (صوتي ومكتوب)', fr: 'Cours audio Kitab at-Tawhid', en: 'Kitab al-Tawhid Audio Series' },
      scholar: 'الشيخ ابن عثيمين · طريق الإسلام',
      format: 'audio',
      url: 'https://ar.islamway.net/collection/179/%D8%B4%D8%B1%D8%AD-%D9%83%D8%AA%D8%A7%D8%A8-%D8%A7%D9%84%D8%AA%D9%88%D8%AD%D9%8A%D8%AF',
    },
    {
      id: 'iw-2',
      title: { ar: 'شرح الأربعين النووية الكامل (صوتي ومكتوب)', fr: 'Explication des 40 Hadiths Nawawi', en: '40 Nawawi Full Lessons' },
      scholar: 'الشيخ ابن عثيمين · طريق الإسلام',
      format: 'audio',
      url: 'https://ar.islamway.net/collection/158/%D8%B4%D8%B1%D8%AD-%D8%A7%D9%84%D8%A3%D8%B1%D8%A8%D8%B9%D9%8A%D9%86-%D8%A7%D9%84%D9%86%D9%88%D9%88%D9%8A%D8%A9',
    },
    {
      id: 'iw-3',
      title: { ar: 'دروس السيرة النبوية (طريق الإسلام)', fr: 'Cours Sîrah Prophétique', en: 'Prophetic Seerah Lectures' },
      scholar: 'موسوعة طريق الإسلام الصوتية',
      format: 'audio',
      url: 'https://ar.islamway.net/lessons/scholar/0?category=66',
    },
    {
      id: 'iw-4',
      title: { ar: 'مكتبة الكتب والمقالات المفرغة للتحميل', fr: 'Livres & Articles à télécharger', en: 'Downloadable Written Books' },
      scholar: 'قسم الكتب · طريق الإسلام',
      format: 'written',
      url: 'https://ar.islamway.net/books',
    },
  ];
}
