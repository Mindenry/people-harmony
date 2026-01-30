import { useState } from "react";
import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { cn } from "@/lib/utils";

// Pages
import Dashboard from "@/pages/Dashboard";
import Employees from "@/pages/Employees";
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
        />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Placeholder component for pages not yet implemented
function PlaceholderPage({ title, titleTh }: { title: string; titleTh: string }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">{titleTh}</h1>
        <p className="page-subtitle">{title}</p>
      </div>
      <div className="flex items-center justify-center h-64 bg-muted/30 rounded-lg border-2 border-dashed">
        <div className="text-center">
          <p className="text-xl font-medium text-muted-foreground">
            กำลังพัฒนา...
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Coming soon
          </p>
        </div>
      </div>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/employees/probation" element={<PlaceholderPage title="Probation Management" titleTh="การจัดการพนักงานทดลองงาน" />} />
            <Route path="/employees/resignation" element={<PlaceholderPage title="Resignation Management" titleTh="การจัดการการลาออก" />} />
            <Route path="/organization/departments" element={<Departments />} />
            <Route path="/organization/positions" element={<Positions />} />
            <Route path="/news" element={<CompanyNews />} />
            <Route path="/attendance/settings" element={<PlaceholderPage title="Time Settings" titleTh="ตั้งค่าการลงเวลา" />} />
            <Route path="/attendance/shifts" element={<PlaceholderPage title="Shift Settings" titleTh="ตั้งค่ากะการทำงาน" />} />
            <Route path="/attendance/daily" element={<PlaceholderPage title="Daily Summary" titleTh="สรุปข้อมูลรายวัน" />} />
            <Route path="/attendance/monthly" element={<PlaceholderPage title="Monthly Summary" titleTh="สรุปข้อมูลรายเดือน" />} />
            <Route path="/approvals" element={<PlaceholderPage title="Approval Records" titleTh="ข้อมูลการอนุมัติ" />} />
            <Route path="/approvals/settings" element={<PlaceholderPage title="Approval Settings" titleTh="ตั้งค่าการอนุมัติ" />} />
            <Route path="/payroll/employees" element={<PlaceholderPage title="Employee Salary" titleTh="ข้อมูลเงินเดือนพนักงาน" />} />
            <Route path="/payroll/calculate" element={<PlaceholderPage title="Calculate Salary" titleTh="คำนวณเงินเดือน" />} />
            <Route path="/payroll/payslip" element={<PlaceholderPage title="Payslip" titleTh="สลิปเงินเดือน" />} />
            <Route path="/documents" element={<PlaceholderPage title="Document Downloads" titleTh="ดาวน์โหลดเอกสาร" />} />
            <Route path="/settings/organization" element={<PlaceholderPage title="Organization Management" titleTh="การจัดการองค์กร" />} />
            <Route path="/settings/privacy" element={<PlaceholderPage title="Privacy Policy" titleTh="ตั้งค่านโยบายข้อมูลส่วนตัว" />} />
            <Route path="/settings/history" element={<PlaceholderPage title="Operation History" titleTh="ประวัติดำเนินการ" />} />
            <Route path="/settings/invite" element={<PlaceholderPage title="Invite Members" titleTh="ส่งคำเชิญเข้าร่วม" />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
