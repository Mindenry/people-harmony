import { useState } from "react";
import {
  Search,
  Download,
  DollarSign,
  Edit,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calculator,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useData, PayrollRecord } from "@/contexts/DataContext";
import { toast } from "sonner";

type DialogMode = "view" | "edit" | null;

export default function PayrollList() {
  const { payrollRecords, employees, updatePayrollRecord, calculatePayroll, updateEmployee } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedPayroll, setSelectedPayroll] = useState<PayrollRecord | null>(null);

  const [salaryDialog, setSalaryDialog] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<{ id: number; name: string; salary: number; } | null>(null);
  const [salaryInput, setSalaryInput] = useState("");

  // Form state for editing
  const [formData, setFormData] = useState({
    baseSalary: 0,
    allowances: 0,
    deductions: 0,
    bonus: 0,
  });

  // Enrich payroll with employee info
  const enrichedPayroll = payrollRecords.map((p) => {
    const emp = employees.find((e) => e.id === p.employeeId);
    return {
      ...p,
      employeeName: emp?.nameTh || emp?.name || "Unknown",
      department: emp?.department || "",
      position: emp?.position || "",
      phone: emp?.phone || "",
    };
  });

  // Filter
  const filteredPayroll = enrichedPayroll.filter(
    (p) =>
      p.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredPayroll.length / perPage);
  const paginatedItems = filteredPayroll.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  // Stats
  const totalEmployees = employees.filter((e) => e.status === "Active").length;
  const totalBaseSalary = payrollRecords.reduce((sum, p) => sum + p.baseSalary, 0);
  const totalNetSalary = payrollRecords.reduce((sum, p) => sum + p.netSalary, 0);
  const avgSalary = payrollRecords.length > 0 ? totalNetSalary / payrollRecords.length : 0;

  const openViewDialog = (item: PayrollRecord) => {
    setSelectedPayroll(item);
    setDialogMode("view");
  };

  const openEditDialog = (item: PayrollRecord) => {
    setSelectedPayroll(item);
    setFormData({
      baseSalary: item.baseSalary,
      allowances: item.allowances,
      deductions: item.deductions,
      bonus: item.bonus,
    });
    setDialogMode("edit");
  };

  const handleSave = () => {
    if (selectedPayroll) {
      updatePayrollRecord(selectedPayroll.id, {
        baseSalary: formData.baseSalary,
        allowances: formData.allowances,
        deductions: formData.deductions,
        bonus: formData.bonus,
      });
      setDialogMode(null);
      setSelectedPayroll(null);
    }
  };

  const handleCalculateAll = () => {
    // Calculate for all employees
    employees.forEach((emp) => {
      if (emp.status === "Active") {
        calculatePayroll(emp.id, new Date().toISOString().slice(0, 7));
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  const handleEditSalary = (emp: any) => {
    setEditingEmployee({ id: emp.id, name: emp.nameTh || emp.name, salary: emp.salary });
    setSalaryInput(emp.salary.toString());
  };

  const saveBaseSalary = () => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, { salary: parseFloat(salaryInput) });
      setEditingEmployee(null);
      toast.success("บันทึกเงินเดือนพื้นฐานเรียบร้อย");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            คำนวณเงินเดือน{" "}
            <span className="text-gray-400 mx-2">/</span> ข้อมูลเงินเดือนพนักงาน
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-orange-200/50 shadow-sm bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">พนักงานทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{totalEmployees}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200/50 shadow-sm bg-gradient-to-br from-white to-green-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">เงินเดือนรวม</p>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(totalBaseSalary)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200/50 shadow-sm bg-gradient-to-br from-white to-blue-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">สุทธิรวม</p>
                <p className="text-xl font-bold text-blue-600">
                  {formatCurrency(totalNetSalary)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200/50 shadow-sm bg-gradient-to-br from-white to-purple-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">เฉลี่ย/คน</p>
                <p className="text-xl font-bold text-purple-600">
                  {formatCurrency(avgSalary)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search and Action Buttons Row */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="ค้นหา ชื่อ-นามสกุล, แผนก, ตำแหน่ง"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Action Buttons */}
              <Button
                className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-4 rounded-lg shadow-sm font-medium"
                onClick={handleCalculateAll}
              >
                <Calculator className="h-4 w-4 mr-2" />
                คำนวณเงินเดือนทั้งหมด
              </Button>
              <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-4 rounded-lg shadow-sm font-medium">
                <Download className="h-4 w-4 mr-2" />
                ดาวน์โหลด
              </Button>
              <Button 
                variant="outline" 
                className="h-10 px-4 rounded-lg font-medium border-orange-300 text-orange-600 hover:bg-orange-50"
                onClick={() => setSalaryDialog(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                จัดการฐานเงินเดือน
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-sm">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-4 py-3 w-[5%]">#</th>
                  <th className="px-4 py-3 w-[18%]">ชื่อนามสกุล</th>
                  <th className="px-4 py-3 w-[12%]">แผนก</th>
                  <th className="px-4 py-3 w-[12%]">ตำแหน่ง</th>
                  <th className="px-4 py-3 w-[12%] text-right">เงินเดือน</th>
                  <th className="px-4 py-3 w-[10%] text-right">ค่าเบี้ยเลี้ยง</th>
                  <th className="px-4 py-3 w-[10%] text-right">หักเงิน</th>
                  <th className="px-4 py-3 w-[12%] text-right">สุทธิ</th>
                  <th className="px-4 py-3 w-[9%] text-center">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {paginatedItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-gray-500">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {item.employeeName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.department}</td>
                    <td className="px-4 py-3 text-gray-600">{item.position}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">
                      {formatCurrency(item.baseSalary)}
                    </td>
                    <td className="px-4 py-3 text-right text-green-600">
                      +{formatCurrency(item.allowances + item.bonus)}
                    </td>
                    <td className="px-4 py-3 text-right text-red-600">
                      -{formatCurrency(item.deductions)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-blue-600">
                      {formatCurrency(item.netSalary)}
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
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <DollarSign className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">ไม่พบข้อมูลเงินเดือน</p>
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
              <span className="text-gray-400">({filteredPayroll.length} รายการ)</span>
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

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>รายละเอียดเงินเดือน</DialogTitle>
          </DialogHeader>
          {selectedPayroll && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">พนักงาน:</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {enrichedPayroll.find((p) => p.id === selectedPayroll.id)
                      ?.employeeName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">งวด:</span>
                  <span className="ml-2 text-gray-800">{selectedPayroll.period}</span>
                </div>
              </div>

              <div className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">เงินเดือนพื้นฐาน</span>
                  <span className="font-medium">
                    {formatCurrency(selectedPayroll.baseSalary)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>ค่าเบี้ยเลี้ยง</span>
                  <span>+{formatCurrency(selectedPayroll.allowances)}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>โบนัส</span>
                  <span>+{formatCurrency(selectedPayroll.bonus)}</span>
                </div>
                <div className="flex justify-between text-sm text-red-600">
                  <span>หักเงิน/ภาษี</span>
                  <span>-{formatCurrency(selectedPayroll.deductions)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold">
                  <span>สุทธิ</span>
                  <span className="text-blue-600">
                    {formatCurrency(selectedPayroll.netSalary)}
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
              className="bg-[#D97706] hover:bg-[#B45309]"
              onClick={() => selectedPayroll && openEditDialog(selectedPayroll)}
            >
              <Edit className="h-4 w-4 mr-2" />
              แก้ไข
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={dialogMode === "edit"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>แก้ไขข้อมูลเงินเดือน</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>เงินเดือนพื้นฐาน</Label>
                <Input
                  type="number"
                  value={formData.baseSalary}
                  onChange={(e) =>
                    setFormData({ ...formData, baseSalary: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>ค่าเบี้ยเลี้ยง</Label>
                <Input
                  type="number"
                  value={formData.allowances}
                  onChange={(e) =>
                    setFormData({ ...formData, allowances: parseFloat(e.target.value) })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>หักเงิน</Label>
                <Input
                  type="number"
                  value={formData.deductions}
                  onChange={(e) =>
                    setFormData({ ...formData, deductions: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>โบนัส</Label>
                <Input
                  type="number"
                  value={formData.bonus}
                  onChange={(e) =>
                    setFormData({ ...formData, bonus: parseFloat(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ยกเลิก
            </Button>
            <Button className="bg-[#D97706] hover:bg-[#B45309]" onClick={handleSave}>
              บันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Manage Base Salary Dialog */}
      <Dialog open={salaryDialog} onOpenChange={setSalaryDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>จัดการฐานเงินเดือนพนักงาน</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto py-4">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0">
                <tr className="border-b border-orange-100">
                  <th className="px-4 py-3">พนักงาน</th>
                  <th className="px-4 py-3">ตำแหน่ง</th>
                  <th className="px-4 py-3 text-right">เงินเดือนปัจจุบัน</th>
                  <th className="px-4 py-3 text-center">แก้ไข</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.filter(e => e.status === 'Active').map((emp) => (
                  <tr key={emp.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-medium">{emp.nameTh || emp.name}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.position}</td>
                    <td className="px-4 py-3 text-right text-green-600 font-medium">
                      {editingEmployee?.id === emp.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <Input 
                            type="number" 
                            className="w-24 h-8 text-right"
                            value={salaryInput}
                            onChange={(e) => setSalaryInput(e.target.value)}
                            autoFocus
                          />
                        </div>
                      ) : (
                        formatCurrency(emp.salary)
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingEmployee?.id === emp.id ? (
                        <div className="flex items-center justify-center gap-2">
                           <Button size="sm" className="h-7 w-7 p-0 bg-green-600 hover:bg-green-700" onClick={saveBaseSalary}>
                            <ChevronRight className="h-4 w-4 text-white" />
                           </Button>
                           <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingEmployee(null)}>
                            <Plus className="h-4 w-4 rotate-45 text-gray-500" />
                           </Button>
                        </div>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-gray-400 hover:text-orange-600"
                          onClick={() => handleEditSalary(emp)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button onClick={() => setSalaryDialog(false)}>ปิด</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
