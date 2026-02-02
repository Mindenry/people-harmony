import { useState } from "react";
import {
  Search,
  DollarSign,
  Edit,
  ChevronLeft,
  ChevronRight,
  Filter,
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
import { useData, Employee } from "@/contexts/DataContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export default function EmployeeSalary() {
  const { t } = useTranslation();
  const { employees, updateEmployee, fetchData } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDept, setSelectedDept] = useState("all");
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [salaryInput, setSalaryInput] = useState("");

  // Filter
  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === "all" || emp.department === selectedDept;
    return matchesSearch && matchesDept && emp.status === "Active";
  });

  const perPage = parseInt(itemsPerPage);
  const totalPages = Math.ceil(filteredEmployees.length / perPage);
  const paginatedItems = filteredEmployees.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const departments = Array.from(new Set(employees.map((e) => e.department)));

  const handleEditClick = (emp: Employee) => {
    setEditingEmployee(emp);
    setSalaryInput(emp.salary.toString());
  };

  const handleSave = async () => {
    if (!editingEmployee) return;

    // Validate input
    const salaryValue = parseFloat(salaryInput);
    if (isNaN(salaryValue) || salaryValue < 0) {
      toast.error("กรุณากรอกเงินเดือนที่ถูกต้อง");
      return;
    }

    try {
      await updateEmployee(editingEmployee.id, { salary: salaryValue });
      // Refresh data to ensure UI is updated
      await fetchData();
      setEditingEmployee(null);
      setSalaryInput("");
      toast.success("บันทึกเงินเดือนเรียบร้อย");
    } catch (error) {
      console.error("Error updating salary:", error);
      toast.error("ไม่สามารถบันทึกเงินเดือนได้");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('payroll.employeeSalary.breadcrumb')}
          </h1>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหา ชื่อ-นามสกุล, ตำแหน่ง..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={selectedDept} onValueChange={setSelectedDept}>
                <SelectTrigger className="w-[180px] h-11 border-gray-200">
                  <SelectValue placeholder="แผนกทั้งหมด" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">แผนกทั้งหมด</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-sm">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-4 py-3 w-[5%]">#</th>
                  <th className="px-4 py-3 w-[25%]">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-3 w-[20%]">แผนก</th>
                  <th className="px-4 py-3 w-[20%]">ตำแหน่ง</th>
                  <th className="px-4 py-3 w-[20%] text-right">เงินเดือนปัจจุบัน</th>
                  <th className="px-4 py-3 w-[10%] text-center">แก้ไข</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {paginatedItems.map((emp, index) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
                  >
                    <td className="px-4 py-3 text-gray-500">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold overflow-hidden">
                          {emp.profileImage ? (
                            <img src={emp.profileImage} alt={emp.name} className="h-full w-full object-cover" />
                          ) : (
                            emp.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <p>{emp.name}</p>
                          <p className="text-xs text-gray-400">{emp.employeeCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{emp.department}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.position}</td>
                    <td className="px-4 py-3 text-right font-medium text-green-600">
                      {formatCurrency(emp.salary)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-orange-600 hover:bg-orange-50"
                        onClick={() => handleEditClick(emp)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                        ไม่พบข้อมูลพนักงาน
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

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
              <span className="text-gray-400">({filteredEmployees.length} รายการ)</span>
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
                    className={`h-8 w-8 p-0 text-xs rounded-md ${
                      currentPage === page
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

      <Dialog open={!!editingEmployee} onOpenChange={() => setEditingEmployee(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>แก้ไขเงินเดือน</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>พนักงาน</Label>
              <p className="text-sm font-medium text-gray-700">{editingEmployee?.name}</p>
            </div>
            <div className="space-y-2">
              <Label>เงินเดือนพื้นฐาน</Label>
              <Input
                type="number"
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingEmployee(null)}>
              ยกเลิก
            </Button>
            <Button className="bg-[#D97706] hover:bg-[#B45309]" onClick={handleSave}>
              บันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
