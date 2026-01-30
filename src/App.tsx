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
import { MockDataProvider } from "@/contexts/MockDataContext";

// Layouts
import AuthLayout from "@/components/layout/AuthLayout";

// Auth Pages
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

// Attendance Pages
import TimeRecord from "@/pages/attendance/TimeRecord";
import TimeSettings from "@/pages/attendance/TimeSettings";
import ShiftSettings from "@/pages/attendance/ShiftSettings";
import DailyAttendance from "@/pages/attendance/DailyAttendance";
import MonthlyAttendance from "@/pages/attendance/MonthlyAttendance";
import OriginalPhotos from "@/pages/attendance/OriginalPhotos";
import TimeGroupForm from "@/pages/attendance/TimeGroupForm";

// Leave Pages
import MyLeave from "@/pages/leave/MyLeave";
import LeaveSettings from "@/pages/leave/LeaveSettings";

// Pages
import Dashboard from "@/pages/Dashboard";
import Employees from "@/pages/Employees";
import EmployeeForm from "@/pages/employees/EmployeeForm";
import ProbationManagement from "@/pages/probation/ProbationManagement";
import ResignationManagement from "@/pages/resignation/ResignationManagement";
import ApprovalList from "@/pages/approvals/ApprovalList";
import ApprovalSettings from "@/pages/approvals/ApprovalSettings";
import PayrollList from "@/pages/payroll/PayrollList";
import Payslip from "@/pages/payroll/Payslip";
import PayrollCalculate from "@/pages/payroll/PayrollCalculate";
import DocumentCenter from "@/pages/DocumentCenter";
import OrganizationSettings from "@/pages/settings/OrganizationSettings";
import InviteMembers from "@/pages/settings/InviteMembers";
import OperationHistory from "@/pages/settings/OperationHistory";
import PrivacyPolicy from "@/pages/settings/PrivacyPolicy";
import Departments from "@/pages/Departments";
import Positions from "@/pages/Positions";
import CompanyNews from "@/pages/CompanyNews";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Page title mapping
const pageTitles: Record<string, { en: string; th: string }> = {
  "/": { en: "Dashboard", th: "หน้ากระดาน" },
  "/employees": { en: "Employee Information", th: "ข้อมูลพนักงาน" },
  "/employees/probation": { en: "Probation Management", th: "การจัดการพนักงานทดลองงาน" },
  "/employees/resignation": { en: "Resignation Management", th: "การจัดการการลาออก" },
  "/organization/departments": { en: "Department Structure", th: "โครงสร้างแผนก" },
  "/organization/positions": { en: "Position Management", th: "การจัดการข้อมูลตำแหน่ง" },
  "/news": { en: "Company News", th: "ข่าวสารบริษัท" },
  "/attendance/settings": { en: "Time Settings", th: "ตั้งค่าการลงเวลา" },
  "/attendance/shifts": { en: "Shift Settings", th: "ตั้งค่ากะการทำงาน" },
  "/attendance/daily": { en: "Daily Summary", th: "สรุปข้อมูลรายวัน" },
  "/attendance/monthly": { en: "Monthly Summary", th: "สรุปข้อมูลรายเดือน" },
  "/attendance/photos": { en: "Edit Original Photos", th: "แก้ไขภาพต้นฉบับ" },
  "/approvals": { en: "Approval Records", th: "ข้อมูลการอนุมัติ" },
  "/approvals/settings": { en: "Approval Settings", th: "ตั้งค่าการอนุมัติ" },
  "/payroll/employees": { en: "Employee Salary", th: "ข้อมูลเงินเดือนพนักงาน" },
  "/payroll/calculate": { en: "Calculate Salary", th: "คำนวณเงินเดือน" },
  "/payroll/payslip": { en: "Payslip", th: "สลิปเงินเดือน" },
  "/documents": { en: "Document Downloads", th: "ดาวน์โหลดเอกสาร" },
  "/settings/organization": { en: "Organization Management", th: "การจัดการองค์กร" },
  "/settings/privacy": { en: "Privacy Policy", th: "ตั้งค่านโยบายข้อมูลส่วนตัว" },
  "/settings/history": { en: "Operation History", th: "ประวัติดำเนินการ" },
  "/settings/invite": { en: "Invite Members", th: "ส่งคำเชิญเข้าร่วม" },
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
  
  const currentPage = pageTitles[location.pathname] || { en: "Page", th: "หน้า" };

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        language={language}
        onLanguageChange={setLanguage}
      />
      <div
        className={cn(
          "transition-all duration-300",
          isCollapsed ? "ml-16" : "ml-64"
        )}
      >
        <TopBar 
          pageTitle={currentPage.en} 
          pageTitleTh={currentPage.th} 
          language={language}
          onLanguageChange={setLanguage}
          onToggleSidebar={() => setIsCollapsed(!isCollapsed)}
        />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Placeholder component for pages not yet implemented


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <MockDataProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/auth" element={<AuthLayout />}>
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
              </Route>

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/employees/add" element={<EmployeeForm />} />
                <Route path="/employees/edit/:id" element={<EmployeeForm />} />
                <Route path="/employees/probation" element={<ProbationManagement />} />
                <Route path="/employees/resignation" element={<ResignationManagement />} />
                <Route path="/organization/departments" element={<Departments />} />
                <Route path="/organization/positions" element={<Positions />} />
                <Route path="/news" element={<CompanyNews />} />
                <Route path="/attendance/record" element={<TimeRecord />} />
                <Route path="/attendance/settings" element={<TimeSettings />} />
                <Route path="/attendance/settings/create" element={<TimeGroupForm />} />
                <Route path="/attendance/shifts" element={<ShiftSettings />} />
                <Route path="/attendance/daily" element={<DailyAttendance />} />
                <Route path="/attendance/monthly" element={<MonthlyAttendance />} />
                <Route path="/attendance/photos" element={<OriginalPhotos />} />
                <Route path="/leave/my-leave" element={<MyLeave />} />
                <Route path="/leave/settings" element={<LeaveSettings />} />
                <Route path="/approvals" element={<ApprovalList />} />
                <Route path="/approvals/settings" element={<ApprovalSettings />} />
                <Route path="/payroll/employees" element={<PayrollList />} />
                <Route path="/payroll/calculate" element={<PayrollCalculate />} />
                <Route path="/payroll/payslip" element={<Payslip />} />
                <Route path="/documents" element={<DocumentCenter />} />
                <Route path="/settings/organization" element={<OrganizationSettings />} />
                <Route path="/settings/privacy" element={<PrivacyPolicy />} />
                <Route path="/settings/history" element={<OperationHistory />} />
                <Route path="/settings/invite" element={<InviteMembers />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </MockDataProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
