import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  Users,
  Eye,
  Edit,
  Trash2,
  UserMinus,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, Resignation } from "@/contexts/DataContext";
import { toast } from "sonner";

type DialogMode = "add" | "edit" | "view" | null;

export default function ResignationManagement() {
  const { resignations, employees, addResignation, updateResignation, deleteResignation } =
    useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedItem, setSelectedItem] = useState<Resignation | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Resignation | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    employeeId: 0,
    submitDate: "",
    lastWorkingDay: "",
    reason: "",
    status: "Pending" as Resignation["status"],
  });

  // Enriched resignation data with employee info
  const enrichedResignation = resignations.map((r) => {
    const emp = employees.find((e) => e.id === r.employeeId);
    return {
      ...r,
      employeeName: r.employeeName || emp?.nameTh || emp?.name || "Unknown",
      department: r.department || emp?.department || "",
      position: r.position || emp?.position || "",
      phone: emp?.phone || "",
      startDate: emp?.joinDate || "",
    };
  });

  // Filter
  const filteredItems = enrichedResignation.filter(
    (r) =>
      r.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredItems.length / perPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status: Resignation["status"]) => {
    const colors: Record<string, string> = {
      Pending: "bg-yellow-100 text-yellow-700",
      Approved: "bg-green-100 text-green-700",
      Rejected: "bg-red-100 text-red-700",
      Completed: "bg-blue-100 text-blue-700",
    };
    const labels: Record<string, string> = {
      Pending: "รอดำเนินการ",
      Approved: "อนุมัติแล้ว",
      Rejected: "ไม่อนุมัติ",
      Completed: "ออกจากงานแล้ว",
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${colors[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedItems.map((r) => r.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const openAddDialog = () => {
    setFormData({
      employeeId: 0,
      submitDate: new Date().toISOString().split("T")[0],
      lastWorkingDay: "",
      reason: "",
      status: "Pending",
    });
    setDialogMode("add");
  };

  const openEditDialog = (item: Resignation) => {
    setSelectedItem(item);
    setFormData({
      employeeId: item.employeeId,
      submitDate: item.submitDate,
      lastWorkingDay: item.lastWorkingDay,
      reason: item.reason,
      status: item.status,
    });
    setDialogMode("edit");
  };

  const openViewDialog = (item: Resignation) => {
    setSelectedItem(item);
    setDialogMode("view");
  };

  const handleSave = () => {
    if (!formData.employeeId || !formData.submitDate || !formData.lastWorkingDay) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    if (dialogMode === "add") {
      const emp = employees.find(e => e.id === formData.employeeId);
      addResignation({
        employeeId: formData.employeeId,
        employeeName: emp?.nameTh || emp?.name || "",
        department: emp?.department || "",
        position: emp?.position || "",
        submitDate: formData.submitDate,
        lastWorkingDay: formData.lastWorkingDay,
        reason: formData.reason,
        status: formData.status,
        exitInterviewDone: false,
        assetReturned: false,
      });
    } else if (dialogMode === "edit" && selectedItem) {
      updateResignation(selectedItem.id, {
        submitDate: formData.submitDate,
        lastWorkingDay: formData.lastWorkingDay,
        reason: formData.reason,
        status: formData.status,
      });
    }

    setDialogMode(null);
    setSelectedItem(null);
  };

  const handleApprove = (item: Resignation) => {
    updateResignation(item.id, { status: "Approved" });
    toast.success("อนุมัติการลาออกเรียบร้อย");
  };

  const handleDelete = () => {
    if (itemToDelete) {
      deleteResignation(itemToDelete.id);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  // Available employees for adding
  const availableEmployees = employees.filter(
    (emp) =>
      emp.status === "Active" &&
      !resignations.find((r) => r.employeeId === emp.id && r.status !== "Completed")
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <UserMinus className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            การจัดการพนักงาน{" "}
            <span className="text-gray-400 mx-2">/</span> การจัดการการลาออก
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหา ชื่อ-นามสกุล, แผนก, ตำแหน่ง"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                onClick={openAddDialog}
              >
                <Plus className="h-4 w-4 mr-2" />
                เพิ่มรายการลาออก
              </Button>

              <div className="flex-1"></div>

              <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                ดาวน์โหลด
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100 text-sm">
                  <th className="w-14 px-4 py-3 text-center">
                    <Checkbox
                      className="border-gray-500 data-[state=checked]:bg-orange-600"
                      checked={
                        selectedIds.length === paginatedItems.length &&
                        paginatedItems.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 w-[5%]">#</th>
                  <th className="px-4 py-3 w-[18%]">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-3 w-[12%]">แผนก</th>
                  <th className="px-4 py-3 w-[12%]">ตำแหน่ง</th>
                  <th className="px-4 py-3 w-[10%]">วันที่เริ่มงาน</th>
                  <th className="px-4 py-3 w-[10%]">วันที่ยื่นลาออก</th>
                  <th className="px-4 py-3 w-[10%]">วันที่ทำงานสุดท้าย</th>
                  <th className="px-4 py-3 w-[10%] text-center">สถานะ</th>
                  <th className="px-4 py-3 w-[13%] text-center">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {paginatedItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-center">
                      <Checkbox
                        className="border-gray-400 data-[state=checked]:bg-orange-600"
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={() => toggleSelect(item.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {item.employeeName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.department}</td>
                    <td className="px-4 py-3 text-gray-600">{item.position}</td>
                    <td className="px-4 py-3 text-gray-600">{item.startDate}</td>
                    <td className="px-4 py-3 text-gray-600">{item.submitDate}</td>
                    <td className="px-4 py-3 text-gray-600">{item.lastWorkingDay}</td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-gray-200 text-gray-500 hover:bg-gray-50"
                                onClick={() => openViewDialog(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>ดูรายละเอียด</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        {item.status === "Pending" && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8 rounded-full border-orange-200 text-orange-600 hover:bg-orange-50"
                                  onClick={() => openEditDialog(item)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>แก้ไข</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                                onClick={() => {
                                  setItemToDelete(item);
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
                    <td colSpan={10} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <UserMinus className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">ไม่พบข้อมูลการลาออก</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>แสดงผลทีละ</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-gray-400">({filteredItems.length} รายการ)</span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400"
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
                      ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                      : "text-gray-600 hover:bg-orange-50"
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? "เพิ่มรายการลาออก" : "แก้ไขข้อมูลการลาออก"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {dialogMode === "add" && (
              <div className="space-y-2">
                <Label>พนักงาน</Label>
                <Select
                  value={formData.employeeId.toString()}
                  onValueChange={(v) =>
                    setFormData({ ...formData, employeeId: parseInt(v) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกพนักงาน" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableEmployees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id.toString()}>
                        {emp.nameTh || emp.name} - {emp.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>วันที่ยื่นลาออก</Label>
                <Input
                  type="date"
                  value={formData.submitDate}
                  onChange={(e) =>
                    setFormData({ ...formData, submitDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>วันที่ทำงานสุดท้าย</Label>
                <Input
                  type="date"
                  value={formData.lastWorkingDay}
                  onChange={(e) =>
                    setFormData({ ...formData, lastWorkingDay: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>สถานะ</Label>
              <Select
                value={formData.status}
                onValueChange={(v) =>
                  setFormData({ ...formData, status: v as Resignation["status"] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">รอดำเนินการ</SelectItem>
                  <SelectItem value="Approved">อนุมัติแล้ว</SelectItem>
                  <SelectItem value="Rejected">ไม่อนุมัติ</SelectItem>
                  <SelectItem value="Completed">ออกจากงานแล้ว</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>เหตุผลการลาออก</Label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="ระบุเหตุผลการลาออก"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ยกเลิก
            </Button>
            <Button
              className="bg-[#D97706] hover:bg-[#B45309]"
              onClick={handleSave}
            >
              {dialogMode === "add" ? "เพิ่ม" : "บันทึก"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>รายละเอียดการลาออก</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">พนักงาน:</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {enrichedResignation.find((r) => r.id === selectedItem.id)
                      ?.employeeName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">แผนก:</span>
                  <span className="ml-2 text-gray-800">
                    {enrichedResignation.find((r) => r.id === selectedItem.id)
                      ?.department || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">วันที่ยื่นลาออก:</span>
                  <span className="ml-2 text-gray-800">{selectedItem.submitDate}</span>
                </div>
                <div>
                  <span className="text-gray-500">วันที่ทำงานสุดท้าย:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedItem.lastWorkingDay}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">สถานะ:</span>
                  <span className="ml-2">{getStatusBadge(selectedItem.status)}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">เหตุผล:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedItem.reason || "-"}
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ปิด
            </Button>
            {selectedItem?.status === "Pending" && (
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  handleApprove(selectedItem);
                  setDialogMode(null);
                }}
              >
                อนุมัติการลาออก
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              ยืนยันการลบข้อมูล
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการลบข้อมูลการลาออกนี้หรือไม่?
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
