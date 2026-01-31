import { useState } from "react";
import { Calculator, ChevronLeft, Plus, Edit, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface PayrollItemRow {
    id: string;
    name: string;
    salaryType: string;
    isActive: boolean;
}

type ItemCategory = "income" | "deduction" | "import";

interface CategoryData {
    id: ItemCategory;
    name: string;
    nameTh: string;
    items: PayrollItemRow[];
}

const initialCategories: CategoryData[] = [
    {
        id: "income",
        name: "Regular Income",
        nameTh: "เงินได้ประจำ",
        items: [
            { id: "1", name: "ค่าครองชีพ", salaryType: "รายเดือน", isActive: true },
            { id: "2", name: "ค่าตำแหน่ง", salaryType: "รายเดือน", isActive: true },
            { id: "3", name: "จำนวนวันทำงานต่อเดือน", salaryType: "รายวัน", isActive: true },
            { id: "4", name: "ค่าจ้างรายวัน", salaryType: "รายวัน", isActive: true },
            { id: "5", name: "ฐานเงินเดือน", salaryType: "รายเดือน", isActive: true },
            { id: "6", name: "เงินช่วยเหลืออื่นๆ (คงที่)", salaryType: "รายเดือน", isActive: false },
            { id: "7", name: "ค่าประสบการณ์", salaryType: "รายเดือน", isActive: false },
            { id: "8", name: "ค่าเช่าบ้าน", salaryType: "รายเดือน", isActive: false },
            { id: "9", name: "ค่าเช่าโปรดักข์", salaryType: "รายเดือน", isActive: false },
        ],
    },
    {
        id: "deduction",
        name: "Deduction",
        nameTh: "เงินหัก",
        items: [
            { id: "10", name: "ประกันสังคม", salaryType: "รายเดือน", isActive: true },
            { id: "11", name: "ภาษีหัก ณ ที่จ่าย", salaryType: "รายเดือน", isActive: true },
            { id: "12", name: "ค่าขาดงาน", salaryType: "รายเดือน", isActive: true },
            { id: "13", name: "ค่ามาสาย", salaryType: "รายเดือน", isActive: true },
        ],
    },
    {
        id: "import",
        name: "Import Items",
        nameTh: "รายการนำเข้า",
        items: [
            { id: "14", name: "เงินโบนัส", salaryType: "รายเดือน", isActive: true },
            { id: "15", name: "ค่าล่วงเวลา", salaryType: "รายเดือน", isActive: true },
        ],
    },
];

export default function PayrollItems() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState<CategoryData[]>(initialCategories);
    const [activeCategory, setActiveCategory] = useState<ItemCategory | null>(null);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newItemName, setNewItemName] = useState("");
    const [newItemType, setNewItemType] = useState("รายเดือน");

    const toggleItemActive = (categoryId: ItemCategory, itemId: string) => {
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === categoryId
                    ? {
                        ...cat,
                        items: cat.items.map((item) =>
                            item.id === itemId ? { ...item, isActive: !item.isActive } : item
                        ),
                    }
                    : cat
            )
        );
    };

    const handleAddItem = () => {
        if (!newItemName.trim() || !activeCategory) {
            toast.error("กรุณากรอกชื่อรายการ");
            return;
        }

        const newItem: PayrollItemRow = {
            id: String(Date.now()),
            name: newItemName,
            salaryType: newItemType,
            isActive: true,
        };

        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === activeCategory ? { ...cat, items: [...cat.items, newItem] } : cat
            )
        );

        setNewItemName("");
        setNewItemType("รายเดือน");
        setIsAddDialogOpen(false);
        toast.success("เพิ่มรายการเรียบร้อย");
    };

    const handleDeleteItem = (categoryId: ItemCategory, itemId: string) => {
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === categoryId
                    ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
                    : cat
            )
        );
        toast.success("ลบรายการเรียบร้อย");
    };

    const handleEditItem = (itemName: string) => {
        toast.info(`แก้ไข: ${itemName}`);
    };

    // Main view - show categories
    if (!activeCategory) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
                <div className="max-w-[1400px] mx-auto space-y-6">
                    {/* Page Header */}
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                            <Calculator className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            คำนวณเงินเดือน / Payroll Items
                        </h1>
                    </div>

                    {/* Main Content Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                โครงสร้างเงินเดือน
                            </h2>
                            <p className="text-sm text-gray-500 mb-6">
                                คลิกที่หมวดหมู่เพื่อดูและจัดการรายการ
                            </p>

                            {/* Category Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {categories.map((category) => (
                                    <div
                                        key={category.id}
                                        className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 hover:border-orange-300 hover:bg-orange-50/30 transition-all cursor-pointer group"
                                        onClick={() => setActiveCategory(category.id)}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-semibold text-gray-800 group-hover:text-orange-600">
                                                {category.nameTh}
                                            </h3>
                                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded group-hover:bg-orange-100 group-hover:text-orange-600">
                                                {category.items.length} รายการ
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">{category.name}</p>
                                        <div className="mt-3 text-sm text-gray-600">
                                            เปิดใช้งาน:{" "}
                                            <span className="font-medium text-green-600">
                                                {category.items.filter((i) => i.isActive).length}
                                            </span>{" "}
                                            / {category.items.length}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Bonus Toggle */}
                            <div className="mt-8 p-4 border border-orange-200 rounded-lg bg-orange-50/30">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-gray-800">เบี้ยขยัน</h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            กฏเกณfollowing เบี้ยขยันจะทำงานเมื่อเปิดใช้งาน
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

    // Detail view - show items in category
    const currentCategory = categories.find((c) => c.id === activeCategory);

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1400px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Calculator className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        คำนวณเงินเดือน / Payroll Items / {currentCategory?.nameTh}
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        {/* Back button */}
                        <button
                            className="flex items-center gap-1 text-gray-600 hover:text-orange-600 mb-6 transition-colors"
                            onClick={() => setActiveCategory(null)}
                        >
                            <ChevronLeft className="h-4 w-4" />
                            <span className="text-sm">{currentCategory?.nameTh}</span>
                        </button>

                        {/* Items Table */}
                        <div className="w-full overflow-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold text-sm">
                                    <tr className="h-12 border-b border-orange-100">
                                        <th className="px-6 py-3 min-w-[300px]">เงินได้ประจำ</th>
                                        <th className="px-6 py-3 min-w-[150px]">ประเภทเงินเดือน</th>
                                        <th className="px-6 py-3 min-w-[150px]">สถานะการใช้งาน</th>
                                        <th className="px-6 py-3 min-w-[120px] text-right">
                                            ดำเนินการ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white text-sm">
                                    {currentCategory?.items.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-orange-50/30 transition-colors h-14"
                                        >
                                            <td className="px-6 py-3 font-medium text-gray-800">
                                                {item.name}
                                            </td>
                                            <td className="px-6 py-3 text-gray-600">
                                                {item.salaryType}
                                            </td>
                                            <td className="px-6 py-3">
                                                <Switch
                                                    checked={item.isActive}
                                                    onCheckedChange={() =>
                                                        toggleItemActive(activeCategory, item.id)
                                                    }
                                                />
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                                                        onClick={() => handleEditItem(item.name)}
                                                    >
                                                        แก้ไข
                                                    </button>
                                                    <button
                                                        className="text-red-500 hover:text-red-600 text-sm font-medium"
                                                        onClick={() =>
                                                            handleDeleteItem(activeCategory, item.id)
                                                        }
                                                    >
                                                        ลบ
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Button */}
                        <div className="mt-6">
                            <button
                                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50/30 transition-all flex items-center justify-center gap-2 font-medium"
                                onClick={() => setIsAddDialogOpen(true)}
                            >
                                <Plus className="h-4 w-4" />
                                +เพิ่ม
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Item Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>เพิ่มรายการใหม่</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label className="text-sm text-gray-600">ชื่อรายการ</Label>
                            <Input
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                placeholder="ใส่ชื่อรายการ"
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label className="text-sm text-gray-600">ประเภทเงินเดือน</Label>
                            <Select value={newItemType} onValueChange={setNewItemType}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="เลือกประเภท" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="รายเดือน">รายเดือน</SelectItem>
                                    <SelectItem value="รายวัน">รายวัน</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button
                            className="bg-[#D97706] hover:bg-[#B45309]"
                            onClick={handleAddItem}
                        >
                            เพิ่มรายการ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
