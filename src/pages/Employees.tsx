import { useState } from "react";
import {
  Search,
  Plus,
  Download,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Users,
  LogOut,
  X,
  ArrowRightLeft,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  Building2,
  Briefcase,
  CalendarDays,
  Wallet,
  UserRound,
  History,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi, departmentApi, positionApi, Employee } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import api from "@/services/api";

type DialogMode = "add" | "edit" | "view" | null;

export default function Employees() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: employees = [], isLoading: isEmployeesLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: userApi.getAll
  });

  const { data: departments = [], isLoading: isDepartmentsLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll
  });

  const { data: positions = [], isLoading: isPositionsLoading } = useQuery({
    queryKey: ['positions'],
    queryFn: positionApi.getAll
  });

  const createMutation = useMutation({
    mutationFn: userApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success(t('employees.addSuccess'));
    },
    onError: () => toast.error(t('employees.addError'))
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => userApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success(t('employees.updateSuccess'));
    },
    onError: () => toast.error(t('employees.updateError'))
  });

  const deleteMutation = useMutation({
    mutationFn: userApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success(t('employees.deleteSuccess'));
    },
    onError: () => toast.error(t('employees.deleteError'))
  });

  const addEmployee = (data: any) => createMutation.mutate(data);
  const updateEmployee = (id: number, data: any) => updateMutation.mutate({ id, data });
  const deleteEmployee = (id: number) => deleteMutation.mutate(id);

  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [profileEmployee, setProfileEmployee] = useState<Employee | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);


  // Form state
  const [formData, setFormData] = useState({
    employeeCode: "",
    name: "",
    nameTh: "",
    email: "",
    phone: "",
    departmentId: 0,
    positionId: 0,
    salary: 0,
    status: "Active" as Employee["status"],
    joinDate: new Date().toISOString().split("T")[0],
    // ข้อมูลภาษี
    citizenId: "",
    taxSpouse: false,
    taxChildren: 0,
    taxParents: 0,
    lifeInsurance: 0,
    healthInsurance: 0,
    mortgageInterest: 0,
  });


  const filteredEmployees = employees
    .filter(
      (employee) =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.nameTh.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.employeeCode.includes(searchTerm) ||
        employee.phone.includes(searchTerm)
    )
    .sort((a, b) => a.id - b.id); // Sort by id for stable ordering

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredEmployees.length / perPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  // Removed openAddDialog as per new workflow (Invite Only)

  const openEditDialog = (employee: Employee) => {
    console.log("Opening edit dialog for:", employee);
    setSelectedEmployee(employee);
    setFormData({
      employeeCode: employee.employeeCode,
      name: employee.name,
      nameTh: employee.nameTh || "",
      email: employee.email || "",
      phone: employee.phone || "",
      departmentId: employee.departmentId || 0,
      positionId: employee.positionId || 0,
      salary: employee.salary || 0,
      status: employee.status || "Active",
      joinDate: employee.joinDate || new Date().toISOString().split("T")[0],
      citizenId: employee.citizenId || "",
      taxSpouse: employee.taxSpouse ?? false,
      taxChildren: employee.taxChildren ?? 0,
      taxParents: employee.taxParents ?? 0,
      lifeInsurance: employee.lifeInsurance ?? 0,
      healthInsurance: employee.healthInsurance ?? 0,
      mortgageInterest: employee.mortgageInterest ?? 0,
    });
    setDialogMode("edit");
  };

  const openViewDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setDialogMode("view");
  };

  const handleSave = () => {
    if (!formData.name || !formData.nameTh || !formData.email) {
      toast.error(t('employees.fillAllFields'));
      return;
    }

    const dept = departments.find((d) => d.id === formData.departmentId);
    const pos = positions.find((p) => p.id === formData.positionId);

    // Split names
    const [firstName, ...lastNameParts] = formData.name.trim().split(' ');
    const lastName = lastNameParts.join(' ');

    const [firstNameTh, ...lastNameThParts] = formData.nameTh.trim().split(' ');
    const lastNameTh = lastNameThParts.join(' ');

    const payload = {
      employeeId: formData.employeeCode,
      firstName,
      lastName: lastName || "",
      firstNameTh,
      lastNameTh: lastNameTh || "",
      email: formData.email,
      phone: formData.phone,
      departmentId: formData.departmentId,
      department: dept?.name || "",
      positionId: formData.positionId,
      position: pos?.name || "",
      baseSalary: formData.salary,
      role: "EMPLOYEE",   // Default
      startDate: formData.joinDate,
      status: formData.status,
      // ข้อมูลภาษี (ภ.ง.ด.1)
      citizenId: formData.citizenId || undefined,
      taxSpouse: formData.taxSpouse,
      taxChildren: formData.taxChildren,
      taxParents: formData.taxParents,
      lifeInsurance: formData.lifeInsurance,
      healthInsurance: formData.healthInsurance,
      mortgageInterest: formData.mortgageInterest,
    };

    if (dialogMode === "add") {
      addEmployee({ ...payload, password: 'password123' }); // Default password for new users
    } else if (dialogMode === "edit" && selectedEmployee) {
      updateEmployee(selectedEmployee.id, payload);
    }

    setDialogMode(null);
    setSelectedEmployee(null);
  };

  const handleDelete = () => {
    if (employeeToDelete) {
      deleteEmployee(employeeToDelete.id);
      setDeleteDialogOpen(false);
      setEmployeeToDelete(null);
    }
  };

  const openDeleteDialog = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };


  const getStatusBadge = (status: Employee["status"]) => {
    switch (status) {
      case "Active":
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">{t('employees.status.active')}</span>;
      case "Probation":
        return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded">{t('employees.status.probation')}</span>;
      case "Resigned":
        return <span className="px-2 py-1 text-xs font-medium bg-muted text-foreground rounded">{t('employees.status.resigned')}</span>;
      case "On Leave":
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">{t('employees.status.onLeave')}</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            {t('menu.employeeInfo')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">ค้นหา แก้ไข และจัดการข้อมูลพนักงาน</p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[700px] flex flex-col">
          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <Input
                placeholder={t('employees.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1" />

              <div className="flex gap-2">
                <Button className="bg-primary hover:bg-primary/90 text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                  <Download className="h-4 w-4 mr-2" />
                  {t('employees.download')}
                </Button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-border">
                  <th className="px-4 py-3 text-center w-16">{t('employees.table.order')}</th>
                  <th className="px-4 py-3 w-28">{t('employees.table.code')}</th>
                  <th className="px-4 py-3">{t('employees.table.nameTh')}</th>
                  <th className="px-4 py-3">{t('employees.table.nameEn')}</th>
                  <th className="px-4 py-3">{t('employees.table.department')}</th>
                  <th className="px-4 py-3">{t('employees.table.position')}</th>
                  <th className="px-4 py-3 text-center w-28">{t('employees.table.status')}</th>
                  <th className="px-4 py-3 text-center w-36">{t('employees.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {paginatedEmployees.map((employee, index) => (
                  <tr
                    key={employee.id}
                    onClick={() => setProfileEmployee(employee)}
                    className="cursor-pointer hover:bg-muted/50 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-center text-muted-foreground">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-sm">
                      {employee.employeeCode}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {employee.nameTh}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{employee.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {employee.department}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {employee.position}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(employee.status)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                aria-label={t('dashboard.viewDetails')}
                                className="h-10 w-10 rounded-full border-primary/20 text-primary hover:bg-primary/5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setProfileEmployee(employee);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('dashboard.viewDetails')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                aria-label={t('employees.dialog.actions.edit')}
                                className="h-10 w-10 rounded-full border-primary/20 text-primary hover:bg-primary/5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditDialog(employee);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('employees.dialog.actions.edit')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                aria-label={t('delete')}
                                className="h-10 w-10 rounded-full border-red-200 text-red-500 hover:bg-red-50"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDeleteDialog(employee);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('delete')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-border flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{t('employees.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-muted-foreground/70">
                {t('employees.totalItems', { count: filteredEmployees.length })}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground/70 hover:text-primary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(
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
                className="h-8 w-8 text-primary hover:bg-primary/5"
                disabled={currentPage === totalPages}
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
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? t('employees.dialog.addTitle') : t('employees.dialog.editTitle')}
            </DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="personal">{t('employees.form.tabs.personal')}</TabsTrigger>
              <TabsTrigger value="employment">{t('employees.form.tabs.employment')}</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.form.code')}</Label>
                  <Input
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.form.phone')}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08X-XXX-XXXX"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">{t('employees.form.nameEn')}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="First Last"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">{t('employees.form.nameTh')}</Label>
                <Input
                  value={formData.nameTh}
                  onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
                  placeholder="ชื่อ นามสกุล"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">{t('employees.form.email')}</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@company.com"
                  className="mt-1"
                />
              </div>
            </TabsContent>

            <TabsContent value="employment" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.form.joinDate')}</Label>
                  <Input
                    type="date"
                    value={formData.joinDate}
                    onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.table.status')}</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData({ ...formData, status: v as Employee["status"] })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">{t('employees.status.active')}</SelectItem>
                      <SelectItem value="Probation">{t('employees.status.probation')}</SelectItem>
                      <SelectItem value="On Leave">{t('employees.status.onLeave')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.form.department')}</Label>
                  <Select
                    value={formData.departmentId ? String(formData.departmentId) : undefined}
                    onValueChange={(v) => setFormData({ ...formData, departmentId: parseInt(v) })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t('employees.form.selectDepartment')} />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>{d.nameTh || d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">{t('employees.form.position')}</Label>
                  <Select
                    value={formData.positionId ? String(formData.positionId) : undefined}
                    onValueChange={(v) => setFormData({ ...formData, positionId: parseInt(v) })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t('employees.form.selectPosition')} />
                    </SelectTrigger>
                    <SelectContent>
                      {positions
                        .filter((p) => !formData.departmentId || p.departmentId === formData.departmentId)
                        .map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>{p.nameTh || p.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground">{t('employees.form.salary')}</Label>
                <Input
                  type="number"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) })}
                  className="mt-1"
                />
              </div>

              <div className="mt-4 rounded-lg border border-border p-4">
                <p className="mb-3 text-sm font-semibold text-foreground">ข้อมูลภาษี (ภ.ง.ด.1)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-sm text-muted-foreground">เลขประจำตัวประชาชน</Label>
                    <Input
                      value={formData.citizenId}
                      onChange={(e) => setFormData({ ...formData, citizenId: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                      placeholder="1234567890123"
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={formData.taxSpouse}
                        onChange={(e) => setFormData({ ...formData, taxSpouse: e.target.checked })}
                      />
                      คู่สมรสไม่มีรายได้ (ลดหย่อน 60,000)
                    </label>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">จำนวนบุตร (คน)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={formData.taxChildren}
                      onChange={(e) => setFormData({ ...formData, taxChildren: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">จำนวนบิดามารดา (ไม่เกิน 4)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={4}
                      value={formData.taxParents}
                      onChange={(e) => setFormData({ ...formData, taxParents: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">เบี้ยประกันชีวิต/ปี</Label>
                    <Input
                      type="number"
                      min={0}
                      value={formData.lifeInsurance}
                      onChange={(e) => setFormData({ ...formData, lifeInsurance: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">เบี้ยประกันสุขภาพ/ปี</Label>
                    <Input
                      type="number"
                      min={0}
                      value={formData.healthInsurance}
                      onChange={(e) => setFormData({ ...formData, healthInsurance: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">ดอกเบี้ยกู้บ้าน/ปี</Label>
                    <Input
                      type="number"
                      min={0}
                      value={formData.mortgageInterest}
                      onChange={(e) => setFormData({ ...formData, mortgageInterest: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={handleSave}
            >
              {dialogMode === "add" ? t('employees.addEmployee') : t('employees.dialog.saveEdit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('employees.dialog.viewTitle')}</DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {selectedEmployee.nameTh}
                  </h3>
                  <p className="text-sm text-muted-foreground">{selectedEmployee.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t('employees.form.code')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedEmployee.employeeCode}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.table.status')}:</span>
                  <span className="ml-2">{getStatusBadge(selectedEmployee.status)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.department')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedEmployee.department}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.position')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedEmployee.position}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.email')}:</span>
                  <span className="ml-2 text-foreground">{selectedEmployee.email}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.phone')}:</span>
                  <span className="ml-2 text-foreground">{selectedEmployee.phone}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.joinDate')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedEmployee.joinDate}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('employees.form.salary')}:</span>
                  <span className="ml-2 text-foreground">
                    {selectedEmployee.salary.toLocaleString()} บาท
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.close')}
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={() => selectedEmployee && openEditDialog(selectedEmployee)}
            >
              <Edit className="h-4 w-4 mr-2" />
              {t('employees.dialog.actions.edit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>




      {/* Delete Alert Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('employees.dialog.deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {employeeToDelete && (
                <div>
                  คุณต้องการลบ "{employeeToDelete.nameTh || employeeToDelete.name}" หรือไม่?<br />
                  การดำเนินการนี้ไม่สามารถย้อนกลับได้
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
              {t('employees.dialog.actions.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              {t('employees.dialog.actions.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Employee 360 side panel */}
      <Sheet open={!!profileEmployee} onOpenChange={(open) => !open && setProfileEmployee(null)}>
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-[440px]">
          {profileEmployee && (
            <>
              <SheetHeader className="border-b border-border p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                      {(profileEmployee.nameTh || profileEmployee.name)
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <SheetTitle className="truncate text-lg">
                      {profileEmployee.nameTh || profileEmployee.name}
                    </SheetTitle>
                    <SheetDescription className="mt-0.5 truncate">
                      {profileEmployee.employeeCode}
                      {profileEmployee.position ? ` · ${profileEmployee.position}` : ""}
                    </SheetDescription>
                  </div>
                  <Badge variant={profileEmployee.status === "Active" ? "success" : "warning"}>
                    {profileEmployee.status === "Active"
                      ? "ใช้งาน"
                      : profileEmployee.status === "Probation"
                        ? "ทดลองงาน"
                        : profileEmployee.status}
                  </Badge>
                </div>
              </SheetHeader>

              <Tabs defaultValue="overview" className="p-5">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
                  <TabsTrigger value="employment">การจ้างงาน</TabsTrigger>
                  <TabsTrigger value="contact">ติดต่อ</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: Building2, label: "แผนก", value: profileEmployee.department || "-" },
                      { icon: Briefcase, label: "ตำแหน่ง", value: profileEmployee.position || "-" },
                      {
                        icon: CalendarDays,
                        label: "วันเริ่มงาน",
                        value: profileEmployee.joinDate
                          ? new Date(profileEmployee.joinDate).toLocaleDateString("th-TH", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-",
                      },
                      { icon: UserRound, label: "สถานะ", value: profileEmployee.status === "Active" ? "ใช้งาน" : profileEmployee.status === "Probation" ? "ทดลองงาน" : profileEmployee.status },
                    ].map((item) => (
                      <div key={item.label} className="rounded-lg border border-border bg-muted/30 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <item.icon className="h-3.5 w-3.5" />
                          {item.label}
                        </div>
                        <p className="mt-1 truncate text-[13px] font-medium text-foreground">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
                      <History className="h-3.5 w-3.5" />
                      เส้นทางการทำงาน
                    </div>
                    <div className="mt-3 space-y-3">
                      <div className="flex gap-3">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <div>
                          <p className="text-[13px] font-medium">เริ่มงาน</p>
                          <p className="text-[12px] text-muted-foreground">
                            {profileEmployee.joinDate
                              ? new Date(profileEmployee.joinDate).toLocaleDateString("th-TH")
                              : "ยังไม่มีข้อมูล"}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-border" />
                        <div>
                          <p className="text-[13px] font-medium">สถานะปัจจุบัน</p>
                          <p className="text-[12px] text-muted-foreground">{profileEmployee.status}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="employment" className="mt-5 space-y-3">
                  {[
                    { icon: Wallet, label: "เงินเดือน", value: `${(profileEmployee.salary || 0).toLocaleString()} บาท` },
                    {
                      icon: CalendarDays,
                      label: "วันเริ่มงาน",
                      value: profileEmployee.joinDate
                        ? new Date(profileEmployee.joinDate).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "-",
                    },
                    { icon: Briefcase, label: "ตำแหน่ง", value: profileEmployee.position || "-" },
                    { icon: Building2, label: "แผนก", value: profileEmployee.department || "-" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 rounded-lg border border-border p-3.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] text-muted-foreground">{item.label}</p>
                        <p className="truncate text-[13px] font-medium text-foreground">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="contact" className="mt-5 space-y-3">
                  <div className="flex items-center gap-3 rounded-lg border border-border p-3.5">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-[11.5px] text-muted-foreground">อีเมล</p>
                      <p className="truncate text-[13px] font-medium">{profileEmployee.email || "-"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-border p-3.5">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-[11.5px] text-muted-foreground">โทรศัพท์</p>
                      <p className="truncate text-[13px] font-medium">{profileEmployee.phone || "-"}</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-2 border-t border-border p-5">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    const target = profileEmployee;
                    setProfileEmployee(null);
                    openEditDialog(target);
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  แก้ไขข้อมูล
                </Button>
                <Button asChild className="flex-1">
                  <Link to="/attendance/daily">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    ดูการลงเวลา
                  </Link>
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

    </div>
  );
}
