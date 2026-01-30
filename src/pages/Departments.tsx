import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Users,
  MoreHorizontal,
  Building2,
  GitBranch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Department {
  id: string;
  name: string;
  nameTh: string;
  headId: string;
  headName: string;
  employeeCount: number;
  parentId?: string;
}

const mockDepartments: Department[] = [
  {
    id: "1",
    name: "Management",
    nameTh: "ฝ่ายบริหาร",
    headId: "EMP001",
    headName: "พัชรี เรืองสุทธิ",
    employeeCount: 2,
  },
  {
    id: "2",
    name: "HR",
    nameTh: "ฝ่ายทรัพยากรบุคคล",
    headId: "EMP004",
    headName: "อรชิรา พุฒมิลินทร์ประทีป",
    employeeCount: 1,
    parentId: "1",
  },
  {
    id: "3",
    name: "Accounting",
    nameTh: "ฝ่ายบัญชี",
    headId: "EMP005",
    headName: "อรปรียา ตะยาม",
    employeeCount: 1,
    parentId: "1",
  },
  {
    id: "4",
    name: "Operation",
    nameTh: "ฝ่ายปฏิบัติการ",
    headId: "EMP002",
    headName: "สันติ สาลี",
    employeeCount: 5,
  },
  {
    id: "5",
    name: "Software Development",
    nameTh: "ฝ่ายพัฒนาซอฟต์แวร์",
    headId: "EMP001",
    headName: "สุรัตน์ พินประดับภรณ์",
    employeeCount: 3,
    parentId: "4",
  },
  {
    id: "6",
    name: "Technical Service",
    nameTh: "ฝ่ายบริการเทคนิค",
    headId: "EMP002",
    headName: "สันติ สาลี",
    employeeCount: 2,
    parentId: "4",
  },
];

export default function Departments() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredDepartments = mockDepartments.filter(
    (dept) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.nameTh.includes(searchTerm)
  );

  const totalEmployees = mockDepartments.reduce(
    (sum, dept) => sum + dept.employeeCount,
    0
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">โครงสร้างแผนก</h1>
        <p className="page-subtitle">Department Structure</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">จำนวนแผนก</p>
              <p className="text-2xl font-bold">{mockDepartments.length}</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-success/10">
              <Users className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">พนักงานทั้งหมด</p>
              <p className="text-2xl font-bold">{totalEmployees}</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-info/10">
              <GitBranch className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ระดับโครงสร้าง</p>
              <p className="text-2xl font-bold">3</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ค้นหาแผนก..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  เพิ่มแผนก
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>เพิ่มแผนกใหม่</DialogTitle>
                  <DialogDescription>
                    กรอกข้อมูลแผนกที่ต้องการเพิ่ม
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent">โครงสร้างหลัก</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกโครงสร้างหลัก" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="none">ไม่มี (แผนกหลัก)</SelectItem>
                        {mockDepartments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.nameTh}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">ชื่อแผนก (ไทย) *</Label>
                    <Input id="name" placeholder="กรอกชื่อแผนก" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nameEn">ชื่อแผนก (อังกฤษ)</Label>
                    <Input id="nameEn" placeholder="Department name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="head">หัวหน้าแผนก</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกหัวหน้าแผนก" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="EMP001">สุรัตน์ พินประดับภรณ์</SelectItem>
                        <SelectItem value="EMP002">สันติ สาลี</SelectItem>
                        <SelectItem value="EMP004">อรชิรา พุฒมิลินทร์ประทีป</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    ยกเลิก
                  </Button>
                  <Button onClick={() => setIsDialogOpen(false)}>ยืนยัน</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Department Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-lg">รายการแผนก</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">#</th>
                  <th>ชื่อแผนก</th>
                  <th>รหัสผู้รับผิดชอบ</th>
                  <th>ชื่อผู้รับผิดชอบ</th>
                  <th>จำนวนพนักงาน</th>
                  <th className="w-20">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept, index) => (
                  <tr key={dept.id} className="group">
                    <td className="text-muted-foreground">{index + 1}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {dept.parentId && (
                          <span className="text-muted-foreground">└─</span>
                        )}
                        <div>
                          <p className="font-medium">{dept.nameTh}</p>
                          <p className="text-sm text-muted-foreground">{dept.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-medium text-primary">{dept.headId}</td>
                    <td>{dept.headName}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{dept.employeeCount} คน</span>
                      </div>
                    </td>
                    <td>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover">
                          <DropdownMenuItem className="gap-2">
                            <Edit className="h-4 w-4" />
                            แก้ไข
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive">
                            <Trash2 className="h-4 w-4" />
                            ลบ
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Organization Chart Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">แผนผังองค์กร</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6">
            {/* Level 1 - Main departments */}
            <div className="flex gap-8 flex-wrap justify-center">
              {mockDepartments
                .filter((d) => !d.parentId)
                .map((dept) => (
                  <div key={dept.id} className="flex flex-col items-center gap-4">
                    <div className="bg-primary text-primary-foreground px-6 py-3 rounded-lg shadow-lg">
                      <p className="font-medium text-center">{dept.nameTh}</p>
                      <p className="text-sm opacity-80 text-center">
                        {dept.employeeCount} คน
                      </p>
                    </div>
                    {/* Sub departments */}
                    <div className="flex gap-4">
                      {mockDepartments
                        .filter((d) => d.parentId === dept.id)
                        .map((subDept) => (
                          <div
                            key={subDept.id}
                            className="bg-card border px-4 py-2 rounded-lg"
                          >
                            <p className="font-medium text-sm text-center">
                              {subDept.nameTh}
                            </p>
                            <p className="text-xs text-muted-foreground text-center">
                              {subDept.employeeCount} คน
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
