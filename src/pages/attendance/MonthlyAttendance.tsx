import { useState, useMemo } from "react";
import {
    Download,
    Clock,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Users,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    FileText,
    FileSpreadsheet,
    Eye,
    BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend, getDaysInMonth } from "date-fns";
import { th, enUS } from "date-fns/locale";
import { toast } from "sonner";

interface AttendanceRecord {
    id: number;
    userId: number;
    date: string;
    clockIn: string | null;
    clockOut: string | null;
    status: string;
    workHours: number | null;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        firstNameTh: string | null;
        lastNameTh: string | null;
        employeeId: string;
        department: string | null;
        position: string | null;
    };
}

interface EmployeeSummary {
    userId: number;
    employeeId: string;
    name: string;
    nameTh: string;
    department: string;
    position: string;
    totalDays: number;
    presentDays: number;
    lateDays: number;
    absentDays: number;
    totalHours: number;
    avgHoursPerDay: number;
}

const thaiMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน",
    "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม",
    "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

export default function MonthlyAttendance() {
    const { i18n } = useTranslation();
    const currentDate = new Date();
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
    const [showDetailDialog, setShowDetailDialog] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeSummary | null>(null);

    // Calculate date range for selected month
    const startDate = useMemo(() => {
        const date = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, 1);
        return format(date, 'yyyy-MM-dd');
    }, [selectedYear, selectedMonth]);

    const endDate = useMemo(() => {
        const date = endOfMonth(new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, 1));
        return format(date, 'yyyy-MM-dd');
    }, [selectedYear, selectedMonth]);

    // Fetch attendance data for the month
    const { data: attendanceData = [], isLoading, refetch } = useQuery({
        queryKey: ['attendance-monthly', startDate, endDate],
        queryFn: async () => {
            try {
                const response = await api.get('/attendance', {
                    params: { startDate, endDate }
                });
                return response.data as AttendanceRecord[];
            } catch (error: any) {
                console.error('Error fetching monthly attendance:', error);
                toast.error('ไม่สามารถโหลดข้อมูลได้');
                return [];
            }
        },
        staleTime: 60000,
    });

    // Calculate working days in month (excluding weekends)
    const workingDays = useMemo(() => {
        const start = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, 1);
        const end = endOfMonth(start);
        const days = eachDayOfInterval({ start, end });
        return days.filter(day => !isWeekend(day)).length;
    }, [selectedYear, selectedMonth]);

    // Aggregate attendance by employee
    const employeeSummaries = useMemo(() => {
        const summaryMap = new Map<number, EmployeeSummary>();

        attendanceData.forEach(record => {
            if (!record.user) return;

            const existing = summaryMap.get(record.userId);
            if (existing) {
                existing.totalDays++;
                if (record.status === 'PRESENT') existing.presentDays++;
                if (record.status === 'LATE') {
                    existing.lateDays++;
                    existing.presentDays++; // Late counts as present
                }
                existing.totalHours += record.workHours || 0;
            } else {
                summaryMap.set(record.userId, {
                    userId: record.userId,
                    employeeId: record.user.employeeId,
                    name: `${record.user.firstName} ${record.user.lastName}`,
                    nameTh: `${record.user.firstNameTh || record.user.firstName} ${record.user.lastNameTh || record.user.lastName}`,
                    department: record.user.department || '-',
                    position: record.user.position || '-',
                    totalDays: 1,
                    presentDays: record.status === 'PRESENT' || record.status === 'LATE' ? 1 : 0,
                    lateDays: record.status === 'LATE' ? 1 : 0,
                    absentDays: 0,
                    totalHours: record.workHours || 0,
                    avgHoursPerDay: 0,
                });
            }
        });

        // Calculate averages and absent days
        return Array.from(summaryMap.values()).map(emp => ({
            ...emp,
            absentDays: workingDays - emp.presentDays,
            avgHoursPerDay: emp.presentDays > 0 ? emp.totalHours / emp.presentDays : 0,
        })).sort((a, b) => b.presentDays - a.presentDays);
    }, [attendanceData, workingDays]);

    // Overall stats
    const stats = useMemo(() => {
        const totalEmployees = employeeSummaries.length;
        const totalPresent = employeeSummaries.reduce((sum, e) => sum + e.presentDays, 0);
        const totalLate = employeeSummaries.reduce((sum, e) => sum + e.lateDays, 0);
        const totalHours = employeeSummaries.reduce((sum, e) => sum + e.totalHours, 0);
        const avgAttendanceRate = totalEmployees > 0
            ? ((totalPresent / (totalEmployees * workingDays)) * 100)
            : 0;

        return {
            totalEmployees,
            totalPresent,
            totalLate,
            totalHours,
            avgAttendanceRate: Math.min(100, avgAttendanceRate),
        };
    }, [employeeSummaries, workingDays]);

    // Get display month/year
    const displayMonthYear = () => {
        return `${thaiMonths[parseInt(selectedMonth) - 1]} ${parseInt(selectedYear) + 543}`;
    };

    // Navigate months
    const goToPreviousMonth = () => {
        let month = parseInt(selectedMonth);
        let year = parseInt(selectedYear);
        month--;
        if (month < 1) {
            month = 12;
            year--;
        }
        setSelectedMonth(month.toString());
        setSelectedYear(year.toString());
    };

    const goToNextMonth = () => {
        let month = parseInt(selectedMonth);
        let year = parseInt(selectedYear);
        month++;
        if (month > 12) {
            month = 1;
            year++;
        }
        setSelectedMonth(month.toString());
        setSelectedYear(year.toString());
    };

    // View employee detail
    const handleViewDetail = (employee: EmployeeSummary) => {
        setSelectedEmployee(employee);
        setShowDetailDialog(true);
    };

    // Export to CSV
    const handleExport = () => {
        if (employeeSummaries.length === 0) {
            toast.error('ไม่มีข้อมูลสำหรับส่งออก');
            return;
        }

        const headers = ['รหัสพนักงาน', 'ชื่อ-นามสกุล', 'แผนก', 'วันทำงาน', 'วันมาสาย', 'วันขาด', 'ชั่วโมงรวม', 'เฉลี่ย/วัน'];
        const rows = employeeSummaries.map(e => [
            e.employeeId,
            i18n.language === 'th' ? e.nameTh : e.name,
            e.department,
            e.presentDays,
            e.lateDays,
            e.absentDays,
            e.totalHours.toFixed(1),
            e.avgHoursPerDay.toFixed(1)
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `monthly_attendance_${selectedYear}_${selectedMonth}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('ส่งออกข้อมูลสำเร็จ');
    };

    // Export per-day rows from the server (สำหรับตรวจสอบย้อนหลัง)
    const handleExportDetail = async () => {
        try {
            const response = await api.get('/attendance/export', {
                params: { month: parseInt(selectedMonth), year: parseInt(selectedYear) },
                responseType: 'blob',
            });
            const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = `attendance-detail-${selectedYear}-${selectedMonth}.csv`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            toast.error('ส่งออกรายละเอียดไม่สำเร็จ');
        }
    };

    // Generate year options
    const yearOptions = [];
    for (let y = currentDate.getFullYear() - 2; y <= currentDate.getFullYear() + 1; y++) {
        yearOptions.push(y);
    }

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <BarChart3 className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-[24px] font-semibold text-foreground">สรุปข้อมูลรายเดือน</h1>
                            <p className="text-sm text-muted-foreground">ดูสรุปการลงเวลาของพนักงานแยกตามเดือน</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => refetch()}
                        className="gap-2"
                    >
                        <Clock className="h-4 w-4" />
                        รีเฟรช
                    </Button>
                </div>

                {/* Month/Year Navigation */}
                <div className="bg-white rounded-xl shadow-sm border border-border p-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={goToPreviousMonth}
                                className="h-10 w-10 hover:bg-primary/5"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                                <Calendar className="h-5 w-5 text-primary" />
                                <span className="font-semibold text-foreground min-w-[180px] text-center">
                                    {displayMonthYear()}
                                </span>
                            </div>

                            <Button
                                variant="outline"
                                size="icon"
                                onClick={goToNextMonth}
                                className="h-10 w-10 hover:bg-primary/5"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="flex items-center gap-3">
                            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                <SelectTrigger className="w-[140px] h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {thaiMonths.map((month, index) => (
                                        <SelectItem key={index + 1} value={(index + 1).toString()}>
                                            {month}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={selectedYear} onValueChange={setSelectedYear}>
                                <SelectTrigger className="w-[100px] h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {yearOptions.map(year => (
                                        <SelectItem key={year} value={year.toString()}>
                                            {year + 543}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-muted rounded-xl">
                                    <Users className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">พนักงานทั้งหมด</p>
                                    <p className="text-xl font-bold text-foreground">{stats.totalEmployees}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-blue-200 shadow-sm bg-gradient-to-br from-white to-blue-50/50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-blue-100 rounded-xl">
                                    <Calendar className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">วันทำงาน</p>
                                    <p className="text-xl font-bold text-blue-600">{workingDays} วัน</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-green-200 shadow-sm bg-gradient-to-br from-white to-green-50/50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-green-100 rounded-xl">
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">อัตราเข้างาน</p>
                                    <p className="text-xl font-bold text-green-600">
                                        {stats.avgAttendanceRate.toFixed(0)}%
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-yellow-200 shadow-sm bg-gradient-to-br from-white to-yellow-50/50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-yellow-100 rounded-xl">
                                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">มาสาย (รวม)</p>
                                    <p className="text-xl font-bold text-yellow-600">{stats.totalLate} ครั้ง</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-purple-200 shadow-sm bg-gradient-to-br from-white to-purple-50/50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-purple-100 rounded-xl">
                                    <TrendingUp className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">ชั่วโมงรวม</p>
                                    <p className="text-xl font-bold text-purple-600">
                                        {stats.totalHours.toFixed(0)} ชม.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Table */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-border flex items-center justify-between">
                        <h2 className="font-semibold text-foreground flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            รายงานสรุปรายบุคคล
                        </h2>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="h-9 gap-2 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
                                onClick={handleExportDetail}
                            >
                                <FileSpreadsheet className="h-4 w-4" />
                                รายละเอียดรายวัน
                            </Button>
                            <Button
                                variant="outline"
                                className="h-9 gap-2 hover:bg-green-50 hover:text-green-700 hover:border-green-300"
                                onClick={handleExport}
                            >
                                <Download className="h-4 w-4" />
                                ส่งออก CSV
                            </Button>
                        </div>
                    </div>

                    {/* Table */}
                    {isLoading ? (
                        <div className="p-16 text-center text-muted-foreground">
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-4">
                                <Clock className="h-6 w-6 animate-spin text-primary" />
                            </div>
                            <p className="font-medium">กำลังโหลดข้อมูล...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-muted/40 border-b border-border">
                                    <tr>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase w-16">#</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase">รหัส</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase">ชื่อ-นามสกุล</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase">แผนก</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase">วันมา</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase">วันสาย</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase">วันขาด</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase">ชม.รวม</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase">เฉลี่ย/วัน</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase w-20">ดู</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {employeeSummaries.length === 0 ? (
                                        <tr>
                                            <td colSpan={10} className="px-4 py-16 text-center text-muted-foreground">
                                                <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
                                                    <Users className="h-8 w-8 text-muted-foreground/70" />
                                                </div>
                                                <p className="font-medium text-foreground">ไม่พบข้อมูล</p>
                                                <p className="text-sm mt-1">ยังไม่มีข้อมูลการลงเวลาในเดือนที่เลือก</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        employeeSummaries.map((emp, index) => (
                                            <tr key={emp.userId} className="hover:bg-primary/5 transition-colors">
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">{index + 1}</td>
                                                <td className="px-4 py-3.5 text-sm font-mono text-muted-foreground">{emp.employeeId}</td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-medium text-foreground">
                                                        {i18n.language === 'th' ? emp.nameTh : emp.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground/70">{emp.position}</div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">{emp.department}</td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className="font-semibold text-green-600">{emp.presentDays}</span>
                                                    <span className="text-muted-foreground/70 text-xs">/{workingDays}</span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    {emp.lateDays > 0 ? (
                                                        <span className="inline-flex items-center justify-center w-6 h-6 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                                                            {emp.lateDays}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-300">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    {emp.absentDays > 0 ? (
                                                        <span className="inline-flex items-center justify-center w-6 h-6 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                                                            {emp.absentDays}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-300">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 text-center text-sm font-medium text-foreground">
                                                    {emp.totalHours.toFixed(1)}
                                                </td>
                                                <td className="px-4 py-3.5 text-center text-sm text-muted-foreground">
                                                    {emp.avgHoursPerDay.toFixed(1)}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/5"
                                                        onClick={() => handleViewDetail(emp)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Info Box */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                            <BarChart3 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-primary">เกี่ยวกับรายงาน</h3>
                            <p className="text-sm text-primary mt-1">
                                รายงานนี้สรุปข้อมูลการลงเวลาของพนักงานทั้งหมดในเดือนที่เลือก
                                โดยคำนวณจากวันทำงาน (ไม่รวมเสาร์-อาทิตย์) สามารถกดปุ่ม "ดู" เพื่อดูรายละเอียดของแต่ละคน
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Dialog */}
            <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-primary">
                            <BarChart3 className="h-5 w-5" />
                            สรุปการลงเวลารายบุคคล
                        </DialogTitle>
                    </DialogHeader>

                    {selectedEmployee && (
                        <div className="space-y-4 py-4">
                            {/* Employee Info */}
                            <div className="bg-muted/40 rounded-lg p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                        <span className="text-lg font-bold text-primary">
                                            {selectedEmployee.name.charAt(0)}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {i18n.language === 'th' ? selectedEmployee.nameTh : selectedEmployee.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedEmployee.employeeId} • {selectedEmployee.department}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                                    <p className="text-xs text-green-600 mb-1">วันมาทำงาน</p>
                                    <p className="text-[24px] font-semibold text-green-700">
                                        {selectedEmployee.presentDays}
                                        <span className="text-sm font-normal text-green-500">/{workingDays}</span>
                                    </p>
                                </div>
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                                    <p className="text-xs text-yellow-600 mb-1">วันมาสาย</p>
                                    <p className="text-[24px] font-semibold text-yellow-700">{selectedEmployee.lateDays}</p>
                                </div>
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                                    <p className="text-xs text-red-600 mb-1">วันขาด</p>
                                    <p className="text-[24px] font-semibold text-red-700">{selectedEmployee.absentDays}</p>
                                </div>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                                    <p className="text-xs text-blue-600 mb-1">ชั่วโมงรวม</p>
                                    <p className="text-[24px] font-semibold text-blue-700">{selectedEmployee.totalHours.toFixed(1)}</p>
                                </div>
                            </div>

                            {/* Additional Info */}
                            <div className="space-y-2">
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">เดือน</span>
                                    <span className="font-medium">{displayMonthYear()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">ตำแหน่ง</span>
                                    <span className="font-medium">{selectedEmployee.position}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">อัตราเข้างาน</span>
                                    <span className="font-medium text-green-600">
                                        {((selectedEmployee.presentDays / workingDays) * 100).toFixed(0)}%
                                    </span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">ชั่วโมงเฉลี่ย/วัน</span>
                                    <span className="font-medium">{selectedEmployee.avgHoursPerDay.toFixed(1)} ชม.</span>
                                </div>
                            </div>

                            <Button
                                className="w-full bg-primary hover:bg-primary/90"
                                onClick={() => setShowDetailDialog(false)}
                            >
                                ปิด
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
