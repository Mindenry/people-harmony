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
      {
        key: "menu.orgChart",
        icon: GitBranch,
        href: "/organization/chart",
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
        key: "menu.approvalRecords",
        icon: FileCheck,
        href: "/approvals",
        allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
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

  // 💰 เงินเดือน (HR_ADMIN, CEO) - ลดรายการให้เหลือแค่ที่จำเป็น
  {
    key: "menu.payroll",
    icon: CreditCard,
    allowedRoles: ["HR_ADMIN", "CEO"],
    children: [
      {
        key: "menu.employeeSalary",
        icon: Users,
        href: "/payroll",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.calculateSalary",
        icon: Calculator,
        href: "/payroll/calculate",
        allowedRoles: ["HR_ADMIN", "CEO"],
      },
      {
        key: "menu.payslip",
        icon: Send,
        href: "/payroll/payslip",
        allowedRoles: ["HR_ADMIN", "CEO"],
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
      {
        key: "menu.myRequests",
        icon: FileDown,
        href: "/documents/my-requests",
      },
    ],
  },
  
  // 💸 เบิกจ่าย (ทุกคน)
  {
    key: "menu.expenseManagement",
    icon: Receipt,
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
    children: [
       {
         key: "menu.myExpenses",
         icon: Wallet,
         href: "/expenses/my-requests",
       },
       {
         key: "menu.expenseApprovals",
         icon: FileCheck,
         href: "/expenses/approvals",
         allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
       }
    ]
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

      {/* Footer - Show role badge */}
      <div className="p-4 border-t border-[#FED7AA] bg-[#FFF7ED]">
        {!isCollapsed && user && (
          <div className="flex items-center gap-2 px-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${userRole === 'CEO' ? 'bg-purple-100 text-purple-700' :
              userRole === 'HR_ADMIN' ? 'bg-orange-100 text-orange-700' :
                userRole === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
              }`}>
              {userRole === 'HR_ADMIN' ? 'HR Admin' : userRole}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
