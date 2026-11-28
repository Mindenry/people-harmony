import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  Target,
  Zap,
  Brain,
  Sparkles,
  Clock,
  Calendar,
  DollarSign,
  FileText,
  Search,
  Filter,
  BarChart3,
  Star,
  Trophy,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { 
  employeePerformanceApi, 
  departmentApi,
  EmployeePerformance,
  EmployeePerformanceDetail
} from "@/services/apiService";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const GRADE_COLORS: Record<string, string> = {
  S: '#FFD700', // Gold
  A: '#10B981', // Green
  B: '#3B82F6', // Blue
  C: '#F59E0B', // Orange
  D: '#EF4444', // Red
  F: '#DC2626', // Dark Red
};

const GRADE_LABELS: Record<string, string> = {
  S: 'S - Superior',
  A: 'A - Excellent',
  B: 'B - Good',
  C: 'C - Average',
  D: 'D - Below Average',
  F: 'F - Needs Improvement',
};

export default function EmployeePerformancePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year' | 'custom'>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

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

  // Get employee performance data
  const { data: performanceData, isLoading, error } = useQuery({
    queryKey: ['employeePerformance', dateParams.start, dateParams.end, departmentId],
    queryFn: () => employeePerformanceApi.getAll({
      startDate: dateParams.start,
      endDate: dateParams.end,
      departmentId
    })
  });

  // Get employee detail
  const { data: employeeDetail } = useQuery({
    queryKey: ['employeePerformanceDetail', selectedEmployee],
    queryFn: () => employeePerformanceApi.getDetail(selectedEmployee!),
    enabled: !!selectedEmployee && detailDialogOpen
  });

  // Filter employees by search term
  const filteredEmployees = performanceData?.employees.filter(emp => {
    const searchLower = searchTerm.toLowerCase();
    return (
      emp.employee.name.toLowerCase().includes(searchLower) ||
      emp.employee.nameTh.toLowerCase().includes(searchLower) ||
      emp.employee.employeeId.toLowerCase().includes(searchLower) ||
      emp.employee.department.toLowerCase().includes(searchLower) ||
      emp.employee.position.toLowerCase().includes(searchLower)
    );
  }) || [];

  // Prepare radar chart data
  const getRadarData = (emp: EmployeePerformance) => [
    { subject: i18n.language === 'th' ? 'การเข้างาน' : 'Attendance', value: emp.performance.attendanceScore, fullMark: 100 },
    { subject: i18n.language === 'th' ? 'ความตรงเวลา' : 'Punctuality', value: emp.performance.punctualityScore, fullMark: 100 },
    { subject: i18n.language === 'th' ? 'การลา' : 'Leave', value: emp.performance.leaveScore, fullMark: 100 },
    { subject: i18n.language === 'th' ? 'ค่าใช้จ่าย' : 'Expense', value: emp.performance.expenseScore, fullMark: 100 },
    { subject: i18n.language === 'th' ? 'OT' : 'Overtime', value: emp.performance.otScore, fullMark: 100 },
    { subject: i18n.language === 'th' ? 'ประสิทธิภาพ' : 'Productivity', value: emp.performance.productivityScore, fullMark: 100 },
  ];

  // Grade distribution chart data
  const gradeChartData = performanceData ? [
    { name: 'S', value: performanceData.summary.gradeDistribution.S, color: GRADE_COLORS.S },
    { name: 'A', value: performanceData.summary.gradeDistribution.A, color: GRADE_COLORS.A },
    { name: 'B', value: performanceData.summary.gradeDistribution.B, color: GRADE_COLORS.B },
    { name: 'C', value: performanceData.summary.gradeDistribution.C, color: GRADE_COLORS.C },
    { name: 'D', value: performanceData.summary.gradeDistribution.D, color: GRADE_COLORS.D },
    { name: 'F', value: performanceData.summary.gradeDistribution.F, color: GRADE_COLORS.F },
  ] : [];

  const handleViewDetail = (employeeId: number) => {
    setSelectedEmployee(employeeId);
    setDetailDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary/5 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1920px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-primary/10 via-white to-blue-500/10 p-6 rounded-2xl border border-border/50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold text-foreground">
                  {i18n.language === 'th' ? 'ประเมินประสิทธิภาพพนักงาน' : 'Employee Performance Evaluation'}
                </h1>
              </div>
              <p className="text-muted-foreground mt-1.5 text-sm">
                {i18n.language === 'th' 
                  ? 'คำนวณอัตโนมัติจากข้อมูลจริง: การเข้างาน, การลา, ค่าใช้จ่าย, OT และอื่นๆ' 
                  : 'Automatically calculated from real data: Attendance, Leave, Expenses, OT, and more'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
          {/* Date range selection */}
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-[150px] bg-white border-border shadow-sm">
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
                className="w-[150px] bg-white border-border"
              />
              <span className="text-muted-foreground">-</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-[150px] bg-white border-border"
              />
            </div>
          )}

          {/* Department filter */}
          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <SelectTrigger className="w-[180px] bg-white border-border shadow-sm">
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

        {/* Summary Cards */}
        {performanceData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {i18n.language === 'th' ? 'พนักงานทั้งหมด' : 'Total Employees'}
                  </p>
                  <p className="text-[24px] font-semibold text-foreground">
                    {performanceData.summary.totalEmployees}
                  </p>
                </div>
                <Users className="h-12 w-12 text-purple-400" />
              </div>
            </CardContent>
          </Card>

            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-white shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {i18n.language === 'th' ? 'คะแนนเฉลี่ย' : 'Average Score'}
                    </p>
                    <p className="text-[24px] font-semibold text-primary">
                      {performanceData.summary.avgScore.toFixed(1)}
                    </p>
                  </div>
                  <Target className="h-12 w-12 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {i18n.language === 'th' ? 'เกรด A ขึ้นไป' : 'Grade A+'}
                    </p>
                    <p className="text-[24px] font-semibold text-green-600">
                      {performanceData.summary.gradeDistribution.S + performanceData.summary.gradeDistribution.A}
                    </p>
                  </div>
                  <Trophy className="h-12 w-12 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {i18n.language === 'th' ? 'เกรด S' : 'Grade S'}
                  </p>
                  <p className="text-[24px] font-semibold text-blue-600">
                    {performanceData.summary.gradeDistribution.S}
                  </p>
                </div>
                <Star className="h-12 w-12 text-blue-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Grade Distribution Chart */}
        {performanceData && (
          <Card className="border-2 border-primary/20 from-primary/10 via-primary/20 to-primary/10 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-foreground" />
              {i18n.language === 'th' ? 'การกระจายเกรด' : 'Grade Distribution'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={gradeChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {gradeChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        )}

        {/* Search */}
        <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground/70 h-4 w-4" />
          <Input
            placeholder={i18n.language === 'th' ? 'ค้นหาพนักงาน...' : 'Search employees...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

        {/* Employee Performance List */}
        {isLoading && (
          <Card className="shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <Brain className="h-12 w-12 text-purple-500 animate-pulse" />
              <p className="text-muted-foreground">
                {i18n.language === 'th' ? 'AI กำลังคำนวณประสิทธิภาพ...' : 'AI is calculating performance...'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

        {error && (
          <Card className="border-red-200 shadow-sm">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600">
              {i18n.language === 'th' ? 'เกิดข้อผิดพลาดในการโหลดข้อมูล' : 'Error loading data'}
            </p>
          </CardContent>
        </Card>
      )}

        {performanceData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredEmployees.map((emp) => (
              <Card 
                key={emp.employee.id} 
                className="border-2 hover:shadow-lg transition-all duration-300 cursor-pointer shadow-sm"
                style={{ borderColor: GRADE_COLORS[emp.performance.grade] + '40' }}
                onClick={() => handleViewDetail(emp.employee.id)}
              >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border-2" style={{ borderColor: GRADE_COLORS[emp.performance.grade] }}>
                      <AvatarImage src={emp.employee.profileImage} />
                      <AvatarFallback className="text-lg">
                        {emp.employee.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg mb-1">
                        {i18n.language === 'th' ? emp.employee.nameTh : emp.employee.name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {emp.employee.department} • {emp.employee.position}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        ID: {emp.employee.employeeId}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge 
                      className="text-[24px] font-semibold px-3 py-1"
                      style={{ 
                        backgroundColor: GRADE_COLORS[emp.performance.grade],
                        color: 'white'
                      }}
                    >
                      {emp.performance.grade}
                    </Badge>
                    <p className="text-[24px] font-semibold mt-2" style={{ color: GRADE_COLORS[emp.performance.grade] }}>
                      {emp.performance.overallScore}
                    </p>
                    <p className="text-xs text-muted-foreground">/ 100</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Mini Radar Chart */}
                <div className="h-48 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={getRadarData(emp)}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar
                        name="Score"
                        dataKey="value"
                        stroke={GRADE_COLORS[emp.performance.grade]}
                        fill={GRADE_COLORS[emp.performance.grade]}
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground/70" />
                    <span className="text-muted-foreground">
                      {i18n.language === 'th' ? 'เข้างาน' : 'Present'}: {emp.metrics.presentCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">
                      {i18n.language === 'th' ? 'มาสาย' : 'Late'}: {emp.metrics.lateCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-400" />
                    <span className="text-muted-foreground">
                      {i18n.language === 'th' ? 'ลา' : 'Leave'}: {emp.metrics.leaveDays} {i18n.language === 'th' ? 'วัน' : 'days'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-400" />
                    <span className="text-muted-foreground">
                      OT: {emp.metrics.otHours.toFixed(1)} {i18n.language === 'th' ? 'ชม.' : 'hrs'}
                    </span>
                  </div>
                </div>

                {/* Performance Insights */}
                {emp.performance.insights.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="h-4 w-4 text-purple-500" />
                      <span className="text-xs font-semibold text-foreground">
                        {i18n.language === 'th' ? 'ข้อมูลเชิงลึกและคำแนะนำ' : 'Insights & Recommendations'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {emp.performance.insights.slice(0, 2).map((insight, idx) => (
                        <div key={idx} className="text-xs text-foreground bg-muted/40 p-2 rounded">
                          {insight}
                        </div>
                      ))}
                    </div>
                    {emp.performance.insights.length > 2 && (
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        {i18n.language === 'th' ? `+ ${emp.performance.insights.length - 2} รายการเพิ่มเติม` : `+ ${emp.performance.insights.length - 2} more items`}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
            ))}
          </div>
        )}

        {/* Employee Detail Dialog */}
        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-foreground" />
              {i18n.language === 'th' ? 'รายละเอียดประสิทธิภาพ' : 'Performance Details'}
            </DialogTitle>
          </DialogHeader>
          {employeeDetail && (
            <div className="space-y-6">
              {/* Employee Info */}
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Avatar className="h-20 w-20 border border-border">
                  <AvatarImage src={employeeDetail.employee.profileImage} />
                  <AvatarFallback className="text-2xl">
                    {employeeDetail.employee.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">
                    {i18n.language === 'th' ? employeeDetail.employee.nameTh : employeeDetail.employee.name}
                  </h3>
                  <p className="text-muted-foreground">
                    {employeeDetail.employee.department} • {employeeDetail.employee.position}
                  </p>
                </div>
              </div>

              {/* Monthly Performance Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>
                    {i18n.language === 'th' ? 'ประสิทธิภาพรายเดือน' : 'Monthly Performance'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={employeeDetail.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="monthName" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="performance.overallScore" 
                        stroke="#8B5CF6" 
                        strokeWidth={3}
                        name={i18n.language === 'th' ? 'คะแนนรวม' : 'Overall Score'}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Monthly Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {employeeDetail.monthlyData.map((month, index) => (
                  <Card key={index} className="border-2" style={{ borderColor: GRADE_COLORS[month.performance.grade] + '40' }}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">{month.monthName}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center mb-4">
                        <Badge 
                          className="text-[24px] font-semibold px-4 py-2 mb-2"
                          style={{ 
                            backgroundColor: GRADE_COLORS[month.performance.grade],
                            color: 'white'
                          }}
                        >
                          {month.performance.grade}
                        </Badge>
                        <p className="text-[24px] font-semibold" style={{ color: GRADE_COLORS[month.performance.grade] }}>
                          {month.performance.overallScore}
                        </p>
                        <p className="text-xs text-muted-foreground">/ 100</p>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{i18n.language === 'th' ? 'เข้างาน' : 'Present'}:</span>
                          <span className="font-semibold">{month.metrics.presentCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{i18n.language === 'th' ? 'มาสาย' : 'Late'}:</span>
                          <span className="font-semibold text-primary">{month.metrics.lateCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{i18n.language === 'th' ? 'ลา' : 'Leave'}:</span>
                          <span className="font-semibold">{month.metrics.leaveDays} {i18n.language === 'th' ? 'วัน' : 'days'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">OT:</span>
                          <span className="font-semibold text-yellow-600">{month.metrics.otHours.toFixed(1)} {i18n.language === 'th' ? 'ชม.' : 'hrs'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

