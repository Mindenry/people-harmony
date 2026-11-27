import { useState } from "react";
import {
    Calculator,
    Plus,
    Edit,
    Trash2,
    Eye,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

interface CalculationGroup {
    id: number;
    name: string;
    salaryType: string;
    paymentCycle: string;
    description: string;
}

type DialogMode = "add" | "edit" | "view" | null;

export default function CalculationFormat() {
    const [groups, setGroups] = useState<CalculationGroup[]>([
        {
            id: 1,
            name: "รายเดือน",
            salaryType: "ชำระรายเดือน",
            paymentCycle: "ทุกวันสิ้นเดือน",
            description: "การคำนวณเงินเดือนสำหรับพนักงานประจำ",
        },
        {
            id: 2,
            name: "ประจำรายเดือน",
            salaryType: "ชำระรายเดือน",
            paymentCycle: "ทุกวันที่ 25",
            description: "การคำนวณเงินเดือนสำหรับพนักงานสัญญาจ้าง",
        },
        {
            id: 3,
            name: "รายวัน",
            salaryType: "ชำระรายวัน",
            paymentCycle: "ทุกวัน",
            description: "การคำนวณค่าจ้างรายวัน",
        },
    ]);

    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [selectedGroup, setSelectedGroup] = useState<CalculationGroup | null>(
        null
    );
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<CalculationGroup | null>(
        null
    );
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        salaryType: "ชำระรายเดือน",
        paymentCycle: "ทุกวันสิ้นเดือน",
        description: "",
    });

    const totalPages = Math.ceil(groups.length / itemsPerPage);
    const paginatedItems = groups.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const openAddDialog = () => {
        setFormData({
            name: "",
            salaryType: "ชำระรายเดือน",
            paymentCycle: "ทุกวันสิ้นเดือน",
            description: "",
        });
        setDialogMode("add");
    };

    const openEditDialog = (group: CalculationGroup) => {
        setSelectedGroup(group);
        setFormData({
            name: group.name,
            salaryType: group.salaryType,
            paymentCycle: group.paymentCycle,
            description: group.description,
        });
        setDialogMode("edit");
    };

    const openViewDialog = (group: CalculationGroup) => {
        setSelectedGroup(group);
        setDialogMode("view");
    };

    const handleSave = () => {
        if (!formData.name) {
            toast.error("กรุณากรอกชื่อรูปแบบ");
            return;
        }

        if (dialogMode === "add") {
            const newGroup: CalculationGroup = {
                id: Math.max(...groups.map((g) => g.id), 0) + 1,
                name: formData.name,
                salaryType: formData.salaryType,
                paymentCycle: formData.paymentCycle,
                description: formData.description,
            };
            setGroups([...groups, newGroup]);
            toast.success("เพิ่มรูปแบบการคำนวณเรียบร้อย");
        } else if (dialogMode === "edit" && selectedGroup) {
            setGroups(
                groups.map((g) =>
                    g.id === selectedGroup.id
                        ? {
                            ...g,
                            name: formData.name,
                            salaryType: formData.salaryType,
                            paymentCycle: formData.paymentCycle,
                            description: formData.description,
                        }
                        : g
                )
            );
            toast.success("แก้ไขรูปแบบการคำนวณเรียบร้อย");
        }

        setDialogMode(null);
        setSelectedGroup(null);
    };

    const handleDelete = () => {
        if (groupToDelete) {
            setGroups(groups.filter((g) => g.id !== groupToDelete.id));
            toast.success("ลบรูปแบบการคำนวณเรียบร้อย");
            setDeleteDialogOpen(false);
            setGroupToDelete(null);
        }
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1200px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Calculator className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">
                        คำนวณเงินเดือน <span className="text-muted-foreground/70 mx-2">/</span>{" "}
                        รูปแบบการคำนวณ
                    </h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[500px]">
                    <div className="p-6">
                        {/* Tab Header */}
                        <div className="border-b border-border mb-6">
                            <span className="inline-block pb-3 border-b-2 border-orange-500 text-orange-600 font-medium">
                                รูปแบบการคำนวณ
                            </span>
                        </div>

                        {/* Add Button */}
                        <div className="flex justify-end mb-6">
                            <Button
                                className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-4 rounded-lg shadow-sm font-medium"
                                onClick={openAddDialog}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                เพิ่มรูปแบบการคำนวณเงินเดือน
                            </Button>
                        </div>

                        {/* Table */}
                        <div className="w-full overflow-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-transparent text-foreground font-semibold text-sm">
                                    <tr className="h-12 border-b border-orange-100">
                                        <th className="px-6 py-3 w-[5%]">#</th>
                                        <th className="px-6 py-3 min-w-[200px]">ชื่อกลุ่ม</th>
                                        <th className="px-6 py-3 min-w-[150px]">ประเภทเงินเดือน</th>
                                        <th className="px-6 py-3 min-w-[150px]">รอบจ่าย</th>
                                        <th className="px-6 py-3 min-w-[200px]">รายละเอียด</th>
                                        <th className="px-6 py-3 min-w-[150px] text-center">
                                            ดำเนินการ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white text-sm">
                                    {paginatedItems.map((group, index) => (
                                        <tr
                                            key={group.id}
                                            className="hover:bg-orange-50/30 transition-colors h-14 group"
                                        >
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {(currentPage - 1) * itemsPerPage + index + 1}
                                            </td>
                                            <td className="px-6 py-3 font-medium text-foreground">
                                                {group.name}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {group.salaryType}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {group.paymentCycle}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {group.description}
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center justify-center gap-1">
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40"
                                                                    onClick={() => openViewDialog(group)}
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>ดูรายละเอียด</TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>

                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="h-8 w-8 rounded-full border-orange-200 text-orange-600 hover:bg-orange-50"
                                                                    onClick={() => openEditDialog(group)}
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>แก้ไข</TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>

                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon"
                                                                    className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                                                                    onClick={() => {
                                                                        setGroupToDelete(group);
                                                                        setDeleteDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>ลบ</TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {paginatedItems.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-6 py-12 text-center text-muted-foreground"
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <Calculator className="h-12 w-12 text-gray-300" />
                                                    <p className="font-medium">ไม่พบข้อมูลรูปแบบการคำนวณ</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="mt-auto p-4 border-t border-border flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="text-muted-foreground/70">({groups.length} รายการ)</span>
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground/70"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            {Array.from(
                                { length: Math.min(5, totalPages || 1) },
                                (_, i) => i + 1
                            ).map((page) => (
                                <Button
                                    key={page}
                                    variant={currentPage === page ? "default" : "ghost"}
                                    className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page
                                            ? "bg-[#C2410C] hover:bg-[#9A3412] text-white"
                                            : "text-muted-foreground hover:bg-orange-50"
                                        }`}
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </Button>
                            ))}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-orange-600"
                                disabled={currentPage === totalPages || totalPages === 0}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add/Edit Dialog */}
            <Dialog
                open={dialogMode === "add" || dialogMode === "edit"}
                onOpenChange={() => setDialogMode(null)}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {dialogMode === "add"
                                ? "เพิ่มรูปแบบการคำนวณ"
                                : "แก้ไขรูปแบบการคำนวณ"}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>ชื่อรูปแบบ</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="ชื่อรูปแบบการคำนวณ"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>ประเภทเงินเดือน</Label>
                            <Select
                                value={formData.salaryType}
                                onValueChange={(v) =>
                                    setFormData({ ...formData, salaryType: v })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกประเภท" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ชำระรายเดือน">ชำระรายเดือน</SelectItem>
                                    <SelectItem value="ชำระรายวัน">ชำระรายวัน</SelectItem>
                                    <SelectItem value="ชำระรายชั่วโมง">ชำระรายชั่วโมง</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>รอบจ่าย</Label>
                            <Select
                                value={formData.paymentCycle}
                                onValueChange={(v) =>
                                    setFormData({ ...formData, paymentCycle: v })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกรอบจ่าย" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ทุกวันสิ้นเดือน">ทุกวันสิ้นเดือน</SelectItem>
                                    <SelectItem value="ทุกวันที่ 25">ทุกวันที่ 25</SelectItem>
                                    <SelectItem value="ทุกวันที่ 15">ทุกวันที่ 15</SelectItem>
                                    <SelectItem value="ทุกวัน">ทุกวัน</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>รายละเอียด</Label>
                            <Input
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="รายละเอียดเพิ่มเติม"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            ยกเลิก
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412]"
                            onClick={handleSave}
                        >
                            {dialogMode === "add" ? "เพิ่ม" : "บันทึก"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>รายละเอียดรูปแบบการคำนวณ</DialogTitle>
                    </DialogHeader>
                    {selectedGroup && (
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">ชื่อรูปแบบ:</span>
                                    <span className="ml-2 font-medium text-foreground">
                                        {selectedGroup.name}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">ประเภท:</span>
                                    <span className="ml-2 text-foreground">
                                        {selectedGroup.salaryType}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">รอบจ่าย:</span>
                                    <span className="ml-2 text-foreground">
                                        {selectedGroup.paymentCycle}
                                    </span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-muted-foreground">รายละเอียด:</span>
                                    <span className="ml-2 text-foreground">
                                        {selectedGroup.description || "-"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            ปิด
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412]"
                            onClick={() => selectedGroup && openEditDialog(selectedGroup)}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            แก้ไข
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">
                            ยืนยันการลบรูปแบบการคำนวณ
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            คุณต้องการลบรูปแบบ "{groupToDelete?.name}" หรือไม่?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={handleDelete}
                        >
                            ลบ
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
