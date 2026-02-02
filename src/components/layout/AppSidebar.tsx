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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";


interface NavItem {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    key: "menu.dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    key: "menu.organization",
    icon: Building2,
    children: [
      {
        key: "menu.departmentStructure",
        icon: GitBranch,
        href: "/organization/departments",
      },
      {
        key: "menu.positionManagement",
        icon: Briefcase,
        href: "/organization/positions",
      },
    ],
  },
  {
    key: "menu.employeeManagement",
    icon: Users,
    children: [
      {
        key: "menu.employeeInfo",
        icon: Users,
        href: "/employees",
      },
      {
        key: "menu.probationManagement",
        icon: UserCheck,
        href: "/employees/probation",
      },
      {
        key: "menu.resignationManagement",
        icon: UserX,
        href: "/employees/resignation",
      },
    ],
  },
  {
    key: "menu.companyNews",
    icon: Newspaper,
    href: "/news",
  },
  {
    key: "menu.appointments",
    icon: Calendar,
    href: "/appointments",
  },
  {
    key: "menu.timeAttendance",
    icon: Clock,
    children: [
      {
        key: "menu.dailyOperations",
        icon: FileText,
        href: "/attendance/daily",
      },
      {
        key: "menu.attendanceList",
        icon: ClipboardList,
        href: "/attendance/record",
      },
      {
        key: "menu.shiftManagement",
        icon: CalendarDays,
        href: "/attendance/shifts",
      },
    ],
  },
  {
    key: "menu.leaveManagement",
    icon: CheckSquare,
    children: [
      {
        key: "menu.leaveRequest",
        icon: ClipboardList,
        href: "/leave/request",
      },
      {
        key: "menu.leaveHistory",
        icon: History,
        href: "/leave/history",
      },
    ],
  },
  {
    key: "menu.otManagement",
    icon: Calculator,
    children: [
      {
        key: "menu.otRequest",
        icon: ClipboardList,
        href: "/ot/request",
      },
      {
        key: "menu.otHistory",
        icon: History,
        href: "/ot/history",
      },
    ],
  },
  {
    key: "menu.payroll",
    icon: Calculator,
    href: "/payroll",
    children: [
      {
        key: "menu.payroll",
        icon: Wallet,
        href: "/payroll/employees",
      },
      {
        key: "menu.payslip",
        icon: Receipt,
        href: "/payroll/payslip",
      }
    ]
  },
  {
    key: "menu.systemAdministration",
    icon: Settings,
    children: [
      {
        key: "menu.organization",
        icon: Building,
        href: "/settings/organization",
      },
      {
        key: "menu.companySettings",
        icon: Building2,
        href: "/settings/company",
      },
      {
        key: "menu.userManagement",
        icon: Users,
        href: "/settings/users",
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
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ease-in-out",
            isOpen ? "text-[#C2410C] bg-orange-50" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          )}
        >
          <Icon className={cn("h-5 w-5 shrink-0", isOpen ? "text-[#C2410C]" : "text-gray-500")} />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{title}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-300 ease-in-out",
                  isOpen ? "rotate-0" : "-rotate-90"
                )}
              />
            </>
          )}
        </button>
        {!isCollapsed && (
          <div
            className={cn(
              "overflow-hidden transition-all duration-500 ease-in-out",
              isOpen ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0 mt-0"
            )}
            style={{
              transitionProperty: 'max-height, opacity, margin-top',
            }}
          >
            <div className="ml-4 pl-4 border-l-2 border-orange-100 space-y-1">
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
          "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
          isActive
            ? "bg-[#C2410C] text-white shadow-md"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        )
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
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
  
  // Find which menu should be open based on current pathname
  const getInitialOpenKey = (): string | null => {
    for (const item of navigation) {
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
        "fixed left-0 top-0 z-40 h-screen bg-[#FFF7ED] transition-all duration-300 flex flex-col border-r border-[#FED7AA]",
        isCollapsed ? "w-20" : "w-72"
      )}
    >
      {/* Logo Header */}
      <div className="flex items-center gap-3 h-20 px-6 mb-2">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="bg-white p-1.5 rounded-full shadow-sm border border-orange-100">
              <span className="text-2xl pt-1 block">🐙</span>
            </div>
            <span className="font-bold text-2xl text-gray-800 tracking-tight">TakoHR</span>
          </div>
        )}
        {isCollapsed && (
          <div className="bg-white p-1.5 rounded-full shadow-sm border border-orange-100 mx-auto">
            <span className="text-2xl pt-1 block">🐙</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 space-y-1 py-4 custom-scrollbar">
        {navigation.map((item) => (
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

      {/* Footer */}
      <div className="p-4 border-t border-[#FED7AA] bg-[#FFF7ED]">

      </div>
    </aside>
  );
}
