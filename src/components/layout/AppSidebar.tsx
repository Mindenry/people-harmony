import { useState } from "react";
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
  FileText,
  ClipboardList,
  Wallet,
  Receipt,
  Building,
  Shield,
  History,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NavItem {
  title: string;
  titleTh: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    title: "Dashboard",
    titleTh: "หน้ากระดาน",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    title: "Organization",
    titleTh: "โครงสร้างองค์กร",
    icon: Building2,
    children: [
      {
        title: "Department Structure",
        titleTh: "โครงสร้างแผนก",
        icon: GitBranch,
        href: "/organization/departments",
      },
      {
        title: "Position Management",
        titleTh: "การจัดการข้อมูลตำแหน่ง",
        icon: Briefcase,
        href: "/organization/positions",
      },
    ],
  },
  {
    title: "Employee Management",
    titleTh: "จัดการพนักงาน",
    icon: Users,
    children: [
      {
        title: "Employee Information",
        titleTh: "ข้อมูลพนักงาน",
        icon: Users,
        href: "/employees",
      },
      {
        title: "Probation Management",
        titleTh: "การจัดการพนักงานทดลองงาน",
        icon: UserCheck,
        href: "/employees/probation",
      },
      {
        title: "Resignation Management",
        titleTh: "การจัดการการลาออก",
        icon: UserX,
        href: "/employees/resignation",
      },
    ],
  },
  {
    title: "Company News",
    titleTh: "ข่าวสารบริษัท",
    icon: Newspaper,
    href: "/news",
  },
  {
    title: "Time Attendance",
    titleTh: "จัดการข้อมูลลงเวลา",
    icon: Clock,
    children: [
      {
        title: "Time Settings",
        titleTh: "ตั้งค่าการลงเวลา",
        icon: Timer,
        href: "/attendance/settings",
      },
      {
        title: "Shift Settings",
        titleTh: "ตั้งค่ากะการทำงาน",
        icon: CalendarDays,
        href: "/attendance/shifts",
      },
      {
        title: "Daily Summary",
        titleTh: "สรุปข้อมูลรายวัน",
        icon: FileText,
        href: "/attendance/daily",
      },
      {
        title: "Monthly Summary",
        titleTh: "สรุปข้อมูลรายเดือน",
        icon: ClipboardList,
        href: "/attendance/monthly",
      },
    ],
  },
  {
    title: "Approval Management",
    titleTh: "จัดการการอนุมัติ",
    icon: CheckSquare,
    children: [
      {
        title: "Approval Records",
        titleTh: "ข้อมูลการอนุมัติ",
        icon: ClipboardList,
        href: "/approvals",
      },
      {
        title: "Approval Settings",
        titleTh: "ตั้งค่าการอนุมัติ",
        icon: Settings,
        href: "/approvals/settings",
      },
    ],
  },
  {
    title: "Payroll",
    titleTh: "คำนวณเงินเดือน",
    icon: Calculator,
    children: [
      {
        title: "Employee Salary",
        titleTh: "ข้อมูลเงินเดือนพนักงาน",
        icon: Wallet,
        href: "/payroll/employees",
      },
      {
        title: "Calculate Salary",
        titleTh: "คำนวณเงินเดือน",
        icon: Calculator,
        href: "/payroll/calculate",
      },
      {
        title: "Payslip",
        titleTh: "สลิปเงินเดือน",
        icon: Receipt,
        href: "/payroll/payslip",
      },
    ],
  },
  {
    title: "Document Downloads",
    titleTh: "ดาวน์โหลดเอกสาร",
    icon: FileDown,
    href: "/documents",
  },
  {
    title: "Settings",
    titleTh: "ตั้งค่า",
    icon: Settings,
    children: [
      {
        title: "Organization Management",
        titleTh: "การจัดการองค์กร",
        icon: Building,
        href: "/settings/organization",
      },
      {
        title: "Privacy Policy",
        titleTh: "ตั้งค่านโยบายข้อมูลส่วนตัว",
        icon: Shield,
        href: "/settings/privacy",
      },
      {
        title: "Operation History",
        titleTh: "ประวัติดำเนินการ",
        icon: History,
        href: "/settings/history",
      },
      {
        title: "Invite Members",
        titleTh: "ส่งคำเชิญเข้าร่วม",
        icon: UserPlus,
        href: "/settings/invite",
      },
    ],
  },
];

interface SidebarItemProps {
  item: NavItem;
  isCollapsed: boolean;
  language: "en" | "th";
}

function SidebarItem({ item, isCollapsed, language }: SidebarItemProps) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(() => {
    if (item.children) {
      return item.children.some((child) => child.href === location.pathname);
    }
    return false;
  });

  const hasChildren = item.children && item.children.length > 0;
  const Icon = item.icon;
  const title = language === "th" ? item.titleTh : item.title;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            "text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent",
            isOpen && "bg-sidebar-accent text-sidebar-foreground"
          )}
        >
          <Icon className="h-5 w-5 shrink-0" />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{title}</span>
              {isOpen ? (
                <ChevronDown className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0" />
              )}
            </>
          )}
        </button>
        {!isCollapsed && isOpen && (
          <div className="mt-1 ml-4 pl-4 border-l border-sidebar-border space-y-1">
            {item.children!.map((child) => (
              <SidebarItem
                key={child.href}
                item={child}
                isCollapsed={isCollapsed}
                language={language}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.href!}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
          "text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent",
          isActive && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary"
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
  language: "en" | "th";
  onLanguageChange: (lang: "en" | "th") => void;
}

export function AppSidebar({
  isCollapsed,
  onToggle,
  language,
  onLanguageChange,
}: AppSidebarProps) {
  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar transition-all duration-300 flex flex-col",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <span className="text-sidebar-primary-foreground font-bold text-lg">T</span>
            </div>
            <span className="font-bold text-xl text-sidebar-foreground">TakoHR</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="text-sidebar-foreground hover:bg-sidebar-accent shrink-0"
        >
          {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navigation.map((item) => (
          <SidebarItem
            key={item.title}
            item={item}
            isCollapsed={isCollapsed}
            language={language}
          />
        ))}
      </nav>

      {/* Footer - Language Toggle */}
      <div className="p-3 border-t border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center justify-center gap-2 mb-3">
            <button
              onClick={() => onLanguageChange("en")}
              className={cn(
                "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                language === "en"
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-muted hover:text-sidebar-foreground"
              )}
            >
              EN
            </button>
            <button
              onClick={() => onLanguageChange("th")}
              className={cn(
                "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                language === "th"
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-muted hover:text-sidebar-foreground"
              )}
            >
              TH
            </button>
          </div>
        )}
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center shrink-0">
            <span className="text-sidebar-foreground text-sm font-medium">TC</span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                Telecorp Co., Ltd.
              </p>
              <p className="text-xs text-sidebar-muted truncate">Admin</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
