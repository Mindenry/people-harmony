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
import { Button } from "@/components/ui/button";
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
import { Checkbox } from "@/components/ui/checkbox";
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
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  // Invite Dialog State
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);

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
  });

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.nameTh.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employeeCode.includes(searchTerm) ||
      employee.phone.includes(searchTerm)
  );

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredEmployees.length / perPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const toggleSelectAll = () => {
    if (selectedEmployees.length === paginatedEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(paginatedEmployees.map((e) => e.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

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
      status: formData.status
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

  const handleInvite = async () => {
    if (!inviteEmail) {
      toast.error('กรุณากรอกอีเมล');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      toast.error('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }

    setInviteLoading(true);
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('tako_token');
      if (!token) {
        toast.error('กรุณาเข้าสู่ระบบก่อน');
        setInviteLoading(false);
        return;
      }

      console.log('Sending invite request to:', '/auth/invite');
      console.log('Email:', inviteEmail.trim());
      console.log('Token exists:', !!token);

      const response = await api.post('/auth/invite', { email: inviteEmail.trim() });
      console.log('Invite response:', response.data);
      
      if (response.data.success) {
        toast.success(`ส่งคำเชิญไปยัง ${inviteEmail} เรียบร้อยแล้ว`);
        setInviteDialogOpen(false);
        setInviteEmail("");
        queryClient.invalidateQueries({ queryKey: ['employees'] });
      } else {
        toast.error(response.data.message || 'เกิดข้อผิดพลาดในการส่งคำเชิญ');
      }
    } catch (error: any) {
      console.error('Invite error:', error);
      console.error('Error response:', error.response);
      
      if (error.response?.status === 404) {
        toast.error('ไม่พบ API endpoint กรุณาตรวจสอบว่า backend server ทำงานอยู่');
      } else if (error.response?.status === 401) {
        toast.error('กรุณาเข้าสู่ระบบใหม่');
      } else if (error.response?.status === 403) {
        toast.error('คุณไม่มีสิทธิ์ในการเชิญสมาชิก');
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'เกิดข้อผิดพลาดในการส่งคำเชิญ';
        toast.error(errorMessage);
      }
    } finally {
      setInviteLoading(false);
    }
  };

  const getStatusBadge = (status: Employee["status"]) => {
    switch (status) {
      case "Active":
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">{t('employees.status.active')}</span>;
      case "Probation":
        return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded">{t('employees.status.probation')}</span>;
      case "Resigned":
        return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">{t('employees.status.resigned')}</span>;
      case "On Leave":
        return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">{t('employees.status.onLeave')}</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Users className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('employees.title')} <span className="text-gray-400 mx-2">/</span>{" "}
            {t('employees.subtitle')}
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[700px] flex flex-col">
          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t('employees.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => setInviteDialogOpen(true)}
                className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('employees.inviteMember')}
              </Button>



              <div className="flex-1"></div>

              <Button className="bg-[#A0522D] hover:bg-[#8B4513] text-white h-10 px-6 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                {t('employees.download')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="w-14 px-4 py-3 text-center">
                    <Checkbox
                      className="border-gray-400 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                      checked={
                        selectedEmployees.length === paginatedEmployees.length &&
                        paginatedEmployees.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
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
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-center">
                      <Checkbox
                        className="border-gray-300 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                        checked={selectedEmployees.includes(employee.id)}
                        onCheckedChange={() => toggleSelect(employee.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono text-sm">
                      {employee.employeeCode}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {employee.nameTh}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{employee.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {employee.department}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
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
                                className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openViewDialog(employee);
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
                                className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50"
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
                                className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50"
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
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{t('employees.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                <SelectTrigger className="w-[70px] h-8 border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-gray-400">
                {t('employees.totalItems', { count: filteredEmployees.length })}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-orange-600"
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
                className="h-8 w-8 text-orange-600 hover:bg-orange-50"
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
                  <Label className="text-sm text-gray-600">{t('employees.form.code')}</Label>
                  <Input
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">{t('employees.form.phone')}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08X-XXX-XXXX"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm text-gray-600">{t('employees.form.nameEn')}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="First Last"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm text-gray-600">{t('employees.form.nameTh')}</Label>
                <Input
                  value={formData.nameTh}
                  onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
                  placeholder="ชื่อ นามสกุล"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm text-gray-600">{t('employees.form.email')}</Label>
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
                  <Label className="text-sm text-gray-600">{t('employees.form.joinDate')}</Label>
                  <Input
                    type="date"
                    value={formData.joinDate}
                    onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">{t('employees.table.status')}</Label>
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
                  <Label className="text-sm text-gray-600">{t('employees.form.department')}</Label>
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
                  <Label className="text-sm text-gray-600">{t('employees.form.position')}</Label>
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
                <Label className="text-sm text-gray-600">{t('employees.form.salary')}</Label>
                <Input
                  type="number"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) })}
                  className="mt-1"
                />
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button
              className="bg-[#D97706] hover:bg-[#B45309]"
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
                <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center">
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {selectedEmployee.nameTh}
                  </h3>
                  <p className="text-sm text-gray-500">{selectedEmployee.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">{t('employees.form.code')}:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedEmployee.employeeCode}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.table.status')}:</span>
                  <span className="ml-2">{getStatusBadge(selectedEmployee.status)}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.department')}:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedEmployee.department}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.position')}:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedEmployee.position}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.email')}:</span>
                  <span className="ml-2 text-gray-800">{selectedEmployee.email}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.phone')}:</span>
                  <span className="ml-2 text-gray-800">{selectedEmployee.phone}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.joinDate')}:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedEmployee.joinDate}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('employees.form.salary')}:</span>
                  <span className="ml-2 text-gray-800">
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
              className="bg-[#D97706] hover:bg-[#B45309]"
              onClick={() => selectedEmployee && openEditDialog(selectedEmployee)}
            >
              <Edit className="h-4 w-4 mr-2" />
              {t('employees.dialog.actions.edit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>



      {/* Invite Dialog */}
      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('employees.inviteMember')}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="invite-email">{t('employees.form.email')}</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="example@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button 
              className="bg-[#D97706] hover:bg-[#B45309]" 
              onClick={handleInvite} 
              disabled={!inviteEmail || inviteLoading}
            >
              {inviteLoading ? 'กำลังส่ง...' : t('employees.inviteMember')}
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
              {t('employees.dialog.deleteConfirm', { name: employeeToDelete?.name })}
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
    </div>
  );
}
