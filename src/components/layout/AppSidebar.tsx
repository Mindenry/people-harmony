import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { navigation, type NavItem, type UserRole } from "@/config/navigation";

interface SidebarItemProps {
  item: NavItem;
  isCollapsed: boolean;
  isOpen: boolean;
  onOpenChange: (key: string | null) => void;
  itemKey: string;
  depth?: number;
}

function SidebarItem({ item, isCollapsed, isOpen, onOpenChange, itemKey, depth = 0 }: SidebarItemProps) {
  const location = useLocation();
  const { t } = useTranslation();
  const Icon = item.icon;
  const title = t(item.key);
  const hasChildren = Boolean(item.children?.length);

  const isActive =
    item.href === "/"
      ? location.pathname === "/"
      : Boolean(item.href && (location.pathname === item.href || location.pathname.startsWith(item.href + "/")));

  const isChildActive = item.children?.some(
    (child) => child.href && (location.pathname === child.href || location.pathname.startsWith(child.href + "/")),
  );

  if (hasChildren) {
    return (
      <div>
        <button
          type="button"
          title={isCollapsed ? title : undefined}
          onClick={() => onOpenChange(isOpen ? null : itemKey)}
          aria-expanded={isOpen}
          className={cn(
            "group flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13.5px] transition-[background-color,color,transform] duration-150 active:scale-[0.995]",
            isCollapsed && "justify-center px-0",
            isChildActive ? "text-white" : "text-sidebar-muted hover:bg-white/[0.06] hover:text-white",
          )}
        >
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-colors",
              isChildActive ? "text-primary" : "text-sidebar-muted group-hover:text-white/80",
            )}
            strokeWidth={1.8}
          />
          {!isCollapsed && (
            <>
              <span className="flex-1 truncate text-left">{title}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-white/35 transition-transform duration-200",
                  isOpen ? "rotate-0" : "-rotate-90",
                )}
              />
            </>
          )}
        </button>
        {!isCollapsed && (
          <div
            className={cn(
              "grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out",
              isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="min-h-0">
              <div className="ml-5 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                {item.children!.map((child) => (
                  <SidebarItem
                    key={child.href}
                    item={child}
                    isCollapsed={false}
                    isOpen={false}
                    onOpenChange={onOpenChange}
                    itemKey={child.href || ""}
                    depth={depth + 1}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.href ?? "/"}
      title={isCollapsed ? title : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] transition-[background-color,color,transform] duration-150 active:scale-[0.995]",
        isCollapsed && "justify-center px-0",
        isActive
          ? "bg-white/[0.08] font-medium text-white"
          : "text-sidebar-muted hover:bg-white/[0.06] hover:text-white",
      )}
    >
      {isActive && (
        <span className="nav-active-bar absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
      )}
      <Icon
        className={cn(
          "h-[18px] w-[18px] shrink-0",
          isActive ? "text-primary" : "text-sidebar-muted group-hover:text-white/80",
        )}
        strokeWidth={1.8}
      />
      {!isCollapsed && <span className="truncate">{title}</span>}
    </NavLink>
  );
}

export function AppSidebar({
  isCollapsed,
  onToggle,
}: {
  isCollapsed: boolean;
  onToggle: () => void;
}) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const userRole = (user?.role ?? "EMPLOYEE") as UserRole;

  const filteredNavigation = navigation.filter(
    (item) => !item.allowedRoles || item.allowedRoles.includes(userRole),
  );

  const getInitialOpenKey = (): string | null => {
    for (const item of filteredNavigation) {
      if (item.children) {
        const hasActiveChild = item.children.some(
          (child) =>
            child.href &&
            (location.pathname === child.href || location.pathname.startsWith(child.href + "/")),
        );
        if (hasActiveChild) return item.key;
      }
    }
    return null;
  };

  const [openKey, setOpenKey] = useState<string | null>(getInitialOpenKey);

  useEffect(() => {
    const next = getInitialOpenKey();
    if (next !== openKey) setOpenKey(next);
  }, [location.pathname]);

  const initials =
    ((user?.firstName?.[0] || user?.firstNameTh?.[0] || "") +
      (user?.lastName?.[0] || user?.lastNameTh?.[0] || "")).toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  const displayName =
    user?.firstNameTh && user?.lastNameTh
      ? `${user.firstNameTh} ${user.lastNameTh}`
      : `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || user?.email || "ผู้ใช้งาน";

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200",
        isCollapsed ? "w-[76px]" : "w-[248px]",
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border",
          isCollapsed ? "justify-center px-2" : "px-4",
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_6px_16px_-6px_rgba(99,91,255,0.9)]">
            T
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold leading-tight text-white">TakoHR</p>
              <p className="truncate text-[10px] uppercase tracking-[0.14em] text-white/35">
                HR Workspace
              </p>
            </div>
          )}
        </div>
      </div>

      <div className={cn("px-3 pt-4", isCollapsed && "px-2")}>
        {!isCollapsed && (
          <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/30">
            เมนูหลัก
          </p>
        )}
      </div>

      <nav className="custom-scrollbar flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {filteredNavigation.map((item) => (
          <SidebarItem
            key={item.key}
            item={item}
            isCollapsed={isCollapsed}
            isOpen={openKey === item.key}
            onOpenChange={setOpenKey}
            itemKey={item.key}
          />
        ))}
      </nav>

      <div className={cn("shrink-0 border-t border-sidebar-border p-3", isCollapsed && "px-2")}>
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex h-10 w-full items-center justify-center rounded-lg text-white/50 hover:bg-white/[0.06] hover:text-white"
            aria-label="ขยายเมนู"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-medium text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-white">{displayName}</p>
              <p className="truncate text-[11px] text-sidebar-muted">
                {userRole === "HR_ADMIN" ? "HR Admin" : userRole === "CEO" ? "CEO" : userRole}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
