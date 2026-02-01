import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { userApi, leaveApi, attendanceApi, newsApi, departmentApi, probationApi, resignationApi } from "@/services/apiService";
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
  AreaChart,
  Area,
} from "recharts";
import {
  ChevronRight,
  ChevronLeft,
  Users,
  Clock,
  UserCheck,
  UserX,
  Calendar as CalendarIcon,
  TrendingUp,
  Bell,
  Briefcase,
  FileCheck,
  Timer,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

  // Fetch data using React Query
  const { data: employees = [] } = useQuery({ queryKey: ['employees'], queryFn: userApi.getAll });
  const { data: leaveRequests = [] } = useQuery({ queryKey: ['leaves'], queryFn: leaveApi.getAll });
  const { data: attendances = [] } = useQuery({ queryKey: ['attendance'], queryFn: attendanceApi.getAll });
  const { data: news = [] } = useQuery({ queryKey: ['news'], queryFn: newsApi.getAll });
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: departmentApi.getAll });
  const { data: probations = [] } = useQuery({ queryKey: ['probations'], queryFn: probationApi.getAll });
  const { data: resignations = [] } = useQuery({ queryKey: ['resignations'], queryFn: resignationApi.getAll });

  // Calculate real stats from data
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const probationEmployees = employees.filter((e) => e.status === "Probation").length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;
  const pendingApprovals = pendingLeaves; // Approvals derived from leaves
  const pendingProbations = probations.filter((p) => p.status === "In Progress").length;
  const pendingResignations = resignations.filter((r) => r.status === "Pending").length;

  // Attendance stats for today
  const todayStr = new Date().toISOString().split("T")[0];
  const todayAttendance = attendances.filter((a) => a.date === todayStr);
  const presentCount = todayAttendance.filter((a) => a.status === "Present").length;
  const lateCount = todayAttendance.filter((a) => a.status === "Late").length;
  const absentCount = Math.max(0, activeEmployees - presentCount - lateCount);

  const attendancePieData = [
    { name: t('dashboard.onTime'), value: presentCount || 3, color: "#EA580C" },
    { name: t('dashboard.late'), value: lateCount || 1, color: "#FDBA74" },
    { name: t('dashboard.absent'), value: absentCount || 1, color: "#FED7AA" },
  ];

  // Department distribution
  const departmentData = departments.slice(0, 5).map((d) => ({
    name: d.nameTh || d.name,
    value: d.employeeCount,
  }));

  // Mock weekly attendance trend
  const weeklyTrend = [
    { day: "จ.", present: 42, late: 3 },
    { day: "อ.", present: 44, late: 2 },
    { day: "พ.", present: 40, late: 4 },
    { day: "พฤ.", present: 43, late: 2 },
    { day: "ศ.", present: 45, late: 1 },
  ];

  // Get pinned news
  const pinnedNews = news.filter((n) => n.pinned).slice(0, 3);

  // Get recent pending items (derived from leaves)
  const recentApprovals = leaveRequests.filter((l) => l.status === "Pending").slice(0, 4).map((l) => ({
    id: l.id,
    type: "Leave" as const,
    requesterId: l.employeeId,
    requesterName: l.employeeName,
    title: `Request ${l.type}`,
    description: l.reason || "-",
    status: l.status,
    createdAt: l.createdAt,
    relatedId: l.id
  }));

  const currentMonth = calendarMonth.toLocaleDateString(i18n.language === 'th' ? "th-TH" : "en-US", { month: "long", year: "numeric" });

  // Calendar navigation handlers
  const handlePreviousMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));
  };

  // Handle date selection
  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    if (selectedDate) {
      setCalendarMonth(selectedDate);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {t('dashboard.title')}
            </h1>
            <p className="text-gray-500 mt-1">{t('dashboard.subtitle')}</p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link to="/approvals">
              <Button
                variant="outline"
                className="border-orange-200 text-orange-600 hover:bg-orange-50"
              >
                <Bell className="h-4 w-4 mr-2" />
                {t('dashboard.notifications')}
                {pendingApprovals > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                    {pendingApprovals}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stats Row - Orange Theme */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/employees" className="group">
            <Card className="border-orange-100 shadow-sm bg-white hover:shadow-md transition-all duration-300 hover:border-orange-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">{t('dashboard.allEmployees')}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{employees.length}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {t('dashboard.active')} {activeEmployees} • {t('dashboard.probation')} {probationEmployees}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                    <Users className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/approvals" className="group">
            <Card className="border-orange-100 shadow-sm bg-white hover:shadow-md transition-all duration-300 hover:border-orange-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">{t('dashboard.pendingApproval')}</p>
                    <p className="text-3xl font-bold text-orange-600 mt-1">{pendingApprovals}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {t('dashboard.leaveCount', { count: pendingLeaves })}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                    <Clock className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/employees/probation" className="group">
            <Card className="border-orange-100 shadow-sm bg-white hover:shadow-md transition-all duration-300 hover:border-orange-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">{t('dashboard.pendingProbation')}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{pendingProbations}</p>
                    <p className="text-gray-400 text-xs mt-1">{t('dashboard.pendingProbationDesc')}</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                    <UserCheck className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/employees/resignation" className="group">
            <Card className="border-orange-100 shadow-sm bg-white hover:shadow-md transition-all duration-300 hover:border-orange-200">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">{t('dashboard.pendingResignation')}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{pendingResignations}</p>
                    <p className="text-gray-400 text-xs mt-1">{t('dashboard.pendingResignationDesc')}</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                    <UserX className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column - Calendar & Pending Items */}
          <div className="lg:col-span-4 space-y-6">
            {/* Calendar Card */}
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="pb-2 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-orange-500" />
                    {t('dashboard.calendar')}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-orange-600 hover:bg-orange-50"
                      onClick={handlePreviousMonth}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium text-gray-600 min-w-[120px] text-center">
                      {currentMonth}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-orange-600 hover:bg-orange-50"
                      onClick={handleNextMonth}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={handleDateSelect}
                  month={calendarMonth}
                  onMonthChange={setCalendarMonth}
                  className="rounded-lg w-full"
                  classNames={{
                    head_cell: "text-gray-500 font-medium text-sm w-10",
                    cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-transparent",
                    day: "h-9 w-9 p-0 font-normal hover:bg-orange-50 rounded-full transition-colors cursor-pointer",
                    day_selected: "bg-[#D97706] text-white hover:bg-[#B45309] focus:bg-[#D97706]",
                    day_today: "bg-orange-100 text-orange-700 font-semibold",
                    nav: "hidden",
                    caption: "flex justify-center pt-1 relative items-center mb-4",
                  }}
                />
              </CardContent>
            </Card>

            {/* Pending Approvals Card */}
            <Card className="border-gray-100 shadow-sm">
              <CardHeader className="pb-3 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-orange-500" />
                    {t('dashboard.pendingApproval')}
                  </CardTitle>
                  <Link to="/approvals">
                    <Button variant="ghost" size="sm" className="text-orange-600 hover:bg-orange-50 h-8 px-2 text-xs">
                      {t('dashboard.viewAll')} <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {recentApprovals.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-gray-200" />
                    <p className="text-sm">{t('dashboard.noPending')}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentApprovals.map((item) => (
                      <Link
                        key={item.id}
                        to={`/approvals?type=${item.type.toLowerCase()}&id=${item.id}`}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-orange-50/50 transition-colors border border-transparent hover:border-orange-100 cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
                            <Timer className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{item.title}</p>
                            <p className="text-xs text-gray-500">{item.requesterName}</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700">
                          {item.type}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Charts & Analytics */}
          <div className="lg:col-span-8 space-y-6">
            {/* Attendance Overview */}
            <Card className="border-gray-100 shadow-sm">
              <CardHeader className="pb-2 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    {t('dashboard.attendanceOverview')}
                  </CardTitle>
                  <Link to="/attendance/daily">
                    <Button variant="ghost" size="sm" className="text-orange-600 hover:bg-orange-50 h-8 px-2 text-xs">
                      {t('dashboard.viewDetails')} <ArrowUpRight className="h-3 w-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Attendance Pie */}
                  <div className="flex items-center justify-center">
                    <div className="relative w-[200px] h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={attendancePieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={85}
                            paddingAngle={3}
                            dataKey="value"
                            stroke="none"
                          >
                            {attendancePieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-gray-800">{activeEmployees}</p>
                          <p className="text-xs text-gray-500">{t('dashboard.employees')}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Attendance Stats */}
                  <div className="flex flex-col justify-center gap-4">
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-[#EBCFB2]/20 border border-orange-100">
                      <div className="w-12 h-12 rounded-xl bg-[#D97706] flex items-center justify-center">
                        <CheckCircle2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-800">{presentCount}</p>
                        <p className="text-sm text-gray-600">{t('dashboard.onTime')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-orange-50 border border-orange-100">
                      <div className="w-12 h-12 rounded-xl bg-orange-400 flex items-center justify-center">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-800">{lateCount}</p>
                        <p className="text-sm text-gray-600">{t('dashboard.late')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-orange-50/50 border border-orange-100/50">
                      <div className="w-12 h-12 rounded-xl bg-orange-300 flex items-center justify-center">
                        <AlertTriangle className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-800">{absentCount}</p>
                        <p className="text-sm text-gray-600">{t('dashboard.absent')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weekly Trend Chart */}
            <Card className="border-gray-100 shadow-sm">
              <CardHeader className="pb-2 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
                <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-orange-500" />
                  {t('dashboard.weeklyTrend')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyTrend}>
                      <defs>
                        <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EA580C" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#6B7280", fontSize: 12 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#6B7280", fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #FED7AA",
                          boxShadow: "0 4px 12px -2px rgb(0 0 0 / 0.1)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="present"
                        stroke="#EA580C"
                        strokeWidth={2}
                        fill="url(#colorPresent)"
                        name={t('dashboard.onTime')}
                      />
                      <Area
                        type="monotone"
                        dataKey="late"
                        stroke="#FDBA74"
                        strokeWidth={2}
                        fill="transparent"
                        name={t('dashboard.late')}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* News Section */}
            {pinnedNews.length > 0 && (
              <Card className="border-gray-100 shadow-sm">
                <CardHeader className="pb-2 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                      <Bell className="h-5 w-5 text-orange-500" />
                      {t('dashboard.latestNews')}
                    </CardTitle>
                    <Link to="/news">
                      <Button variant="ghost" size="sm" className="text-orange-600 hover:bg-orange-50 h-8 px-2 text-xs">
                        {t('dashboard.viewAll')} <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    {pinnedNews.map((item) => (
                      <Link
                        key={item.id}
                        to={`/news?id=${item.id}`}
                        className="group p-4 rounded-xl bg-gray-50/50 hover:bg-orange-50/50 border border-gray-100 hover:border-orange-200 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${item.type === "Urgent"
                            ? "bg-orange-200 text-orange-800"
                            : item.type === "Important"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-gray-100 text-gray-600"
                            }`}>
                            {item.type === "Urgent" ? t('newsType.urgent') : item.type === "Important" ? t('newsType.important') : t('newsType.general')}
                          </span>
                          <span className="text-xs text-gray-400">{item.date}</span>
                        </div>
                        <h4 className="font-semibold text-gray-800 mb-2 group-hover:text-orange-700 transition-colors">
                          {item.titleTh}
                        </h4>
                        <p className="text-sm text-gray-500 line-clamp-2">{item.content}</p>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Department Distribution */}
        {departmentData.length > 0 && (
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-2 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
              <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-orange-500" />
                {t('dashboard.departmentStats')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentData} layout="vertical" barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#374151", fontSize: 12 }}
                      width={100}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #FED7AA",
                        boxShadow: "0 4px 12px -2px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar dataKey="value" fill="#D97706" radius={[0, 6, 6, 0]} name={t('dashboard.employeeCount')} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
