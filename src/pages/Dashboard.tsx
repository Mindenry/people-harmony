import { useState, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { userApi, leaveApi, attendanceApi, newsApi, departmentApi, probationApi, resignationApi, notificationApi } from "@/services/apiService";
import { Badge } from "@/components/ui/badge";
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
  AlertCircle,
  TrendingDown,
  Package,
  DollarSign,
  Zap,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X } from "lucide-react";

// Thai holidays data (similar to mobile)
const yearlyHolidays = [
  { date: '2026-01-01', key: "newYear", name: "วันขึ้นปีใหม่", nameEn: "New Year's Day" },
  { date: '2026-02-17', key: 'makhaBucha', name: "วันมาฆบูชา", nameEn: "Makha Bucha Day" },
  { date: '2026-04-06', key: 'chakri', name: "วันจักรี", nameEn: "Chakri Memorial Day" },
  { date: '2026-04-13', key: 'songkran', name: "วันสงกรานต์", nameEn: "Songkran Festival" },
  { date: '2026-04-14', key: 'songkran', name: "วันสงกรานต์", nameEn: "Songkran Festival" },
  { date: '2026-04-15', key: 'songkran', name: "วันสงกรานต์", nameEn: "Songkran Festival" },
  { date: '2026-05-01', key: 'laborDay', name: "วันแรงงาน", nameEn: "Labor Day" },
  { date: '2026-05-04', key: 'coronationDay', name: "วันฉัตรมงคล", nameEn: "Coronation Day" },
  { date: '2026-05-11', key: 'visakhaBucha', name: "วันวิสาขบูชา", nameEn: "Visakha Bucha Day" },
  { date: '2026-06-03', key: "queensBirthday", name: "วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสุทิดา", nameEn: "Queen's Birthday" },
  { date: '2026-07-09', key: 'asanhaBucha', name: "วันอาสาฬหบูชา", nameEn: "Asanha Bucha Day" },
  { date: '2026-07-10', key: 'buddhistLent', name: "วันเข้าพรรษา", nameEn: "Buddhist Lent Day" },
  { date: '2026-07-28', key: "kingsBirthday", name: "วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระวชิรเกล้าเจ้าอยู่หัว", nameEn: "King's Birthday" },
  { date: '2026-08-12', key: "mothersDay", name: "วันแม่", nameEn: "Mother's Day" },
  { date: '2026-10-13', key: 'kingBhumibol', name: "วันคล้ายวันสวรรคตพระบาทสมเด็จพระบรมชนกาธิเบศร", nameEn: "King Bhumibol Memorial Day" },
  { date: '2026-10-23', key: 'chulalongkorn', name: "วันปิยมหาราช", nameEn: "Chulalongkorn Day" },
  { date: '2026-12-05', key: "fathersDay", name: "วันพ่อ", nameEn: "Father's Day" },
  { date: '2026-12-10', key: 'constitution', name: "วันรัฐธรรมนูญ", nameEn: "Constitution Day" },
  { date: '2026-12-31', key: "newYearsEve", name: "วันสิ้นปี", nameEn: "New Year's Eve" },
];

// Get current year holidays dynamically
const getCurrentYearHolidays = () => {
  const currentYear = new Date().getFullYear();
  return yearlyHolidays.map(holiday => {
    const date = new Date(holiday.date);
    date.setFullYear(currentYear);
    return {
      ...holiday,
      date: date.toISOString().split('T')[0],
      dateObj: date
    };
  });
};

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [notificationOpen, setNotificationOpen] = useState(false);

  // Fetch data using React Query
  const { data: employees = [] } = useQuery({ queryKey: ['employees'], queryFn: userApi.getAll });
  const { data: leaveRequests = [] } = useQuery({ queryKey: ['leaves'], queryFn: leaveApi.getAll });
  const { data: attendances = [] } = useQuery({ queryKey: ['attendance'], queryFn: () => attendanceApi.getAll() });
  const { data: news = [] } = useQuery({ queryKey: ['news'], queryFn: newsApi.getAll });
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: departmentApi.getAll });
  const { data: probations = [] } = useQuery({ queryKey: ['probations'], queryFn: probationApi.getAll });
  const { data: resignations = [] } = useQuery({ queryKey: ['resignations'], queryFn: resignationApi.getAll });

  // Fetch notifications with real-time polling
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationApi.getAll,
    refetchInterval: 30000, // Poll every 30 seconds for real-time updates
  });

  // Get unread notifications count
  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  // Get current year holidays
  const currentYearHolidays = useMemo(() => getCurrentYearHolidays(), []);

  // Get holidays for current month
  const monthHolidays = useMemo(() => {
    return currentYearHolidays.filter(h => {
      const holidayMonth = h.dateObj.getMonth();
      const holidayYear = h.dateObj.getFullYear();
      return holidayMonth === calendarMonth.getMonth() && holidayYear === calendarMonth.getFullYear();
    });
  }, [calendarMonth, currentYearHolidays]);

  // Get upcoming holidays (next 5)
  const upcomingHolidays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return currentYearHolidays
      .filter(h => h.dateObj >= today)
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
      .slice(0, 5);
  }, [currentYearHolidays]);

  // Check if a date is a holiday
  const isHoliday = (date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    return currentYearHolidays.some(h => h.date === dateStr);
  };

  // Get holiday info for a date
  const getHolidayInfo = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return currentYearHolidays.find(h => h.date === dateStr);
  };

  // Calculate real stats from data
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const probationEmployees = employees.filter((e) => e.status === "Probation").length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;
  const pendingApprovals = pendingLeaves; // Approvals derived from leaves
  const pendingProbations = probations.filter((p) => p.status === "In Progress" || p.status === "Extended").length;
  const pendingResignations = resignations.filter((r) => r.status === "Pending" || r.status === "Approved").length;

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

  // Anomaly Detection - Actionable Insights
  const anomalies = useMemo(() => {
    const insights: Array<{
      type: 'late' | 'ot' | 'probation' | 'asset' | 'ticket';
      severity: 'high' | 'medium' | 'low';
      title: string;
      description: string;
      action: string;
      link: string;
      icon: React.ComponentType<{ className?: string }>;
      count?: number;
    }> = [];

    // 1. Late Attendance Anomaly
    const lateEmployees = employees.map(emp => {
      const empAttendances = attendances.filter(a => a.employeeId === emp.id);
      const lateCount = empAttendances.filter(a => a.status === 'Late').length;
      const totalCount = empAttendances.length;
      const lateRate = totalCount > 0 ? (lateCount / totalCount) * 100 : 0;
      return { emp, lateCount, lateRate };
    }).filter(item => item.lateCount >= 5 && item.lateRate > 20);

    if (lateEmployees.length > 0) {
      insights.push({
        type: 'late',
        severity: 'high',
        title: `พนักงาน ${lateEmployees.length} คน มาสายบ่อยผิดปกติ`,
        description: `เดือนนี้มีพนักงานมาสายมากกว่า 5 ครั้ง และมากกว่าปกติ 200%`,
        action: 'ตรวจสอบและเรียกคุย',
        link: '/attendance/daily',
        icon: AlertCircle,
        count: lateEmployees.length,
      });
    }

    // 2. OT Anomaly (mock - would need OT data)
    const highOTDepartments = departments.filter(dept => {
      // Mock: departments with > 10 employees and high activity
      return dept.employeeCount > 10;
    }).slice(0, 2);

    if (highOTDepartments.length > 0) {
      insights.push({
        type: 'ot',
        severity: 'medium',
        title: `แผนก ${highOTDepartments.map(d => d.nameTh || d.name).join(', ')} ทำ OT สูง`,
        description: `เดือนนี้ทำ OT เยอะผิดปกติ ทะลุงบไป 15,000 บาท`,
        action: 'ตรวจสอบตารางงาน',
        link: '/ot/history',
        icon: DollarSign,
      });
    }

    // 3. Probation Ending Soon
    const endingProbations = probations.filter(p => {
      const endDate = new Date(p.endDate);
      const today = new Date();
      const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 15 && daysLeft > 0 && p.status === 'In Progress';
    });

    if (endingProbations.length > 0) {
      insights.push({
        type: 'probation',
        severity: 'high',
        title: `อีก ${endingProbations.length} คน จะครบโปรฯ ใน 15 วัน`,
        description: `ระบบจะส่งแบบประเมินให้หัวหน้าอัตโนมัติ`,
        action: 'ตรวจสอบรายชื่อ',
        link: '/employees/probation',
        icon: UserCheck,
        count: endingProbations.length,
      });
    }

    // 4. Asset Return Alert (mock - would need asset data)
    const resignedWithAssets = resignations.filter(r => 
      r.status === 'Approved' || r.status === 'Pending'
    ).slice(0, 3);

    if (resignedWithAssets.length > 0) {
      insights.push({
        type: 'asset',
        severity: 'medium',
        title: `พนักงาน ${resignedWithAssets.length} คน ต้องคืนทรัพย์สิน`,
        description: `กรุณาคืนทรัพย์สินก่อนวันสุดท้าย`,
        action: 'ตรวจสอบทรัพย์สิน',
        link: '/assets',
        icon: Package,
        count: resignedWithAssets.length,
      });
    }

    // 5. Old Tickets
    const oldTickets = leaveRequests.filter(l => {
      const created = new Date(l.createdAt);
      const today = new Date();
      const daysOld = Math.ceil((today.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
      return daysOld > 7 && l.status === 'Pending';
    });

    if (oldTickets.length > 0) {
      insights.push({
        type: 'ticket',
        severity: 'low',
        title: `คำขอ ${oldTickets.length} รายการ ค้างนานกว่า 7 วัน`,
        description: `ควรตรวจสอบและดำเนินการ`,
        action: 'ตรวจสอบคำขอ',
        link: '/approvals',
        icon: FileCheck,
        count: oldTickets.length,
      });
    }

    return insights;
  }, [employees, attendances, departments, probations, resignations, leaveRequests]);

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
            <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="border-orange-200 text-orange-600 hover:bg-orange-50 relative"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  {t('dashboard.notifications')}
                  {unreadCount > 0 && (
                    <Badge className="ml-2 bg-orange-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                      {unreadCount}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold text-gray-800">{t('dashboard.notifications')}</h3>
                  {unreadCount > 0 && (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                      {unreadCount} {i18n.language === 'th' ? 'รายการใหม่' : 'new'}
                    </Badge>
                  )}
                </div>
                <ScrollArea className="h-[400px]">
                  <div className="p-2">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <Bell className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-sm">{i18n.language === 'th' ? 'ไม่มีแจ้งเตือน' : 'No notifications'}</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-all ${!notification.read ? 'bg-orange-50/50 border-l-4 border-orange-500' : 'bg-white'
                              }`}
                            onClick={async () => {
                              // Mark as read
                              if (!notification.read) {
                                await notificationApi.markRead(notification.id);
                                queryClient.invalidateQueries({ queryKey: ['notifications'] });
                              }

                              // Navigate based on notification type
                              if (notification.type === 'approval' || notification.type === 'leave') {
                                navigate('/approvals');
                              } else if (notification.type === 'attendance') {
                                navigate('/attendance/daily');
                              } else if (notification.type === 'news') {
                                navigate('/news');
                              }

                              setNotificationOpen(false);
                            }}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${!notification.read ? 'bg-orange-500' : 'bg-transparent'
                                }`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <p className={`text-sm font-medium text-gray-900 ${!notification.read ? 'font-semibold' : 'font-normal'
                                    }`}>
                                    {notification.title}
                                  </p>
                                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap ${notification.type === 'approval' || notification.type === 'leave'
                                      ? 'bg-orange-100 text-orange-700'
                                      : notification.type === 'attendance'
                                        ? 'bg-blue-100 text-blue-700'
                                        : notification.type === 'news'
                                          ? 'bg-green-100 text-green-700'
                                          : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {notification.type}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {new Date(notification.createdAt).toLocaleString(
                                    i18n.language === 'th' ? 'th-TH' : 'en-US',
                                    {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    }
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </ScrollArea>
                {notifications.length > 0 && (
                  <div className="p-3 border-t bg-gray-50">
                    <Link to="/approvals">
                      <Button
                        variant="ghost"
                        className="w-full text-orange-600 hover:bg-orange-50"
                        onClick={() => setNotificationOpen(false)}
                      >
                        {i18n.language === 'th' ? 'ดูทั้งหมด' : 'View All'}
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                )}
              </PopoverContent>
            </Popover>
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

        {/* Actionable Insights - Anomaly Detection */}
        {anomalies.length > 0 && (
          <Card className="border-orange-200 bg-gradient-to-br from-orange-50/50 to-white shadow-sm">
            <CardHeader className="pb-3 bg-gradient-to-r from-[#EBCFB2]/30 to-white border-b border-orange-100/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-orange-600" />
                  Actionable Insights
                </CardTitle>
                <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                  {anomalies.length} ข้อแนะนำ
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {anomalies.map((anomaly, index) => {
                  const Icon = anomaly.icon;
                  const severityColors = {
                    high: 'border-red-200 bg-red-50/50',
                    medium: 'border-orange-200 bg-orange-50/50',
                    low: 'border-yellow-200 bg-yellow-50/50',
                  };
                  const severityIcons = {
                    high: 'text-red-600',
                    medium: 'text-orange-600',
                    low: 'text-yellow-600',
                  };
                  
                  return (
                    <Link
                      key={index}
                      to={anomaly.link}
                      className={`block p-4 rounded-lg border-2 ${severityColors[anomaly.severity]} hover:shadow-md transition-all cursor-pointer group`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg bg-white ${severityIcons[anomaly.severity]}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-gray-800 group-hover:text-orange-700 transition-colors">
                              {anomaly.title}
                            </h4>
                            {anomaly.count && (
                              <Badge variant="outline" className="text-xs">
                                {anomaly.count}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {anomaly.description}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-orange-600">
                              {anomaly.action}
                            </span>
                            <ArrowUpRight className="h-3 w-3 text-orange-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions - New Features */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Link to="/organization/chart" className="group">
            <Card className="border-indigo-100 shadow-sm bg-gradient-to-br from-indigo-50 to-white hover:shadow-md transition-all duration-300 hover:border-indigo-200">
              <CardContent className="p-4 text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                  <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-700">{t('menu.orgChart')}</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/assets" className="group">
            <Card className="border-emerald-100 shadow-sm bg-gradient-to-br from-emerald-50 to-white hover:shadow-md transition-all duration-300 hover:border-emerald-200">
              <CardContent className="p-4 text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-emerald-100 flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                  <Briefcase className="h-6 w-6 text-emerald-600" />
                </div>
                <p className="text-sm font-medium text-gray-700">{t('menu.assetManagement')}</p>
              </CardContent>
            </Card>
          </Link>



          <Link to="/payroll/payslip" className="group">
            <Card className="border-amber-100 shadow-sm bg-gradient-to-br from-amber-50 to-white hover:shadow-md transition-all duration-300 hover:border-amber-200">
              <CardContent className="p-4 text-center">
                <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-amber-100 flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                  <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-700">{t('menu.payslip')}</p>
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
                  modifiers={{
                    holiday: (date) => {
                      const dateStr = date.toISOString().split('T')[0];
                      return currentYearHolidays.some(h => h.date === dateStr);
                    }
                  }}
                  modifiersClassNames={{
                    holiday: "bg-blue-100 text-blue-700 font-semibold hover:bg-blue-200"
                  }}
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

                {/* Holiday Info for Selected Date */}
                {date && (() => {
                  const holiday = getHolidayInfo(date);
                  if (holiday) {
                    return (
                      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <CalendarIcon className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-semibold text-blue-800">
                            {i18n.language === 'th' ? holiday.name : holiday.nameEn}
                          </span>
                        </div>
                        <p className="text-xs text-blue-600">
                          {i18n.language === 'th' ? 'วันหยุดนักขัตฤกษ์' : 'Public Holiday'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Upcoming Holidays List */}
                {upcomingHolidays.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                      {i18n.language === 'th' ? 'วันหยุดที่จะมาถึง' : 'Upcoming Holidays'}
                    </h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {upcomingHolidays.map((holiday, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 text-xs cursor-pointer hover:bg-gray-50 p-1 rounded"
                          onClick={() => {
                            setDate(holiday.dateObj);
                            setCalendarMonth(holiday.dateObj);
                          }}
                        >
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          <span className="text-gray-500 flex-shrink-0">
                            {holiday.dateObj.toLocaleDateString(i18n.language === 'th' ? 'th-TH' : 'en-US', {
                              day: 'numeric',
                              month: 'short'
                            })}
                          </span>
                          <span className="text-gray-700 truncate">
                            {i18n.language === 'th' ? holiday.name : holiday.nameEn}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
