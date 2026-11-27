import { useState, useEffect, useMemo } from "react";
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
  Bell,
  Clock,
  Send,
  AlertCircle,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, Probation } from "@/contexts/DataContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

type DialogMode = "add" | "edit" | "view" | null;

export default function ProbationManagement() {
  const { t } = useTranslation();
  const { probations, employees, addProbation, updateProbation, deleteProbation } =
    useData();
  const [searchTerm, setSearchTerm] = useState("");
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

  // Filter and sort
  const filteredProbation = enrichedProbation
    .filter(
      (p) =>
        p.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.department.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => b.id - a.id); // Sort by id descending (newest first)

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
      "In Progress": t('probation.status.inProgress'),
      Passed: t('probation.status.passed'),
      Failed: t('probation.status.failed'),
      Extended: t('probation.status.extended'),
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${colors[status] || "bg-muted text-foreground"}`}>
        {labels[status] || status}
      </span>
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
    updateProbation(item.id, { 
      status: "Passed",
      evaluationDate: new Date().toISOString().split("T")[0]
    });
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

  // Auto-trigger: Probations ending soon
  const probationsEndingSoon = useMemo(() => {
    return enrichedProbation.filter(p => {
      if (p.status !== 'In Progress') return false;
      const endDate = new Date(p.endDate);
      const today = new Date();
      const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 15 && daysLeft > 0;
    });
  }, [enrichedProbation]);

  // Auto-send evaluation forms
  useEffect(() => {
    const checkAndSendEvaluations = async () => {
      for (const probation of probationsEndingSoon) {
        // Check if evaluation already sent (in real app, check database)
        const evaluationSent = localStorage.getItem(`eval_sent_${probation.id}`);
        if (!evaluationSent) {
          // Auto-send evaluation form to manager
          toast.info(`ส่งแบบประเมินให้หัวหน้า: ${probation.employeeName} (อีก ${Math.ceil((new Date(probation.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} วัน)`);
          localStorage.setItem(`eval_sent_${probation.id}`, 'true');
          
          // In production: Send email/notification to manager
          // await sendEvaluationForm(probation);
        }
      }
    };

    if (probationsEndingSoon.length > 0) {
      checkAndSendEvaluations();
    }
  }, [probationsEndingSoon]);

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Users className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('probation.breadcrumb')}
          </h1>
          {probationsEndingSoon.length > 0 && (
            <span className="px-3 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full">
              {probationsEndingSoon.length} คน ใกล้ครบโปรฯ
            </span>
          )}
        </div>

        {/* Auto-trigger Alert */}
        {probationsEndingSoon.length > 0 && (
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Bell className="h-5 w-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-orange-600" />
                  Auto-trigger: ส่งแบบประเมินอัตโนมัติ
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  ระบบจะส่งแบบประเมินให้หัวหน้าอัตโนมัติสำหรับพนักงานที่ใกล้ครบโปรฯ ({probationsEndingSoon.length} คน)
                </p>
                <div className="flex flex-wrap gap-2">
                  {probationsEndingSoon.slice(0, 5).map((p) => {
                    const daysLeft = Math.ceil((new Date(p.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div
                        key={p.id}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-orange-200 text-sm"
                      >
                        <span className="font-medium text-foreground">{p.employeeName}</span>
                        <span className="text-orange-600">อีก {daysLeft} วัน</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs text-blue-600 hover:bg-blue-50"
                          onClick={() => {
                            toast.success(`ส่งแบบประเมินให้หัวหน้า: ${p.employeeName}`);
                          }}
                        >
                          <Send className="h-3 w-3 mr-1" />
                          ส่งทันที
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <Input
                placeholder={t('probation.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
                onClick={openAddDialog}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('probation.addButton')}
              </Button>

              <div className="flex-1"></div>

              <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                {t('probation.downloadButton')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100 text-sm">
                  <th className="px-4 py-3 w-[5%]">#</th>
                  <th className="px-4 py-3 w-[20%]">{t('probation.table.name')}</th>
                  <th className="px-4 py-3 w-[15%]">{t('probation.table.department')}</th>
                  <th className="px-4 py-3 w-[15%]">{t('probation.table.position')}</th>
                  <th className="px-4 py-3 w-[12%]">{t('probation.table.startDate')}</th>
                  <th className="px-4 py-3 w-[12%]">{t('probation.table.endDate')}</th>
                  <th className="px-4 py-3 w-[10%] text-center">{t('probation.table.status')}</th>
                  <th className="px-4 py-3 w-[11%] text-center">{t('probation.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {paginatedItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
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
                    <td className="px-4 py-3 text-muted-foreground">{item.endDate}</td>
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
                            <TooltipContent>{t('probation.actions.view')}</TooltipContent>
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
                                <TooltipContent>{t('probation.actions.pass')}</TooltipContent>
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
                                <TooltipContent>{t('probation.actions.edit')}</TooltipContent>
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
                            <TooltipContent>{t('probation.actions.delete')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('probation.emptyState')}</p>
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
              <span>{t('probation.pagination.rowsPerPage')}</span>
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
              <span className="text-muted-foreground/70">({filteredProbation.length} {t('probation.pagination.items')})</span>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add"
                ? t('probation.dialog.addTitle')
                : t('probation.dialog.editTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {dialogMode === "add" && (
              <div className="space-y-2">
                <Label>{t('probation.dialog.employeeLabel')}</Label>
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
                <Label>{t('probation.dialog.startDateLabel')}</Label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>{t('probation.dialog.endDateLabel')}</Label>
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
              <Label>{t('probation.dialog.statusLabel')}</Label>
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
                  <SelectItem value="In Progress">{t('probation.status.inProgress')}</SelectItem>
                  <SelectItem value="Passed">{t('probation.status.passed')}</SelectItem>
                  <SelectItem value="Failed">{t('probation.status.failed')}</SelectItem>
                  <SelectItem value="Extended">{t('probation.status.extended')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('probation.dialog.notesLabel')}</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button
              className="bg-[#C2410C] hover:bg-[#9A3412]"
              onClick={handleSave}
            >
              {dialogMode === "add" ? t('employees.dialog.actions.save') : t('employees.dialog.actions.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('probation.dialog.viewTitle')}</DialogTitle>
          </DialogHeader>
          {selectedProbation && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">พนักงาน:</span>
                  <span className="ml-2 font-medium text-foreground">
                    {enrichedProbation.find((p) => p.id === selectedProbation.id)
                      ?.employeeName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('probation.dialog.departmentLabel')}:</span>
                  <span className="ml-2 text-foreground">
                    {enrichedProbation.find((p) => p.id === selectedProbation.id)
                      ?.department || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('probation.dialog.startDateValue')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedProbation.startDate}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('probation.dialog.endDateValue')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedProbation.endDate}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('probation.dialog.statusValue')}:</span>
                  <span className="ml-2">
                    {getStatusBadge(selectedProbation.status)}
                  </span>
                </div>
                {selectedProbation.notes && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">{t('probation.dialog.notesValue')}:</span>
                    <span className="ml-2 text-foreground">
                      {selectedProbation.notes}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              {t('probation.dialog.deleteTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('probation.dialog.deleteDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('employees.dialog.actions.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              {t('probation.actions.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
