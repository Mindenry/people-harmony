import { useState } from "react";
import {
    Calculator,
    Download,
    Plus,
    Shield,
    Eye,
    Send,
    ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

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

const mockSentPayslips: PayslipItem[] = [
    {
        id: "1",
        name: "เดือนพฤษภาคม",
        salaryType: "รายเดือน",
        taxType: "ภาษีเงินได้บุคคลธรรมดา (รวมถึงประเภทยกเว้นภาษี)",
        company: "อีเมลบริษัท",
        referenceCode: "YO",
        sentCount: "1/2",
        status: "sent",
    },
    {
        id: "2",
        name: "Test",
        salaryType: "รายเดือน",
        taxType: "ภาษีเงินได้บุคคลธรรมดา (รวมถึงประเภทยกเว้นภาษี)",
        referenceCode: "YO",
        sentCount: "1/1",
        status: "recalled",
        statusText: "เรียกคืนการส่งไปแอปแล้ว",
        note: "อรจิรา พุทธนิลประกัน ดำเนินการยกเลิก",
    },
];

const mockPendingPayslips: PayslipItem[] = [];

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

export default function Payslip() {
    const [activeTab, setActiveTab] = useState<TabType>("sent");
    const [selectedYear, setSelectedYear] = useState("2004-03");

    const tabs: { key: TabType; label: string }[] = [
        { key: "form", label: "ฟอร์มสลิปเงินเดือน" },
        { key: "pending", label: "รอส่งสลิปเงินเดือน" },
        { key: "sent", label: "สลิปเงินเดือนที่ส่งแล้ว" },
    ];

    const handleViewDetails = (id: string) => {
        toast.info(`ดูรายละเอียดที่ส่ง: ${id}`);
    };

    const handleViewResult = (id: string) => {
        toast.info(`ดูผลการส่ง: ${id}`);
    };

    const handleSendMultiple = () => {
        toast.success("เลือกรายการที่ต้องการส่ง");
    };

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
                                <Button
                                    variant="outline"
                                    className="border-orange-300 text-orange-600 hover:bg-orange-50 h-9 px-3 rounded-lg text-sm font-medium"
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    สร้างแบบฟอร์มสลิปเงินเดือน
                                </Button>
                                <Button
                                    variant="outline"
                                    className="border-orange-300 text-orange-600 hover:bg-orange-50 h-9 px-3 rounded-lg text-sm font-medium"
                                >
                                    <Shield className="h-4 w-4 mr-1" />
                                    ความปลอดภัยสลิปเงินเดือน
                                </Button>
                                <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-9 px-3 rounded-lg shadow-sm font-medium text-sm">
                                    <Download className="h-4 w-4 mr-1" />
                                    ดาวน์โหลดสลิปเงินเดือน
                                </Button>
                            </div>
                        </div>

                        {/* Tab Content - Forms */}
                        {activeTab === "form" && (
                            <div className="space-y-4">
                                {mockFormTemplates.map((form) => (
                                    <div
                                        key={form.id}
                                        className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-b-0"
                                    >
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800">{form.name}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-3 py-1 text-xs font-medium border border-orange-200 text-orange-600 rounded-full bg-orange-50/50">
                                                {form.type}
                                            </span>
                                            <span className="px-3 py-1 text-xs font-medium border border-orange-200 text-orange-600 rounded-full bg-orange-50/50">
                                                {form.taxType}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Tab Content - Pending */}
                        {activeTab === "pending" && (
                            <div>
                                {/* Year Filter */}
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-gray-600">เลือกปี</span>
                                        <Select
                                            value={selectedYear}
                                            onValueChange={setSelectedYear}
                                        >
                                            <SelectTrigger className="w-[150px] border-gray-200">
                                                <SelectValue placeholder="เลือกปี-เดือน" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="2004-03">2004-03</SelectItem>
                                                <SelectItem value="2004-02">2004-02</SelectItem>
                                                <SelectItem value="2004-01">2004-01</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="border-orange-300 text-orange-600 hover:bg-orange-50 h-9 px-4 rounded-lg text-sm font-medium"
                                        onClick={handleSendMultiple}
                                    >
                                        ส่งหลายรายการ
                                    </Button>
                                </div>

                                {/* Empty State */}
                                {mockPendingPayslips.length === 0 ? (
                                    <div className="py-16 text-center text-gray-500">
                                        <Calculator className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="font-medium">ไม่พบข้อมูล</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {mockPendingPayslips.map((item) => (
                                            <PayslipCard key={item.id} item={item} />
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
                                    <span className="text-sm text-gray-600">เลือกปี</span>
                                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                                        <SelectTrigger className="w-[150px] border-gray-200">
                                            <SelectValue placeholder="เลือกปี-เดือน" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="2004-03">2004-03</SelectItem>
                                            <SelectItem value="2004-02">2004-02</SelectItem>
                                            <SelectItem value="2004-01">2004-01</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Sent Payslips */}
                                <div className="space-y-4">
                                    {mockSentPayslips.map((item) => (
                                        <PayslipCard
                                            key={item.id}
                                            item={item}
                                            onViewDetails={handleViewDetails}
                                            onViewResult={handleViewResult}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

interface PayslipCardProps {
    item: PayslipItem;
    onViewDetails?: (id: string) => void;
    onViewResult?: (id: string) => void;
}

function PayslipCard({ item, onViewDetails, onViewResult }: PayslipCardProps) {
    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/30 hover:border-orange-200 transition-all">
            <div className="flex items-start justify-between">
                {/* Left Content */}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-800 text-base">
                            {item.name}
                        </h3>
                        <span className="px-2 py-0.5 text-xs font-medium border border-orange-200 text-orange-600 rounded bg-orange-50">
                            {item.salaryType}
                        </span>
                        <span className="px-2 py-0.5 text-xs font-medium border border-orange-200 text-orange-600 rounded bg-orange-50">
                            {item.taxType}
                        </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p>ชื่อรายการย่อย: {item.referenceCode}</p>
                        <p>ส่งแล้ว: {item.sentCount}</p>
                    </div>
                    {item.company && (
                        <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium border border-gray-300 text-gray-600 rounded bg-white">
                            {item.company}
                        </span>
                    )}
                    {item.statusText && (
                        <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium border border-yellow-300 text-yellow-700 rounded bg-yellow-50">
                            {item.statusText}
                        </span>
                    )}
                </div>

                {/* Right Content */}
                <div className="flex flex-col items-end gap-2">
                    {item.note && (
                        <p className="text-xs text-gray-500 text-right max-w-[200px]">
                            {item.note}
                        </p>
                    )}
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-orange-300 text-orange-600 hover:bg-orange-50 h-8 px-3 text-xs"
                            onClick={() => onViewDetails?.(item.id)}
                        >
                            ดูรายละเอียดที่ส่ง
                        </Button>
                        <Button
                            size="sm"
                            className="bg-[#D97706] hover:bg-[#B45309] text-white h-8 px-3 text-xs"
                            onClick={() => onViewResult?.(item.id)}
                        >
                            ดูผลการส่ง
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
