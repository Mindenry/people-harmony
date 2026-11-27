import { ChevronDown, LogOut, Menu, User } from "lucide-react";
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

interface TopBarProps {
  pageTitle: string;
  pageTitleTh?: string;
  onToggleSidebar: () => void;
}

export function TopBar({ pageTitle, pageTitleTh, onToggleSidebar }: TopBarProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const displayTitle = i18n.language === "th" && pageTitleTh ? pageTitleTh : t(pageTitle);
  const { user, logout } = useAuth();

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

  const companyName = displayUser?.companyName || "Company";
  const profileImage = displayUser?.profileImage;
  const initials =
    ((displayUser?.firstName?.[0] || displayUser?.firstNameTh?.[0] || "") +
      (displayUser?.lastName?.[0] || displayUser?.lastNameTh?.[0] || "")).toUpperCase() ||
    displayUser?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="h-8 w-8 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Toggle navigation"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <span className="truncate text-sm font-medium text-muted-foreground">{displayTitle}</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex h-8 items-center rounded-md border border-border p-0.5">
          {(["en", "th"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => i18n.changeLanguage(lang)}
              className={`h-6 rounded px-2 text-[11px] font-medium uppercase transition-colors ${
                i18n.language === lang
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex h-9 items-center gap-2 rounded-md px-2 hover:bg-muted"
            >
              <Avatar className="h-7 w-7">
                <AvatarImage src={profileImage} alt={displayName} className="object-cover" />
                <AvatarFallback className="bg-muted text-[11px] font-medium text-muted-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden min-w-0 text-left lg:block">
                <p className="truncate text-[13px] font-medium leading-tight text-foreground">{displayName}</p>
                <p className="truncate text-[11px] leading-tight text-muted-foreground">{companyName}</p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground lg:block" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profileImage} alt={displayName} className="object-cover" />
                  <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{displayUser?.email || ""}</p>
                  {displayUser?.employeeId && (
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground/80">
                      {displayUser.employeeId}
                    </p>
                  )}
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
                navigate("/login");
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {t("logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
