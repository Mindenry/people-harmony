import { useState } from "react";
import { Button } from "@/components/ui/button";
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
  CheckCircle,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, Resignation } from "@/contexts/DataContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

type DialogMode = "add" | "edit" | "view" | null;

export default function ResignationManagement() {
  const { t } = useTranslation();
  const { resignations, employees, addResignation, updateResignation, deleteResignation } =
    useData();
  const [searchTerm, setSearchTerm] = useState("");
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

  // Filter and sort
  const filteredItems = enrichedResignation
    .filter(
      (r) =>
        r.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.department.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => b.id - a.id); // Sort by id descending (newest first)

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
      Pending: t('resignation.status.pending'),
      Approved: t('resignation.status.approved'),
      Rejected: t('resignation.status.rejected'),
      Completed: t('resignation.status.completed'),
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${colors[status]}`}>
        {labels[status]}
      </span>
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
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UserMinus className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[24px] font-semibold text-foreground">
            {t('resignation.breadcrumb')}
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <Input
                placeholder={t('resignation.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                className="bg-primary hover:bg-primary/90 text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                onClick={openAddDialog}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('resignation.addButton')}
              </Button>

              <div className="flex-1"></div>

              <Button className="bg-primary hover:bg-primary/90 text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                {t('resignation.downloadButton')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-border text-sm">
                  <th className="px-4 py-3 w-[5%]">#</th>
                  <th className="px-4 py-3 w-[18%]">{t('resignation.table.name')}</th>
                  <th className="px-4 py-3 w-[12%]">{t('resignation.table.department')}</th>
                  <th className="px-4 py-3 w-[12%]">{t('resignation.table.position')}</th>
                  <th className="px-4 py-3 w-[10%]">{t('resignation.table.startDate')}</th>
                  <th className="px-4 py-3 w-[10%]">{t('resignation.table.submitDate')}</th>
                  <th className="px-4 py-3 w-[10%]">{t('resignation.table.lastWorkingDay')}</th>
                  <th className="px-4 py-3 w-[10%] text-center">{t('resignation.table.status')}</th>
                  <th className="px-4 py-3 w-[13%] text-center">{t('resignation.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {paginatedItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-primary/5 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-muted-foreground">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {item.employeeName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{item.department}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.position}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.startDate}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.submitDate}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.lastWorkingDay}</td>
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
                                className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40"
                                onClick={() => openViewDialog(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('resignation.actions.view')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        {item.status === "Pending" && (
                          <>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8 rounded-full border-green-200 text-green-600 hover:bg-green-50"
                                    onClick={() => handleApprove(item)}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('resignation.actions.approve')}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5"
                                    onClick={() => openEditDialog(item)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('resignation.actions.edit')}</TooltipContent>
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
                                  setItemToDelete(item);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('resignation.actions.delete')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <UserMinus className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('resignation.emptyState')}</p>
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
              <span>{t('resignation.pagination.rowsPerPage')}</span>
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
              <span className="text-muted-foreground/70">({filteredItems.length} {t('resignation.pagination.items')})</span>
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
                      ? "bg-primary hover:bg-primary/90 text-white"
                      : "text-muted-foreground hover:bg-primary/5"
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
                className="h-8 w-8 text-primary"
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
              {dialogMode === "add" ? t('resignation.dialog.addTitle') : t('resignation.dialog.editTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {dialogMode === "add" && (
              <div className="space-y-2">
                <Label>{t('resignation.dialog.employeeLabel')}</Label>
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
                <Label>{t('resignation.dialog.submitDateLabel')}</Label>
                <Input
                  type="date"
                  value={formData.submitDate}
                  onChange={(e) =>
                    setFormData({ ...formData, submitDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>{t('resignation.dialog.lastWorkingDayLabel')}</Label>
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
              <Label>{t('resignation.dialog.statusLabel')}</Label>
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
                  <SelectItem value="Pending">{t('resignation.status.pending')}</SelectItem>
                  <SelectItem value="Approved">{t('resignation.status.approved')}</SelectItem>
                  <SelectItem value="Rejected">{t('resignation.status.rejected')}</SelectItem>
                  <SelectItem value="Completed">{t('resignation.status.completed')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('resignation.dialog.reasonLabel')}</Label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder={t('resignation.dialog.reasonPlaceholder')}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={handleSave}
            >
              {dialogMode === "add" ? t('resignation.dialog.addButton') : t('resignation.dialog.saveButton')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('resignation.dialog.viewTitle')}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t('resignation.dialog.employeeLabel')}:</span>
                  <span className="ml-2 font-medium text-foreground">
                    {enrichedResignation.find((r) => r.id === selectedItem.id)
                      ?.employeeName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('resignation.dialog.departmentLabel')}:</span>
                  <span className="ml-2 text-foreground">
                    {enrichedResignation.find((r) => r.id === selectedItem.id)
                      ?.department || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('resignation.dialog.submitDateValue')}:</span>
                  <span className="ml-2 text-foreground">{selectedItem.submitDate}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('resignation.dialog.lastWorkingDayValue')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedItem.lastWorkingDay}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('resignation.dialog.statusValue')}:</span>
                  <span className="ml-2">{getStatusBadge(selectedItem.status)}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">{t('resignation.dialog.reasonValue')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedItem.reason || "-"}
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.close')}
            </Button>
            {selectedItem?.status === "Pending" && (
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  handleApprove(selectedItem);
                  setDialogMode(null);
                }}
              >
                {t('resignation.actions.approve')}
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
              {t('resignation.dialog.deleteTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('resignation.dialog.deleteDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              {t('resignation.actions.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
