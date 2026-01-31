import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";

export const LanguageSwitcher = () => {
    const { i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'th' : 'en';
        i18n.changeLanguage(newLang);
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="w-full justify-start px-2"
        >
            <span className="mr-2 text-lg">{i18n.language === 'en' ? '🇺🇸' : '🇹🇭'}</span>
            <span>{i18n.language === 'en' ? 'English' : 'ไทย'}</span>
        </Button>
    );
};
