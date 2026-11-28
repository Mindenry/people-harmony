import { useState } from "react";
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Clock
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
import { useTranslation } from "react-i18next";
import { useData, Attendance } from "@/contexts/DataContext";
import { useQuery } from "@tanstack/react-query";
import { attendanceApi } from "@/services/apiService";

export default function TimeRecord() {
  const { t, i18n } = useTranslation();
  const { employees, attendances } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Fetch attendance records from API
  const { data: attendanceRecords = [], isLoading } = useQuery({
    queryKey: ['attendance-records', selectedDate],
    queryFn: async () => {
      try {
        const records = await attendanceApi.getAll();
        return records;
      } catch (error) {
        console.error('Error fetching attendance records:', error);
        return [];
      }
    },
    staleTime: 30000, // Cache for 30 seconds
  });

  // Filter attendance records by date and search term
  const filteredRecords = attendanceRecords
    .filter((record: Attendance) => {
      // Filter by date
      if (selectedDate && record.date !== selectedDate) {
        return false;
      }
      
      // Filter by search term
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const employee = employees.find(e => e.id === record.employeeId);
        return (
          record.employeeName?.toLowerCase().includes(searchLower) ||
          employee?.employeeCode?.toLowerCase().includes(searchLower) ||
          employee?.department?.toLowerCase().includes(searchLower) ||
          employee?.position?.toLowerCase().includes(searchLower)
        );
      }
      
      return true;
    })
    .sort((a: Attendance, b: Attendance) => {
      // Sort by date descending, then by employee name
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return a.employeeName.localeCompare(b.employeeName);
    });

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredRecords.length / perPage);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (record: Attendance) => {
    if (!record.checkIn && !record.checkOut) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-muted text-muted-foreground rounded">
          {t('attendance.daily.status.notCheckedIn')}
        </span>
      );
    }
    switch (record.status) {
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
        return (
          <span className="px-2 py-1 text-xs font-medium bg-muted text-muted-foreground rounded">
            {record.status || '-'}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          {/* Sidebar active icon is Timer/Clock, so we use Clock here */}
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[24px] font-semibold text-foreground">
            {t('attendance.title')} <span className="text-muted-foreground/70 mx-2">/</span> {t('attendance.record.title')}
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">

          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap gap-4">
              {/* Date Picker */}
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setCurrentPage(1); // Reset to first page when date changes
                }}
                className="w-[180px] h-11 border-border"
              />

              {/* Search Bar */}
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                <Input
                  placeholder={t('attendance.record.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1); // Reset to first page when search changes
                  }}
                  className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Download Button */}
              <Button className="bg-primary hover:bg-primary/90 text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium min-w-[140px]">
                <Download className="h-4 w-4 mr-2" />
                {t('employees.download')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10 text-sm">
                <tr className="h-12 border-b border-border">
                  <th className="px-6 py-3 w-[5%]">#</th>
                  <th className="px-6 py-3 w-[10%]">{t('attendance.record.table.empId')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.name')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.department')}</th>
                  <th className="px-6 py-3 w-[15%]">{t('attendance.record.table.position')}</th>
                  <th className="px-6 py-3 w-[10%] text-center">{t('attendance.daily.table.checkIn')}</th>
                  <th className="px-6 py-3 w-[10%] text-center">{t('attendance.daily.table.checkOut')}</th>
                  <th className="px-6 py-3 w-[10%] text-center">{t('attendance.daily.table.status')}</th>
                  <th className="px-6 py-3 w-[10%] text-center">{t('attendance.daily.table.workHours') || 'ชั่วโมงทำงาน'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Clock className="h-12 w-12 text-gray-300 animate-spin" />
                        <p className="font-medium">{t('loading') || 'กำลังโหลด...'}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedRecords.length > 0 ? (
                  paginatedRecords.map((record: Attendance, index: number) => {
                    const employee = employees.find(e => e.id === record.employeeId);
                    return (
                      <tr key={record.id} className="hover:bg-primary/5 transition-colors h-14 group">
                        <td className="px-6 py-3 text-muted-foreground">
                          {(currentPage - 1) * perPage + index + 1}
                        </td>
                        <td className="px-6 py-3 text-muted-foreground font-mono">
                          {employee?.employeeCode || '-'}
                        </td>
                        <td className="px-6 py-3 font-medium text-foreground">
                          <div>{i18n.language === 'th' ? (employee?.nameTh || record.employeeName) : (employee?.name || record.employeeName)}</div>
                          <div className="text-xs text-muted-foreground/70">
                            {i18n.language === 'th' ? (employee?.name || record.employeeName) : (employee?.nameTh || record.employeeName)}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-muted-foreground">
                          {employee?.department || '-'}
                        </td>
                        <td className="px-6 py-3 text-muted-foreground">
                          {employee?.position || '-'}
                        </td>
                        <td className="px-6 py-3 text-center">
                          {record.checkIn ? (
                            <span className="font-medium text-green-600">
                              {record.checkIn}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/70">-</span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-center">
                          {record.checkOut ? (
                            <span className="font-medium text-green-600">
                              {record.checkOut}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/70">-</span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-center">
                          {getStatusBadge(record)}
                        </td>
                        <td className="px-6 py-3 text-center text-muted-foreground">
                          {record.workHours > 0 ? `${record.workHours.toFixed(1)} ${t('hrs') || 'ชม.'}` : '-'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('positions.notFound')}</p>
                        <p className="text-sm text-muted-foreground/70">
                          {selectedDate ? `ไม่พบข้อมูลการลงเวลาสำหรับวันที่ ${selectedDate}` : 'ไม่พบข้อมูลการลงเวลา'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-border flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-muted-foreground pl-2">
              <span>{t('positions.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={(value) => {
                setItemsPerPage(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-[70px] h-8 border-border bg-white">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-muted-foreground/70">
                ({t('employees.totalItems', { count: filteredRecords.length }) || `ทั้งหมด ${filteredRecords.length} รายการ`})
              </span>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {t('employees.rowsPerPage') || 'หน้า'} {((currentPage - 1) * perPage) + 1}-{Math.min(currentPage * perPage, filteredRecords.length)} of {filteredRecords.length}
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
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let page;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "ghost"}
                        className={`h-8 w-8 p-0 text-xs rounded-md ${
                          currentPage === page
                            ? "bg-primary hover:bg-primary/90 text-white"
                            : "text-muted-foreground hover:bg-primary/5"
                        }`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}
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
    </div>
  );
}
