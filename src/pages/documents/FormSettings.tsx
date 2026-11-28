import { useState } from "react";
import {
    Settings,
    Plus,
    Edit,
    Trash2,
    FileText,
    Upload,
    Eye,
    Download,
    ToggleLeft,
    ToggleRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface FormTemplate {
    id: string;
    name: string;
    type: "certificate" | "tax" | "other";
    typeName: string;
    isActive: boolean;
    lastModified: string;
}

const mockTemplates: FormTemplate[] = [
    {
        id: "1",
        name: "หนังสือรับรองการทำงาน",
        type: "certificate",
        typeName: "หนังสือรับรอง",
        isActive: true,
        lastModified: "2025-01-15",
    },
    {
        id: "2",
        name: "หนังสือรับรองเงินเดือน",
        type: "certificate",
        typeName: "หนังสือรับรอง",
        isActive: true,
        lastModified: "2025-01-10",
    },
    {
        id: "3",
        name: "ภ.ง.ด.1",
        type: "tax",
        typeName: "เอกสารภาษี",
        isActive: true,
        lastModified: "2025-01-05",
    },
    {
        id: "4",
        name: "ภ.ง.ด.3",
        type: "tax",
        typeName: "เอกสารภาษี",
        isActive: false,
        lastModified: "2024-12-20",
    },
    {
        id: "5",
        name: "แบบฟอร์มขอลา",
        type: "other",
        typeName: "แบบฟอร์มอื่นๆ",
        isActive: true,
        lastModified: "2024-12-15",
    },
];

export default function FormSettings() {
    const [templates, setTemplates] = useState<FormTemplate[]>(mockTemplates);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newFormName, setNewFormName] = useState("");

    const toggleActive = (id: string) => {
        setTemplates((prev) =>
            prev.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t))
        );
        toast.success("สถานะแบบฟอร์มถูกเปลี่ยนแล้ว");
    };

    const handleAddForm = () => {
        if (!newFormName.trim()) {
            toast.error("กรุณากรอกชื่อแบบฟอร์ม");
            return;
        }
        const newTemplate: FormTemplate = {
            id: String(Date.now()),
            name: newFormName,
            type: "other",
            typeName: "แบบฟอร์มอื่นๆ",
            isActive: true,
            lastModified: new Date().toISOString().split("T")[0],
        };
        setTemplates((prev) => [...prev, newTemplate]);
        setNewFormName("");
        setIsAddingNew(false);
        toast.success("เพิ่มแบบฟอร์มใหม่เรียบร้อย");
    };

    const handleDelete = (id: string) => {
        setTemplates((prev) => prev.filter((t) => t.id !== id));
        toast.success("ลบแบบฟอร์มเรียบร้อย");
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Settings className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-[24px] font-semibold text-foreground">
                        ดาวน์โหลดเอกสาร <span className="text-muted-foreground/70 mx-2">/</span>{" "}
                        ตั้งค่าฟอร์ม
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                    <div className="p-6">
                        {/* Header with Add Button */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    จัดการแบบฟอร์มเอกสาร
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    เพิ่ม แก้ไข หรือลบแบบฟอร์มเอกสารที่ใช้ในระบบ
                                </p>
                            </div>
                            <Button
                                className="bg-primary hover:bg-primary/90 text-white h-10 px-4 rounded-lg shadow-sm font-medium"
                                onClick={() => setIsAddingNew(true)}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                เพิ่มแบบฟอร์มใหม่
                            </Button>
                        </div>

                        {/* Add New Form Section */}
                        {isAddingNew && (
                            <div className="mb-6 p-4 border border-primary/20 rounded-lg bg-primary/5">
                                <h3 className="font-medium text-foreground mb-3">
                                    เพิ่มแบบฟอร์มใหม่
                                </h3>
                                <div className="flex items-end gap-4">
                                    <div className="flex-1">
                                        <Label className="text-sm text-muted-foreground">
                                            ชื่อแบบฟอร์ม
                                        </Label>
                                        <Input
                                            placeholder="ใส่ชื่อแบบฟอร์ม"
                                            value={newFormName}
                                            onChange={(e) => setNewFormName(e.target.value)}
                                            className="mt-1 border-border"
                                        />
                                    </div>
                                    <Button
                                        className="bg-primary hover:bg-primary/90 text-white"
                                        onClick={handleAddForm}
                                    >
                                        บันทึก
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-gray-300"
                                        onClick={() => setIsAddingNew(false)}
                                    >
                                        ยกเลิก
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Templates Table */}
                        <div className="w-full overflow-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-transparent text-foreground font-semibold text-sm">
                                    <tr className="h-12 border-b border-border">
                                        <th className="px-6 py-3 min-w-[300px]">ชื่อแบบฟอร์ม</th>
                                        <th className="px-6 py-3 min-w-[150px]">ประเภท</th>
                                        <th className="px-6 py-3 min-w-[150px]">แก้ไขล่าสุด</th>
                                        <th className="px-6 py-3 min-w-[100px] text-center">
                                            สถานะ
                                        </th>
                                        <th className="px-6 py-3 min-w-[180px] text-center">
                                            ดำเนินการ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white text-sm">
                                    {templates.map((template) => (
                                        <tr
                                            key={template.id}
                                            className="hover:bg-primary/5 transition-colors h-14 group"
                                        >
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="h-5 w-5 text-primary" />
                                                    <span className="font-medium text-foreground">
                                                        {template.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3">
                                                <span
                                                    className={`px-2 py-1 text-xs font-medium rounded-full ${template.type === "certificate"
                                                            ? "bg-blue-100 text-blue-700"
                                                            : template.type === "tax"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-muted text-foreground"
                                                        }`}
                                                >
                                                    {template.typeName}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {template.lastModified}
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <Switch
                                                    checked={template.isActive}
                                                    onCheckedChange={() => toggleActive(template.id)}
                                                />
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-blue-600 hover:bg-blue-50 rounded-full"
                                                        title="ดูตัวอย่าง"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full"
                                                        title="แก้ไข"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-green-600 hover:bg-green-50 rounded-full"
                                                        title="อัปโหลด"
                                                    >
                                                        <Upload className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-full"
                                                        title="ลบ"
                                                        onClick={() => handleDelete(template.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {templates.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-6 py-12 text-center text-muted-foreground"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <FileText className="h-12 w-12 text-gray-300" />
                                                    <p className="font-medium">ยังไม่มีแบบฟอร์ม</p>
                                                    <p className="text-sm">
                                                        คลิก "เพิ่มแบบฟอร์มใหม่" เพื่อเริ่มต้น
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Info Banner */}
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                            <div className="flex items-start gap-3">
                                <div className="p-1 bg-blue-100 rounded-full">
                                    <FileText className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                    <h4 className="font-medium text-blue-800 text-sm">
                                        เกี่ยวกับการตั้งค่าฟอร์ม
                                    </h4>
                                    <p className="text-xs text-blue-600 mt-1">
                                        แบบฟอร์มที่ถูกปิดใช้งานจะไม่แสดงในเมนูดาวน์โหลดเอกสาร
                                        คุณสามารถอัปโหลดไฟล์ Template
                                        เพื่อให้ระบบใช้ในการออกเอกสารอัตโนมัติ
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Settings Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-foreground mb-4">
                            การตั้งค่าทั่วไป
                        </h2>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                                <div>
                                    <h3 className="font-medium text-foreground">
                                        เปิดใช้งานลายเซ็นอิเล็กทรอนิกส์
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        แนบลายเซ็นดิจิทัลในเอกสารที่ออกจากระบบ
                                    </p>
                                </div>
                                <Switch />
                            </div>

                            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                                <div>
                                    <h3 className="font-medium text-foreground">
                                        เก็บประวัติการออกเอกสาร
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        บันทึกประวัติทุกครั้งที่มีการออกเอกสาร
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>

                            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                                <div>
                                    <h3 className="font-medium text-foreground">
                                        แจ้งเตือนเมื่อมีการขอเอกสาร
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        ส่งการแจ้งเตือนไปยังผู้ดูแลระบบเมื่อพนักงานขอเอกสาร
                                    </p>
                                </div>
                                <Switch />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
