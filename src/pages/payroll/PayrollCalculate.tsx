import { useState, useEffect, useMemo } from "react";
import {
    Calculator,
    Search,
    ChevronDown,
    ChevronRight,
    Plus,
    Download,
    Settings,
    RefreshCw,
    Eye,
    FileText,
    Building2,
    FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi, payrollRecordApi, payrollApi, attendanceApi, otApi, leaveApi } from "@/services/apiService";
import { toast } from "sonner";

interface PayrollPeriod {
    id: number;
    name: string;
    isExpanded: boolean;
    subItems: PayrollSubItem[];
}

interface PayrollSubItem {
    id: number;
    name: string;
    period: string;
    paymentMethod: string;
    taxInfo: string;
    employeeCount: number;
    totalSalary: number;
    netSalary: number;
    status: "calculated" | "pending" | "closed";
}

const mockPayrollPeriods: PayrollPeriod[] = [
    {
        id: 1,
        name: "2025",
        isExpanded: true,
        subItems: [
            {
                id: 101,
                name: "มกราคม 2025",
                period: "2025-01-01 ถึง 2025-01-31",
                paymentMethod: "โอนเข้าบัญชี",
                taxInfo: "ภาษีบุคคลธรรมดา",
                employeeCount: 45,
                totalSalary: 2500000,
                netSalary: 2200000,
                status: "closed",
            },
            {
                id: 102,
                name: "กุมภาพันธ์ 2025",
                period: "2025-02-01 ถึง 2025-02-28",
                paymentMethod: "โอนเข้าบัญชี",
                taxInfo: "ภาษีบุคคลธรรมดา",
                employeeCount: 47,
                totalSalary: 2550000,
                netSalary: 2240000,
                status: "calculated",
            },
        ],
    },
    {
        id: 2,
        name: "2024",
        isExpanded: false,
        subItems: [
            {
                id: 201,
                name: "ธันวาคม 2024",
                period: "2024-12-01 ถึง 2024-12-31",
                paymentMethod: "โอนเข้าบัญชี",
                taxInfo: "ภาษีบุคคลธรรมดา",
                employeeCount: 43,
                totalSalary: 2400000,
                netSalary: 2100000,
                status: "closed",
            },
        ],
    },
];

export default function PayrollCalculate() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState<"leave" | "overtime">("leave");
    const [exportFormat, setExportFormat] = useState("excel");
    
    // Fetch data from API
    const { data: employees = [] } = useQuery({
        queryKey: ['employees'],
        queryFn: userApi.getAll
    });

    const { data: payrollRecords = [], isLoading } = useQuery({
        queryKey: ['payroll-records'],
        queryFn: payrollRecordApi.getAll
    });

    const calculateMutation = useMutation({
        mutationFn: async ({ employeeId, period }: { employeeId: number; period: string }) => {
            const employee = employees.find(e => e.id === employeeId);
            if (!employee) throw new Error('Employee not found');
            
            // Parse period (YYYY-MM)
            const [year, month] = period.split('-').map(Number);
            const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
            const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;
            
            // Fetch attendance, OT, leave data, and leave types for the period
            const [attendanceData, otData, leaveData, leaveTypes] = await Promise.all([
                attendanceApi.getAll({ startDate, endDate, userId: employeeId }),
                otApi.getAll().then(ots => ots.filter(ot => {
                    const otDate = new Date(ot.date);
                    return ot.employeeId === employeeId && 
                           ot.status === 'Approved' &&
                           otDate.getFullYear() === year &&
                           otDate.getMonth() + 1 === month;
                })),
                leaveApi.getAll().then(leaves => leaves.filter(leave => {
                    const leaveStart = new Date(leave.startDate);
                    const leaveEnd = new Date(leave.endDate);
                    return leave.employeeId === employeeId &&
                           leave.status === 'Approved' &&
                           ((leaveStart.getFullYear() === year && leaveStart.getMonth() + 1 === month) ||
                            (leaveEnd.getFullYear() === year && leaveEnd.getMonth() + 1 === month));
                })),
                leaveApi.getAll().then(() => []) // We'll get leave types separately if needed
            ]);
            
            // Calculate base salary (monthly)
            const baseSalary = employee.salary || 0;
            
            // Calculate overtime pay (OT hours * hourly rate * 1.5 for overtime)
            const hourlyRate = baseSalary / (22 * 8); // Assume 22 working days, 8 hours per day
            const totalOTHours = otData.reduce((sum, ot) => sum + (ot.hours || 0), 0);
            const overtime = totalOTHours * hourlyRate * 1.5; // 1.5x for overtime
            
            // Calculate deductions (unpaid leave)
            // For now, assume all leave types are paid unless specified otherwise
            // In production, this should check leave type's paidLeave property
            const dailyRate = baseSalary / 22; // Daily rate (assuming 22 working days per month)
            const deductions = 0; // Can be calculated based on unpaid leave types if needed
            
            // Calculate allowances (transportation, meal, etc.) - can be configured
            const allowances = 0; // Can be added from employee settings or department settings
            
            // Bonus (can be added manually)
            const bonus = 0;
            
            // Calculate net salary
            const netSalary = baseSalary + allowances + bonus + overtime - deductions;
            
            return await payrollRecordApi.create({
                userId: employeeId,
                period,
                baseSalary,
                allowances,
                deductions,
                overtime,
                bonus,
                netSalary,
                status: 'Calculated'
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['payroll-records'] });
            toast.success('คำนวณเงินเดือนสำเร็จ');
        },
        onError: (error: any) => {
            toast.error(error.message || 'เกิดข้อผิดพลาดในการคำนวณเงินเดือน');
        }
    });
    
    // Group records by period to create "Periods" list dynamically
    const periods: PayrollPeriod[] = useMemo(() => {
        const groups: { [key: string]: PayrollSubItem } = {};
        
        payrollRecords.forEach(record => {
            const periodKey = record.period; // e.g. "2025-02"
            if (!groups[periodKey]) {
                const [year, month] = periodKey.split('-').map(Number);
                const date = new Date(year, month - 1);
                const thaiMonth = date.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
                
                groups[periodKey] = {
                    id: parseInt(periodKey.replace('-', '')),
                    name: thaiMonth,
                    period: periodKey,
                    paymentMethod: "โอนเข้าบัญชี",
                    taxInfo: "ภาษีบุคคลธรรมดา",
                    employeeCount: 0,
                    totalSalary: 0,
                    netSalary: 0,
                    status: "calculated" as const // Default to calculated if records exist
                };
            }
            
            groups[periodKey].employeeCount++;
            groups[periodKey].totalSalary += record.baseSalary;
            groups[periodKey].netSalary += record.netSalary;
        });

        // Convert to array and group by year
        const subItems = Object.values(groups).sort((a, b) => b.period.localeCompare(a.period));
        
        // Simple grouping by year for now
        const yearGroups: { [key: string]: PayrollPeriod } = {};
        subItems.forEach(item => {
            const year = item.period.split('-')[0];
            if (!yearGroups[year]) {
                yearGroups[year] = {
                    id: parseInt(year),
                    name: year,
                    isExpanded: true,
                    subItems: []
                };
            }
            yearGroups[year].subItems.push(item);
        });

        return Object.values(yearGroups).sort((a, b) => b.name.localeCompare(a.name));
    }, [payrollRecords]);

    const [expandedPeriodIds, setExpandedPeriodIds] = useState<number[]>([]);
    
    // Auto-expand all years initially
    useEffect(() => {
        setExpandedPeriodIds(periods.map(p => p.id));
    }, [periods.length]);

    const [selectedItem, setSelectedItem] = useState<PayrollSubItem | null>(null);

    // Auto-select first item if available and nothing selected
    useEffect(() => {
        if (!selectedItem && periods.length > 0 && periods[0].subItems.length > 0) {
            setSelectedItem(periods[0].subItems[0]);
        }
    }, [periods, selectedItem]);

    const toggleExpand = (periodId: number) => {
        setExpandedPeriodIds(prev => 
            prev.includes(periodId) 
                ? prev.filter(id => id !== periodId)
                : [...prev, periodId]
        );
    };

    const selectItem = (item: PayrollSubItem) => {
        setSelectedItem(item);
    };

    const handleRecalculate = async () => {
        if (selectedItem) {
            const activeEmployees = employees.filter((emp) => emp.status === "Active");
            toast.info(`กำลังคำนวณเงินเดือนใหม่สำหรับ ${activeEmployees.length} คน...`);
            
            // Calculate for all active employees
            await Promise.all(
                activeEmployees.map((emp) => 
                    calculateMutation.mutateAsync({ employeeId: emp.id, period: selectedItem.period })
                )
            );
            
            toast.success("คำนวณเงินเดือนใหม่เรียบร้อย");
        }
    };

    const handleExportBank = async () => {
        if (!selectedItem) {
            toast.error('กรุณาเลือกรอบเงินเดือน');
            return;
        }
        
        try {
            const format = exportFormat === 'bank' ? 'SCB' : 'KCASH';
            const blob = await payrollApi.exportBank(selectedItem.period, format);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `BANK_${selectedItem.period}_${new Date().toISOString().split('T')[0]}.${format === 'SCB' ? 'txt' : 'csv'}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success('ดาวน์โหลดไฟล์ Bank Export สำเร็จ');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการ Export');
        }
    };

    const handleExportPND = async () => {
        if (!selectedItem) {
            toast.error('กรุณาเลือกรอบเงินเดือน');
            return;
        }
        
        try {
            const [year, month] = selectedItem.period.split('-').map(Number);
            const blob = await payrollApi.exportPND(year, month);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `PND1_${year}${String(month).padStart(2, '0')}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success('ดาวน์โหลดไฟล์ PND 1 สำเร็จ');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการ Export');
        }
    };

    const handleClosePeriod = () => {
        toast.info("ฟังก์ชันปิดรอบยังไม่เปิดใช้งาน");
    };

    const [detailDialogOpen, setDetailDialogOpen] = useState(false);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("th-TH", {
            style: "currency",
            currency: "THB",
        }).format(amount);
    };

    const getStatusBadge = (status: PayrollSubItem["status"]) => {
        const config = {
            calculated: {
                label: "คำนวณแล้ว",
                className: "bg-green-100 text-green-700 border-green-200",
            },
            pending: {
                label: "รอคำนวณ",
                className: "bg-yellow-100 text-yellow-700 border-yellow-200",
            },
            closed: {
                label: "ปิดรอบแล้ว",
                className: "bg-gray-100 text-gray-600 border-gray-200",
            },
        };
        const { label, className } = config[status];
        return (
            <Badge variant="outline" className={className}>
                {label}
            </Badge>
        );
    };

    // Filter periods based on search
    const filteredPeriods = periods.map((p) => ({
        ...p,
        subItems: p.subItems.filter((item) =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        ),
    }));

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1800px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Calculator className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        คำนวณเงินเดือน <span className="text-gray-400 mx-2">/</span>{" "}
                        คำนวณเงินเดือน
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        {/* Tab Header */}
                        <div className="border-b border-gray-100 mb-6">
                            <span className="inline-block pb-3 border-b-2 border-orange-500 text-orange-600 font-medium">
                                รายการเงินเดือน
                            </span>
                        </div>

                        {/* Two Panel Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Panel - Time Periods */}
                            <div className="lg:col-span-1">
                                {/* Search */}
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="ค้นหารายการ"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 h-10 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg"
                                    />
                                </div>

                                {/* Add new period button */}
                                <Button
                                    className="w-full mb-4 bg-[#D97706] hover:bg-[#B45309] text-white"
                                    onClick={() => toast.info("สร้างรอบเงินเดือนใหม่")}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    สร้างรอบเงินเดือนใหม่
                                </Button>

                                {/* Period List */}
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    {filteredPeriods.map((period) => (
                                        <div
                                            key={period.id}
                                            className="border-b border-gray-100 last:border-b-0"
                                        >
                                            <div
                                                className="flex items-center gap-2 px-4 py-3 cursor-pointer hover:bg-gray-50 bg-gray-50/50"
                                                onClick={() => toggleExpand(period.id)}
                                            >
                                                {expandedPeriodIds.includes(period.id) ? (
                                                    <ChevronDown className="h-4 w-4 text-gray-400" />
                                                ) : (
                                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                                )}
                                                <span className="text-sm font-semibold text-gray-700">
                                                    {period.name}
                                                </span>
                                                <span className="text-xs text-gray-400 ml-auto">
                                                    ({period.subItems.length})
                                                </span>
                                            </div>
                                            {expandedPeriodIds.includes(period.id) && (
                                                <div className="bg-white">
                                                    {period.subItems.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className={`pl-10 pr-4 py-3 cursor-pointer hover:bg-orange-50/50 transition-colors border-t border-gray-50 ${selectedItem?.id === item.id
                                                                ? "bg-orange-50 border-l-2 border-l-orange-500"
                                                                : ""
                                                                }`}
                                                            onClick={() => selectItem(item)}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-sm text-gray-700">
                                                                    {item.name}
                                                                </span>
                                                                {getStatusBadge(item.status)}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right Panel - Salary Details */}
                            <div className="lg:col-span-2">
                                {selectedItem ? (
                                    <>
                                        {/* Toggle Tabs */}
                                        <div className="flex items-center gap-2 mb-4 flex-wrap">
                                            <Button
                                                variant={activeTab === "leave" ? "default" : "outline"}
                                                onClick={() => setActiveTab("leave")}
                                                className={`h-10 px-6 rounded-lg font-medium ${activeTab === "leave"
                                                    ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                                                    : "border-[#D97706] text-[#D97706] hover:bg-orange-50"
                                                    }`}
                                            >
                                                ลาหยุด
                                            </Button>
                                            <Button
                                                variant={activeTab === "overtime" ? "default" : "outline"}
                                                onClick={() => setActiveTab("overtime")}
                                                className={`h-10 px-6 rounded-lg font-medium ${activeTab === "overtime"
                                                    ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                                                    : "border-[#D97706] text-[#D97706] hover:bg-orange-50"
                                                    }`}
                                            >
                                                ทำงานล่วงเวลา
                                            </Button>

                                            <div className="flex-1"></div>

                                            <Select value={exportFormat} onValueChange={setExportFormat}>
                                                <SelectTrigger className="w-[200px] h-9 border-gray-300">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="excel">Excel Report</SelectItem>
                                                    <SelectItem value="bank">Bank File (SCB/K-Cash)</SelectItem>
                                                    <SelectItem value="pnd">PND 1 (ยื่นภาษี)</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            <Button
                                                variant="outline"
                                                className="border-gray-300 text-gray-600 hover:bg-gray-50 h-9 px-3 rounded-lg text-sm"
                                                onClick={() => {
                                                    if (exportFormat === 'bank') {
                                                        handleExportBank();
                                                    } else if (exportFormat === 'pnd') {
                                                        handleExportPND();
                                                    } else {
                                                        toast.info("กำลังสร้างไฟล์ Excel...");
                                                    }
                                                }}
                                            >
                                                <Download className="h-4 w-4 mr-1" />
                                                ดาวน์โหลด
                                            </Button>
                                        </div>

                                        {/* Salary Info Card */}
                                        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50/30">
                                            {/* Title Row */}
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 text-xl mb-2">
                                                        {selectedItem.name}
                                                    </h3>
                                                    <div className="flex items-center gap-2">
                                                        {getStatusBadge(selectedItem.status)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Stats Grid */}
                                            <div className="grid grid-cols-3 gap-4 mb-6">
                                                <div className="bg-white rounded-lg p-4 border border-gray-100">
                                                    <div className="text-sm text-gray-500 mb-1">
                                                        จำนวนพนักงาน
                                                    </div>
                                                    <div className="text-2xl font-bold text-gray-800">
                                                        {selectedItem.employeeCount}
                                                    </div>
                                                </div>
                                                <div className="bg-white rounded-lg p-4 border border-gray-100">
                                                    <div className="text-sm text-gray-500 mb-1">
                                                        เงินเดือนรวม
                                                    </div>
                                                    <div className="text-xl font-bold text-gray-800">
                                                        {formatCurrency(selectedItem.totalSalary)}
                                                    </div>
                                                </div>
                                                <div className="bg-white rounded-lg p-4 border border-gray-100">
                                                    <div className="text-sm text-gray-500 mb-1">
                                                        สุทธิรวม
                                                    </div>
                                                    <div className="text-xl font-bold text-green-600">
                                                        {formatCurrency(selectedItem.netSalary)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Details */}
                                            <div className="text-sm text-gray-600 space-y-2 mb-6 bg-white rounded-lg p-4 border border-gray-100">
                                                <p>
                                                    <span className="font-medium">รอบเงินเดือน:</span>{" "}
                                                    {selectedItem.period}
                                                </p>
                                                <p>
                                                    <span className="font-medium">ช่องทางจ่าย:</span>{" "}
                                                    {selectedItem.paymentMethod}
                                                </p>
                                                <p>
                                                    <span className="font-medium">ภาษี:</span>{" "}
                                                    {selectedItem.taxInfo}
                                                </p>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-wrap gap-2">
                                                {selectedItem.status !== "closed" && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-9 px-4 text-sm border-orange-300 text-orange-600 hover:bg-orange-50"
                                                        onClick={handleClosePeriod}
                                                    >
                                                        ปิดรอบ
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-4 text-sm border-orange-300 text-orange-600 hover:bg-orange-50"
                                                    onClick={handleRecalculate}
                                                >
                                                    <RefreshCw className="h-4 w-4 mr-1" />
                                                    คำนวณใหม่
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-4 text-sm border-orange-300 text-orange-600 hover:bg-orange-50"
                                                    onClick={() => setDetailDialogOpen(true)}
                                                >
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    ดูผลการคำนวณ
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-4 text-sm border-blue-300 text-blue-600 hover:bg-blue-50"
                                                    onClick={handleExportBank}
                                                >
                                                    <Building2 className="h-4 w-4 mr-1" />
                                                    Export Bank File
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-4 text-sm border-green-300 text-green-600 hover:bg-green-50"
                                                    onClick={handleExportPND}
                                                >
                                                    <FileSpreadsheet className="h-4 w-4 mr-1" />
                                                    Export PND 1
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-4 text-sm border-gray-300 text-gray-600 hover:bg-gray-50"
                                                >
                                                    <Settings className="h-4 w-4 mr-1" />
                                                    ตั้งค่ารายการย่อย
                                                </Button>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full py-12 text-gray-500">
                                        <FileText className="h-16 w-16 text-gray-300 mb-4" />
                                        <p className="font-medium">เลือกรอบเงินเดือนเพื่อดูรายละเอียด</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Dialog */}
            <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>
                            ผลการคำนวณเงินเดือน - {selectedItem?.name}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr className="border-b">
                                        <th className="px-4 py-3 text-left font-medium text-gray-700">
                                            พนักงาน
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700">
                                            เงินเดือน
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700">
                                            ค่าเบี้ยเลี้ยง
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700">
                                            หักเงิน
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-700">
                                            สุทธิ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {payrollRecords.slice(0, 5).map((record) => {
                                        const emp = employees.find((e) => e.id === record.employeeId);
                                        return (
                                            <tr key={record.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium text-gray-800">
                                                    {emp?.nameTh || emp?.name || "Unknown"}
                                                </td>
                                                <td className="px-4 py-3 text-right text-gray-600">
                                                    {formatCurrency(record.baseSalary)}
                                                </td>
                                                <td className="px-4 py-3 text-right text-green-600">
                                                    +{formatCurrency(record.allowances)}
                                                </td>
                                                <td className="px-4 py-3 text-right text-red-600">
                                                    -{formatCurrency(record.deductions)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-bold text-blue-600">
                                                    {formatCurrency(record.netSalary)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDetailDialogOpen(false)}
                        >
                            ปิด
                        </Button>
                        <Button className="bg-[#D97706] hover:bg-[#B45309]">
                            <Download className="h-4 w-4 mr-2" />
                            ดาวน์โหลดรายงาน
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
