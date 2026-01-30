import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { TopBar } from "./TopBar";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  pageTitle: string;
  pageTitleTh?: string;
}

export function MainLayout({ pageTitle, pageTitleTh }: MainLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [language, setLanguage] = useState<"en" | "th">("en");

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        language={language}
        onLanguageChange={setLanguage}
      />
      <div
        className={cn(
          "transition-all duration-300",
          isCollapsed ? "ml-16" : "ml-64"
        )}
      >
        <TopBar pageTitle={pageTitle} pageTitleTh={pageTitleTh} language={language} />
        <main className="p-6">
          <Outlet context={{ language }} />
        </main>
      </div>
    </div>
  );
}

export function useLanguage() {
  // This hook can be used by child components to access the language
  // In a real app, this would come from context or state management
  return { language: "en" as const };
}
