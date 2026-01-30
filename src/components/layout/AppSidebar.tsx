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
  Camera,
  FileText,
  ClipboardList,
  Wallet,
  Receipt,
  Building,
  Shield,
  History,
  UserPlus,
  LogOut,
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
        title: "Edit Original Photos",
        titleTh: "แก้ไขภาพต้นฉบับ",
        icon: Camera,
        href: "/attendance/photos",
      },
      {
        title: "Time Settings",
        titleTh: "ตั้งค่าการลงเวลา",
        icon: Timer,
        href: "/attendance/settings",
      },
      {
        title: "Time Record",
        titleTh: "บันทึกลงเวลา",
        icon: Timer,
        href: "/attendance/record",
      },
      {
        title: "Rules Settings",
        titleTh: "ตั้งค่ากฎเกณฑ์",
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
    title: "Leave Management",
    titleTh: "จัดการการลา",
    icon: CalendarDays,
    children: [
      {
        title: "My Leave",
        titleTh: "การลาของฉัน",
        icon: UserCheck,
        href: "/leave/my-leave",
      },
      {
        title: "Leave Settings",
        titleTh: "ตั้งค่าการลา",
        icon: Settings,
        href: "/leave/settings",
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
  onToggle: () => void;
}

function SidebarItem({ item, isCollapsed, language, onToggle }: SidebarItemProps) {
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
          onClick={() => {
            if (isCollapsed) {
              onToggle(); // Auto-expand if collapsed
              setIsOpen(true);
            } else {
              setIsOpen(!isOpen);
            }
          }}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
            isOpen ? "text-[#C2410C] bg-orange-50" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          )}
        >
          <Icon className={cn("h-5 w-5 shrink-0", isOpen ? "text-[#C2410C]" : "text-gray-500")} />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{title}</span>
              {isOpen ? (
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 transition-transform" />
              )}
            </>
          )}
        </button>
        {!isCollapsed && isOpen && (
          <div className="mt-1 ml-4 pl-4 border-l-2 border-orange-100 space-y-1">
            {item.children!.map((child) => (
              <SidebarItem
                key={child.href}
                item={child}
                isCollapsed={isCollapsed}
                language={language}
                onToggle={onToggle}
              />
            ))}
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
            key={item.title}
            item={item}
            isCollapsed={isCollapsed}
            language={language}
            onToggle={onToggle}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#FED7AA] bg-[#FFF7ED]">
          {/* Footer content removed as per request (redundant toggle) */}
      </div>
    </aside>
  );
}
