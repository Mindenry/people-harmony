import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { th as thLocale } from "date-fns/locale";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck,
  Plus,
  Sparkles,
  UserCheck,
  Users,
  UserX,
  Wallet,
} from "lucide-react";
import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { PageShell, Panel, StatCard, EmptyState } from "@/components/layout/PageShell";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { userApi, leaveApi, attendanceApi, newsApi, departmentApi, probationApi, resignationApi } from "@/services/apiService";
import { holidayApi } from "@/services/holiday.api";

const fallbackHolidays = [
  { date: '2026-01-01', name: "วันขึ้นปีใหม่", nameEn: "New Year's Day" },
  { date: '2026-04-06', name: "วันจักรี", nameEn: "Chakri Memorial Day" },
  { date: '2026-04-13', name: "วันสงกรานต์", nameEn: "Songkran Festival" },
  { date: '2026-05-01', name: "วันแรงงาน", nameEn: "Labor Day" },
  { date: '2026-12-05', name: "วันพ่อ", nameEn: "Father's Day" },
  { date: '2026-12-31', name: "วันสิ้นปี", nameEn: "New Year's Eve" },
];

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

  const { data: employees = [] } = useQuery({ queryKey: ['employees'], queryFn: userApi.getAll });
  const { data: leaveRequests = [] } = useQuery({ queryKey: ['leaves'], queryFn: leaveApi.getAll });
  const { data: attendances = [] } = useQuery({ queryKey: ['attendance'], queryFn: () => attendanceApi.getAll() });
  const { data: news = [] } = useQuery({ queryKey: ['news'], queryFn: newsApi.getAll });
  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: departmentApi.getAll });
  const { data: probations = [] } = useQuery({ queryKey: ['probations'], queryFn: probationApi.getAll });
  const { data: resignations = [] } = useQuery({ queryKey: ['resignations'], queryFn: resignationApi.getAll });

  const { data: holidayRows = [] } = useQuery({
    queryKey: ['holidays', new Date().getFullYear()],
    queryFn: () => holidayApi.getAll(new Date().getFullYear()),
  });

  const holidays = useMemo(() => {
    const source = holidayRows.length
      ? holidayRows.map((h: any) => ({
          date: String(h.date).slice(0, 10),
          name: h.nameTh || h.name,
          nameEn: h.name,
        }))
      : fallbackHolidays.map((h) => ({
          ...h,
          date: `${new Date().getFullYear()}${h.date.slice(4)}`,
        }));

    return source;
  }, [holidayRows]);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const isWeekend = today.getDay() === 0 || today.getDay() === 6;
  const isHolidayToday = holidays.some((h: any) => h.date === todayStr);
  const isWorkingDay = !isWeekend && !isHolidayToday;

  const activeEmployees = employees.filter((e: any) => e.status === "Active").length;
  const probationEmployees = employees.filter((e: any) => e.status === "Probation").length;
  const pendingLeaves = leaveRequests.filter((l: any) => l.status === "Pending").length;
  const pendingProbations = probations.filter((p: any) => p.status === "In Progress" || p.status === "Extended").length;
  const pendingResignations = resignations.filter((r: any) => r.status === "Pending" || r.status === "Approved").length;
  const pendingTotal = pendingLeaves + pendingProbations + pendingResignations;

  const todayAttendance = attendances.filter((a: any) => a.date === todayStr);
  const presentCount = todayAttendance.filter((a: any) => a.status === "Present").length;
  const lateCount = todayAttendance.filter((a: any) => a.status === "Late").length;
  const absentCount = isWorkingDay ? Math.max(0, activeEmployees - presentCount - lateCount) : 0;

  const attendanceData = [
    { name: t('dashboard.onTime'), value: presentCount, color: 'hsl(168 81% 37%)' },
    { name: t('dashboard.late'), value: lateCount, color: 'hsl(36 79% 57%)' },
    { name: t('dashboard.absent'), value: absentCount, color: 'hsl(225 15% 88%)' },
  ];

  const recentApprovals = leaveRequests
    .filter((l: any) => l.status === "Pending")
    .slice(0, 4);

  const latestNews = news.slice(0, 2);
  const upcomingHolidays = holidays
    .filter((h: any) => new Date(h.date) >= new Date(todayStr))
    .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4);

  const departmentData = departments.slice(0, 5);
  const maxDepartment = Math.max(1, ...departmentData.map((d: any) => d.employeeCount || 0));

  const role = user?.role ?? "EMPLOYEE";
  const isHR = role === "HR_ADMIN";
  const canSeePayroll = role === "HR_ADMIN" || role === "CEO";

  const firstName =
    i18n.language === 'th'
      ? user?.firstNameTh || user?.firstName || ''
      : user?.firstName || user?.firstNameTh || '';

  const hour = today.getHours();
  const greeting =
    hour < 12 ? 'สวัสดีตอนเช้า' : hour < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น';

  const dateLabel = today.toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formatShortDate = (value: string) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  };

  const leaveTypeLabel = (type?: string) => {
    const labels: Record<string, string> = {
      'Annual Leave': 'ลาพักร้อน',
      'Vacation Leave': 'ลาพักร้อน',
      'Sick Leave': 'ลาป่วย',
      'Personal Leave': 'ลากิจ',
      'Business Leave': 'ลากิจ',
      'Maternity Leave': 'ลาคลอด',
      'Holiday Leave': 'ลาพักร้อน',
    };
    return labels[type || ''] || type || 'คำขอลา';
  };

  const totalAttendance = presentCount + lateCount + absentCount;

  return (
    <PageShell>
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            {dateLabel}
            {!isWorkingDay && <Badge variant="secondary" className="ml-1">วันหยุด</Badge>}
          </div>
          <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.03em] text-foreground">
            {greeting}{firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ภาพรวมทีมและงานที่รอคุณอยู่ในหน้าเดียว
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/approvals">
              <Bell className="h-4 w-4" />
              รออนุมัติ
              {pendingTotal > 0 && (
                <span className="ml-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                  {pendingTotal}
                </span>
              )}
            </Link>
          </Button>
          {canSeePayroll && (
            <Button variant="outline" asChild>
              <Link to="/payroll">
                <Wallet className="h-4 w-4" />
                เงินเดือน
              </Link>
            </Button>
          )}
          {isHR && (
            <Button asChild>
              <Link to="/employees/new">
                <Plus className="h-4 w-4" />
                เพิ่มพนักงาน
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Top grid */}
      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-4"
          title="ภาพรวมทีม"
          description="จำนวนคนและสถานะการจ้างงาน"
          icon={Users}
          actions={
            <Link to="/employees" className="text-[12px] font-medium text-primary hover:underline">
              ดูทั้งหมด
            </Link>
          }
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[40px] font-semibold leading-none tracking-[-0.04em] tabular">
                <AnimatedNumber value={employees.length} />
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground">พนักงานทั้งหมด</p>
            </div>
            <div className="space-y-1.5 text-right">
              <p className="text-[13px] text-muted-foreground">
                ใช้งาน <span className="font-semibold text-foreground tabular">{activeEmployees}</span>
              </p>
              <p className="text-[13px] text-muted-foreground">
                ทดลองงาน <span className="font-semibold text-foreground tabular">{probationEmployees}</span>
              </p>
            </div>
          </div>

          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${employees.length ? (activeEmployees / employees.length) * 100 : 0}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
            <span>สัดส่วนพนักงานที่ใช้งาน</span>
            <span className="tabular">
              {employees.length ? Math.round((activeEmployees / employees.length) * 100) : 0}%
            </span>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-8"
          title="การเข้างานวันนี้"
          description={isWorkingDay ? 'อัปเดตล่าสุดจากระบบลงเวลา' : 'วันนี้เป็นวันหยุด ไม่นับการขาดงาน'}
          icon={Clock}
          actions={
            <Link to="/attendance/daily" className="text-[12px] font-medium text-primary hover:underline">
              ดูรายละเอียด
            </Link>
          }
        >
          <div className="flex items-center gap-6">
            <div className="relative h-[148px] w-[148px] shrink-0">
              <div className="absolute inset-[13px] rounded-full border-[14px] border-muted" />
              {totalAttendance > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attendanceData}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={68}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {attendanceData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[26px] font-semibold leading-none tabular">{presentCount + lateCount}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">ลงเวลาแล้ว</p>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              {[
                { label: 'มาตรงเวลา', value: presentCount, dot: 'bg-success' },
                { label: 'มาสาย', value: lateCount, dot: 'bg-warning' },
                { label: 'ยังไม่ลงเวลา', value: absentCount, dot: 'bg-border' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
                    <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                    {item.label}
                  </span>
                  <span className="text-[14px] font-semibold tabular">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="รออนุมัติ" value={<AnimatedNumber value={pendingLeaves} />} hint="คำขอลา" icon={FileCheck} tone="primary" />
        <StatCard label="ทดลองงาน" value={<AnimatedNumber value={pendingProbations} />} hint="รอประเมิน" icon={UserCheck} tone="warning" />
        <StatCard label="รอลาออก" value={<AnimatedNumber value={pendingResignations} />} hint="รอดำเนินการ" icon={UserX} tone="danger" />
      </div>

      {/* Queue and calendar */}
      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="รออนุมัติ"
          description="คำขอที่ต้องตัดสินใจ"
          icon={CheckCircle2}
          actions={
            <Link to="/approvals" className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
              ดูทั้งหมด <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          }
          bodyClassName="p-0"
        >
          {recentApprovals.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="ไม่มีคำขอรออนุมัติ"
              description="เมื่อมีคำขอใหม่ รายการจะแสดงที่นี่"
            />
          ) : (
            <div className="divide-y divide-border/70">
              {recentApprovals.map((item: any) => {
                const name = item.employeeName || item.employee?.firstName || 'พนักงาน';
                const initial = String(name).charAt(0).toUpperCase();
                return (
                  <Link
                    key={item.id}
                    to="/leave/request"
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">
                      {initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-foreground">{name}</p>
                      <p className="truncate text-[12px] text-muted-foreground">
                        {leaveTypeLabel(item.type)} · {formatShortDate(item.startDate)} ถึง {formatShortDate(item.endDate)}
                      </p>
                    </div>
                    <Badge variant="warning">รออนุมัติ</Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel className="xl:col-span-5" title="ปฏิทินและวันหยุด" icon={CalendarDays}>
          <Calendar
            mode="single"
            locale={thLocale}
            selected={date}
            onSelect={setDate}
            month={calendarMonth}
            onMonthChange={setCalendarMonth}
            components={{ Caption: () => <></> }}
            className="w-full p-0"
          />
          <div className="mt-4 space-y-2 border-t border-border pt-4">
            {upcomingHolidays.slice(0, 3).map((holiday: any) => (
              <div key={holiday.date} className="flex items-center justify-between gap-3 text-[12.5px]">
                <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="truncate">{i18n.language === 'th' ? holiday.name : holiday.nameEn}</span>
                </span>
                <span className="shrink-0 text-muted-foreground tabular">{formatShortDate(holiday.date)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Departments and news */}
      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-4" title="สัดส่วนแผนก" icon={Users}>
          <div className="space-y-3.5">
            {departmentData.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">ยังไม่มีข้อมูลแผนก</p>
            ) : (
              departmentData.map((dept: any) => {
                const count = dept.employeeCount || 0;
                return (
                  <div key={dept.id}>
                    <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                      <span className="truncate text-muted-foreground">{dept.nameTh || dept.name}</span>
                      <span className="font-medium text-foreground tabular">{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary/80 transition-[width] duration-500 ease-out"
                        style={{ width: `${(count / maxDepartment) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Panel>

        <Panel
          className="xl:col-span-8"
          title="ประกาศล่าสุด"
          icon={Bell}
          actions={
            <Link to="/news" className="flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
              ดูทั้งหมด <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          }
          bodyClassName="p-0"
        >
          {latestNews.length === 0 ? (
            <EmptyState icon={Bell} title="ยังไม่มีประกาศ" description="ข่าวสารใหม่จะแสดงที่นี่" />
          ) : (
            <div className="divide-y divide-border/70">
              {latestNews.map((item: any) => (
                <Link
                  key={item.id}
                  to="/news"
                  className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-muted/40"
                >
                  <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-foreground">
                      {i18n.language === 'th' && item.titleTh ? item.titleTh : item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-muted-foreground">{item.content}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground tabular">
                    {formatShortDate(item.date)}
                  </span>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </PageShell>
  );
}
