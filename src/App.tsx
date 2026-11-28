import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet, useLocation, useNavigate, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { cn } from "@/lib/utils";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import api from "@/services/api";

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
import DocumentCenter from "@/pages/DocumentCenter";
import GovernmentDocs from "@/pages/documents/GovernmentDocs";
import Certificates from "@/pages/documents/Certificates";
import FormSettings from "@/pages/documents/FormSettings";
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
import Payroll from "@/pages/payroll/Payroll";
import SetupWizard from "@/pages/setup/SetupWizard";
import Holidays from "@/pages/settings/Holidays";
import WorkSchedules from "@/pages/attendance/WorkSchedules";
import ApprovalWorkflow from "@/pages/settings/ApprovalWorkflow";
// import Helpdesk from "@/pages/helpdesk/Helpdesk";
// import ShiftScheduler from "@/pages/shifts/ShiftScheduler";
import ContractSign from "@/pages/contracts/ContractSign";
import ExpensePage from "@/pages/expenses/ExpensePage";
import EmployeePerformance from "@/pages/kpi/EmployeePerformance";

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
  "/attendance/settings": "menu.attendanceSettings",
  "/attendance/daily": "menu.dailyOperations",
  "/attendance/monthly": "menu.attendanceList",
  "/attendance/record": "menu.timeRecord",
  "/attendance/original": "menu.originalPhotos",
  "/attendance/daily-operations": "menu.dailyOperations",
  "/attendance/schedules": "menu.workSchedules",
  "/attendance/time-groups": "menu.attendanceSettings",
  "/approvals": "menu.approvalRecords",
  "/approvals/settings": "menu.approvalSettings",
  "/documents": "menu.documentDownloads",
  "/documents/government": "menu.governmentDocs",
  "/documents/certificates": "menu.certificates",
  "/documents/settings": "menu.formSettings",
  "/settings/company": "menu.companySettings",
  "/settings/holidays": "menu.holidays",
  "/settings/approvals": "menu.approvalWorkflow",
  "/settings/privacy": "menu.privacyPolicy",
  "/settings/invite": "menu.inviteMembers",
  "/settings/users": "menu.userManagement",
  "/leave/request": "menu.leaveRequest",
  "/leave/history": "menu.leaveHistory",
  "/leave/settings": "menu.leaveSettings",
  "/ot/request": "menu.otRequest",
  "/ot/history": "menu.otHistory",
  "/payroll": "menu.payroll",
  "/expenses/my-requests": "menu.myExpenses",
  "/expenses/approvals": "menu.expenseApprovals",
  "/assets": "menu.assetManagement",
  "/profile": "menu.profile",
  "/operations": "menu.dailyOperations",
  "/kpi/performance": "menu.employeePerformance",
};

function resolvePageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith("/contracts/")) return "menu.contract";
  if (pathname.startsWith("/attendance/time-groups/")) return "menu.attendanceSettings";
  return "";
}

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

/**
 * ถ้าบริษัทยังตั้งค่าไม่เสร็จ ให้เด้งไปหน้า wizard ก่อน
 * (เฉพาะ HR_ADMIN/CEO — พนักงานทั่วไปใช้งานแอปมือถือได้ตามปกติ)
 */
function SetupGate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  useEffect(() => {
    if (!user || !["HR_ADMIN", "CEO"].includes(user.role)) return;
    if (location.pathname === "/setup") return;

    let cancelled = false;
    api
      .get("/setup/status")
      .then((response) => {
        if (!cancelled && !response.data.completed) {
          navigate("/setup", { replace: true });
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [navigate, location.pathname, user]);

  return null;
}

function MainLayout() {
  const [isCollapsed, setIsCollapsed] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 1280,
  );
  const location = useLocation();

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1120) setIsCollapsed(true);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const currentPage = resolvePageTitle(location.pathname);

  return (
    <div className="min-h-screen bg-background">
      <SetupGate />
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
      />
      <div
        className={cn(
          "transition-[margin] duration-200",
          isCollapsed ? "ml-[76px]" : "ml-[248px]"
        )}
      >
        <TopBar
          pageTitle={currentPage}
          onToggleSidebar={() => setIsCollapsed(!isCollapsed)}
        />
        <main className="min-h-[calc(100vh-4rem)] overflow-x-hidden px-5 py-6 xl:px-8">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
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
              <Route path="/setup" element={<SetupWizard />} />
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
                <Route path="/payroll" element={<Payroll />} />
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
                <Route path="/leave" element={<Navigate to="/leave/request" replace />} />
                <Route path="/leave/my-leave" element={<Navigate to="/leave/request" replace />} />
                <Route path="/leave/request" element={<LeaveRequest />} />
                <Route path="/leave/history" element={<LeaveHistory />} />
                <Route path="/leave/settings" element={<LeaveSettings />} />
                <Route path="/my-requests" element={<Navigate to="/leave/request" replace />} />

                {/* Approvals */}
                <Route path="/approvals" element={<ApprovalList />} />
                <Route path="/approvals/settings" element={<ApprovalSettings />} />

                {/* OT */}
                <Route path="/ot/request" element={<OTRequest />} />
                <Route path="/ot/history" element={<OTHistory />} />


                {/* Documents */}
                <Route path="/documents" element={<DocumentCenter />} />
                <Route path="/documents/government" element={<GovernmentDocs />} />
                <Route path="/documents/certificates" element={<Certificates />} />
                <Route path="/documents/settings" element={<FormSettings />} />

                {/* Expenses */}
                <Route path="/expenses/my-requests" element={<ExpensePage />} />
                <Route path="/expenses/approvals" element={<ExpensePage />} />
                
                {/* Employee Performance */}
                <Route path="/kpi/performance" element={<EmployeePerformance />} />
                
                <Route path="/documents/settings" element={<FormSettings />} />

                {/* Profile */}
                <Route path="/profile" element={<Profile />} />

                {/* Settings */}

                <Route path="/settings/company" element={<CompanySettings />} />
                <Route path="/settings/holidays" element={<Holidays />} />
                <Route path="/attendance/schedules" element={<WorkSchedules />} />
                <Route path="/settings/approvals" element={<ApprovalWorkflow />} />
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
