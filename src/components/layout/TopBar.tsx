import { Bell, Search, User, ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TopBarProps {
  pageTitle: string;
  pageTitleTh?: string;
  language: "en" | "th";
  onLanguageChange: (lang: "en" | "th") => void;
  onToggleSidebar: () => void;
}

export function TopBar({ pageTitle, pageTitleTh, language, onLanguageChange, onToggleSidebar }: TopBarProps) {
  const displayTitle = language === "th" && pageTitleTh ? pageTitleTh : pageTitle;
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#D97706] shadow-md flex items-center justify-between px-6">
      {/* Left Side: Toggle & Title */}
      <div className="flex items-center gap-4">
         <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="text-white hover:bg-white/20 ml-4">
            <Menu className="h-6 w-6" />
         </Button>
         {/* We can hide title if desired, but user design shows active tab in content area. 
             If header is just for tools, we keep it clean. */}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Language Toggle */}
        <div className="bg-white/20 p-1 rounded-full flex gap-1">
             <button 
                onClick={() => onLanguageChange("en")}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${language === "en" ? "bg-white text-[#D97706]" : "text-white/80 hover:bg-white/10"}`}
             >
                EN
             </button>
             <button 
                onClick={() => onLanguageChange("th")}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${language === "th" ? "bg-white text-[#D97706]" : "text-white/80 hover:bg-white/10"}`}
             >
                TH
             </button>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-3 text-white hover:bg-white/20 pl-2 pr-4 h-12 rounded-full">
              <Avatar className="h-8 w-8 border-2 border-white/50">
                <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left">
                <p className="text-sm font-medium leading-none">{user?.name || "Orawan S."}</p>
                <p className="text-xs text-white/80 mt-0.5">{user?.companyName || "Telecorp Co., Ltd."}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-white/70 hidden lg:block ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-white">
            <DropdownMenuItem>
              {language === "th" ? "โปรไฟล์" : "Profile"}
            </DropdownMenuItem>
            <DropdownMenuItem>
              {language === "th" ? "ตั้งค่า" : "Settings"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => logout()}>
              {language === "th" ? "ออกจากระบบ" : "Logout"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
