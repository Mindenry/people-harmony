import { useState } from "react";
import {
  Calendar,
  CheckSquare,
  UserCheck,
  UserX,
  Plus,
  ChevronLeft,
  ChevronRight,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const attendanceData = [
  { range: "0-1 ปี", count: 8, percentage: 26.7 },
  { range: "1-3 ปี", count: 12, percentage: 40.0 },
  { range: "3-5 ปี", count: 5, percentage: 16.7 },
  { range: "5-10 ปี", count: 3, percentage: 10.0 },
  { range: "10+ ปี", count: 2, percentage: 6.6 },
];

const chartColors = [
  "hsl(217, 91%, 40%)",
  "hsl(142, 76%, 36%)",
  "hsl(38, 92%, 50%)",
  "hsl(199, 89%, 48%)",
  "hsl(280, 65%, 60%)",
];

const scheduleEvents = [
  { date: "15 ม.ค.", title: "ประชุมทีม HR", type: "meeting" },
  { date: "20 ม.ค.", title: "ทบทวนผลงาน Q1", type: "review" },
  { date: "25 ม.ค.", title: "อบรมพนักงานใหม่", type: "training" },
];

const notifications = [
  {
    id: 1,
    message: "พนักงาน 3 คน จะครบกำหนดทดลองงานใน 15 วัน",
    type: "warning",
  },
  {
    id: 2,
    message: "มีคำขอลาหยุดรอการอนุมัติ 5 รายการ",
    type: "info",
  },
  {
    id: 3,
    message: "มีคำขอทำงานล่วงเวลารอการอนุมัติ 2 รายการ",
    type: "info",
  },
];

export default function Dashboard() {
  const [currentMonth] = useState(new Date());

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();
  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const monthNames = [
    "มกราคม",
    "กุมภาพันธ์",
    "มีนาคม",
    "เมษายน",
    "พฤษภาคม",
    "มิถุนายน",
    "กรกฎาคม",
    "สิงหาคม",
    "กันยายน",
    "ตุลาคม",
    "พฤศจิกายน",
    "ธันวาคม",
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Schedule Card */}
        <Card className="widget-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="stat-card-icon bg-primary/10">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">กำหนดการ</p>
                <p className="text-2xl font-bold">3</p>
              </div>
            </div>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* To-Do Card */}
        <Card className="widget-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="stat-card-icon bg-warning/10">
                <CheckSquare className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">สิ่งที่ต้องทำ</p>
                <p className="text-2xl font-bold">7</p>
              </div>
            </div>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {/* Probation Card */}
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-info/10">
              <UserCheck className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">รอผ่านทดลองงาน</p>
              <p className="text-2xl font-bold">5</p>
            </div>
          </div>
        </Card>

        {/* Resignation Card */}
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-destructive/10">
              <UserX className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">รอลาออก</p>
              <p className="text-2xl font-bold">2</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear() + 543}
              </CardTitle>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
              {["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((day) => (
                <div key={day} className="p-2 text-muted-foreground font-medium">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {emptyDays.map((_, i) => (
                <div key={`empty-${i}`} className="p-2" />
              ))}
              {days.map((day) => {
                const isToday = day === new Date().getDate();
                const hasEvent = [15, 20, 25].includes(day);
                return (
                  <div
                    key={day}
                    className={`p-2 rounded-lg cursor-pointer transition-colors relative ${
                      isToday
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "hover:bg-muted"
                    }`}
                  >
                    {day}
                    {hasEvent && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-warning rounded-full" />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Attendance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">การกระจายตัวพนักงานตามอายุงาน</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" domain={[0, 15]} />
                  <YAxis
                    dataKey="range"
                    type="category"
                    width={60}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                    formatter={(value: number, name: string, props: { payload: { percentage: number } }) => [
                      `${value} คน (${props.payload.percentage}%)`,
                      "จำนวนพนักงาน",
                    ]}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {attendanceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={chartColors[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {attendanceData.map((item, index) => (
                <div key={item.range} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: chartColors[index] }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {item.range}: {item.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              กำหนดการที่กำลังจะมาถึง
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {scheduleEvents.map((event, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="text-center min-w-[50px]">
                    <p className="text-sm font-semibold text-primary">{event.date}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{event.title}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      event.type === "meeting"
                        ? "bg-primary/10 text-primary"
                        : event.type === "review"
                        ? "bg-warning/10 text-warning"
                        : "bg-success/10 text-success"
                    }`}
                  >
                    {event.type === "meeting"
                      ? "ประชุม"
                      : event.type === "review"
                      ? "ทบทวน"
                      : "อบรม"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5 text-warning" />
              การแจ้งเตือน
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border-l-4 ${
                    notification.type === "warning"
                      ? "bg-warning/5 border-warning"
                      : "bg-info/5 border-info"
                  }`}
                >
                  <div
                    className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                      notification.type === "warning" ? "bg-warning" : "bg-info"
                    }`}
                  />
                  <p className="text-sm">{notification.message}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
