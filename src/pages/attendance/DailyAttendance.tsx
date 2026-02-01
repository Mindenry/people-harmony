import { useState } from "react";
import {
    Search,
    Download,
    ChevronLeft,
    ChevronRight,
    Clock,
    LogIn,
    LogOut,
    Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
    DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useData, Attendance } from "@/contexts/DataContext";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { attendanceApi } from "@/services/apiService";

export default function DailyAttendance() {
    const { t, i18n } = useTranslation();
    const { employees, clockIn, clockOut } = useData();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("20");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [clockInDialogOpen, setClockInDialogOpen] = useState(false);
    const [clockOutDialogOpen, setClockOutDialogOpen] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);

    // Fetch attendance data from API for selected date
    const { data: attendanceData = [], isLoading } = useQuery({
        queryKey: ['attendance-daily', selectedDate],
        queryFn: async () => {
            try {
                return await attendanceApi.getAll({ date: selectedDate });
            } catch (error) {
                console.error('Error fetching daily attendance:', error);
                return [];
            }
        },
        staleTime: 30000, // Cache for 30 seconds
    });

    // Get today's attendance with employee info
    const todayAttendance = attendanceData.filter((a) => a.date === selectedDate);

    // Create enriched records with employee info
    const enrichedRecords = employees.map((emp) => {
        const att = todayAttendance.find((a) => a.employeeId === emp.id);
        return {
            employee: emp,
            attendance: att,
        };
    });

    // Filter by search
    const filteredRecords = enrichedRecords.filter(
        (record) =>
            record.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.employee.nameTh.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.employee.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredRecords.length / perPage);
    const paginatedRecords = filteredRecords.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage
    );

    // Stats
    const presentCount = todayAttendance.filter((a) => a.checkIn).length;
    const lateCount = todayAttendance.filter((a) => a.status === "Late").length;
    const absentCount =
        employees.filter((e) => e.status === "Active").length - presentCount;

    const getStatusBadge = (att: Attendance | undefined) => {
        if (!att || (!att.checkIn && !att.checkOut)) {
            return (
                <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                    {t('attendance.daily.status.notCheckedIn')}
                </span>
            );
        }
        switch (att.status) {
            case "Present":
                return (
                    <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">
                        {t('attendance.daily.status.normal')}
                    </span>
                );
            case "Late":
                return (
                    <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded">
                        {t('attendance.daily.status.late')}
                    </span>
                );
            case "Absent":
                return (
                    <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">
                        {t('attendance.daily.status.absent')}
                    </span>
                );
            case "Leave":
                return (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                        {t('attendance.daily.status.leave')}
                    </span>
                );
            default:
                return null;
        }
    };

    const handleClockIn = async () => {
        if (selectedEmployeeId) {
            try {
                await clockIn(selectedEmployeeId);
                setClockInDialogOpen(false);
                setSelectedEmployeeId(null);
                // Refresh attendance data
                queryClient.invalidateQueries({ queryKey: ['attendance-daily'] });
                queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
            } catch (error) {
                console.error('Error clocking in:', error);
            }
        }
    };

    const handleClockOut = async () => {
        if (selectedEmployeeId) {
            try {
                await clockOut(selectedEmployeeId);
                setClockOutDialogOpen(false);
                setSelectedEmployeeId(null);
                // Refresh attendance data
                queryClient.invalidateQueries({ queryKey: ['attendance-daily'] });
                queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
            } catch (error) {
                console.error('Error clocking out:', error);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Clock className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {t('attendance.title')} <span className="text-gray-400 mx-2">/</span>{" "}
                        {t('attendance.daily.title')}
                    </h1>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-orange-200/50 shadow-sm bg-gradient-to-br from-white to-orange-50/30">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-orange-100 rounded-lg">
                                <Users className="h-6 w-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">{t('attendance.daily.stats.total')}</p>
                                <p className="text-2xl font-bold text-gray-800">
                                    {employees.filter((e) => e.status === "Active").length}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-green-200/50 shadow-sm bg-gradient-to-br from-white to-green-50/30">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-green-100 rounded-lg">
                                <LogIn className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">{t('attendance.daily.stats.present')}</p>
                                <p className="text-2xl font-bold text-green-600">{presentCount}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-yellow-200/50 shadow-sm bg-gradient-to-br from-white to-yellow-50/30">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-yellow-100 rounded-lg">
                                <Clock className="h-6 w-6 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">{t('attendance.daily.stats.late')}</p>
                                <p className="text-2xl font-bold text-yellow-600">{lateCount}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-red-200/50 shadow-sm bg-gradient-to-br from-white to-red-50/30">
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="p-3 bg-red-100 rounded-lg">
                                <LogOut className="h-6 w-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">{t('attendance.daily.stats.absent')}</p>
                                <p className="text-2xl font-bold text-red-600">{absentCount}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
                    {/* Top Action Section */}
                    <div className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-4">
                            {/* Date Picker */}
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-[180px] h-11 border-gray-200"
                            />

                            {/* Search Bar */}
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder={t('departments.searchPlaceholder')}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                                />
                            </div>

                            <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm font-medium">
                                <Download className="h-4 w-4 mr-2" />
                                {t('employees.download')}
                            </Button>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 items-center">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                                <span>{t('attendance.daily.status.normal')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                                <span>{t('attendance.daily.status.late')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                                <span>{t('attendance.daily.status.absent')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                                <span>{t('attendance.daily.status.leave')}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-gray-300"></span>
                                <span>{t('attendance.daily.status.notCheckedIn')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="flex-1 w-full overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-sm">
                                <tr className="h-12 border-b border-orange-100">
                                    <th className="px-4 py-3 w-[5%]">#</th>
                                    <th className="px-4 py-3 w-[20%]">{t('attendance.daily.table.name')}</th>
                                    <th className="px-4 py-3 w-[15%]">{t('attendance.daily.table.department')}</th>
                                    <th className="px-4 py-3 w-[15%]">{t('attendance.daily.table.position')}</th>
                                    <th className="px-4 py-3 w-[12%] text-center">{t('attendance.daily.table.checkIn')}</th>
                                    <th className="px-4 py-3 w-[12%] text-center">{t('attendance.daily.table.checkOut')}</th>
                                    <th className="px-4 py-3 w-[10%] text-center">{t('attendance.daily.table.status')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white text-sm">
                                {paginatedRecords.map((record, index) => (
                                    <tr
                                        key={record.employee.id}
                                        className="hover:bg-orange-50/30 transition-colors h-14 group"
                                    >
                                        <td className="px-4 py-3 text-gray-500">
                                            {(currentPage - 1) * perPage + index + 1}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-800">
                                            <div>{i18n.language === 'th' ? record.employee.nameTh : record.employee.name}</div>
                                            <div className="text-xs text-gray-400">
                                                {i18n.language === 'th' ? record.employee.name : record.employee.nameTh}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {record.employee.department}
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {record.employee.position}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {record.attendance?.checkIn ? (
                                                <span className="font-medium text-green-600">
                                                    {record.attendance.checkIn}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {record.attendance?.checkOut ? (
                                                <span className="font-medium text-green-600">
                                                    {record.attendance.checkOut}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {getStatusBadge(record.attendance)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>{t('positions.rowsPerPage')}</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                                <SelectTrigger className="w-[70px] h-8 border-gray-200">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="20">20</SelectItem>
                                    <SelectItem value="50">50</SelectItem>
                                </SelectContent>
                            </Select>
                            <span className="text-gray-400">({t('employees.totalItems', { count: filteredRecords.length })})</span>
                        </div>
                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    {t('employees.rowsPerPage')} {((currentPage - 1) * perPage) + 1}-{Math.min(currentPage * perPage, filteredRecords.length)} of {filteredRecords.length}
                                </span>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, totalPages || 1) }, (_, i) => i + 1).map(
                                        (page) => (
                                            <Button
                                                key={page}
                                                variant={currentPage === page ? "default" : "ghost"}
                                                className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page
                                                    ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                                                    : "text-gray-600 hover:bg-orange-50"
                                                    }`}
                                                onClick={() => setCurrentPage(page)}
                                            >
                                                {page}
                                            </Button>
                                        )
                                    )}
                                </div>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Clock In Dialog */}
            <Dialog open={clockInDialogOpen} onOpenChange={setClockInDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-green-600 flex items-center gap-2">
                            <LogIn className="h-5 w-5" />
                            {t('attendance.daily.dialog.clockIn')}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <p className="text-gray-600">
                            {t('attendance.daily.dialog.confirmClockIn', { id: selectedEmployeeId })}
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                            {t('news.date')}: {selectedDate} | {t('news.time')}:{" "}
                            {new Date().toLocaleTimeString(i18n.language === 'th' ? "th-TH" : "en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setClockInDialogOpen(false)}>
                            {t('attendance.daily.dialog.cancel')}
                        </Button>
                        <Button className="bg-green-600 hover:bg-green-700" onClick={handleClockIn}>
                            {t('attendance.daily.dialog.confirm')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Clock Out Dialog */}
            <Dialog open={clockOutDialogOpen} onOpenChange={setClockOutDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-orange-600 flex items-center gap-2">
                            <LogOut className="h-5 w-5" />
                            {t('attendance.daily.dialog.clockOut')}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <p className="text-gray-600">
                            {t('attendance.daily.dialog.confirmClockOut', { id: selectedEmployeeId })}
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                            {t('news.date')}: {selectedDate} | {t('news.time')}:{" "}
                            {new Date().toLocaleTimeString(i18n.language === 'th' ? "th-TH" : "en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setClockOutDialogOpen(false)}>
                            {t('attendance.daily.dialog.cancel')}
                        </Button>
                        <Button
                            className="bg-orange-600 hover:bg-orange-700"
                            onClick={handleClockOut}
                        >
                            {t('attendance.daily.dialog.confirm')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
