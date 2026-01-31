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
  CheckCircle,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, Probation } from "@/contexts/DataContext";
import { toast } from "sonner";

type DialogMode = "add" | "edit" | "view" | null;

export default function ProbationManagement() {
  const { probations, employees, addProbation, updateProbation, deleteProbation } =
    useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedProbation, setSelectedProbation] = useState<Probation | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [probationToDelete, setProbationToDelete] = useState<Probation | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    employeeId: 0,
    startDate: "",
    endDate: "",
    status: "In Progress" as Probation["status"],
    notes: "",
  });

  // Enriched probation data with employee info
  const enrichedProbation = probations.map((p) => {
    const emp = employees.find((e) => e.id === p.employeeId);
    return {
      ...p,
      employeeName: p.employeeName || emp?.nameTh || emp?.name || "Unknown",
      department: p.department || emp?.department || "",
      position: p.position || emp?.position || "",
      phone: emp?.phone || "",
    };
  });

  // Filter
  const filteredProbation = enrichedProbation.filter(
    (p) =>
      p.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredProbation.length / perPage);
  const paginatedItems = filteredProbation.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status: Probation["status"]) => {
    const colors: Record<string, string> = {
      "In Progress": "bg-yellow-100 text-yellow-700",
      Passed: "bg-green-100 text-green-700",
      Failed: "bg-red-100 text-red-700",
      Extended: "bg-blue-100 text-blue-700",
    };
    const labels: Record<string, string> = {
      "In Progress": "ทดลองงาน",
      Passed: "ผ่านทดลองงาน",
      Failed: "ไม่ผ่าน",
      Extended: "ขยายเวลา",
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${colors[status] || "bg-gray-100 text-gray-700"}`}>
        {labels[status] || status}
      </span>
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedItems.map((p) => p.id));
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
      startDate: new Date().toISOString().split("T")[0],
      endDate: "",
      status: "In Progress",
      notes: "",
    });
    setDialogMode("add");
  };

  const openEditDialog = (item: Probation) => {
    setSelectedProbation(item);
    setFormData({
      employeeId: item.employeeId,
      startDate: item.startDate,
      endDate: item.endDate,
      status: item.status,
      notes: item.notes || "",
    });
    setDialogMode("edit");
  };

  const openViewDialog = (item: Probation) => {
    setSelectedProbation(item);
    setDialogMode("view");
  };

  const handleSave = () => {
    if (!formData.employeeId || !formData.startDate || !formData.endDate) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    if (dialogMode === "add") {
      const emp = employees.find(e => e.id === formData.employeeId);
      addProbation({
        employeeId: formData.employeeId,
        employeeName: emp?.nameTh || emp?.name || "",
        department: emp?.department || "",
        position: emp?.position || "",
        startDate: formData.startDate,
        endDate: formData.endDate,
        evaluationDate: formData.endDate,
        status: formData.status,
        notes: formData.notes,
      });
    } else if (dialogMode === "edit" && selectedProbation) {
      updateProbation(selectedProbation.id, {
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
        notes: formData.notes,
      });
    }

    setDialogMode(null);
    setSelectedProbation(null);
  };

  const handlePassProbation = (item: Probation) => {
    updateProbation(item.id, { status: "Passed" });
    toast.success("อัปเดตสถานะเป็นผ่านทดลองงานเรียบร้อย");
  };

  const handleDelete = () => {
    if (probationToDelete) {
      deleteProbation(probationToDelete.id);
      setDeleteDialogOpen(false);
      setProbationToDelete(null);
    }
  };

  // Available employees for adding (not already in probation)
  const availableEmployees = employees.filter(
    (emp) =>
      emp.status === "Active" &&
      !probations.find((p) => p.employeeId === emp.id && p.status === "In Progress")
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Users className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            การจัดการพนักงาน{" "}
            <span className="text-gray-400 mx-2">/</span> การจัดการพนักงานทดลองงาน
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
                เพิ่มพนักงานทดลองงาน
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
                  <th className="px-4 py-3 w-[20%]">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-3 w-[15%]">แผนก</th>
                  <th className="px-4 py-3 w-[15%]">ตำแหน่ง</th>
                  <th className="px-4 py-3 w-[12%]">วันที่เริ่ม</th>
                  <th className="px-4 py-3 w-[12%]">วันที่สิ้นสุด</th>
                  <th className="px-4 py-3 w-[10%] text-center">สถานะ</th>
                  <th className="px-4 py-3 w-[11%] text-center">ดำเนินการ</th>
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
                    <td className="px-4 py-3 text-gray-600">{item.endDate}</td>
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

                        {item.status === "In Progress" && (
                          <>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8 rounded-full border-green-200 text-green-600 hover:bg-green-50"
                                    onClick={() => handlePassProbation(item)}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>ผ่านทดลองงาน</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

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
                          </>
                        )}

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                                onClick={() => {
                                  setProbationToDelete(item);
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
                    <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">ไม่พบข้อมูลพนักงานทดลองงาน</p>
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
              <span className="text-gray-400">({filteredProbation.length} รายการ)</span>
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
              {dialogMode === "add"
                ? "เพิ่มพนักงานทดลองงาน"
                : "แก้ไขข้อมูลทดลองงาน"}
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
                <Label>วันที่เริ่มทดลองงาน</Label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>วันที่สิ้นสุดทดลองงาน</Label>
                <Input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>สถานะ</Label>
              <Select
                value={formData.status}
                onValueChange={(v) =>
                  setFormData({ ...formData, status: v as Probation["status"] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Probation">ทดลองงาน</SelectItem>
                  <SelectItem value="Passed">ผ่านทดลองงาน</SelectItem>
                  <SelectItem value="Failed">ไม่ผ่าน</SelectItem>
                  <SelectItem value="Extended">ขยายเวลา</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>หมายเหตุ</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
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
            <DialogTitle>รายละเอียดการทดลองงาน</DialogTitle>
          </DialogHeader>
          {selectedProbation && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">พนักงาน:</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {enrichedProbation.find((p) => p.id === selectedProbation.id)
                      ?.employeeName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">แผนก:</span>
                  <span className="ml-2 text-gray-800">
                    {enrichedProbation.find((p) => p.id === selectedProbation.id)
                      ?.department || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">วันที่เริ่ม:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedProbation.startDate}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">วันที่สิ้นสุด:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedProbation.endDate}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">สถานะ:</span>
                  <span className="ml-2">
                    {getStatusBadge(selectedProbation.status)}
                  </span>
                </div>
                {selectedProbation.notes && (
                  <div className="col-span-2">
                    <span className="text-gray-500">หมายเหตุ:</span>
                    <span className="ml-2 text-gray-800">
                      {selectedProbation.notes}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ปิด
            </Button>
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
              คุณต้องการลบข้อมูลทดลองงานนี้หรือไม่?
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
