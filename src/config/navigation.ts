import {
  LayoutDashboard,
  ClipboardList,
  Target,
  Network,
  Warehouse,
  Medal,
  Users,
  UserCheck,
  UserMinus,
  Newspaper,
  Clock,
  Calendar,
  FileText,
  FileCheck,
  FileSpreadsheet,
  Receipt,
  Wallet,
  Briefcase,
  Building2,
  CalendarDays,
  UserSearch,
  Settings,
} from "lucide-react";

export type UserRole = "HR_ADMIN" | "EMPLOYEE" | "MANAGER" | "CEO";

export interface NavItem {
  key: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  children?: NavItem[];
  allowedRoles?: UserRole[];
}

export const navigation: NavItem[] = [
  { key: "menu.dashboard", icon: LayoutDashboard, href: "/" },
  {
    key: "menu.approvalRecords",
    icon: ClipboardList,
    href: "/approvals",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
  },
  { key: "menu.employeePerformance", icon: Target, href: "/kpi/performance" },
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
  { key: "menu.companyNews", icon: Newspaper, href: "/news" },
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
  {
    key: "menu.documentDownloads",
    icon: FileSpreadsheet,
    children: [
      { key: "menu.governmentDocs", icon: FileText, href: "/documents/government" },
      { key: "menu.certificates", icon: FileCheck, href: "/documents/certificates" },
    ],
  },
  {
    key: "menu.expenseManagement",
    icon: Receipt,
    href: "/expenses/my-requests",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER", "EMPLOYEE"],
  },
  { key: "menu.payroll", icon: Wallet, href: "/payroll", allowedRoles: ["HR_ADMIN", "CEO"] },
  {
    key: "menu.assetManagement",
    icon: Briefcase,
    href: "/assets",
    allowedRoles: ["HR_ADMIN", "CEO", "MANAGER"],
  },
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
