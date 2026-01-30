import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Building2,
  Users,
  Layers,
  Database,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Department {
  id: string;
  name: string;
  nameTh: string;
  headId: string;
  headName: string;
  employeeCount: number;
}

const initialDepartments: Department[] = [
  {
    id: "1",
    name: "Officer",
    nameTh: "Officer",
    headId: "-",
    headName: "-",
    employeeCount: 29,
  },
  {
    id: "2",
    name: "HR",
    nameTh: "HR",
    headId: "-",
    headName: "-",
    employeeCount: 1,
  },
  {
    id: "3",
    name: "Management",
    nameTh: "Management",
    headId: "-",
    headName: "-",
    employeeCount: 2,
  },
  {
    id: "4",
    name: "Accounting",
    nameTh: "Accounting",
    headId: "-",
    headName: "-",
    employeeCount: 1,
  },
  {
    id: "5",
    name: "Software Development",
    nameTh: "Software Development",
    headId: "-",
    headName: "-",
    employeeCount: 3,
  },
  {
    id: "6",
    name: "Operation",
    nameTh: "Operation",
    headId: "-",
    headName: "-",
    employeeCount: 5,
  },
];

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [newDepartment, setNewDepartment] = useState({
    name: "",
    headId: "",
    headName: "",
  });
  
  const { user } = useAuth();

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.nameTh.includes(searchTerm)
  );

  const handleAddDepartment = () => {
    if (newDepartment.name.trim()) {
      const department: Department = {
        id: String(departments.length + 1),
        name: newDepartment.name,
        nameTh: newDepartment.name,
        headId: newDepartment.headId || "-",
        headName: newDepartment.headName || "-",
        employeeCount: 0,
      };
      setDepartments([...departments, department]);
      setNewDepartment({ name: "", headId: "", headName: "" });
      setIsAddDialogOpen(false);
    }
  };

  const handleEditDepartment = () => {
    if (selectedDepartment && newDepartment.name.trim()) {
      setDepartments(departments.map(dept => 
        dept.id === selectedDepartment.id 
          ? {
              ...dept,
              name: newDepartment.name,
              nameTh: newDepartment.name,
              headId: newDepartment.headId || "-",
              headName: newDepartment.headName || "-",
            }
          : dept
      ));
      setSelectedDepartment(null);
      setNewDepartment({ name: "", headId: "", headName: "" });
      setIsEditDialogOpen(false);
    }
  };

  const handleDeleteDepartment = () => {
    if (selectedDepartment) {
      setDepartments(departments.filter(dept => dept.id !== selectedDepartment.id));
      setSelectedDepartment(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const openEditDialog = (dept: Department) => {
    setSelectedDepartment(dept);
    setNewDepartment({
      name: dept.nameTh,
      headId: dept.headId === "-" ? "" : dept.headId,
      headName: dept.headName === "-" ? "" : dept.headName,
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (dept: Department) => {
    setSelectedDepartment(dept);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            การจัดการองค์กร <span className="text-gray-400 mx-2">/</span> โครงสร้างแผนก
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
           <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Layers className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">จำนวนแผนกทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{departments.length}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">พนักงานทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">
                  {departments.reduce((sum, dept) => sum + dept.employeeCount, 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Database className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">ค่าเฉลี่ยพนักงาน/แผนก</p>
                <p className="text-2xl font-bold text-gray-800">
                  {departments.length > 0 
                    ? Math.round(departments.reduce((sum, dept) => sum + dept.employeeCount, 0) / departments.length)
                    : 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card (Matching Employees.tsx) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    {/* Search Bar */}
                    <div className="relative flex-1 w-full md:max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="ค้นหาแผนก..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                        />
                    </div>

                    {/* Add Button */}
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                สร้างแผนก
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-xl flex items-center gap-2">
                                    <Plus className="h-5 w-5 text-orange-600" />
                                    เพิ่มแผนกใหม่
                                </DialogTitle>
                                <DialogDescription>
                                    กรอกข้อมูลแผนกที่ต้องการเพิ่มเข้าสู่ระบบ
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="add-name">ชื่อแผนก <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="add-name" 
                                        placeholder="เช่น Sales, Marketing"
                                        value={newDepartment.name}
                                        onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="add-head-id">รหัสพนักงานผู้รับผิดชอบ</Label>
                                    <Input 
                                        id="add-head-id" 
                                        placeholder="เช่น EMP001"
                                        value={newDepartment.headId}
                                        onChange={(e) => setNewDepartment({...newDepartment, headId: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="add-head-name">ชื่อผู้รับผิดชอบ</Label>
                                    <Input 
                                        id="add-head-name" 
                                        placeholder="ชื่อผู้รับผิดชอบ"
                                        value={newDepartment.headName}
                                        onChange={(e) => setNewDepartment({...newDepartment, headName: e.target.value})}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>ยกเลิก</Button>
                                <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleAddDepartment}>เพิ่มแผนก</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F0EBE6] text-gray-800 font-semibold sticky top-0 z-10">
                        <tr className="h-12 border-b border-gray-200">
                             <th className="px-6 py-4 w-[25%]">ชื่อแผนก</th>
                             <th className="px-6 py-4 w-[25%]">รหัสพนักงานผู้รับผิดชอบ</th>
                             <th className="px-6 py-4 w-[25%]">ผู้รับผิดชอบ</th>
                             <th className="px-6 py-4 text-center w-[15%]">จำนวนพนักงาน</th>
                             <th className="px-6 py-4 text-center w-[10%]">ดำเนินการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {filteredDepartments.length > 0 ? (
                            filteredDepartments.map((dept) => (
                                <tr key={dept.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                                                <Building2 className="h-4 w-4 text-orange-600" />
                                            </div>
                                            <span className="font-medium text-gray-900">{dept.nameTh}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 font-medium">{dept.headId}</td>
                                    <td className="px-6 py-4 text-gray-600 font-medium">{dept.headName}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-orange-50 text-orange-700 border border-orange-100">
                                            {dept.employeeCount} คน
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button 
                                                            variant="outline" 
                                                            size="icon" 
                                                            onClick={() => openEditDialog(dept)}
                                                            className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all"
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
                                                            onClick={() => openDeleteDialog(dept)}
                                                            className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-all"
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
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Search className="h-12 w-12 text-gray-300" />
                                        <p className="font-medium">ไม่พบข้อมูลแผนก</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

             {/* Footer */}
             <div className="p-4 bg-white border-t border-orange-100">
                <p className="text-sm text-gray-600 text-center">
                    แสดง {filteredDepartments.length} จาก {departments.length} แผนก
                </p>
            </div>
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="h-5 w-5 text-blue-600" />
                แก้ไขข้อมูลแผนก
              </DialogTitle>
              <DialogDescription>
                แก้ไขข้อมูลแผนก: {selectedDepartment?.nameTh}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">ชื่อแผนก <span className="text-red-500">*</span></Label>
                <Input 
                  id="edit-name" 
                  value={newDepartment.name}
                  onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-head-id">รหัสพนักงานผู้รับผิดชอบ</Label>
                <Input 
                  id="edit-head-id" 
                  value={newDepartment.headId}
                  onChange={(e) => setNewDepartment({...newDepartment, headId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-head-name">ชื่อผู้รับผิดชอบ</Label>
                <Input 
                  id="edit-head-name" 
                  value={newDepartment.headName}
                  onChange={(e) => setNewDepartment({...newDepartment, headName: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>ยกเลิก</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleEditDepartment}>บันทึก</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                ยืนยันการลบแผนก
              </DialogTitle>
              <DialogDescription>
                คุณแน่ใจหรือไม่ที่จะลบแผนก "{selectedDepartment?.nameTh}"?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>ยกเลิก</Button>
              <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDeleteDepartment}>ยืนยัน</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}