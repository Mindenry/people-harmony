import { useState } from "react";
import {
    FileText,
    Download,
    History,
    Send,
    Eye,
    Clock,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface CertificateItem {
    id: string;
    title: string;
    description: string;
    category: string;
}

interface RequestHistory {
    id: string;
    certificateType: string;
    requestDate: string;
    status: "pending" | "completed" | "rejected";
    downloadUrl?: string;
}

const certificates: CertificateItem[] = [
    {
        id: "1",
        title: "หนังสือรับรองการทำงาน (พนักงานปัจจุบัน)",
        description: "ออกให้พนักงานปัจจุบัน เพื่อรับรองการทำงาน",
        category: "employment",
    },
    {
        id: "2",
        title: "หนังสือรับรองเงินเดือน",
        description:
            "ออกให้กับพนักงานปัจจุบัน เพื่อรับรองการทำงานและเงินเดือนจากบริษัท",
        category: "salary",
    },
    {
        id: "3",
        title: "หนังสือรับรองการทำงาน (ลาออก)",
        description:
            "ออกให้กับพนักงานที่ลาออกแล้วเพื่อรับรองการทำงานและเงินเดือนจากบริษัท",
        category: "employment",
    },
    {
        id: "4",
        title: "ทว 50",
        description: "รายงานสรุปเงินเดือนที่จ่ายและภาษีเงินได้สำหรับปีของพนักงาน",
        category: "tax",
    },
    {
        id: "5",
        title: "ประกันสังคม",
        description: "หนังสือรับรองการขึ้นทะเบียนผู้ประกันตน",
        category: "social",
    },
    {
        id: "6",
        title: "หนังสืออนุญาตทำงาน",
        description: "สำหรับพนักงานต่างชาติที่ต้องการต่อใบอนุญาตทำงาน",
        category: "work_permit",
    },
];

const mockHistory: RequestHistory[] = [
    {
        id: "1",
        certificateType: "หนังสือรับรองการทำงาน",
        requestDate: "2025-01-28",
        status: "completed",
        downloadUrl: "#",
    },
    {
        id: "2",
        certificateType: "หนังสือรับรองเงินเดือน",
        requestDate: "2025-01-25",
        status: "completed",
        downloadUrl: "#",
    },
    {
        id: "3",
        certificateType: "ทว 50",
        requestDate: "2025-01-20",
        status: "pending",
    },
];

export default function Certificates() {
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
    const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(
        null
    );
    const [history] = useState<RequestHistory[]>(mockHistory);

    const handleRequestCertificate = (cert: CertificateItem) => {
        setSelectedCert(cert);
        setPreviewDialogOpen(true);
    };

    const handleConfirmRequest = () => {
        if (selectedCert) {
            toast.success(`ส่งคำขอ "${selectedCert.title}" เรียบร้อย`);
            setPreviewDialogOpen(false);
            setSelectedCert(null);
        }
    };

    const handleDownload = (cert: CertificateItem) => {
        toast.success(`กำลังดาวน์โหลด "${cert.title}"`);
    };

    const getStatusBadge = (status: RequestHistory["status"]) => {
        const config = {
            pending: {
                label: "รอดำเนินการ",
                className: "bg-yellow-100 text-yellow-700",
                icon: Clock,
            },
            completed: {
                label: "เสร็จสิ้น",
                className: "bg-green-100 text-green-700",
                icon: CheckCircle,
            },
            rejected: {
                label: "ปฏิเสธ",
                className: "bg-red-100 text-red-700",
                icon: AlertCircle,
            },
        };
        const { label, className, icon: Icon } = config[status];
        return (
            <Badge variant="outline" className={className}>
                <Icon className="h-3 w-3 mr-1" />
                {label}
            </Badge>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Download className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        ดาวน์โหลดเอกสาร <span className="text-gray-400 mx-2">/</span>{" "}
                        เอกสารทางราชการ
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        {/* Tab Header */}
                        <div className="border-b border-gray-100 mb-6">
                            <span className="inline-block pb-3 border-b-2 border-orange-500 text-orange-600 font-medium">
                                เอกสารทางราชการ
                            </span>
                        </div>

                        {/* Certificates Section */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-gray-800">
                                    เอกสารสำหรับพนักงาน
                                </h2>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        className="border-gray-300 text-gray-600 hover:bg-gray-50 h-9 px-3 rounded-lg text-sm font-medium"
                                        onClick={() => setHistoryDialogOpen(true)}
                                    >
                                        <History className="h-4 w-4 mr-1" />
                                        ประวัติการขอ ({history.length})
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {certificates.map((cert) => (
                                    <div
                                        key={cert.id}
                                        className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <FileText className="h-5 w-5 text-orange-500 mt-1 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800 mb-2 text-sm group-hover:text-orange-600">
                                                    {cert.title}
                                                </h3>
                                                <p className="text-xs text-gray-600 leading-relaxed">
                                                    {cert.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 h-8 text-xs border-gray-300 text-gray-600 hover:bg-gray-50"
                                                onClick={() => handleRequestCertificate(cert)}
                                            >
                                                <Send className="h-3 w-3 mr-1" />
                                                ขอเอกสาร
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 h-8 text-xs border-orange-300 text-orange-600 hover:bg-orange-50"
                                                onClick={() => handleDownload(cert)}
                                            >
                                                <Download className="h-3 w-3 mr-1" />
                                                ดาวน์โหลด
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* History Dialog */}
            <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>ประวัติการขอเอกสาร</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr className="border-b">
                                        <th className="px-4 py-3 text-left font-medium text-gray-700">
                                            ประเภทเอกสาร
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-700">
                                            วันที่ขอ
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-700">
                                            สถานะ
                                        </th>
                                        <th className="px-4 py-3 text-center font-medium text-gray-700">
                                            ดำเนินการ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {history.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium text-gray-800">
                                                {item.certificateType}
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">
                                                {item.requestDate}
                                            </td>
                                            <td className="px-4 py-3">{getStatusBadge(item.status)}</td>
                                            <td className="px-4 py-3 text-center">
                                                {item.status === "completed" && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 text-xs text-orange-600 hover:bg-orange-50"
                                                    >
                                                        <Download className="h-3 w-3 mr-1" />
                                                        ดาวน์โหลด
                                                    </Button>
                                                )}
                                                {item.status === "pending" && (
                                                    <span className="text-xs text-gray-400">
                                                        รอดำเนินการ
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setHistoryDialogOpen(false)}>
                            ปิด
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Request Preview Dialog */}
            <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>ยืนยันการขอเอกสาร</DialogTitle>
                    </DialogHeader>
                    {selectedCert && (
                        <div className="py-4">
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                                <div className="flex items-start gap-3">
                                    <FileText className="h-5 w-5 text-orange-500 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-gray-800 mb-1">
                                            {selectedCert.title}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {selectedCert.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600">
                                เมื่อยืนยันแล้ว ระบบจะส่งคำขอไปยังฝ่ายบุคคลเพื่อดำเนินการ
                                โดยปกติจะใช้เวลา 1-3 วันทำการ
                            </p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button
                            className="bg-[#D97706] hover:bg-[#B45309]"
                            onClick={handleConfirmRequest}
                        >
                            <Send className="h-4 w-4 mr-2" />
                            ยืนยันการขอ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
