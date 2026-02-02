import { useState, useEffect, useMemo } from "react";
import {
    Calculator,
    Download,
    Plus,
    Shield,
    Eye,
    Send,
    ChevronLeft,
    Upload,
    X,
    FileText,
    Trash2,
    CheckCircle2,
    Mail,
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
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { payslipApi, Payslip, PayrollRecord } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";

type TabType = "form" | "pending" | "sent";

interface PayslipItem {
    id: string;
    name: string;
    salaryType: string;
    taxType: string;
    company?: string;
    referenceCode: string;
    sentCount: string;
    status: "sent" | "pending" | "recalled";
    statusText?: string;
    note?: string;
}

interface PayslipFormTemplate {
    id: string;
    name: string;
    type: string;
    taxType: string;
}

const mockFormTemplates: PayslipFormTemplate[] = [
    {
        id: "1",
        name: "แบบฟอร์มสลิปเงินเดือน อื่นๆ",
        type: "อื่นๆ",
        taxType: "ภาษีเงินได้บุคคลธรรมดา",
    },
    {
        id: "2",
        name: "แบบฟอร์มสลิปเงินเดือน รายวัน",
        type: "รายวัน",
        taxType: "ภาษีเงินได้บุคคลธรรมดา",
    },
    {
        id: "3",
        name: "แบบฟอร์มสลิปเงินเดือน รายเดือน",
        type: "รายเดือน",
        taxType: "ภาษีเงินได้บุคคลธรรมดา",
    },
];

const monthNames = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

export default function Payslip() {
    const { user } = useAuth();
    const { employees, payrollRecords } = useData();
    const [activeTab, setActiveTab] = useState<TabType>("sent");
    const [selectedYear, setSelectedYear] = useState(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    });
    
    const [payslips, setPayslips] = useState<Payslip[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
    const [selectedRecordId, setSelectedRecordId] = useState<string>("");
    const [generating, setGenerating] = useState(false);
    const [sending, setSending] = useState(false);
    const [selectedPayslipsForSend, setSelectedPayslipsForSend] = useState<number[]>([]);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [payslipToDelete, setPayslipToDelete] = useState<Payslip | null>(null);
    
    // Upload form state
    const [uploadForm, setUploadForm] = useState({
        userId: "",
        period: "",
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        type: "PAYSLIP" as "PAYSLIP" | "TAX" | "BONUS",
        file: null as File | null,
    });

    const tabs: { key: TabType; label: string }[] = [
        { key: "form", label: "ฟอร์มสลิปเงินเดือน" },
        { key: "pending", label: "รอส่งสลิปเงินเดือน" },
        { key: "sent", label: "สลิปเงินเดือนที่ส่งแล้ว" },
    ];

    // Fetch payslips
    useEffect(() => {
        fetchPayslips();
    }, []);

    const fetchPayslips = async () => {
        setLoading(true);
        try {
            let data: Payslip[];
            if (user?.role === "HR_ADMIN") {
                data = await payslipApi.getAll();
            } else {
                data = await payslipApi.getMy();
            }
            setPayslips(data);
        } catch (error: any) {
            console.error("Error fetching payslips:", error);
            toast.error("ไม่สามารถโหลดข้อมูลสลิปเงินเดือนได้");
        } finally {
            setLoading(false);
        }
    };

    // Filter payslips by selected period
    const filteredPayslips = payslips.filter((p) => {
        const [year, month] = selectedYear.split("-");
        return p.year === parseInt(year) && p.month === parseInt(month);
    });

    // Separate payslips into pending and sent
    // Pending: payslips created in the last 7 days (considered as "pending send")
    // Sent: all other payslips
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const pendingPayslips = filteredPayslips.filter((p) => {
        const generatedDate = new Date(p.generatedAt);
        return generatedDate >= sevenDaysAgo;
    });

    const sentPayslips = filteredPayslips.filter((p) => {
        const generatedDate = new Date(p.generatedAt);
        return generatedDate < sevenDaysAgo;
    });

    // Group payslips by period for "sent" tab
    const groupedPayslips = sentPayslips.reduce((acc, payslip) => {
        const key = `${payslip.year}-${String(payslip.month).padStart(2, '0')}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(payslip);
        return acc;
    }, {} as Record<string, Payslip[]>);

    // Group pending payslips by period
    const groupedPendingPayslips = pendingPayslips.reduce((acc, payslip) => {
        const key = `${payslip.year}-${String(payslip.month).padStart(2, '0')}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(payslip);
        return acc;
    }, {} as Record<string, Payslip[]>);

    const handleViewDetails = async (payslip: Payslip) => {
        setSelectedPayslip(payslip);
        setViewDialogOpen(true);
        setLoadingPreview(true);
        setPdfPreviewUrl(null);

        try {
            // Download PDF as blob
            const blob = await payslipApi.download(payslip.id);
            const url = window.URL.createObjectURL(blob);
            setPdfPreviewUrl(url);
        } catch (error: any) {
            console.error("Error loading PDF preview:", error);
            toast.error("ไม่สามารถโหลดตัวอย่าง PDF ได้");
        } finally {
            setLoadingPreview(false);
        }
    };

    // Clean up blob URL when dialog closes
    useEffect(() => {
        if (!viewDialogOpen && pdfPreviewUrl) {
            window.URL.revokeObjectURL(pdfPreviewUrl);
            setPdfPreviewUrl(null);
        }
    }, [viewDialogOpen, pdfPreviewUrl]);

    const handleDownload = async (payslip: Payslip) => {
        try {
            const blob = await payslipApi.download(payslip.id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = payslip.fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success("ดาวน์โหลดสลิปเงินเดือนสำเร็จ");
        } catch (error: any) {
            console.error("Error downloading payslip:", error);
            toast.error("ไม่สามารถดาวน์โหลดสลิปเงินเดือนได้");
        }
    };

    const handleDownloadAll = async () => {
        if (filteredPayslips.length === 0) {
            toast.info("ไม่มีสลิปเงินเดือนให้ดาวน์โหลด");
            return;
        }

        try {
            for (const payslip of filteredPayslips) {
                await handleDownload(payslip);
                // Add small delay to avoid overwhelming the server
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            toast.success(`ดาวน์โหลดสลิปเงินเดือน ${filteredPayslips.length} ไฟล์สำเร็จ`);
        } catch (error: any) {
            console.error("Error downloading all payslips:", error);
            toast.error("เกิดข้อผิดพลาดในการดาวน์โหลด");
        }
    };

    const handleUpload = async () => {
        if (!uploadForm.file || !uploadForm.userId || !uploadForm.period) {
            toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        try {
            setLoading(true);
            await payslipApi.upload(uploadForm.file, {
                userId: parseInt(uploadForm.userId),
                period: uploadForm.period,
                month: uploadForm.month,
                year: uploadForm.year,
                type: uploadForm.type,
            });
            toast.success("อัปโหลดสลิปเงินเดือนสำเร็จ");
            setUploadDialogOpen(false);
            setUploadForm({
                userId: "",
                period: "",
                month: new Date().getMonth() + 1,
                year: new Date().getFullYear(),
                type: "PAYSLIP",
                file: null,
            });
            fetchPayslips();
        } catch (error: any) {
            console.error("Error uploading payslip:", error);
            toast.error("ไม่สามารถอัปโหลดสลิปเงินเดือนได้");
        } finally {
            setLoading(false);
        }
    };

    const handleGeneratePDF = async () => {
        if (!selectedRecordId) {
            toast.error("กรุณาเลือกบันทึกเงินเดือน");
            return;
        }

        try {
            setGenerating(true);
            const result = await payslipApi.generate(parseInt(selectedRecordId));
            toast.success("สร้างสลิปเงินเดือน PDF สำเร็จ");
            setGenerateDialogOpen(false);
            setSelectedRecordId("");
            fetchPayslips();
            
            // Auto download the generated PDF with token in new tab
            setTimeout(() => {
                const token = localStorage.getItem('tako_token');
                if (!result.downloadUrl) {
                    console.error('No download URL returned');
                    return;
                }
                
                // Build full URL
                let url: string;
                if (result.downloadUrl.startsWith('http://') || result.downloadUrl.startsWith('https://')) {
                    url = result.downloadUrl;
                } else if (result.downloadUrl.startsWith('/api/')) {
                    // Relative path starting with /api/
                    url = `http://localhost:5001${result.downloadUrl}`;
                } else if (result.downloadUrl.startsWith('/')) {
                    // Relative path starting with /
                    url = `http://localhost:5001${result.downloadUrl}`;
                } else {
                    // Just the path without leading slash
                    url = `http://localhost:5001/api/${result.downloadUrl}`;
                }
                
                // Add token as query parameter
                if (token) {
                    const separator = url.includes('?') ? '&' : '?';
                    url = `${url}${separator}token=${encodeURIComponent(token)}`;
                }
                
                // Open in new tab
                const newWindow = window.open(url, '_blank');
                if (!newWindow) {
                    toast.error("กรุณาอนุญาตให้เปิดหน้าต่างใหม่เพื่อดูสลิปเงินเดือน");
                }
            }, 500);
        } catch (error: any) {
            console.error("Error generating payslip:", error);
            toast.error(error.response?.data?.message || "ไม่สามารถสร้างสลิปเงินเดือนได้");
        } finally {
            setGenerating(false);
        }
    };

    const handleSendPayslip = async (payslipId: number) => {
        try {
            setSending(true);
            await payslipApi.send(payslipId);
            toast.success("ส่งสลิปเงินเดือนสำเร็จ");
            fetchPayslips();
        } catch (error: any) {
            console.error("Error sending payslip:", error);
            toast.error(error.response?.data?.message || "ไม่สามารถส่งสลิปเงินเดือนได้");
        } finally {
            setSending(false);
        }
    };

    const handleSendBulk = async () => {
        if (selectedPayslipsForSend.length === 0) {
            toast.error("กรุณาเลือกสลิปเงินเดือนที่ต้องการส่ง");
            return;
        }

        try {
            setSending(true);
            const result = await payslipApi.sendBulk(selectedPayslipsForSend);
            
            if (result.success > 0) {
                toast.success(`ส่งสลิปเงินเดือน ${result.success} ไฟล์สำเร็จ`);
            }
            if (result.failed > 0) {
                toast.warning(`ส่งสำเร็จ ${result.success} ไฟล์, ล้มเหลว ${result.failed} ไฟล์`);
            }
            
            setSelectedPayslipsForSend([]);
            fetchPayslips();
        } catch (error: any) {
            console.error("Error sending bulk payslips:", error);
            toast.error(error.response?.data?.message || "ไม่สามารถส่งสลิปเงินเดือนได้");
        } finally {
            setSending(false);
        }
    };

    const handleDeletePayslip = async () => {
        if (!payslipToDelete) return;

        try {
            setLoading(true);
            await payslipApi.delete(payslipToDelete.id);
            toast.success("ลบสลิปเงินเดือนสำเร็จ");
            setDeleteDialogOpen(false);
            setPayslipToDelete(null);
            fetchPayslips();
        } catch (error: any) {
            console.error("Error deleting payslip:", error);
            toast.error(error.response?.data?.message || "ไม่สามารถลบสลิปเงินเดือนได้");
        } finally {
            setLoading(false);
        }
    };

    const togglePayslipSelection = (payslipId: number) => {
        setSelectedPayslipsForSend(prev => 
            prev.includes(payslipId) 
                ? prev.filter(id => id !== payslipId)
                : [...prev, payslipId]
        );
    };

    // Get available payroll records for generation
    // Filter by selected period and keep only latest record per employee
    const availableRecords = useMemo(() => {
        // Parse selected year-month to period format (e.g., "2026-02")
        const [year, month] = selectedYear.split("-");
        const targetPeriod = `${year}-${month}`;

        // Filter records by selected period
        const periodRecords = payrollRecords.filter(record => record.period === targetPeriod);

        // Filter out records that already have payslips
        const recordsWithoutPayslip = periodRecords.filter(record => {
            const hasPayslip = payslips.some(p => 
                p.userId === record.employeeId && 
                p.period === record.period
            );
            return !hasPayslip;
        });

        // Group by employeeId, keep only the latest record (by ID)
        const groupedByEmployee = recordsWithoutPayslip.reduce((acc, record) => {
            if (!acc[record.employeeId] || record.id > acc[record.employeeId].id) {
                acc[record.employeeId] = record;
            }
            return acc;
        }, {} as Record<number, typeof payrollRecords[0]>);

        // Convert to array and sort by employee name
        const result = Object.values(groupedByEmployee);
        result.sort((a, b) => {
            const empA = employees.find(e => e.id === a.employeeId);
            const empB = employees.find(e => e.id === b.employeeId);
            const nameA = (empA?.nameTh || empA?.name || '').toLowerCase();
            const nameB = (empB?.nameTh || empB?.name || '').toLowerCase();
            return nameA.localeCompare(nameB);
        });

        return result;
    }, [payrollRecords, payslips, employees, selectedYear]);

    // Generate year-month options
    const yearMonthOptions: string[] = [];
    const currentDate = new Date();
    for (let i = 0; i < 24; i++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        yearMonthOptions.push(`${year}-${String(month).padStart(2, '0')}`);
    }

    // Update period when month/year changes
    useEffect(() => {
        if (uploadForm.month && uploadForm.year) {
            const monthName = monthNames[uploadForm.month - 1];
            const period = `${monthName.toUpperCase().substring(0, 3)}-${String(uploadForm.year).slice(-2)}`;
            setUploadForm(prev => ({ ...prev, period }));
        }
    }, [uploadForm.month, uploadForm.year]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Calculator className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        คำนวณเงินเดือน/สลิปเงินเดือน
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        {/* Tab Headers */}
                        <div className="flex items-center justify-between border-b border-gray-100 mb-6">
                            <div className="flex gap-1">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`px-4 py-3 font-medium text-sm transition-colors relative ${activeTab === tab.key
                                                ? "text-orange-600"
                                                : "text-gray-500 hover:text-gray-700"
                                            }`}
                                    >
                                        {tab.label}
                                        {activeTab === tab.key && (
                                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"></div>
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2">
                                {user?.role === "HR_ADMIN" && (
                                    <Button
                                        variant="outline"
                                        className="border-orange-300 text-orange-600 hover:bg-orange-50 h-9 px-3 rounded-lg text-sm font-medium"
                                        onClick={() => setUploadDialogOpen(true)}
                                    >
                                        <Upload className="h-4 w-4 mr-1" />
                                        อัปโหลดสลิป
                                    </Button>
                                )}
                                <Button 
                                    className="bg-[#D97706] hover:bg-[#B45309] text-white h-9 px-3 rounded-lg shadow-sm font-medium text-sm"
                                    onClick={handleDownloadAll}
                                    disabled={filteredPayslips.length === 0}
                                >
                                    <Download className="h-4 w-4 mr-1" />
                                    ดาวน์โหลดทั้งหมด
                                </Button>
                            </div>
                        </div>

                        {/* Tab Content - Forms */}
                        {activeTab === "form" && (
                            <div className="space-y-6">
                                {/* Main Action Card */}
                                {user?.role === "HR_ADMIN" && (
                                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 rounded-xl p-6 shadow-sm">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex-1">
                                                <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                                                    <FileText className="h-5 w-5 text-orange-600" />
                                                    สร้างสลิปเงินเดือน PDF
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    สร้างสลิปเงินเดือนอัตโนมัติจากข้อมูลเงินเดือนที่คำนวณแล้ว
                                                    ระบบจะสร้าง PDF ตามแบบฟอร์มมาตรฐาน
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-md font-medium"
                                            onClick={() => setGenerateDialogOpen(true)}
                                            size="lg"
                                        >
                                            <FileText className="h-5 w-5 mr-2" />
                                            สร้างสลิป PDF
                                        </Button>
                                    </div>
                                )}

                                {/* Form Templates Info */}
                                <div className="bg-white border border-gray-200 rounded-xl p-6">
                                    <h3 className="text-base font-semibold text-gray-800 mb-4">แบบฟอร์มสลิปเงินเดือนมาตรฐาน</h3>
                                    <div className="space-y-3">
                                        {mockFormTemplates.map((form) => (
                                            <div
                                                key={form.id}
                                                className="flex items-center gap-4 py-3 px-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-800">{form.name}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="px-3 py-1 text-xs font-medium border border-orange-200 text-orange-600 rounded-full bg-orange-50">
                                                        {form.type}
                                                    </span>
                                                    <span className="px-3 py-1 text-xs font-medium border border-blue-200 text-blue-600 rounded-full bg-blue-50">
                                                        {form.taxType}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                        <p className="text-xs text-gray-600">
                                            <strong>หมายเหตุ:</strong> ระบบจะใช้แบบฟอร์มเหล่านี้ในการสร้างสลิปเงินเดือนอัตโนมัติ
                                            โดยดึงข้อมูลจากบันทึกเงินเดือนที่คำนวณแล้ว
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab Content - Pending */}
                        {activeTab === "pending" && (
                            <div>
                                {/* Year Filter and Actions */}
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-gray-600">เลือกปี-เดือน</span>
                                        <Select
                                            value={selectedYear}
                                            onValueChange={setSelectedYear}
                                        >
                                            <SelectTrigger className="w-[150px] border-gray-200">
                                                <SelectValue placeholder="เลือกปี-เดือน" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {yearMonthOptions.map((ym) => {
                                                    const [year, month] = ym.split("-");
                                                    return (
                                                        <SelectItem key={ym} value={ym}>
                                                            {monthNames[parseInt(month) - 1]} {year}
                                                        </SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {user?.role === "HR_ADMIN" && selectedPayslipsForSend.length > 0 && (
                                        <Button
                                            className="bg-green-600 hover:bg-green-700 text-white"
                                            onClick={handleSendBulk}
                                            disabled={sending}
                                        >
                                            <Send className="h-4 w-4 mr-2" />
                                            {sending ? "กำลังส่ง..." : `ส่งที่เลือก (${selectedPayslipsForSend.length})`}
                                        </Button>
                                    )}
                                </div>

                                {/* Loading State */}
                                {loading && (
                                    <div className="py-16 text-center text-gray-500">
                                        <p className="font-medium">กำลังโหลดข้อมูล...</p>
                                    </div>
                                )}

                                {/* Empty State */}
                                {!loading && pendingPayslips.length === 0 && (
                                    <div className="py-16 text-center text-gray-500">
                                        <Calculator className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="font-medium">ไม่พบข้อมูล</p>
                                        <p className="text-sm mt-1">ยังไม่มีสลิปเงินเดือนที่รอส่ง</p>
                                    </div>
                                )}

                                {/* Pending Payslips List */}
                                {!loading && pendingPayslips.length > 0 && (
                                    <div className="space-y-4">
                                        {Object.entries(groupedPendingPayslips).map(([period, periodPayslips]) => (
                                            <div key={period} className="space-y-3">
                                                <h3 className="text-sm font-semibold text-gray-700">
                                                    {monthNames[parseInt(period.split("-")[1]) - 1]} {period.split("-")[0]}
                                                </h3>
                                                {periodPayslips.map((payslip) => (
                                                    <PendingPayslipCard
                                                        key={payslip.id}
                                                        payslip={payslip}
                                                        onViewDetails={() => handleViewDetails(payslip)}
                                                        onDownload={() => handleDownload(payslip)}
                                                        onSend={() => handleSendPayslip(payslip.id)}
                                                        onDelete={() => {
                                                            setPayslipToDelete(payslip);
                                                            setDeleteDialogOpen(true);
                                                        }}
                                                        isSelected={selectedPayslipsForSend.includes(payslip.id)}
                                                        onToggleSelect={() => togglePayslipSelection(payslip.id)}
                                                        isHRAdmin={user?.role === "HR_ADMIN"}
                                                    />
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tab Content - Sent */}
                        {activeTab === "sent" && (
                            <div>
                                {/* Year Filter */}
                                <div className="flex items-center gap-3 mb-6">
                                    <span className="text-sm text-gray-600">เลือกปี-เดือน</span>
                                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                                        <SelectTrigger className="w-[150px] border-gray-200">
                                            <SelectValue placeholder="เลือกปี-เดือน" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {yearMonthOptions.map((ym) => {
                                                const [year, month] = ym.split("-");
                                                return (
                                                    <SelectItem key={ym} value={ym}>
                                                        {monthNames[parseInt(month) - 1]} {year}
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Loading State */}
                                {loading && (
                                    <div className="py-16 text-center text-gray-500">
                                        <p className="font-medium">กำลังโหลดข้อมูล...</p>
                                    </div>
                                )}

                                {/* Sent Payslips */}
                                {!loading && filteredPayslips.length === 0 && (
                                    <div className="py-16 text-center text-gray-500">
                                        <Calculator className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="font-medium">ไม่พบข้อมูล</p>
                                        <p className="text-sm mt-1">ไม่มีสลิปเงินเดือนสำหรับช่วงเวลาที่เลือก</p>
                                    </div>
                                )}

                                {!loading && sentPayslips.length > 0 && (
                                    <div className="space-y-4">
                                        {Object.entries(groupedPayslips).map(([period, periodPayslips]) => (
                                            <div key={period} className="space-y-3">
                                                <h3 className="text-sm font-semibold text-gray-700">
                                                    {monthNames[parseInt(period.split("-")[1]) - 1]} {period.split("-")[0]}
                                                </h3>
                                                {periodPayslips.map((payslip) => (
                                                    <PayslipCard
                                                        key={payslip.id}
                                                        payslip={payslip}
                                                        onViewDetails={() => handleViewDetails(payslip)}
                                                        onDownload={() => handleDownload(payslip)}
                                                        onDelete={user?.role === "HR_ADMIN" ? () => {
                                                            setPayslipToDelete(payslip);
                                                            setDeleteDialogOpen(true);
                                                        } : undefined}
                                                    />
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Upload Dialog */}
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>อัปโหลดสลิปเงินเดือน</DialogTitle>
                        <DialogDescription>
                            กรุณากรอกข้อมูลและเลือกไฟล์สลิปเงินเดือน
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="userId">พนักงาน</Label>
                            <Select
                                value={uploadForm.userId}
                                onValueChange={(value) => setUploadForm(prev => ({ ...prev, userId: value }))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกพนักงาน" />
                                </SelectTrigger>
                                <SelectContent>
                                    {employees.map((emp) => (
                                        <SelectItem key={emp.id} value={emp.id.toString()}>
                                            {emp.nameTh || emp.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="month">เดือน</Label>
                                <Select
                                    value={uploadForm.month.toString()}
                                    onValueChange={(value) => setUploadForm(prev => ({ ...prev, month: parseInt(value) }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {monthNames.map((name, index) => (
                                            <SelectItem key={index + 1} value={(index + 1).toString()}>
                                                {name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="year">ปี</Label>
                                <Input
                                    id="year"
                                    type="number"
                                    value={uploadForm.year}
                                    onChange={(e) => setUploadForm(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="type">ประเภท</Label>
                            <Select
                                value={uploadForm.type}
                                onValueChange={(value: "PAYSLIP" | "TAX" | "BONUS") => setUploadForm(prev => ({ ...prev, type: value }))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PAYSLIP">สลิปเงินเดือน</SelectItem>
                                    <SelectItem value="TAX">ภาษี</SelectItem>
                                    <SelectItem value="BONUS">โบนัส</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="file">ไฟล์สลิปเงินเดือน</Label>
                            <div className="mt-2">
                                <Input
                                    id="file"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            setUploadForm(prev => ({ ...prev, file }));
                                        }
                                    }}
                                />
                                {uploadForm.file && (
                                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                                        <FileText className="h-4 w-4" />
                                        <span>{uploadForm.file.name}</span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0"
                                            onClick={() => setUploadForm(prev => ({ ...prev, file: null }))}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button onClick={handleUpload} disabled={loading}>
                            {loading ? "กำลังอัปโหลด..." : "อัปโหลด"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>รายละเอียดสลิปเงินเดือน</DialogTitle>
                    </DialogHeader>
                    {selectedPayslip && (
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-gray-500">ชื่อไฟล์</Label>
                                    <p className="font-medium">{selectedPayslip.fileName}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">ช่วงเวลา</Label>
                                    <p className="font-medium">{selectedPayslip.period}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">เดือน</Label>
                                    <p className="font-medium">{monthNames[selectedPayslip.month - 1]} {selectedPayslip.year}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500">ประเภท</Label>
                                    <p className="font-medium">
                                        {selectedPayslip.documentType === "PAYSLIP" ? "สลิปเงินเดือน" :
                                         selectedPayslip.documentType === "TAX" ? "ภาษี" : "โบนัส"}
                                    </p>
                                </div>
                                {selectedPayslip.user && (
                                    <div>
                                        <Label className="text-gray-500">พนักงาน</Label>
                                        <p className="font-medium">
                                            {selectedPayslip.user.firstNameTh || selectedPayslip.user.firstName} {selectedPayslip.user.lastNameTh || selectedPayslip.user.lastName}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <Label className="text-gray-500">วันที่สร้าง</Label>
                                    <p className="font-medium">
                                        {new Date(selectedPayslip.generatedAt).toLocaleDateString('th-TH')}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4">
                                {loadingPreview ? (
                                    <div className="w-full h-96 border rounded flex items-center justify-center bg-gray-50">
                                        <div className="text-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                                            <p className="text-gray-600">กำลังโหลด PDF...</p>
                                        </div>
                                    </div>
                                ) : pdfPreviewUrl ? (
                                    <iframe
                                        src={pdfPreviewUrl}
                                        className="w-full h-96 border rounded"
                                        title="Payslip Preview"
                                    />
                                ) : (
                                    <div className="w-full h-96 border rounded flex items-center justify-center bg-gray-50">
                                        <div className="text-center text-gray-500">
                                            <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                                            <p>ไม่สามารถโหลด PDF ได้</p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-4"
                                                onClick={() => selectedPayslip && handleDownload(selectedPayslip)}
                                            >
                                                <Download className="h-4 w-4 mr-2" />
                                                ดาวน์โหลดแทน
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                            ปิด
                        </Button>
                        {selectedPayslip && (
                            <Button onClick={() => handleDownload(selectedPayslip)}>
                                <Download className="h-4 w-4 mr-2" />
                                ดาวน์โหลด
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Generate PDF Dialog */}
            <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>สร้างสลิปเงินเดือน PDF</DialogTitle>
                        <DialogDescription>
                            เลือกบันทึกเงินเดือนเพื่อสร้างสลิป PDF อัตโนมัติ
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="recordId">บันทึกเงินเดือน</Label>
                            <Select
                                value={selectedRecordId}
                                onValueChange={setSelectedRecordId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกบันทึกเงินเดือน" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableRecords.length === 0 ? (
                                        <SelectItem value="none" disabled>
                                            ไม่มีบันทึกที่สามารถสร้างสลิปได้
                                        </SelectItem>
                                    ) : (
                                        availableRecords.map((record) => {
                                            const emp = employees.find(e => e.id === record.employeeId);
                                            return (
                                                <SelectItem key={record.id} value={record.id.toString()}>
                                                    {emp?.nameTh || emp?.name || 'Unknown'} - {record.period} 
                                                    (฿{record.baseSalary.toLocaleString('th-TH')})
                                                </SelectItem>
                                            );
                                        })
                                    )}
                                </SelectContent>
                            </Select>
                            {availableRecords.length === 0 && (
                                <p className="text-sm text-gray-500 mt-2">
                                    ไม่มีบันทึกเงินเดือนที่ยังไม่ได้สร้างสลิป หรือบันทึกทั้งหมดมีสลิปแล้ว
                                </p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setGenerateDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button 
                            onClick={handleGeneratePDF} 
                            disabled={!selectedRecordId || generating || availableRecords.length === 0}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {generating ? "กำลังสร้าง..." : "สร้าง PDF"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>ยืนยันการลบสลิปเงินเดือน</DialogTitle>
                        <DialogDescription>
                            คุณต้องการลบสลิปเงินเดือน "{payslipToDelete?.fileName}" หรือไม่?
                            การกระทำนี้ไม่สามารถยกเลิกได้
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button 
                            variant="destructive"
                            onClick={handleDeletePayslip}
                            disabled={loading}
                        >
                            {loading ? "กำลังลบ..." : "ลบ"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

interface PayslipCardProps {
    payslip: Payslip;
    onViewDetails: () => void;
    onDownload: () => void;
    onDelete?: () => void;
}

interface PendingPayslipCardProps {
    payslip: Payslip;
    onViewDetails: () => void;
    onDownload: () => void;
    onSend: () => void;
    onDelete: () => void;
    isSelected: boolean;
    onToggleSelect: () => void;
    isHRAdmin: boolean;
}

function PayslipCard({ payslip, onViewDetails, onDownload, onDelete }: PayslipCardProps) {
    const getDocumentTypeLabel = (type: string) => {
        switch (type) {
            case "PAYSLIP":
                return "สลิปเงินเดือน";
            case "TAX":
                return "ภาษี";
            case "BONUS":
                return "โบนัส";
            default:
                return type;
        }
    };

    const monthNames = [
        "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
        "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/30 hover:border-orange-200 transition-all">
            <div className="flex items-start justify-between">
                {/* Left Content */}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-800 text-base">
                            {monthNames[payslip.month - 1]} {payslip.year}
                        </h3>
                        <span className="px-2 py-0.5 text-xs font-medium border border-orange-200 text-orange-600 rounded bg-orange-50">
                            {getDocumentTypeLabel(payslip.documentType)}
                        </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p>ชื่อไฟล์: {payslip.fileName}</p>
                        <p>ช่วงเวลา: {payslip.period}</p>
                        {payslip.user && (
                            <p>พนักงาน: {payslip.user.firstNameTh || payslip.user.firstName} {payslip.user.lastNameTh || payslip.user.lastName}</p>
                        )}
                    </div>
                </div>

                {/* Right Content */}
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-orange-300 text-orange-600 hover:bg-orange-50 h-8 px-3 text-xs"
                            onClick={onViewDetails}
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            ดูรายละเอียด
                        </Button>
                        <Button
                            size="sm"
                            className="bg-[#D97706] hover:bg-[#B45309] text-white h-8 px-3 text-xs"
                            onClick={onDownload}
                        >
                            <Download className="h-4 w-4 mr-1" />
                            ดาวน์โหลด
                        </Button>
                        {onDelete && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-red-300 text-red-600 hover:bg-red-50 h-8 px-3 text-xs"
                                onClick={onDelete}
                            >
                                <Trash2 className="h-4 w-4 mr-1" />
                                ลบ
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function PendingPayslipCard({ 
    payslip, 
    onViewDetails, 
    onDownload, 
    onSend, 
    onDelete, 
    isSelected, 
    onToggleSelect,
    isHRAdmin 
}: PendingPayslipCardProps) {
    const getDocumentTypeLabel = (type: string) => {
        switch (type) {
            case "PAYSLIP":
                return "สลิปเงินเดือน";
            case "TAX":
                return "ภาษี";
            case "BONUS":
                return "โบนัส";
            default:
                return type;
        }
    };

    const monthNames = [
        "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
        "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];

    return (
        <div className={`border rounded-lg p-4 bg-gray-50/30 hover:border-orange-200 transition-all ${isSelected ? 'border-orange-400 bg-orange-50/50' : 'border-gray-200'}`}>
            <div className="flex items-start justify-between">
                {/* Left Content */}
                <div className="flex-1 flex items-start gap-3">
                    {isHRAdmin && (
                        <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={onToggleSelect}
                            className="mt-1 h-4 w-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                        />
                    )}
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-gray-800 text-base">
                                {monthNames[payslip.month - 1]} {payslip.year}
                            </h3>
                            <span className="px-2 py-0.5 text-xs font-medium border border-orange-200 text-orange-600 rounded bg-orange-50">
                                {getDocumentTypeLabel(payslip.documentType)}
                            </span>
                            <span className="px-2 py-0.5 text-xs font-medium border border-yellow-200 text-yellow-700 rounded bg-yellow-50">
                                รอส่ง
                            </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                            <p>ชื่อไฟล์: {payslip.fileName}</p>
                            <p>ช่วงเวลา: {payslip.period}</p>
                            {payslip.user && (
                                <p>พนักงาน: {payslip.user.firstNameTh || payslip.user.firstName} {payslip.user.lastNameTh || payslip.user.lastName}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Content */}
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-orange-300 text-orange-600 hover:bg-orange-50 h-8 px-3 text-xs"
                            onClick={onViewDetails}
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            ดู
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-blue-300 text-blue-600 hover:bg-blue-50 h-8 px-3 text-xs"
                            onClick={onDownload}
                        >
                            <Download className="h-4 w-4 mr-1" />
                            ดาวน์โหลด
                        </Button>
                        {isHRAdmin && (
                            <>
                                <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white h-8 px-3 text-xs"
                                    onClick={onSend}
                                >
                                    <Send className="h-4 w-4 mr-1" />
                                    ส่ง
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-red-300 text-red-600 hover:bg-red-50 h-8 px-3 text-xs"
                                    onClick={onDelete}
                                >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    ลบ
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}