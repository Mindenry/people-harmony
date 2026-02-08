import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  DollarSign,
  Calendar,
  FileText,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Activity,
  Target,
  BarChart3,
} from "lucide-react";
import { kpiApi, departmentApi, aiAnalysisApi, AttendanceKPI, ExpenseKPI, EmployeeKPI, PayrollKPI, LeaveKPI, AIInsight } from "@/services/apiService";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Brain, Lightbulb, AlertTriangle, CheckCircle, Info, Zap } from "lucide-react";

const COLORS = ['#EA580C', '#FDBA74', '#FED7AA', '#F97316', '#FB923C', '#FBBF24'];

export default function KPIAnalytics() {
  const { t, i18n } = useTranslation();
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year' | 'custom'>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  // Calculate date range
  const getDateRange = () => {
    const now = new Date();
    let start: Date;
    let end: Date = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    switch (dateRange) {
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31);
        break;
      case 'custom':
        if (startDate && endDate) {
          start = new Date(startDate);
          end = new Date(endDate);
        } else {
          start = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    };
  };

  const dateParams = getDateRange();
  const departmentId = selectedDepartment !== 'all' ? parseInt(selectedDepartment) : undefined;

  // Get department list
  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll
  });

  // Get KPI data
  const { data: attendanceKPI, isLoading: loadingAttendance } = useQuery({
    queryKey: ['kpi', 'attendance', dateParams.start, dateParams.end, departmentId],
    queryFn: () => kpiApi.getAttendanceKPI({
      startDate: dateParams.start,
      endDate: dateParams.end,
      departmentId
    }),
    enabled: true
  });

  const { data: expenseKPI, isLoading: loadingExpense } = useQuery({
    queryKey: ['kpi', 'expense', dateParams.start, dateParams.end, departmentId],
    queryFn: () => kpiApi.getExpenseKPI({
      startDate: dateParams.start,
      endDate: dateParams.end,
      departmentId
    }),
    enabled: true
  });

  const { data: employeeKPI, isLoading: loadingEmployee } = useQuery({
    queryKey: ['kpi', 'employee', departmentId],
    queryFn: () => kpiApi.getEmployeeKPI({ departmentId }),
    enabled: true
  });

  const { data: payrollKPI, isLoading: loadingPayroll } = useQuery({
    queryKey: ['kpi', 'payroll', dateParams.start, dateParams.end, departmentId],
    queryFn: () => kpiApi.getPayrollKPI({
      startDate: dateParams.start,
      endDate: dateParams.end,
      departmentId
    }),
    enabled: true
  });

  const { data: leaveKPI, isLoading: loadingLeave } = useQuery({
    queryKey: ['kpi', 'leave', dateParams.start, dateParams.end, departmentId],
    queryFn: () => kpiApi.getLeaveKPI({
      startDate: dateParams.start,
      endDate: dateParams.end,
      departmentId
    }),
    enabled: true
  });

  // Get AI insights - with better error handling and retry
  const { data: aiInsights, isLoading: loadingAI, error: aiError, refetch: refetchAI } = useQuery({
    queryKey: ['ai', 'insights', dateParams.start, dateParams.end, departmentId],
    queryFn: async () => {
      try {
        const result = await aiAnalysisApi.getInsights({
          startDate: dateParams.start,
          endDate: dateParams.end,
          departmentId
        });
        // Ensure insights is always an array
        if (result && result.insights && Array.isArray(result.insights)) {
          return result;
        }
        return { insights: [], summary: { total: 0, critical: 0, high: 0, medium: 0, low: 0 }, generatedAt: new Date().toISOString() };
      } catch (error) {
        console.error('AI insights error:', error);
        return { insights: [], summary: { total: 0, critical: 0, high: 0, medium: 0, low: 0 }, generatedAt: new Date().toISOString() };
      }
    },
    enabled: true,
    retry: 3,
    retryDelay: 1000,
    staleTime: 60000, // Consider data fresh for 1 minute
    cacheTime: 300000, // Cache for 5 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });

  const isLoading = loadingAttendance || loadingExpense || loadingEmployee || loadingPayroll || loadingLeave || loadingAI;

  // Attendance pie chart data
  const attendancePieData = attendanceKPI ? [
    { name: i18n.language === 'th' ? 'ตรงเวลา' : 'On Time', value: attendanceKPI.summary.presentCount, color: '#EA580C' },
    { name: i18n.language === 'th' ? 'มาสาย' : 'Late', value: attendanceKPI.summary.lateCount, color: '#FDBA74' },
    { name: i18n.language === 'th' ? 'ขาดงาน' : 'Absent', value: attendanceKPI.summary.absentCount, color: '#FED7AA' },
    { name: i18n.language === 'th' ? 'ลา' : 'Leave', value: attendanceKPI.summary.leaveCount, color: '#F97316' },
  ] : [];

  // Expense category pie chart data
  const expenseCategoryData = expenseKPI?.categoryBreakdown || [];

  // Salary distribution data
  const salaryDistributionData = payrollKPI?.salaryDistribution || [];

  // Leave type data
  const leaveTypeData = leaveKPI?.typeBreakdown || [];

  // Get insight icon and color
  const getInsightStyle = (insight: AIInsight) => {
    const styles = {
      critical: { icon: AlertTriangle, bg: 'bg-red-50 border-red-200', iconColor: 'text-red-600', badge: 'bg-red-100 text-red-700' },
      warning: { icon: AlertCircle, bg: 'bg-orange-50 border-orange-200', iconColor: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' },
      success: { icon: CheckCircle, bg: 'bg-green-50 border-green-200', iconColor: 'text-green-600', badge: 'bg-green-100 text-green-700' },
      info: { icon: Info, bg: 'bg-blue-50 border-blue-200', iconColor: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' }
    };
    return styles[insight.type] || styles.info;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1920px] mx-auto space-y-6">
        {/* Modern Header with AI Badge */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-orange-500/10 via-white to-blue-500/10 p-6 rounded-2xl border border-orange-100/50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">
                  {i18n.language === 'th' ? 'KPI วิเคราะห์ข้อมูลอัจฉริยะ' : 'AI-Powered KPI Analytics'}
                </h1>
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 shadow-md">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI
                </Badge>
              </div>
              <p className="text-gray-600 mt-1.5 text-sm">
                {i18n.language === 'th' ? 'วิเคราะห์ข้อมูลจริงจากฐานข้อมูลด้วย AI เพื่อให้ข้อมูลเชิงลึกและคำแนะนำ' : 'Real-time data analysis with AI-powered insights and recommendations'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Date range selection */}
            <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
              <SelectTrigger className="w-[150px] bg-white border-gray-200 shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">{i18n.language === 'th' ? 'เดือนนี้' : 'This Month'}</SelectItem>
                <SelectItem value="quarter">{i18n.language === 'th' ? 'ไตรมาสนี้' : 'This Quarter'}</SelectItem>
                <SelectItem value="year">{i18n.language === 'th' ? 'ปีนี้' : 'This Year'}</SelectItem>
                <SelectItem value="custom">{i18n.language === 'th' ? 'กำหนดเอง' : 'Custom'}</SelectItem>
              </SelectContent>
            </Select>

            {/* Custom date range */}
            {dateRange === 'custom' && (
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-[150px] bg-white border-gray-200"
                />
                <span className="text-gray-500">-</span>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-[150px] bg-white border-gray-200"
                />
              </div>
            )}

            {/* Department filter */}
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-[180px] bg-white border-gray-200 shadow-sm">
                <SelectValue placeholder={i18n.language === 'th' ? 'ทุกแผนก' : 'All Departments'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{i18n.language === 'th' ? 'ทุกแผนก' : 'All Departments'}</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id.toString()}>
                    {i18n.language === 'th' ? dept.nameTh : dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* AI Insights Section - Prominent Display */}
        {!loadingAI && !aiError && aiInsights && Array.isArray(aiInsights.insights) && aiInsights.insights.length > 0 && (
          <Card className="border-2 border-gradient-to-r from-purple-200 via-pink-200 to-orange-200 bg-gradient-to-br from-purple-50/50 via-white to-orange-50/50 shadow-lg">
            <CardHeader className="pb-4 bg-gradient-to-r from-purple-100/50 to-orange-100/50 border-b border-purple-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg shadow-md">
                    <Brain className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      {i18n.language === 'th' ? 'AI วิเคราะห์และแนะนำ' : 'AI Insights & Recommendations'}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {i18n.language === 'th' ? 'ข้อมูลเชิงลึกอัจฉริยะจากข้อมูลจริง' : 'Intelligent insights from real data'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-white/80">
                    {aiInsights.summary.critical > 0 && (
                      <span className="text-red-600 font-semibold mr-2">
                        {aiInsights.summary.critical} {i18n.language === 'th' ? 'สำคัญ' : 'Critical'}
                      </span>
                    )}
                    {aiInsights.summary.high > 0 && (
                      <span className="text-orange-600 font-semibold mr-2">
                        {aiInsights.summary.high} {i18n.language === 'th' ? 'สูง' : 'High'}
                      </span>
                    )}
                    {aiInsights.summary.total} {i18n.language === 'th' ? 'รายการ' : 'Total'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {aiInsights.insights.slice(0, 6).map((insight, index) => {
                  const style = getInsightStyle(insight);
                  const Icon = style.icon;
                  return (
                    <div
                      key={index}
                      className={`${style.bg} border-2 ${style.bg.includes('border') ? '' : 'border-gray-200'} rounded-xl p-5 hover:shadow-lg transition-all duration-300 group`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 ${style.iconColor.replace('text-', 'bg-').replace('-600', '-100')} rounded-lg group-hover:scale-110 transition-transform`}>
                          <Icon className={`h-6 w-6 ${style.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold text-gray-800 text-base">
                              {i18n.language === 'th' ? insight.titleTh : insight.title}
                            </h4>
                            <Badge className={`${style.badge} text-xs`}>
                              {insight.severity.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-700 mb-3 leading-relaxed">
                            {i18n.language === 'th' ? insight.descriptionTh : insight.description}
                          </p>
                          <div className="bg-white/70 rounded-lg p-3 border border-gray-200">
                            <div className="flex items-start gap-2 mb-2">
                              <Lightbulb className={`h-4 w-4 ${style.iconColor} mt-0.5 flex-shrink-0`} />
                              <div>
                                <p className="text-xs font-semibold text-gray-600 mb-1">
                                  {i18n.language === 'th' ? 'คำแนะนำ' : 'Recommendation'}
                                </p>
                                <p className="text-sm text-gray-800">
                                  {i18n.language === 'th' ? insight.recommendationTh : insight.recommendation}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 mt-2 pt-2 border-t border-gray-200">
                              <Zap className={`h-4 w-4 ${style.iconColor} mt-0.5 flex-shrink-0`} />
                              <div>
                                <p className="text-xs font-semibold text-gray-600 mb-1">
                                  {i18n.language === 'th' ? 'ผลกระทบ' : 'Impact'}
                                </p>
                                <p className="text-sm text-gray-800">
                                  {i18n.language === 'th' ? insight.impactTh : insight.impact}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {aiInsights.insights.length > 6 && (
                <div className="mt-4 text-center">
                  <Button variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50">
                    {i18n.language === 'th' ? `ดูทั้งหมด ${aiInsights.insights.length} รายการ` : `View All ${aiInsights.insights.length} Insights`}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* AI Insights Loading State */}
        {loadingAI && (
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50/50 via-white to-orange-50/50">
            <CardContent className="p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <Brain className="h-12 w-12 text-purple-500 animate-pulse" />
                <p className="text-gray-600">
                  {i18n.language === 'th' ? 'AI กำลังวิเคราะห์ข้อมูล...' : 'AI is analyzing data...'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Insights Error State */}
        {!loadingAI && aiError && (
          <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50/50 via-white to-orange-50/50">
            <CardContent className="p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <AlertTriangle className="h-12 w-12 text-red-500" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {i18n.language === 'th' ? 'ไม่สามารถโหลด AI วิเคราะห์ได้' : 'Failed to Load AI Insights'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {i18n.language === 'th' ? 'เกิดข้อผิดพลาดในการโหลดข้อมูล AI วิเคราะห์' : 'An error occurred while loading AI insights'}
                  </p>
                  <Button onClick={() => refetchAI()} variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50">
                    {i18n.language === 'th' ? 'ลองใหม่' : 'Retry'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Insights Empty State */}
        {!loadingAI && !aiError && aiInsights && Array.isArray(aiInsights.insights) && aiInsights.insights.length === 0 && (
          <Card className="border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-white">
            <CardContent className="p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {i18n.language === 'th' ? 'ไม่มีปัญหาที่ต้องแจ้งเตือน' : 'No Issues Detected'}
                  </h3>
                  <p className="text-gray-600">
                    {i18n.language === 'th' ? 'ข้อมูลทั้งหมดอยู่ในเกณฑ์ปกติ' : 'All metrics are within normal ranges'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Activity className="h-12 w-12 text-orange-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">{i18n.language === 'th' ? 'กำลังโหลดข้อมูล...' : 'Loading data...'}</p>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview">{i18n.language === 'th' ? 'ภาพรวม' : 'Overview'}</TabsTrigger>
              <TabsTrigger value="attendance">{i18n.language === 'th' ? 'การเข้างาน' : 'Attendance'}</TabsTrigger>
              <TabsTrigger value="expense">{i18n.language === 'th' ? 'ค่าใช้จ่าย' : 'Expense'}</TabsTrigger>
              <TabsTrigger value="employee">{i18n.language === 'th' ? 'พนักงาน' : 'Employee'}</TabsTrigger>
              <TabsTrigger value="payroll">{i18n.language === 'th' ? 'เงินเดือน' : 'Payroll'}</TabsTrigger>
              <TabsTrigger value="leave">{i18n.language === 'th' ? 'การลา' : 'Leave'}</TabsTrigger>
            </TabsList>

            {/* Overview tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Enhanced KPI Cards with Modern Design */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Attendance rate card - Enhanced */}
                <Card className="border-2 border-orange-200/50 bg-gradient-to-br from-orange-50 to-white shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-gray-600 text-sm font-medium mb-2">{i18n.language === 'th' ? 'อัตราการเข้างาน' : 'Attendance Rate'}</p>
                        <p className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent mb-1">
                          {attendanceKPI ? `${attendanceKPI.summary.employeeAttendanceRate?.toFixed(1) || attendanceKPI.summary.attendanceRate.toFixed(1)}%` : '0%'}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className={`h-2 flex-1 rounded-full ${attendanceKPI && (attendanceKPI.summary.employeeAttendanceRate || attendanceKPI.summary.attendanceRate) >= 90 ? 'bg-green-500' : attendanceKPI && (attendanceKPI.summary.employeeAttendanceRate || attendanceKPI.summary.attendanceRate) >= 80 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                        </div>
                        <p className="text-gray-500 text-xs mt-2">
                          {i18n.language === 'th' ? (
                            <>
                              <span className="font-semibold text-gray-700">
                                {attendanceKPI?.summary.uniqueEmployeesAttended || 0}
                              </span>
                              {' / '}
                              <span className="font-semibold text-gray-700">
                                {attendanceKPI?.summary.totalEmployees || attendanceKPI?.summary.uniqueEmployeesInRecords || 0}
                              </span>
                              {' '}คนเข้างาน
                            </>
                          ) : (
                            <>
                              <span className="font-semibold text-gray-700">
                                {attendanceKPI?.summary.uniqueEmployeesAttended || 0}
                              </span>
                              {' / '}
                              <span className="font-semibold text-gray-700">
                                {attendanceKPI?.summary.totalEmployees || attendanceKPI?.summary.uniqueEmployeesInRecords || 0}
                              </span>
                              {' '}employees attended
                            </>
                          )}
                        </p>
                        {attendanceKPI && attendanceKPI.summary.totalRecords > 0 && (
                          <p className="text-gray-400 text-xs mt-1">
                            {i18n.language === 'th' 
                              ? `บันทึกการเข้างาน ${attendanceKPI.summary.totalRecords} ครั้ง` 
                              : `${attendanceKPI.summary.totalRecords} attendance records`}
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                        <Clock className="h-7 w-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Total expenses card - Enhanced */}
                <Card className="border-2 border-blue-200/50 bg-gradient-to-br from-blue-50 to-white shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-gray-600 text-sm font-medium mb-2">{i18n.language === 'th' ? 'ค่าใช้จ่ายรวม' : 'Total Expenses'}</p>
                        <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-1">
                          {expenseKPI ? `฿${(expenseKPI.summary.totalAmount / 1000).toFixed(1)}K` : '฿0'}
                        </p>
                        <p className="text-gray-500 text-xs mt-2">
                          {expenseKPI?.summary.totalExpenses || 0} {i18n.language === 'th' ? 'รายการ' : 'items'} • 
                          <span className="ml-1 text-green-600 font-semibold">
                            {expenseKPI ? `${((expenseKPI.summary.paidAmount / expenseKPI.summary.totalAmount) * 100).toFixed(0)}%` : '0%'} {i18n.language === 'th' ? 'จ่ายแล้ว' : 'Paid'}
                          </span>
                        </p>
                      </div>
                      <div className="p-4 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                        <DollarSign className="h-7 w-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Total employees card - Enhanced */}
                <Card className="border-2 border-green-200/50 bg-gradient-to-br from-green-50 to-white shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-green-200/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-gray-600 text-sm font-medium mb-2">{i18n.language === 'th' ? 'จำนวนพนักงานทั้งหมด' : 'Total Employees'}</p>
                        <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent mb-1">
                          {employeeKPI?.summary.totalEmployees || 0}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span className="text-xs text-gray-600">
                              {i18n.language === 'th' ? 'ใช้งาน' : 'Active'}: {employeeKPI?.summary.activeEmployees || 0}
                            </span>
                          </div>
                        </div>
                        {employeeKPI && employeeKPI.summary.turnoverRate > 0 && (
                          <p className="text-xs text-orange-600 mt-1 font-medium">
                            {i18n.language === 'th' ? 'อัตราการลาออก' : 'Turnover'}: {employeeKPI.summary.turnoverRate.toFixed(1)}%
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                        <Users className="h-7 w-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Total payroll card - Enhanced */}
                <Card className="border-2 border-purple-200/50 bg-gradient-to-br from-purple-50 to-white shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/20 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-gray-600 text-sm font-medium mb-2">{i18n.language === 'th' ? 'เงินเดือนรวม' : 'Total Payroll'}</p>
                        <p className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mb-1">
                          {payrollKPI && payrollKPI.summary.totalRecords > 0 
                            ? `฿${(payrollKPI.summary.totalNetSalary / 1000000).toFixed(1)}M` 
                            : '฿0'}
                        </p>
                        <p className="text-gray-500 text-xs mt-2">
                          {i18n.language === 'th' ? 'เฉลี่ย' : 'Avg'}: ฿{payrollKPI?.summary.avgNetSalary?.toLocaleString() || '0'}
                          {payrollKPI && payrollKPI.summary.totalRecords > 0 && (
                            <span className="text-gray-400 ml-1">
                              ({i18n.language === 'th' ? 'จาก' : 'from'} {payrollKPI.summary.totalRecords} {i18n.language === 'th' ? 'รายการ' : 'records'})
                            </span>
                          )}
                        </p>
                        {payrollKPI && payrollKPI.summary.totalRecords === 0 && (
                          <p className="text-orange-500 text-xs mt-1 font-medium">
                            {i18n.language === 'th' ? 'ยังไม่มีข้อมูลเงินเดือน' : 'No payroll data available'}
                          </p>
                        )}
                        {payrollKPI && payrollKPI.summary.totalOvertime > 0 && (
                          <p className="text-xs text-orange-600 mt-1 font-medium">
                            OT: ฿{(payrollKPI.summary.totalOvertime / 1000).toFixed(1)}K
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                        <Briefcase className="h-7 w-7 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick statistics charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Attendance distribution */}
                <Card className="border-gray-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-orange-500" />
                      {i18n.language === 'th' ? 'การกระจายการเข้างาน' : 'Attendance Distribution'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={attendancePieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={3}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {attendancePieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Expense category distribution */}
                <Card className="border-gray-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-orange-500" />
                      {i18n.language === 'th' ? 'การกระจายหมวดหมู่ค่าใช้จ่าย' : 'Expense Category Distribution'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={expenseCategoryData.slice(0, 5)}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="amount" fill="#EA580C" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Attendance tab */}
            <TabsContent value="attendance" className="space-y-6">
              {attendanceKPI && (
                <>
                  {/* Attendance statistics cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-green-100 bg-green-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'ตรงเวลา' : 'On Time'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{attendanceKPI.summary.presentCount}</p>
                          </div>
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-yellow-100 bg-yellow-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'มาสาย' : 'Late'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{attendanceKPI.summary.lateCount}</p>
                          </div>
                          <Clock className="h-8 w-8 text-yellow-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-red-100 bg-red-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'ขาดงาน' : 'Absent'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{attendanceKPI.summary.absentCount}</p>
                          </div>
                          <XCircle className="h-8 w-8 text-red-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-blue-100 bg-blue-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'อัตราการเข้างาน' : 'Attendance Rate'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{attendanceKPI.summary.attendanceRate.toFixed(1)}%</p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Attendance trend chart */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <Activity className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'แนวโน้มการเข้างาน' : 'Attendance Trend'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={attendanceKPI?.dailyTrend || []}>
                            <defs>
                              <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#EA580C" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                              </linearGradient>
                              <linearGradient id="colorLate" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FDBA74" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#FDBA74" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Legend />
                            <Area type="monotone" dataKey="present" stroke="#EA580C" fill="url(#colorPresent)" name={i18n.language === 'th' ? 'ตรงเวลา' : 'On Time'} />
                            <Area type="monotone" dataKey="late" stroke="#FDBA74" fill="url(#colorLate)" name={i18n.language === 'th' ? 'มาสาย' : 'Late'} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Department attendance statistics */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'สถิติการเข้างานตามแผนก' : 'Department Attendance Statistics'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={attendanceKPI?.departmentBreakdown || []} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                            <XAxis type="number" tick={{ fontSize: 12 }} />
                            <YAxis type="category" dataKey="department" tick={{ fontSize: 12 }} width={100} />
                            <Tooltip />
                            <Bar dataKey="present" fill="#EA580C" name={i18n.language === 'th' ? 'ตรงเวลา' : 'On Time'} />
                            <Bar dataKey="late" fill="#FDBA74" name={i18n.language === 'th' ? 'มาสาย' : 'Late'} />
                            <Bar dataKey="absent" fill="#FED7AA" name={i18n.language === 'th' ? 'ขาดงาน' : 'Absent'} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Expense tab */}
            <TabsContent value="expense" className="space-y-6">
              {expenseKPI && (
                <>
                  {/* Expense statistics cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-orange-100 bg-orange-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'ค่าใช้จ่ายรวม' : 'Total Expenses'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{expenseKPI.summary.totalAmount.toLocaleString()}</p>
                          </div>
                          <DollarSign className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-yellow-100 bg-yellow-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'รออนุมัติ' : 'Pending'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{expenseKPI.summary.pendingAmount.toLocaleString()}</p>
                          </div>
                          <Clock className="h-8 w-8 text-yellow-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-green-100 bg-green-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'จ่ายแล้ว' : 'Paid'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{expenseKPI.summary.paidAmount.toLocaleString()}</p>
                          </div>
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-blue-100 bg-blue-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'ค่าใช้จ่ายเฉลี่ย' : 'Avg Expense'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{expenseKPI.summary.avgExpenseAmount.toLocaleString()}</p>
                          </div>
                          <Target className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Expense trend chart */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'แนวโน้มค่าใช้จ่าย' : 'Expense Trend'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={expenseKPI?.dailyTrend || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="amount" stroke="#EA580C" strokeWidth={2} name={i18n.language === 'th' ? 'จำนวนเงิน' : 'Amount'} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Expense category and department statistics */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <FileText className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'สถิติหมวดหมู่ค่าใช้จ่าย' : 'Expense Category Statistics'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={expenseCategoryData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={3}
                                dataKey="amount"
                                label={({ category, percentage }) => `${category} ${percentage.toFixed(0)}%`}
                              >
                                {expenseCategoryData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <Briefcase className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'สถิติค่าใช้จ่ายตามแผนก' : 'Department Expense Statistics'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={(expenseKPI?.departmentBreakdown || []).slice(0, 8)}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="department" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={100} />
                              <YAxis tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Bar dataKey="amount" fill="#EA580C" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </TabsContent>

            {/* Employee tab */}
            <TabsContent value="employee" className="space-y-6">
              {employeeKPI && (
                <>
                  {/* Employee statistics cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-blue-100 bg-blue-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'จำนวนพนักงานทั้งหมด' : 'Total Employees'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{employeeKPI.summary.totalEmployees}</p>
                          </div>
                          <Users className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-green-100 bg-green-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'อัตราการผ่านทดลองงาน' : 'Probation Pass Rate'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{employeeKPI.summary.probationPassRate.toFixed(1)}%</p>
                          </div>
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-red-100 bg-red-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'อัตราการลาออก' : 'Turnover Rate'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{employeeKPI.summary.turnoverRate.toFixed(1)}%</p>
                          </div>
                          <TrendingDown className="h-8 w-8 text-red-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-orange-100 bg-orange-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'พนักงานที่ใช้งาน' : 'Active Employees'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{employeeKPI.summary.activeEmployees}</p>
                          </div>
                          <Activity className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Department and position distribution */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <Briefcase className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'การกระจายตามแผนก' : 'Department Distribution'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={employeeKPI?.departmentBreakdown || []}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="department" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={100} />
                              <YAxis tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Bar dataKey="count" fill="#EA580C" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <Users className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'การกระจายตามตำแหน่ง' : 'Position Distribution'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={employeeKPI?.positionBreakdown || []}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={3}
                                dataKey="count"
                                label={({ position, percentage }) => `${position} ${percentage.toFixed(0)}%`}
                              >
                                {employeeKPI.positionBreakdown.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Hiring trend */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'แนวโน้มการรับพนักงาน' : 'Hiring Trend'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={employeeKPI?.monthlyHires || []}>
                            <defs>
                              <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#EA580C" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Area type="monotone" dataKey="count" stroke="#EA580C" fill="url(#colorHires)" name={i18n.language === 'th' ? 'จำนวนพนักงานใหม่' : 'New Hires'} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Payroll tab */}
            <TabsContent value="payroll" className="space-y-6">
              {payrollKPI && (
                <>
                  {/* Payroll statistics cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-green-100 bg-green-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'เงินเดือนรวม' : 'Total Payroll'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{payrollKPI.summary.totalNetSalary.toLocaleString()}</p>
                          </div>
                          <DollarSign className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-blue-100 bg-blue-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'เงินเดือนเฉลี่ย' : 'Avg Salary'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{payrollKPI.summary.avgNetSalary.toLocaleString()}</p>
                          </div>
                          <Target className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-orange-100 bg-orange-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'ค่าล่วงเวลา' : 'Overtime'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{(payrollKPI?.summary.totalOvertime || 0).toLocaleString()}</p>
                          </div>
                          <Clock className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-purple-100 bg-purple-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'โบนัส' : 'Bonus'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">฿{payrollKPI.summary.totalBonus.toLocaleString()}</p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-purple-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Payroll trend and distribution */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'แนวโน้มเงินเดือน' : 'Payroll Trend'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={payrollKPI?.monthlyTrend || []}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                              <YAxis tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Line type="monotone" dataKey="totalSalary" stroke="#EA580C" strokeWidth={2} name={i18n.language === 'th' ? 'เงินเดือนรวม' : 'Total Salary'} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <BarChart3 className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'การกระจายเงินเดือน' : 'Salary Distribution'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={salaryDistributionData}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                              <YAxis tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Bar dataKey="count" fill="#EA580C" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Department payroll statistics */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'สถิติเงินเดือนตามแผนก' : 'Department Payroll Statistics'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={payrollKPI?.departmentBreakdown || []} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                            <XAxis type="number" tick={{ fontSize: 12 }} />
                            <YAxis type="category" dataKey="department" tick={{ fontSize: 12 }} width={100} />
                            <Tooltip />
                            <Bar dataKey="avgSalary" fill="#EA580C" name={i18n.language === 'th' ? 'เงินเดือนเฉลี่ย' : 'Avg Salary'} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Leave tab */}
            <TabsContent value="leave" className="space-y-6">
              {leaveKPI && (
                <>
                  {/* Leave statistics cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-blue-100 bg-blue-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'จำนวนวันลารวม' : 'Total Leave Days'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{leaveKPI.summary.totalDays.toFixed(0)}</p>
                          </div>
                          <Calendar className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-yellow-100 bg-yellow-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'รออนุมัติ' : 'Pending'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{leaveKPI.summary.pendingCount}</p>
                          </div>
                          <Clock className="h-8 w-8 text-yellow-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-green-100 bg-green-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'อัตราการอนุมัติ' : 'Approval Rate'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{leaveKPI.summary.approvalRate.toFixed(1)}%</p>
                          </div>
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-orange-100 bg-orange-50/50">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-gray-600 text-sm">{i18n.language === 'th' ? 'จำนวนวันเฉลี่ย' : 'Avg Days'}</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{leaveKPI.summary.avgDaysPerRequest.toFixed(1)}</p>
                          </div>
                          <Target className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Leave trend and type distribution */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'แนวโน้มการลา' : 'Leave Trend'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={leaveKPI?.dailyTrend || []}>
                              <defs>
                                <linearGradient id="colorLeave" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#EA580C" stopOpacity={0.3} />
                                  <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                              <YAxis tick={{ fontSize: 12 }} />
                              <Tooltip />
                              <Area type="monotone" dataKey="days" stroke="#EA580C" fill="url(#colorLeave)" name={i18n.language === 'th' ? 'จำนวนวันลา' : 'Leave Days'} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-gray-100 shadow-sm">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <FileText className="h-5 w-5 text-orange-500" />
                          {i18n.language === 'th' ? 'การกระจายประเภทการลา' : 'Leave Type Distribution'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={leaveTypeData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={3}
                                dataKey="days"
                                label={({ type, percentage }) => `${type} ${percentage.toFixed(0)}%`}
                              >
                                {leaveTypeData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Department leave statistics */}
                  <Card className="border-gray-100 shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-orange-500" />
                        {i18n.language === 'th' ? 'สถิติการลาตามแผนก' : 'Department Leave Statistics'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={(leaveKPI?.departmentBreakdown || []).slice(0, 8)}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="department" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={100} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Bar dataKey="days" fill="#EA580C" radius={[8, 8, 0, 0]} name={i18n.language === 'th' ? 'จำนวนวันลา' : 'Leave Days'} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

