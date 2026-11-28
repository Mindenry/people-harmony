import { useState } from "react";
import {
    Search,
    Download,
    ChevronLeft,
    ChevronRight,
    Clock,
    Users,
    Calendar,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Eye,
    MapPin,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { format } from "date-fns";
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
    lat: number | null;
    lng: number | null;
    address: string | null;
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

export default function DailyAttendance() {
    const { i18n } = useTranslation();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("20");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState(
        format(new Date(), 'yyyy-MM-dd')
    );
    const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
    const [showDetailDialog, setShowDetailDialog] = useState(false);

    // Fetch attendance data from API
    const { data: attendanceData = [], isLoading, refetch } = useQuery({
        queryKey: ['attendance-all', selectedDate],
        queryFn: async () => {
            try {
                const response = await api.get('/attendance', {
                    params: { date: selectedDate }
                });
                return response.data as AttendanceRecord[];
            } catch (error: any) {
                console.error('Error fetching attendance:', error);
                toast.error('ไม่สามารถโหลดข้อมูลได้');
                return [];
            }
        },
        staleTime: 30000,
    });

    // Filter by search
    const filteredRecords = attendanceData.filter((record) => {
        const searchLower = searchTerm.toLowerCase();
        const fullName = `${record.user.firstName} ${record.user.lastName}`.toLowerCase();
        const fullNameTh = `${record.user.firstNameTh || ''} ${record.user.lastNameTh || ''}`.toLowerCase();
        return (
            fullName.includes(searchLower) ||
            fullNameTh.includes(searchLower) ||
            record.user.employeeId?.toLowerCase().includes(searchLower) ||
            record.user.department?.toLowerCase().includes(searchLower)
        );
    });

    // Pagination
    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredRecords.length / perPage);
    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage
    );

    // Stats
    const totalRecords = attendanceData.length;
    const presentCount = attendanceData.filter(r => r.status === 'PRESENT').length;
    const lateCount = attendanceData.filter(r => r.status === 'LATE').length;
    const completedCount = attendanceData.filter(r => r.clockIn && r.clockOut).length;
    const exceptionRecords = attendanceData.filter(
        (r) => r.status === 'LATE' || (r.clockIn && !r.clockOut)
    );

    // Format time helper
    const formatTime = (timeStr: string | null) => {
        if (!timeStr) return "-";
        try {
            const date = new Date(timeStr);
            return format(date, 'HH:mm');
        } catch {
            return timeStr;
        }
    };

    // Format work hours
    const formatWorkHours = (hours: number | null) => {
        if (!hours) return "-";
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return `${h} ชม. ${m} นาที`;
    };

    // Get status badge
    const getStatusBadge = (record: AttendanceRecord) => {
        if (record.status === 'LATE') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    มาสาย
                </span>
            );
        }
        if (record.clockIn && record.clockOut) {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    ครบ
                </span>
            );
        }
        if (record.clockIn) {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                    <Clock className="w-3 h-3" />
                    กำลังทำงาน
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-muted text-muted-foreground rounded-full">
                <XCircle className="w-3 h-3" />
                ไม่มีข้อมูล
            </span>
        );
    };

    // Navigate date
    const goToPreviousDay = () => {
        const date = new Date(selectedDate);
        date.setDate(date.getDate() - 1);
        setSelectedDate(format(date, 'yyyy-MM-dd'));
        setCurrentPage(1);
    };

    const goToNextDay = () => {
        const date = new Date(selectedDate);
        date.setDate(date.getDate() + 1);
        setSelectedDate(format(date, 'yyyy-MM-dd'));
        setCurrentPage(1);
    };

    const goToToday = () => {
        setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
        setCurrentPage(1);
    };

    // Format display date
    const displayDate = () => {
        try {
            const date = new Date(selectedDate);
            const locale = i18n.language === 'th' ? th : enUS;
            return format(date, 'EEEE d MMMM yyyy', { locale });
        } catch {
            return selectedDate;
        }
    };

    // Get employee name
    const getEmployeeName = (user: AttendanceRecord['user']) => {
        if (i18n.language === 'th' && user.firstNameTh && user.lastNameTh) {
            return `${user.firstNameTh} ${user.lastNameTh}`;
        }
        return `${user.firstName} ${user.lastName}`;
    };

    // Format full date helper
    const formatFullDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            const locale = i18n.language === 'th' ? th : enUS;
            return format(date, 'EEEE d MMMM yyyy', { locale });
        } catch {
            return dateStr;
        }
    };

    // View detail handler
    const handleViewDetail = (record: AttendanceRecord) => {
        setSelectedRecord(record);
        setShowDetailDialog(true);
    };

    // Export to CSV
    const handleExport = () => {
        if (attendanceData.length === 0) {
            toast.error('ไม่มีข้อมูลสำหรับส่งออก');
            return;
        }

        const headers = ['รหัสพนักงาน', 'ชื่อ-นามสกุล', 'แผนก', 'วันที่', 'เวลาเข้า', 'เวลาออก', 'ชั่วโมงทำงาน', 'สถานะ'];
        const rows = attendanceData.map(r => [
            r.user.employeeId,
            getEmployeeName(r.user),
            r.user.department || '-',
            r.date,
            formatTime(r.clockIn),
            formatTime(r.clockOut),
            r.workHours?.toFixed(2) || '-',
            r.status
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance_${selectedDate}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('ส่งออกข้อมูลสำเร็จ');
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <Clock className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-[24px] font-semibold text-foreground">รายการลงเวลา</h1>
                            <p className="text-sm text-muted-foreground">ดูข้อมูลการลงเวลาเข้า-ออกของพนักงาน</p>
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

                {/* Date Navigation */}
                <div className="bg-white rounded-xl shadow-sm border border-border p-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={goToPreviousDay}
                                className="h-10 w-10 hover:bg-primary/5"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                                <Calendar className="h-5 w-5 text-primary" />
                                <span className="font-semibold text-foreground min-w-[200px] text-center">
                                    {displayDate()}
                                </span>
                            </div>

                            <Button
                                variant="outline"
                                size="icon"
                                onClick={goToNextDay}
                                className="h-10 w-10 hover:bg-primary/5"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>

                            <Button
                                variant="outline"
                                onClick={goToToday}
                                className="ml-2 hover:bg-primary/5"
                            >
                                วันนี้
                            </Button>
                        </div>

                        <Input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => {
                                setSelectedDate(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-[160px] h-10"
                        />
                    </div>
                </div>

                {/* Stats Cards */}
                <div key={selectedDate} className="page-enter grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-muted rounded-xl">
                                <Users className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">จำนวนคนลงเวลา</p>
                                <p className="text-[24px] font-semibold text-foreground">{totalRecords}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card hover:shadow-sm transition-shadow">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-success/10 rounded-xl">
                                <CheckCircle2 className="h-5 w-5 text-success" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">มาตรงเวลา</p>
                                <p className="text-[24px] font-semibold text-success">{presentCount}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card hover:shadow-sm transition-shadow">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-warning/10 rounded-xl">
                                <AlertCircle className="h-5 w-5 text-warning" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">มาสาย</p>
                                <p className="text-[24px] font-semibold text-warning">{lateCount}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card hover:shadow-sm transition-shadow">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-info/10 rounded-xl">
                                <Clock className="h-5 w-5 text-info" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">ลงเวลาครบ</p>
                                <p className="text-[24px] font-semibold text-info">{completedCount}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Exception queue */}
                {exceptionRecords.length > 0 && (
                    <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-[13px] font-semibold text-foreground">ต้องตรวจสอบ</p>
                                <p className="text-[12px] text-muted-foreground">
                                    {exceptionRecords.length} รายการที่ต้องดูวันนี้
                                </p>
                            </div>
                            <Badge variant="warning">{exceptionRecords.length}</Badge>
                        </div>
                        <div className="grid gap-2 md:grid-cols-2">
                            {exceptionRecords.slice(0, 4).map((record) => {
                                const missingOut = record.clockIn && !record.clockOut;
                                return (
                                    <button
                                        key={record.id}
                                        type="button"
                                        onClick={() => handleViewDetail(record)}
                                        className="flex items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-muted/50 active:scale-[0.995]"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                                            <AlertCircle className="h-4 w-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-[12.5px] font-medium text-foreground">
                                                {getEmployeeName(record.user)}
                                            </span>
                                            <span className="block truncate text-[11.5px] text-muted-foreground">
                                                {missingOut ? 'ยังไม่ลงเวลาออก' : 'มาสาย'} · {formatTime(record.clockIn)}
                                            </span>
                                        </span>
                                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Main Table */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                    {/* Search & Actions */}
                    <div className="p-4 border-b border-border">
                        <div className="flex flex-wrap gap-3 items-center justify-between">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                <Input
                                    placeholder="ค้นหาชื่อ, รหัสพนักงาน, แผนก..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 h-10 bg-muted/40 border-border focus:bg-white"
                                />
                            </div>
                            <Button
                                variant="outline"
                                className="h-10 gap-2 hover:bg-green-50 hover:text-green-700 hover:border-green-300"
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
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider w-16">#</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider w-28">รหัส</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">ชื่อ-นามสกุล</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">แผนก</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider w-24">เวลาเข้า</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider w-24">เวลาออก</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider w-28">ชั่วโมง</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider w-28">สถานะ</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider w-20">ดู</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {paginatedRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} className="px-4 py-16 text-center text-muted-foreground">
                                                <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
                                                    <Users className="h-8 w-8 text-muted-foreground/70" />
                                                </div>
                                                <p className="font-medium text-foreground">ไม่พบข้อมูลการลงเวลา</p>
                                                <p className="text-sm mt-1">ยังไม่มีพนักงานลงเวลาในวันที่เลือก</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedRecords.map((record, index) => (
                                            <tr
                                                key={record.id}
                                                className="hover:bg-primary/5 transition-colors"
                                            >
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {(currentPage - 1) * perPage + index + 1}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-mono text-muted-foreground">
                                                    {record.user.employeeId}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-medium text-foreground">
                                                        {getEmployeeName(record.user)}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground/70 mt-0.5">
                                                        {record.user.position || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-muted-foreground">
                                                    {record.user.department || '-'}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className="font-mono font-semibold text-success text-sm">
                                                        {formatTime(record.clockIn)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className="font-mono font-semibold text-info text-sm">
                                                        {formatTime(record.clockOut)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center text-sm text-muted-foreground">
                                                    {record.workHours ? `${record.workHours.toFixed(1)} ชม.` : '-'}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    {getStatusBadge(record)}
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/5"
                                                        onClick={() => handleViewDetail(record)}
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

                    {/* Pagination */}
                    {!isLoading && filteredRecords.length > 0 && (
                        <div className="p-4 border-t border-border flex items-center justify-between bg-muted/40/50">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>แสดงทีละ</span>
                                <Select value={itemsPerPage} onValueChange={(v) => { setItemsPerPage(v); setCurrentPage(1); }}>
                                    <SelectTrigger className="w-[70px] h-8">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="20">20</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                        <SelectItem value="100">100</SelectItem>
                                    </SelectContent>
                                </Select>
                                <span className="text-muted-foreground/70">
                                    (ทั้งหมด {filteredRecords.length} รายการ)
                                </span>
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>

                                    <span className="px-3 text-sm text-muted-foreground min-w-[80px] text-center">
                                        {currentPage} / {totalPages}
                                    </span>

                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                            <MapPin className="h-5 w-5 text-info" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-blue-800">การลงเวลาผ่าน Mobile App</h3>
                            <p className="text-sm text-blue-700 mt-1">
                                พนักงานสามารถลงเวลาเข้า-ออกผ่านแอปมือถือ โดยระบบจะตรวจสอบตำแหน่ง GPS
                                เพื่อยืนยันว่าอยู่ในพื้นที่บริษัท หน้านี้ใช้สำหรับดูรายงานการลงเวลาเท่านั้น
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
                            <Clock className="h-5 w-5" />
                            รายละเอียดการลงเวลา
                        </DialogTitle>
                    </DialogHeader>

                    {selectedRecord && (
                        <div className="space-y-4 py-4">
                            {/* Employee Info */}
                            <div className="bg-muted/40 rounded-lg p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                        <span className="text-lg font-bold text-primary">
                                            {selectedRecord.user.firstName.charAt(0)}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">
                                            {getEmployeeName(selectedRecord.user)}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedRecord.user.employeeId} • {selectedRecord.user.department}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Time Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                    <p className="text-sm text-success mb-1">เวลาเข้า</p>
                                    <p className="text-[24px] font-semibold text-green-700 font-mono">
                                        {formatTime(selectedRecord.clockIn)}
                                    </p>
                                </div>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                                    <p className="text-sm text-info mb-1">เวลาออก</p>
                                    <p className="text-[24px] font-semibold text-blue-700 font-mono">
                                        {formatTime(selectedRecord.clockOut)}
                                    </p>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-3">
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">วันที่</span>
                                    <span className="font-medium">{formatFullDate(selectedRecord.date)}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">ชั่วโมงทำงาน</span>
                                    <span className="font-medium">{formatWorkHours(selectedRecord.workHours)}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-border">
                                    <span className="text-muted-foreground">สถานะ</span>
                                    {getStatusBadge(selectedRecord)}
                                </div>
                                {selectedRecord.address && (
                                    <div className="flex justify-between py-2 border-b border-border">
                                        <span className="text-muted-foreground">ที่อยู่</span>
                                        <span className="font-medium text-right max-w-[200px] text-sm">
                                            {selectedRecord.address}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Close Button */}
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
