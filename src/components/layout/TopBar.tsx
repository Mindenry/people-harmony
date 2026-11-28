import { useState } from "react";
import { ChevronDown, ChevronRight, LogOut, Menu, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { CommandMenu } from "./CommandMenu";

interface TopBarProps {
  pageTitle: string;
  onToggleSidebar: () => void;
}

export function TopBar({ pageTitle, onToggleSidebar }: TopBarProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [commandOpen, setCommandOpen] = useState(false);

  const { data: userData } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      try {
        const res = await api.get("/auth/me");
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const displayUser = userData || user;

  const displayName = (() => {
    if (!displayUser) return "User";
    if (i18n.language === "th" && displayUser.firstNameTh && displayUser.lastNameTh) {
      return `${displayUser.firstNameTh} ${displayUser.lastNameTh}`;
    }
    return `${displayUser.firstName || ""} ${displayUser.lastName || ""}`.trim() || displayUser.email || "User";
  })();

  const companyName = displayUser?.companyName || "TakoHR";
  const profileImage = displayUser?.profileImage;
  const initials =
    ((displayUser?.firstName?.[0] || displayUser?.firstNameTh?.[0] || "") +
      (displayUser?.lastName?.[0] || displayUser?.lastNameTh?.[0] || "")).toUpperCase() ||
    displayUser?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-5 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="h-9 w-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="ย่อหรือขยายเมนู"
        >
          <Menu className="h-[18px] w-[18px]" />
        </Button>

        <nav aria-label="breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <span className="hidden text-muted-foreground sm:inline">TakoHR</span>
          <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 sm:inline" />
          <span className="truncate font-medium text-foreground">{pageTitle ? t(pageTitle) : ""}</span>
        </nav>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="hidden h-9 items-center gap-2.5 rounded-lg border border-border bg-muted/50 px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted md:flex"
        >
          <Search className="h-4 w-4" />
          <span>ค้นหา</span>
          <kbd className="ml-2 rounded border border-border bg-card px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCommandOpen(true)}
          className="h-9 w-9 text-muted-foreground md:hidden"
          aria-label="ค้นหา"
        >
          <Search className="h-4 w-4" />
        </Button>

        <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

        <div className="hidden h-8 items-center rounded-lg border border-border p-0.5 sm:flex">
          {(["en", "th"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => i18n.changeLanguage(lang)}
              className={`h-6 rounded-md px-2 text-[11px] font-medium uppercase transition-colors ${
                i18n.language === lang
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex h-9 items-center gap-2 rounded-lg px-1.5 hover:bg-muted">
              <Avatar className="h-7 w-7">
                <AvatarImage src={profileImage} alt={displayName} className="object-cover" />
                <AvatarFallback className="bg-primary/10 text-[11px] font-medium text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden min-w-0 text-left lg:block">
                <p className="max-w-[160px] truncate text-[13px] font-medium leading-tight text-foreground">
                  {displayName}
                </p>
                <p className="max-w-[160px] truncate text-[11px] leading-tight text-muted-foreground">
                  {companyName}
                </p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground lg:block" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profileImage} alt={displayName} className="object-cover" />
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{displayUser?.email || ""}</p>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/profile")}>
              <User className="mr-2 h-4 w-4 text-muted-foreground" />
              {t("myProfile")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={() => {
                logout();
                navigate("/auth/login");
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {t("logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
}
