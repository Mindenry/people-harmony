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
    Loader2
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { documentRequestApi, DocumentRequest } from "@/services/apiService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface CertificateItem {
    id: string;
    title: string;
    description: string;
    category: string;
    type: string; // Backend Enum Value
}

const certificates: CertificateItem[] = [
    {
        id: "1",
        title: "หนังสือรับรองการทำงาน",
        description: "ออกให้พนักงานปัจจุบัน เพื่อรับรองการทำงาน",
        category: "employment",
        type: "EMPLOYMENT_CERTIFICATE"
    },
    {
        id: "2",
        title: "หนังสือรับรองเงินเดือน",
        description:
            "ออกให้กับพนักงานปัจจุบัน เพื่อรับรองการทำงานและเงินเดือนจากบริษัท",
        category: "salary",
        type: "SALARY_CERTIFICATE"
    },
];

export default function Certificates() {
    const queryClient = useQueryClient();
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
    const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
    const [language, setLanguage] = useState("TH");
    const [reason, setReason] = useState("");

    const { data: history = [], isLoading: isHistoryLoading } = useQuery({
        queryKey: ['my-document-requests'],
        queryFn: documentRequestApi.getMyRequests
    });

    const requestMutation = useMutation({
        mutationFn: (data: { type: string, language: string, reason: string }) => documentRequestApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-document-requests'] });
            toast.success(`ส่งคำขอเรียบร้อย`);
            setPreviewDialogOpen(false);
            setSelectedCert(null);
            setReason("");
        },
        onError: () => {
            toast.error("เกิดข้อผิดพลาดในการส่งคำขอ");
        }
    });

    const handleRequestCertificate = (cert: CertificateItem) => {
        setSelectedCert(cert);
        setPreviewDialogOpen(true);
    };

    const handleConfirmRequest = () => {
        if (selectedCert) {
            requestMutation.mutate({
                type: selectedCert.type,
                language: language,
                reason: reason || "General Request"
            });
        }
    };

    const handleDownload = (url?: string) => {
        if (!url) return;
        const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5001';
        window.open(`${baseUrl}${url}`, '_blank');
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100"><Clock className="h-3 w-3 mr-1" /> รอดำเนินการ</Badge>;
            case 'COMPLETED':
            case 'APPROVED': // Treat approved as completed for docs often
                return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" /> เสร็จสิ้น</Badge>;
            case 'REJECTED':
                return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><AlertCircle className="h-3 w-3 mr-1" /> ปฏิเสธ</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getCertTitle = (type: string) => {
        if (type === 'SALARY_CERTIFICATE') return "หนังสือรับรองเงินเดือน";
        if (type === 'EMPLOYMENT_CERTIFICATE') return "หนังสือรับรองการทำงาน";
        return type;
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Download className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">
                        ดาวน์โหลดเอกสาร <span className="text-muted-foreground/70 mx-2">/</span>{" "}
                        เอกสารทางราชการ
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                    <div className="p-6">
                        {/* Tab Header */}
                        <div className="border-b border-border mb-6">
                            <span className="inline-block pb-3 border-b-2 border-orange-500 text-orange-600 font-medium">
                                เอกสารทางราชการ
                            </span>
                        </div>

                        {/* Certificates Section */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-foreground">
                                    เอกสารสำหรับพนักงาน
                                </h2>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        className="border-gray-300 text-muted-foreground hover:bg-muted/40 h-9 px-3 rounded-lg text-sm font-medium"
                                        onClick={() => setHistoryDialogOpen(true)}
                                    >
                                        <History className="h-4 w-4 mr-1" />
                                        ประวัติการขอ
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {certificates.map((cert) => (
                                    <div
                                        key={cert.id}
                                        className="border border-border rounded-lg p-4 bg-muted/40/50 hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <FileText className="h-5 w-5 text-orange-500 mt-1 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-foreground mb-2 text-sm group-hover:text-orange-600">
                                                    {cert.title}
                                                </h3>
                                                <p className="text-xs text-muted-foreground leading-relaxed">
                                                    {cert.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 pt-3 border-t border-border">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 h-8 text-xs border-gray-300 text-muted-foreground hover:bg-muted/40"
                                                onClick={() => handleRequestCertificate(cert)}
                                            >
                                                <Send className="h-3 w-3 mr-1" />
                                                ขอเอกสาร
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
                        <div className="border rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/40 sticky top-0">
                                    <tr className="border-b">
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            ประเภทเอกสาร
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            วันที่ขอ
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            สถานะ
                                        </th>
                                        <th className="px-4 py-3 text-center font-medium text-foreground">
                                            ดำเนินการ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {isHistoryLoading ? (
                                        <tr><td colSpan={4} className="text-center p-4">Loading...</td></tr>
                                    ) : history.length === 0 ? (
                                        <tr><td colSpan={4} className="text-center p-4 text-muted-foreground">ไม่มีประวัติการขอ</td></tr>
                                    ) : history.map((item) => (
                                        <tr key={item.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3 font-medium text-foreground">
                                                {getCertTitle(item.type)} ({item.language})
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {new Date(item.createdAt).toLocaleDateString('th-TH')}
                                            </td>
                                            <td className="px-4 py-3">{getStatusBadge(item.status)}</td>
                                            <td className="px-4 py-3 text-center">
                                                {item.generatedPdfUrl ? (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 text-xs text-orange-600 hover:bg-orange-50"
                                                        onClick={() => handleDownload(item.generatedPdfUrl)}
                                                    >
                                                        <Download className="h-3 w-3 mr-1" />
                                                        ดาวน์โหลด
                                                    </Button>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground/70">
                                                        -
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
                        <div className="py-4 space-y-4">
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <FileText className="h-5 w-5 text-orange-500 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-foreground mb-1">
                                            {selectedCert.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedCert.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>ภาษาของเอกสาร</Label>
                                    <Select value={language} onValueChange={setLanguage}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="TH">ภาษาไทย</SelectItem>
                                            <SelectItem value="EN">ภาษาอังกฤษ</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>เหตุผลการขอ (ระบุได้)</Label>
                                    <Select onValueChange={(v) => setReason(v)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="เลือกเหตุผล" />
                                        </SelectTrigger>
                                        <SelectContent>
                                           <SelectItem value="VISA">ยื่นวีซ่า (Visa)</SelectItem>
                                           <SelectItem value="LOAN">ขอสินเชื่อ (Loan)</SelectItem>
                                           <SelectItem value="CREDIT_CARD">สมัครบัตรเครดิต</SelectItem>
                                           <SelectItem value="OTHER">อื่นๆ</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <p className="text-xs text-muted-foreground mt-2">
                                * ระบบจะทำการสร้างเอกสาร PDF ให้โดยอัตโนมัติทันที
                            </p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412]"
                            onClick={handleConfirmRequest}
                            disabled={requestMutation.isPending}
                        >
                            {requestMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            ยืนยันการขอ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
