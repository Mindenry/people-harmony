import { useState } from "react";
import {
    FileText,
    Download,
    Eye,
    Send,
    History,
    Calendar,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface DocumentItem {
    id: string;
    code: string;
    title: string;
    description: string;
    category: "tax" | "social";
}

interface SubmissionHistory {
    id: string;
    documentCode: string;
    period: string;
    submittedDate: string;
    status: "submitted" | "pending" | "rejected";
}

const taxDocuments: DocumentItem[] = [
    {
        id: "1",
        code: "ภ.ง.ด.1",
        title: "ภ.ง.ด.1",
        description:
            "รายงานสรุปเงินได้และภาษีเงินได้รายเดือนของพนักงานของบริษัท",
        category: "tax",
    },
    {
        id: "2",
        code: "ภ.ง.ด.3",
        title: "ภ.ง.ด.3",
        description:
            "รายงานสรุปเงินได้และการหักภาษี ณ ที่จ่ายให้กับบุคคลธรรมดาที่ไม่ใช่พนักงานประจำ",
        category: "tax",
    },
    {
        id: "3",
        code: "ภ.ง.ด.1ก",
        title: "ภ.ง.ด.1ก",
        description: "รายงานสรุปเงินได้และภาษีเงินได้สำหรับปีของพนักงานของบริษัท",
        category: "tax",
    },
    {
        id: "4",
        code: "ภ.ง.ด.53",
        title: "ภ.ง.ด.53",
        description:
            "แบบยื่นรายการภาษีเงินได้หัก ณ ที่จ่ายตาม (กรณีจ่ายให้นิติบุคคล)",
        category: "tax",
    },
];

const otherDocuments: DocumentItem[] = [
    {
        id: "5",
        code: "สปส 1-10",
        title: "สปส 1-10",
        description:
            "รายการแสดงการส่งเงินสมทบกองทุนประกันสังคมรายเดือนของพนักงานของบริษัท",
        category: "social",
    },
    {
        id: "6",
        code: "สปส 1-10/1",
        title: "สปส 1-10/1",
        description: "แบบรายการแสดงการนำส่งเงินสมทบ (เพิ่มเติม)",
        category: "social",
    },
];

const mockHistory: SubmissionHistory[] = [
    {
        id: "1",
        documentCode: "ภ.ง.ด.1",
        period: "มกราคม 2025",
        submittedDate: "2025-02-07",
        status: "submitted",
    },
    {
        id: "2",
        documentCode: "สปส 1-10",
        period: "มกราคม 2025",
        submittedDate: "2025-02-05",
        status: "submitted",
    },
    {
        id: "3",
        documentCode: "ภ.ง.ด.1",
        period: "ธันวาคม 2024",
        submittedDate: "2025-01-10",
        status: "submitted",
    },
];

export default function GovernmentDocs() {
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState("2025-01");

    const handleGenerateDoc = (doc: DocumentItem) => {
        setSelectedDoc(doc);
        setPreviewDialogOpen(true);
    };

    const handleDownload = () => {
        if (selectedDoc) {
            toast.success(`กำลังดาวน์โหลด ${selectedDoc.code} (${selectedPeriod})`);
            setPreviewDialogOpen(false);
        }
    };

    const handleSubmit = () => {
        if (selectedDoc) {
            toast.success(`ส่ง ${selectedDoc.code} เรียบร้อย`);
            setPreviewDialogOpen(false);
        }
    };

    const getStatusBadge = (status: SubmissionHistory["status"]) => {
        const config = {
            submitted: {
                label: "ส่งแล้ว",
                className: "bg-green-100 text-green-700",
                icon: CheckCircle,
            },
            pending: {
                label: "รอดำเนินการ",
                className: "bg-yellow-100 text-yellow-700",
                icon: Clock,
            },
            rejected: {
                label: "มีข้อผิดพลาด",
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

    const periods = [
        { value: "2025-01", label: "มกราคม 2025" },
        { value: "2024-12", label: "ธันวาคม 2024" },
        { value: "2024-11", label: "พฤศจิกายน 2024" },
        { value: "2024-10", label: "ตุลาคม 2024" },
    ];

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
                        {/* Tab Header with Actions */}
                        <div className="flex items-center justify-between border-b border-border mb-6">
                            <span className="inline-block pb-3 border-b-2 border-orange-500 text-orange-600 font-medium">
                                เอกสารทางราชการ
                            </span>
                            <Button
                                variant="outline"
                                className="border-gray-300 text-muted-foreground hover:bg-muted/40 h-9 px-3 rounded-lg text-sm font-medium mb-3"
                                onClick={() => setHistoryDialogOpen(true)}
                            >
                                <History className="h-4 w-4 mr-1" />
                                ประวัติการส่ง
                            </Button>
                        </div>

                        {/* Tax Documents Section */}
                        <div className="mb-8">
                            <h2 className="text-lg font-semibold text-foreground mb-4">
                                เอกสารสรรพากร
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {taxDocuments.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="border border-border rounded-lg p-4 bg-muted/40/50 hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <FileText className="h-5 w-5 text-orange-500 mt-1 flex-shrink-0" />
                                            <div>
                                                <h3 className="font-semibold text-foreground mb-2 group-hover:text-orange-600">
                                                    {doc.title}
                                                </h3>
                                                <p className="text-xs text-muted-foreground leading-relaxed">
                                                    {doc.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 pt-3 border-t border-border">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 h-8 text-xs border-orange-300 text-orange-600 hover:bg-orange-50"
                                                onClick={() => handleGenerateDoc(doc)}
                                            >
                                                <Eye className="h-3 w-3 mr-1" />
                                                ดูตัวอย่าง
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Other Documents Section */}
                        <div>
                            <h2 className="text-lg font-semibold text-foreground mb-4">
                                เอกสารประกันสังคม
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {otherDocuments.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="border border-border rounded-lg p-4 bg-muted/40/50 hover:border-orange-200 hover:bg-orange-50/30 transition-all group"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <FileText className="h-5 w-5 text-orange-500 mt-1 flex-shrink-0" />
                                            <div>
                                                <h3 className="font-semibold text-foreground mb-2 group-hover:text-orange-600">
                                                    {doc.title}
                                                </h3>
                                                <p className="text-xs text-muted-foreground leading-relaxed">
                                                    {doc.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 pt-3 border-t border-border">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 h-8 text-xs border-orange-300 text-orange-600 hover:bg-orange-50"
                                                onClick={() => handleGenerateDoc(doc)}
                                            >
                                                <Eye className="h-3 w-3 mr-1" />
                                                ดูตัวอย่าง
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
                        <DialogTitle>ประวัติการส่งเอกสารทางราชการ</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/40">
                                    <tr className="border-b">
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            เอกสาร
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            งวด
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-foreground">
                                            วันที่ส่ง
                                        </th>
                                        <th className="px-4 py-3 text-center font-medium text-foreground">
                                            สถานะ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {mockHistory.map((item) => (
                                        <tr key={item.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3 font-medium text-foreground">
                                                {item.documentCode}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">{item.period}</td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {item.submittedDate}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {getStatusBadge(item.status)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setHistoryDialogOpen(false)}
                        >
                            ปิด
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Preview / Generate Dialog */}
            <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>สร้างเอกสาร {selectedDoc?.code}</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        {selectedDoc && (
                            <div className="space-y-4">
                                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <FileText className="h-5 w-5 text-orange-500 mt-0.5" />
                                        <div>
                                            <h3 className="font-semibold text-foreground mb-1">
                                                {selectedDoc.title}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {selectedDoc.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">
                                        เลือกงวด
                                    </label>
                                    <Select
                                        value={selectedPeriod}
                                        onValueChange={setSelectedPeriod}
                                    >
                                        <SelectTrigger>
                                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground/70" />
                                            <SelectValue placeholder="เลือกงวด" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {periods.map((p) => (
                                                <SelectItem key={p.value} value={p.value}>
                                                    {p.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setPreviewDialogOpen(false)}
                        >
                            ยกเลิก
                        </Button>
                        <Button variant="outline" onClick={handleDownload}>
                            <Download className="h-4 w-4 mr-2" />
                            ดาวน์โหลด
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412]"
                            onClick={handleSubmit}
                        >
                            <Send className="h-4 w-4 mr-2" />
                            ส่งเอกสาร
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
