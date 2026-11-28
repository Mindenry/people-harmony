import { useState } from "react";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    Search,
    Plus,
    Trash2,
    Edit,
    ChevronLeft,
    ChevronRight,
    Clock,
    Eye,
    Settings,
} from "lucide-react";
import { useData, TimeGroup } from "@/contexts/DataContext";
import { toast } from "sonner";

type DialogMode = "add" | "edit" | "view" | null;

export default function TimeSettings() {
    const { timeGroups, shifts, addTimeGroup, updateTimeGroup, deleteTimeGroup } =
        useData();
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [currentPage, setCurrentPage] = useState(1);
    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [selectedGroup, setSelectedGroup] = useState<TimeGroup | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<TimeGroup | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        shiftId: 0,
        workDays: [] as string[],
    });

    // Enrich time groups with shift info
    const enrichedGroups = timeGroups.map((g) => {
        const shift = shifts.find((s) => s.id === g.shiftId);
        return {
            ...g,
            shiftName: shift ? `${shift.name} (${shift.startTime}-${shift.endTime})` : "ไม่ระบุ",
        };
    });

    // Filter
    const filteredGroups = enrichedGroups.filter((g) =>
        g.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredGroups.length / perPage);
    const paginatedItems = filteredGroups.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage
    );

    const workDayOptions = [
        { value: "Mon", label: "จันทร์" },
        { value: "Tue", label: "อังคาร" },
        { value: "Wed", label: "พุธ" },
        { value: "Thu", label: "พฤหัสบดี" },
        { value: "Fri", label: "ศุกร์" },
        { value: "Sat", label: "เสาร์" },
        { value: "Sun", label: "อาทิตย์" },
    ];

    const openAddDialog = () => {
        setFormData({
            name: "",
            description: "",
            shiftId: shifts[0]?.id || 0,
            workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        });
        setDialogMode("add");
    };

    const openEditDialog = (group: TimeGroup) => {
        setSelectedGroup(group);
        setFormData({
            name: group.name,
            description: group.description,
            shiftId: group.shiftId,
            workDays: group.workDays,
        });
        setDialogMode("edit");
    };

    const openViewDialog = (group: TimeGroup) => {
        setSelectedGroup(group);
        setDialogMode("view");
    };

    const handleSave = () => {
        if (!formData.name) {
            toast.error("กรุณากรอกชื่อกลุ่ม");
            return;
        }

        if (dialogMode === "add") {
            addTimeGroup({
                name: formData.name,
                nameTh: formData.name,
                description: formData.description,
                shiftId: formData.shiftId,
                workDays: formData.workDays,
                employeeIds: [],
            });
        } else if (dialogMode === "edit" && selectedGroup) {
            updateTimeGroup(selectedGroup.id, {
                name: formData.name,
                nameTh: formData.name,
                description: formData.description,
                shiftId: formData.shiftId,
                workDays: formData.workDays,
            });
        }

        setDialogMode(null);
        setSelectedGroup(null);
    };

    const handleDelete = () => {
        if (groupToDelete) {
            deleteTimeGroup(groupToDelete.id);
            setDeleteDialogOpen(false);
            setGroupToDelete(null);
        }
    };

    const toggleWorkDay = (day: string) => {
        setFormData((prev) => ({
            ...prev,
            workDays: prev.workDays.includes(day)
                ? prev.workDays.filter((d) => d !== day)
                : [...prev.workDays, day],
        }));
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Clock className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">ตั้งค่าการลงเวลา</h1>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">
                    {/* Top Action Section */}
                    <div className="p-6 flex flex-col md:flex-row gap-4 justify-between items-center">
                        {/* Search Bar */}
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                            <Input
                                placeholder="ค้นหาชื่อกลุ่ม"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 h-10 border-border bg-muted/40/50 focus:bg-white rounded-lg w-full"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 w-full md:w-auto">
                            <Button
                                className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                                onClick={openAddDialog}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                สร้างกลุ่มเวลา
                            </Button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="flex-1 w-full overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-transparent text-foreground font-semibold text-sm sticky top-0 z-10">
                                <tr className="h-12 border-b border-orange-100">
                                    <th className="px-6 py-3 w-[5%]">#</th>
                                    <th className="px-6 py-3 w-[20%]">ชื่อกลุ่ม</th>
                                    <th className="px-6 py-3 w-[25%]">รายละเอียด</th>
                                    <th className="px-6 py-3 w-[25%]">กะทำงาน</th>
                                    <th className="px-6 py-3 w-[15%]">วันทำงาน</th>
                                    <th className="px-6 py-3 text-center w-[10%]">ดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white text-sm">
                                {paginatedItems.map((group, index) => (
                                    <tr
                                        key={group.id}
                                        className="hover:bg-orange-50/30 transition-colors h-14 group"
                                    >
                                        <td className="px-6 py-3 text-muted-foreground">
                                            {(currentPage - 1) * perPage + index + 1}
                                        </td>
                                        <td className="px-6 py-3 text-foreground font-medium">{group.name}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{group.description}</td>
                                        <td className="px-6 py-3 text-muted-foreground">{group.shiftName}</td>
                                        <td className="px-6 py-3 text-muted-foreground">
                                            <div className="flex gap-1 flex-wrap">
                                                {(group.workDays || []).map((day) => (
                                                    <span
                                                        key={day}
                                                        className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs"
                                                    >
                                                        {workDayOptions.find((d) => d.value === day)?.label || day}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 text-center">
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
                                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Clock className="h-12 w-12 text-gray-300" />
                                                <p className="font-medium">ไม่พบข้อมูลกลุ่มเวลา</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>แสดงหน้าละ</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                                <SelectTrigger className="w-[70px] h-8 border-border">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="20">20</SelectItem>
                                    <SelectItem value="50">50</SelectItem>
                                </SelectContent>
                            </Select>
                            <span className="text-muted-foreground/70">({filteredGroups.length} รายการ)</span>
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
                            {Array.from({ length: Math.min(5, totalPages || 1) }, (_, i) => i + 1).map(
                                (page) => (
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
                                )
                            )}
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
                            {dialogMode === "add" ? "สร้างกลุ่มเวลาใหม่" : "แก้ไขกลุ่มเวลา"}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>ชื่อกลุ่ม</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="ชื่อกลุ่มเวลา"
                            />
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
                        <div className="space-y-2">
                            <Label>กะทำงาน</Label>
                            <Select
                                value={formData.shiftId.toString()}
                                onValueChange={(v) =>
                                    setFormData({ ...formData, shiftId: parseInt(v) })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกกะทำงาน" />
                                </SelectTrigger>
                                <SelectContent>
                                    {shifts.map((shift) => (
                                        <SelectItem key={shift.id} value={shift.id.toString()}>
                                            {shift.name} ({shift.startTime} - {shift.endTime})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>วันทำงาน</Label>
                            <div className="flex flex-wrap gap-2">
                                {workDayOptions.map((day) => (
                                    <Button
                                        key={day.value}
                                        type="button"
                                        variant={formData.workDays.includes(day.value) ? "default" : "outline"}
                                        size="sm"
                                        className={
                                            formData.workDays.includes(day.value)
                                                ? "bg-[#C2410C] hover:bg-[#9A3412]"
                                                : ""
                                        }
                                        onClick={() => toggleWorkDay(day.value)}
                                    >
                                        {day.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            ยกเลิก
                        </Button>
                        <Button className="bg-[#C2410C] hover:bg-[#9A3412]" onClick={handleSave}>
                            {dialogMode === "add" ? "สร้าง" : "บันทึก"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>รายละเอียดกลุ่มเวลา</DialogTitle>
                    </DialogHeader>
                    {selectedGroup && (
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">ชื่อกลุ่ม:</span>
                                    <span className="ml-2 font-medium text-foreground">
                                        {selectedGroup.name}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">กะทำงาน:</span>
                                    <span className="ml-2 text-foreground">
                                        {enrichedGroups.find((g) => g.id === selectedGroup.id)?.shiftName}
                                    </span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-muted-foreground">รายละเอียด:</span>
                                    <span className="ml-2 text-foreground">
                                        {selectedGroup.description || "-"}
                                    </span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-muted-foreground">วันทำงาน:</span>
                                    <div className="flex gap-1 mt-1">
                                        {selectedGroup.workDays.map((day) => (
                                            <span
                                                key={day}
                                                className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs"
                                            >
                                                {workDayOptions.find((d) => d.value === day)?.label || day}
                                            </span>
                                        ))}
                                    </div>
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
                            ยืนยันการลบกลุ่มเวลา
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            คุณต้องการลบกลุ่ม "{groupToDelete?.name}" หรือไม่?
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
