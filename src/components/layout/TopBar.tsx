import { Bell, Search, User, ChevronDown, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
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

  // Fetch fresh user data
  const { data: userData } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      try {
        const res = await api.get('/auth/me');
        return res.data;
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Use fresh data or fallback to context user
  const displayUser = userData || user;

  // Get display name
  const getDisplayName = () => {
    if (!displayUser) return "User";
    if (i18n.language === "th" && displayUser.firstNameTh && displayUser.lastNameTh) {
      return `${displayUser.firstNameTh} ${displayUser.lastNameTh}`;
    }
    return `${displayUser.firstName || ""} ${displayUser.lastName || ""}`.trim() || displayUser.email || "User";
  };

  // Get company name
  const getCompanyName = () => {
    return displayUser?.companyName || "Company";
  };

  // Get profile image
  const getProfileImage = () => {
    if (displayUser?.profileImage) {
      return displayUser.profileImage;
    }
    return undefined;
  };

  // Get initials for avatar fallback
  const getInitials = () => {
    if (!displayUser) return "U";
    const first = displayUser.firstName?.[0] || displayUser.firstNameTh?.[0] || "";
    const last = displayUser.lastName?.[0] || displayUser.lastNameTh?.[0] || "";
    return (first + last).toUpperCase() || displayUser.email?.[0]?.toUpperCase() || "U";
  };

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
            onClick={() => i18n.changeLanguage("en")}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i18n.language === "en" ? "bg-white text-[#D97706]" : "text-white/80 hover:bg-white/10"}`}
          >
            EN
          </button>
          <button
            onClick={() => i18n.changeLanguage("th")}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i18n.language === "th" ? "bg-white text-[#D97706]" : "text-white/80 hover:bg-white/10"}`}
          >
            TH
          </button>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-3 text-white hover:bg-white/20 pl-2 pr-4 h-12 rounded-full transition-all duration-200"
            >
              <Avatar className="h-9 w-9 border-2 border-white/60 shadow-sm">
                <AvatarImage
                  src={getProfileImage()}
                  alt={getDisplayName()}
                  className="object-cover"
                />
                <AvatarFallback className="bg-white/20 text-white font-semibold text-sm">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left min-w-0">
                <p className="text-sm font-semibold leading-tight truncate max-w-[150px]">
                  {getDisplayName()}
                </p>
                <p className="text-xs text-white/90 mt-0.5 truncate max-w-[150px]">
                  {getCompanyName()}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-white/80 hidden lg:block ml-1 flex-shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 bg-white shadow-lg border border-gray-100 rounded-lg">
            {/* User Info Header */}
            <DropdownMenuLabel className="px-4 py-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-orange-100">
                  <AvatarImage
                    src={getProfileImage()}
                    alt={getDisplayName()}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-orange-100 text-orange-600 font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {getDisplayName()}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {displayUser?.email || ""}
                  </p>
                  {displayUser?.employeeId && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {displayUser.employeeId}
                    </p>
                  )}
                </div>
              </div>
            </DropdownMenuLabel>

            <div className="py-1">
              <DropdownMenuItem
                className="cursor-pointer px-4 py-2.5 hover:bg-orange-50 focus:bg-orange-50"
                onClick={() => {
                  // Navigate to profile page (you can create this page later)
                  navigate('/profile');
                }}
              >
                <User className="h-4 w-4 mr-3 text-gray-500" />
                <span className="text-sm text-gray-700">{t('myProfile')}</span>
              </DropdownMenuItem>


            </div>

            <DropdownMenuSeparator className="bg-gray-100" />

            <div className="py-1">
              <DropdownMenuItem
                className="cursor-pointer px-4 py-2.5 text-red-600 hover:bg-red-50 focus:bg-red-50"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                <LogOut className="h-4 w-4 mr-3" />
                <span className="text-sm font-medium">{t('logout')}</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
