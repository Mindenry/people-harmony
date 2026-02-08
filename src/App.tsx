import { useState } from "react";
import { BrowserRouter, Routes, Route, Outlet, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { cn } from "@/lib/utils";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";

// Layouts
import AuthLayout from "@/components/layout/AuthLayout";

// Auth Pages
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

// Attendance Pages
import TimeRecord from "@/pages/attendance/TimeRecord";
import TimeSettings from "@/pages/attendance/TimeSettings";
// import ShiftSettings from "@/pages/attendance/ShiftSettings";
import DailyAttendance from "@/pages/attendance/DailyAttendance";
import MonthlyAttendance from "@/pages/attendance/MonthlyAttendance";
import OriginalPhotos from "@/pages/attendance/OriginalPhotos";
import TimeGroupForm from "@/pages/attendance/TimeGroupForm";
import DailyOperations from "@/pages/attendance/DailyOperations";

// Leave Pages
import MyLeave from "@/pages/leave/MyLeave";
import LeaveSettings from "@/pages/leave/LeaveSettings";
import LeaveRequest from "@/pages/leave/LeaveRequest";
import LeaveHistory from "@/pages/leave/LeaveHistory";

// OT Pages
import OTRequest from "@/pages/ot/OTRequest";
import OTHistory from "@/pages/ot/OTHistory";

// Pages
import Dashboard from "@/pages/Dashboard";
import Employees from "@/pages/Employees";
import OCROnboarding from "@/pages/employees/OCROnboarding";
import ProbationManagement from "@/pages/probation/ProbationManagement";
import ResignationManagement from "@/pages/resignation/ResignationManagement";
import ApprovalList from "@/pages/approvals/ApprovalList";
import ApprovalSettings from "@/pages/approvals/ApprovalSettings";
import PayrollList from "@/pages/payroll/PayrollList";
import Payslip from "@/pages/payroll/Payslip";
import PayrollCalculate from "@/pages/payroll/PayrollCalculate";
import DocumentCenter from "@/pages/DocumentCenter";
import GovernmentDocs from "@/pages/documents/GovernmentDocs";
import Certificates from "@/pages/documents/Certificates";
import FormSettings from "@/pages/documents/FormSettings";
import OrganizationSettings from "@/pages/settings/OrganizationSettings";
import CompanySettings from "@/pages/settings/CompanySettings";
import InviteMembers from "@/pages/settings/InviteMembers";
import PrivacyPolicy from "@/pages/settings/PrivacyPolicy";
import UserManagement from "@/pages/settings/UserManagement";
import Profile from "@/pages/Profile";

import Departments from "@/pages/Departments";
import Positions from "@/pages/Positions";
import CompanyNews from "@/pages/CompanyNews";
// import Appointments from "@/pages/Appointments";

// New Enhanced Features
import AssetManagement from "@/pages/assets/AssetManagement";
// import Helpdesk from "@/pages/helpdesk/Helpdesk";
// import ShiftScheduler from "@/pages/shifts/ShiftScheduler";
import ContractSign from "@/pages/contracts/ContractSign";
import ExpensePage from "@/pages/expenses/ExpensePage";
import KPIAnalytics from "@/pages/kpi/KPIAnalytics";

import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Page title mapping
const pageTitles: Record<string, string> = {
  "/": "menu.dashboard",
  "/employees": "menu.employeeInfo",
  "/employees/probation": "menu.probationManagement",
  "/employees/resignation": "menu.resignationManagement",
  "/organization/departments": "menu.departmentStructure",
  "/organization/positions": "menu.positionManagement",
  "/news": "menu.companyNews",
  //   "/appointments": "menu.appointments",
  "/attendance/settings": "menu.timeAttendance",
  // "/attendance/shifts": "menu.shiftManagement",
  "/attendance/daily": "menu.dailyOperations",
  "/attendance/monthly": "menu.attendanceList",
  "/attendance/photos": "menu.shiftManagement",
  "/approvals": "menu.approvalRecords",
  "/approvals/settings": "menu.approvalSettings",
  "/payroll/employees": "menu.employeeSalary",
  "/payroll/items": "menu.payrollItems",
  "/payroll/format": "menu.calculationFormat",
  "/payroll/calculate": "menu.calculateSalary",
  "/payroll/payslip": "menu.payslip",
  "/documents": "menu.documentDownloads",
  "/documents/government": "menu.governmentDocs",
  "/documents/certificates": "menu.certificates",
  "/documents/settings": "menu.formSettings",
  "/settings/organization": "menu.organizationManagement",
  "/settings/company": "menu.companySettings",
  "/settings/privacy": "menu.privacyPolicy",
  "/settings/invite": "menu.inviteMembers",
  "/settings/users": "menu.userManagement",
  "/leave/request": "menu.leaveRequest",
  "/leave/history": "menu.leaveHistory",
  "/ot/request": "menu.otRequest",
  "/ot/history": "menu.otHistory",
  "/operations": "menu.dailyOperations",
  "/kpi/analytics": "menu.kpiAnalytics",
};

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return <MainLayout />;
}

function MainLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [language, setLanguage] = useState<"en" | "th">("th");
  const location = useLocation();

  const currentPage = pageTitles[location.pathname] || "menu.dashboard";

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
      />
      <div
        className={cn(
          "transition-all duration-300",
          isCollapsed ? "ml-16" : "ml-64"
        )}
      >
        <TopBar
          pageTitle={currentPage}
          onToggleSidebar={() => setIsCollapsed(!isCollapsed)}
        />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <DataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Auth Routes */}
              <Route path="/auth/login" element={<Login />} />
              <Route element={<AuthLayout />}>
                <Route path="/auth/register" element={<Register />} />
              </Route>

              {/* Secure Application Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />

                {/* Employee Management */}
                <Route path="/employees" element={<Employees />} />
                <Route path="/employees/new" element={<OCROnboarding />} />
                <Route path="/employees/probation" element={<ProbationManagement />} />
                <Route path="/employees/resignation" element={<ResignationManagement />} />

                {/* Organization */}
                <Route path="/organization/departments" element={<Departments />} />
                <Route path="/organization/positions" element={<Positions />} />
                <Route path="/news" element={<CompanyNews />} />
                {/* <Route path="/appointments" element={<Appointments />} /> */}

                {/* Assets & Helpdesk */}
                <Route path="/assets" element={<AssetManagement />} />
                {/* <Route path="/helpdesk" element={<Helpdesk />} /> */}

                {/* Shifts & Contracts */}
                {/* <Route path="/shifts/scheduler" element={<ShiftScheduler />} /> */}
                <Route path="/contracts/:id" element={<ContractSign />} />

                {/* Attendance */}
                <Route path="/attendance/daily" element={<DailyAttendance />} />
                <Route path="/attendance/record" element={<TimeRecord />} />
                <Route path="/attendance/monthly" element={<MonthlyAttendance />} />
                <Route path="/attendance/original" element={<OriginalPhotos />} />
                <Route path="/attendance/settings" element={<TimeSettings />} />
                {/* <Route path="/attendance/shifts" element={<ShiftSettings />} /> */}
                <Route path="/attendance/time-groups" element={<TimeGroupForm />} />
                <Route path="/attendance/time-groups/:id" element={<TimeGroupForm />} />
                <Route path="/attendance/daily-operations" element={<DailyOperations />} />

                {/* Leave */}
                <Route path="/leave" element={<MyLeave />} />
                <Route path="/leave/my-leave" element={<MyLeave />} />
                <Route path="/leave/request" element={<LeaveRequest />} />
                <Route path="/leave/history" element={<LeaveHistory />} />
                <Route path="/leave/settings" element={<LeaveSettings />} />
                <Route path="/my-requests" element={<MyLeave />} />

                {/* Approvals */}
                <Route path="/approvals" element={<ApprovalList />} />
                <Route path="/approvals/settings" element={<ApprovalSettings />} />

                {/* OT */}
                <Route path="/ot/request" element={<OTRequest />} />
                <Route path="/ot/history" element={<OTHistory />} />

                {/* Payroll */}
                <Route path="/payroll" element={<PayrollList />} />
                <Route path="/payroll/employees" element={<PayrollList />} />
                <Route path="/payroll/calculate" element={<PayrollCalculate />} />
                <Route path="/payroll/payslip" element={<Payslip />} />

                {/* Documents */}
                <Route path="/documents" element={<DocumentCenter />} />
                <Route path="/documents/government" element={<GovernmentDocs />} />
                <Route path="/documents/certificates" element={<Certificates />} />
                <Route path="/documents/settings" element={<FormSettings />} />

                {/* Expenses */}
                <Route path="/expenses/my-requests" element={<ExpensePage />} />
                <Route path="/expenses/approvals" element={<ExpensePage />} />
                
                {/* KPI Analytics */}
                <Route path="/kpi/analytics" element={<KPIAnalytics />} />
                
                <Route path="/documents/settings" element={<FormSettings />} />

                {/* Profile */}
                <Route path="/profile" element={<Profile />} />

                {/* Settings */}

                <Route path="/settings/organization" element={<OrganizationSettings />} />
                <Route path="/settings/company" element={<CompanySettings />} />
                <Route path="/settings/privacy" element={<PrivacyPolicy />} />
                <Route path="/settings/invite" element={<InviteMembers />} />
                <Route path="/settings/users" element={<UserManagement />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </DataProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
