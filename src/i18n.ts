import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        // ผลิตภัณฑ์ทำเพื่อบริษัทไทย — เริ่มต้นเป็นภาษาไทยเสมอ เว้นแต่ผู้ใช้เลือกเอง
        fallbackLng: 'th',
        supportedLngs: ['th', 'en'],
        detection: {
            order: ['localStorage'],
            caches: ['localStorage'],
            lookupLocalStorage: 'i18nextLng',
        },
        debug: false,
        interpolation: {
            escapeValue: false,
        },
        backend: {
            loadPath: '/locales/{{lng}}/translation.json',
        },
    });

export default i18n;

// ให้ <html lang> ตรงกับภาษาที่ใช้จริง (a11y + การตัดคำ)
const syncDocumentLanguage = (language: string) => {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = language;
    }
};

i18n.on('languageChanged', syncDocumentLanguage);
syncDocumentLanguage(i18n.language || 'th');
