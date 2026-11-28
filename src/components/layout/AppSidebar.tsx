import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  Newspaper,
  Clock,
  CheckSquare,
  Calculator,
  FileDown,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  GitBranch,
  Briefcase,
  UserCheck,
  UserX,
  Timer,
  CalendarDays,
  Camera,
  FileText,
  FileCheck,
  ClipboardList,
  Wallet,
  Receipt,
  Building,
  Shield,
  History,
  UserPlus,
  LogOut,
  Calendar,
  Network,
  Warehouse,
  Medal,
  UserMinus,
  User,
  CreditCard,
  Send,
  FileSpreadsheet,
  UserSearch,
  BarChart3,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

type UserRole = "HR_ADMIN" | "EMPLOYEE" | "MANAGER" | "CEO";


interface NavItem {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavItem[];
  allowedRoles?: UserRole[]; // If undefined, all roles can see
}

const navigation: NavItem[] = [
  // 📊 หน้าหลัก
  {
    key: "menu.dashboard",
    icon: LayoutDashboard,
    href: "/",
  },

  // งานที่รออนุมัติ - ใช้งานทุกวัน
  {
    key: "menu.approvalRecords",
    icon: ClipboardList,
    href: "/approvals",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
  },

  // 🎯 ประเมินประสิทธิภาพ - ทุกคนดูได้
  {
    key: "menu.employeePerformance",
    icon: Target,
    href: "/kpi/performance",
  },

  // 🏢 โครงสร้างองค์กร (HR_ADMIN, CEO)
  {
    key: "menu.organization",
    icon: Network,
    allowedRoles: ["HR_ADMIN", "CEO"],
    children: [
      {
        key: "menu.departmentStructure",
        icon: Warehouse,
        href: "/organization/departments",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.positionManagement",
        icon: Medal,
        href: "/organization/positions",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
    ],
  },

  // 👥 พนักงาน (HR_ADMIN, CEO, MANAGER)
  {
    key: "menu.employeeManagement",
    icon: Users,
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
    children: [
      {
        key: "menu.employeeInfo",
        icon: Users,
        href: "/employees",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
      },
      {
        key: "menu.probationManagement",
        icon: UserCheck,
        href: "/employees/probation",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.resignationManagement",
        icon: UserMinus,
        href: "/employees/resignation",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
    ],
  },

  // 📰 ข่าวสาร (ทุกคน)
  {
    key: "menu.companyNews",
    icon: Newspaper,
    href: "/news",
  },

  // ⏰ ลงเวลา (HR_ADMIN, CEO, MANAGER)
  {
    key: "menu.timeAttendance",
    icon: Clock,
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
    children: [
      {
        key: "menu.dailyOperations",
        icon: Calendar,
        href: "/attendance/daily",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
      },
      {
        key: "menu.attendanceList",
        icon: FileText,
        href: "/attendance/monthly",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
      },
      {
        key: "menu.workSchedules",
        icon: Clock,
        href: "/attendance/schedules",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
    ],
  },

  // 📝 ลา (ทุกคน) - รวมรายการอนุมัติไว้ในนี้
  {
    key: "menu.leaveManagement",
    icon: FileText,
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
    children: [
      {
        key: "menu.leaveRequest",
        icon: FileCheck,
        href: "/leave/request",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
      },
      {
        key: "menu.leaveHistory",
        icon: FileText,
        href: "/leave/history",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
      },
      {
        key: "menu.leaveSettings",
        icon: Settings,
        href: "/leave/settings",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
    ],
  },

  // ⏱️ OT (ทุกคน)
  {
    key: "menu.otManagement",
    icon: Clock,
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
    children: [
      {
        key: "menu.otRequest",
        icon: FileCheck,
        href: "/ot/request",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
      },
      {
        key: "menu.otHistory",
        icon: FileText,
        href: "/ot/history",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
      },
    ],
  },


  // 📄 เอกสาร (HR_ADMIN, CEO)
  {
    key: "menu.documentDownloads",
    icon: FileSpreadsheet,
    children: [
      {
        key: "menu.governmentDocs",
        icon: FileText,
        href: "/documents/government",
      },
      {
        key: "menu.certificates",
        icon: FileCheck,
        href: "/documents/certificates",
      },
    ],
  },
  
  // 💸 เบิกจ่าย (ทุกคน)
  {
    key: "menu.expenseManagement",
    icon: Receipt,
    href: "/expenses/my-requests",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
  },

  // 💰 เงินเดือน (HR_ADMIN, CEO)
  {
    key: "menu.payroll",
    icon: Wallet,
    href: "/payroll",
    allowedRoles: ["HR_ADMIN", "CEO"],
  },

  // 📦 ทรัพย์สิน (HR_ADMIN, CEO, MANAGER)
  {
    key: "menu.assetManagement",
    icon: Briefcase,
    href: "/assets",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
  },





  // ⚙️ ตั้งค่า (HR_ADMIN, CEO) - รวม User Management กับ Invite เข้าด้วยกัน
  {
    key: "menu.systemAdministration",
    icon: Settings,
    allowedRoles: ["HR_ADMIN", "CEO"],
    children: [
      {
        key: "menu.companySettings",
        icon: Building2,
        href: "/settings/company",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.holidays",
        icon: CalendarDays,
        href: "/settings/holidays",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.approvalWorkflow",
        icon: UserCheck,
        href: "/settings/approvals",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.userManagement",
        icon: UserSearch,
        href: "/settings/users",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
    ],
  },
];

interface SidebarItemProps {
  item: NavItem;
  isCollapsed: boolean;
  onToggle: () => void;
  isOpen: boolean;
  onOpenChange: (key: string | null) => void;
  itemKey: string;
}

function SidebarItem({ item, isCollapsed, onToggle, isOpen, onOpenChange, itemKey }: SidebarItemProps) {
  const location = useLocation();
  const { t } = useTranslation();

  const hasChildren = item.children && item.children.length > 0;
  const Icon = item.icon;
  const title = t(item.key);

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => {
            if (isCollapsed) {
              onToggle(); // Auto-expand if collapsed
              onOpenChange(itemKey);
            } else {
              // Accordion behavior: close others when opening this one
              onOpenChange(isOpen ? null : itemKey);
            }
          }}
          className={cn(
            "flex h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
            isOpen ? "font-medium text-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent"
          )}
        >
          <Icon
            className={cn("h-4 w-4 shrink-0", isOpen ? "text-primary" : "text-sidebar-muted")}
            strokeWidth={1.75}
          />
          {!isCollapsed && (
            <>
              <span className="flex-1 truncate text-left">{title}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-sidebar-muted transition-transform duration-200",
                  isOpen ? "rotate-0" : "-rotate-90"
                )}
              />
            </>
          )}
        </button>
        {!isCollapsed && (
          <div
            className={cn(
              "overflow-hidden transition-[max-height,opacity] duration-200 ease-out",
              isOpen ? "mt-0.5 max-h-[520px] opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <div className="ml-4 space-y-0.5 border-l border-sidebar-border pl-2.5">
              {item.children!.map((child) => (
                <SidebarItem
                  key={child.href}
                  item={child}
                  isCollapsed={isCollapsed}
                  onToggle={onToggle}
                  isOpen={false}
                  onOpenChange={onOpenChange}
                  itemKey={child.href || ''}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Custom active logic to handle overlapping paths (e.g. /employees and /employees/probation)
  const isItemActive = (href: string, pathname: string) => {
    if (pathname === href) return true;
    // Special handling for expenses routes
    if (href === '/expenses/my-requests') {
      return pathname.startsWith('/expenses');
    }
    if (pathname.startsWith(href + '/')) {
      // Exclude conflicts where a parent path matches a sibling's path
      if (href === '/employees') {
        if (pathname.startsWith('/employees/probation')) return false;
        if (pathname.startsWith('/employees/resignation')) return false;
      }
      // Fix for Approvals collision
      if (href === '/approvals' && pathname.startsWith('/approvals/settings')) {
        return false;
      }
      return true;
    }
    return false;
  };

  const isActive = isItemActive(item.href!, location.pathname);

  return (
    <NavLink
      to={item.href!}
      className={() =>
        cn(
          "group relative flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
          isActive
            ? "bg-card font-medium text-foreground shadow-[inset_0_0_0_1px_hsl(var(--border))]"
            : "text-sidebar-foreground hover:bg-sidebar-accent"
        )
      }
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-primary" />
      )}
      <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : "text-sidebar-muted")} strokeWidth={1.75} />
      {!isCollapsed && <span className="truncate">{title}</span>}
    </NavLink>
  );
}

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({
  isCollapsed,
  onToggle,
}: AppSidebarProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const userRole = (user?.role || "EMPLOYEE") as UserRole;

  // Filter items by user role
  const filterByRole = (items: NavItem[]): NavItem[] => {
    return items
      .filter(item => !item.allowedRoles || item.allowedRoles.includes(userRole))
      .map(item => ({
        ...item,
        children: item.children ? filterByRole(item.children) : undefined,
      }))
      .filter(item => !item.children || item.children.length > 0); // Remove empty parents
  };

  const filteredNavigation = filterByRole(navigation);

  // Find which menu should be open based on current pathname
  const getInitialOpenKey = (): string | null => {
    for (const item of filteredNavigation) {
      if (item.children) {
        const hasActiveChild = item.children.some((child) => {
          if (!child.href) return false;
          return location.pathname === child.href || location.pathname.startsWith(child.href + '/');
        });
        if (hasActiveChild) {
          return item.key;
        }
      }
    }
    return null;
  };

  const [openKey, setOpenKey] = useState<string | null>(getInitialOpenKey);

  // Update open key when location changes
  useEffect(() => {
    const newOpenKey = getInitialOpenKey();
    if (newOpenKey !== openKey) {
      setOpenKey(newOpenKey);
    }
  }, [location.pathname]);

  return (
    <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar-background transition-[width] duration-200",
          isCollapsed ? "w-[76px]" : "w-[272px]"
        )}
      >
        <div className={cn("flex h-16 shrink-0 items-center border-b border-sidebar-border", isCollapsed ? "justify-center px-2" : "px-4")}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
              T
            </div>
            {!isCollapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-foreground">TakoHR</span>
            )}
          </div>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-2 py-4">
          {filteredNavigation.map((item) => (
            <SidebarItem
              key={item.key}
              item={item}
              isCollapsed={isCollapsed}
              onToggle={onToggle}
              isOpen={openKey === item.key}
              onOpenChange={setOpenKey}
              itemKey={item.key}
            />
          ))}
        </nav>

        <div className={cn("shrink-0 border-t border-sidebar-border py-4", isCollapsed ? "px-2" : "px-4")}>
          {!isCollapsed && user && (
            <p className="truncate text-xs text-sidebar-muted">
              {userRole === "HR_ADMIN" ? "HR Admin" : userRole}
            </p>
          )}
        </div>
      </aside>
  );
}
