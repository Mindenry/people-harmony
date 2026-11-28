import { Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRightFromLine, Smartphone, Download } from "lucide-react";
import robotImage from "@/assets/robot.png";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function AuthLayout() {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState<"en" | "th">(i18n.language as "en" | "th" || "th");

  const changeLanguage = (lang: "en" | "th") => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-white via-primary/5 to-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 lg:px-12 py-5 border-b border-border/50 shadow-sm sticky top-0 z-50 bg-white/95 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
            <span className="text-2xl pt-1">🐙</span>
          </div>
          <span className="text-xl font-semibold tracking-tight text-foreground">
            TakoHR
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5 gap-2 border border-border hover:border-primary/20 transition-all"
          >
            <Smartphone className="h-4 w-4" />
            <span className="font-normal text-sm hidden sm:inline">ดาวน์โหลดแอพ</span>
            <Download className="h-4 w-4 sm:hidden" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-muted-foreground/70 hover:text-muted-foreground hover:bg-muted/40 border border-border transition-all"
          >
            <ArrowRightFromLine className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-12">
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 xl:gap-16 items-center w-full max-w-7xl">
          {/* Left: Illustration Panel */}
          <div className="hidden lg:flex flex-col justify-center items-center p-4 sm:p-6 xl:p-8">
            <div className="relative w-full max-w-[550px]">
              {/* Decorative Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/5 to-primary/5/20 rounded-3xl blur-3xl -z-10"></div>
              
              {/* Content Container */}
              <div className="relative bg-gradient-to-br from-primary/5/80 via-primary/5 to-primary/5 backdrop-blur-sm rounded-3xl p-8 xl:p-12 border border-border/50 shadow-xl">
                {/* Circuit Pattern Overlay */}
                <div className="absolute inset-0 opacity-5 rounded-3xl overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 400 400" fill="none">
                    <defs>
                      <pattern id="circuit" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M20 0V20M0 20H40M20 20V40" stroke="currentColor" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#circuit)" className="text-primary"/>
                  </svg>
                </div>

                {/* Text Content */}
                <div className="relative z-10 space-y-6">
                  <h2 className="text-4xl xl:text-5xl font-bold text-primary tracking-tight">
                    SAY HELLO!
                  </h2>
                  
                  {/* Robot Image */}
                  <div className="relative flex justify-center items-center py-6">
                    <div className="relative w-full max-w-[350px] aspect-square">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/10 rounded-full blur-2xl"></div>
                      <img
                        src={robotImage}
                        alt="TakoHR Robot"
                        className="relative w-full h-full object-contain drop-shadow-2xl animate-[float_6s_ease-in-out_infinite]"
                        style={{
                          animation: "float 6s ease-in-out infinite"
                        }}
                      />
                    </div>
                  </div>

                  <h2 className="text-4xl xl:text-5xl font-bold text-primary tracking-tight text-right">
                    HR BOTS
                  </h2>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="flex flex-col items-center w-full max-w-[480px] mx-auto lg:mx-0 px-2 sm:px-0">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm flex justify-center items-center gap-4">
        <button
          onClick={() => changeLanguage("en")}
          className={`px-3 py-1.5 rounded-md transition-all ${
            language === "en"
              ? "text-primary font-semibold bg-primary/5"
              : "text-muted-foreground/70 hover:text-muted-foreground hover:bg-muted/40"
          }`}
        >
          English
        </button>
        <div className="w-px h-5 bg-gray-300"></div>
        <button
          onClick={() => changeLanguage("th")}
          className={`px-3 py-1.5 rounded-md transition-all ${
            language === "th"
              ? "text-primary font-semibold bg-primary/5"
              : "text-muted-foreground/70 hover:text-muted-foreground hover:bg-muted/40"
          }`}
        >
          ภาษาไทย
        </button>
      </footer>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
      `}</style>
    </div>
  );
}
