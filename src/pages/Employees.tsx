import { useState } from "react";
import {
  Search,
  Plus,
  Upload,
  Download,
  MoreHorizontal,
  Users,
  Filter,
  Eye,
  Edit,
  Trash2,
  Phone,
  Mail,
  UserPlus,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

interface Employee {
  id: string;
  employeeId: string;
  nameTh: string;
  nameEn: string;
  status: "active" | "inactive" | "probation";
  phone: string;
  department: string;
  position: string;
  employeeStatus: string;
  employeeType: string;
  workStatus: string;
  startDate: string;
}

const mockEmployees: Employee[] = [
  {
    id: "1",
    employeeId: "EMP001",
    nameTh: "สุรัตน์ พินประดับภรณ์",
    nameEn: "Surut Pinpradabpakorn",
    status: "active",
    phone: "081-234-5678",
    department: "Software Development",
    position: "Senior Developer",
    employeeStatus: "พนักงานประจำ",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2022-01-15",
  },
  {
    id: "2",
    employeeId: "EMP002",
    nameTh: "สันติ สาลี",
    nameEn: "Santi Salee",
    status: "active",
    phone: "089-876-5432",
    department: "Operation",
    position: "Technical Service",
    employeeStatus: "พนักงานประจำ",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2021-06-01",
  },
  {
    id: "3",
    employeeId: "EMP003",
    nameTh: "มงคล รุ่งเรือง",
    nameEn: "Mongkong Rungrueng",
    status: "probation",
    phone: "062-345-6789",
    department: "HR",
    position: "HR Officer",
    employeeStatus: "ทดลองงาน",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2024-11-01",
  },
  {
    id: "4",
    employeeId: "EMP004",
    nameTh: "อรชิรา พุฒมิลินทร์ประทีป",
    nameEn: "Orachira Puttamilinprateep",
    status: "active",
    phone: "091-234-5678",
    department: "HR",
    position: "HR Manager",
    employeeStatus: "พนักงานประจำ",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2019-03-15",
  },
  {
    id: "5",
    employeeId: "EMP005",
    nameTh: "อรปรียา ตะยาม",
    nameEn: "Orapreeya Tayam",
    status: "active",
    phone: "086-789-0123",
    department: "Accounting",
    position: "Accountant",
    employeeStatus: "พนักงานประจำ",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2020-08-01",
  },
  {
    id: "6",
    employeeId: "EMP006",
    nameTh: "พัชรี เรืองสุทธิ",
    nameEn: "Patcharee Ruangsutti",
    status: "inactive",
    phone: "083-456-7890",
    department: "Management",
    position: "CEO",
    employeeStatus: "ลาออก",
    employeeType: "รายเดือน",
    workStatus: "ไม่ปฏิบัติงาน",
    startDate: "2018-01-01",
  },
  {
    id: "7",
    employeeId: "EMP007",
    nameTh: "สุนิสา วงศ์พรหม",
    nameEn: "Sunisa Wongprom",
    status: "active",
    phone: "095-678-9012",
    department: "Software Development",
    position: "UX/UI Designer",
    employeeStatus: "พนักงานประจำ",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2023-02-15",
  },
  {
    id: "8",
    employeeId: "EMP008",
    nameTh: "นราชัย คำเจริญ",
    nameEn: "Narachai Khumcharoen",
    status: "probation",
    phone: "088-901-2345",
    department: "Software Development",
    position: "Junior Developer",
    employeeStatus: "ทดลองงาน",
    employeeType: "รายเดือน",
    workStatus: "ปฏิบัติงาน",
    startDate: "2024-12-01",
  },
];

const statusConfig = {
  active: { label: "ปฏิบัติงาน", class: "badge-success" },
  inactive: { label: "ไม่ปฏิบัติงาน", class: "badge-danger" },
  probation: { label: "ทดลองงาน", class: "badge-warning" },
};

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);

  const departments = [...new Set(mockEmployees.map((e) => e.department))];

  const filteredEmployees = mockEmployees.filter((employee) => {
    const matchesSearch =
      employee.nameTh.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.phone.includes(searchTerm);

    const matchesDepartment =
      selectedDepartment === "all" || employee.department === selectedDepartment;

    return matchesSearch && matchesDepartment;
  });

  const toggleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map((e) => e.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">ข้อมูลพนักงาน</h1>
        <p className="page-subtitle">Employee Information</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">พนักงานทั้งหมด</p>
              <p className="text-2xl font-bold">30</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-success/10">
              <Users className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ปฏิบัติงาน</p>
              <p className="text-2xl font-bold">25</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-warning/10">
              <Users className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ทดลองงาน</p>
              <p className="text-2xl font-bold">5</p>
            </div>
          </div>
        </Card>
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-destructive/10">
              <Users className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ลาออก/ไม่ปฏิบัติงาน</p>
              <p className="text-2xl font-bold">2</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search and Filters */}
            <div className="flex flex-wrap gap-3 items-center flex-1">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ค้นหาชื่อ-นามสกุล, รหัสพนักงาน, เบอร์โทร..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="แผนก" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">ทุกแผนก</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                เพิ่มพนักงาน
              </Button>
              <Button variant="outline" className="gap-2">
                <UserPlus className="h-4 w-4" />
                เชิญสมาชิก
              </Button>
              <Button variant="outline" className="gap-2">
                <Upload className="h-4 w-4" />
                อัปโหลด
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                ดาวน์โหลด
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employee Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-lg">
            รายชื่อพนักงาน ({filteredEmployees.length} คน)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">
                    <Checkbox
                      checked={
                        selectedEmployees.length === filteredEmployees.length &&
                        filteredEmployees.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
                  <th className="w-12">#</th>
                  <th>รหัสพนักงาน</th>
                  <th>ชื่อ-นามสกุล</th>
                  <th>สถานะ</th>
                  <th>เบอร์โทรศัพท์</th>
                  <th>แผนก</th>
                  <th>ตำแหน่ง</th>
                  <th>สถานะพนักงาน</th>
                  <th className="w-20">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee, index) => (
                  <tr key={employee.id} className="group">
                    <td>
                      <Checkbox
                        checked={selectedEmployees.includes(employee.id)}
                        onCheckedChange={() => toggleSelect(employee.id)}
                      />
                    </td>
                    <td className="text-muted-foreground">{index + 1}</td>
                    <td className="font-medium text-primary">{employee.employeeId}</td>
                    <td>
                      <div>
                        <p className="font-medium">{employee.nameTh}</p>
                        <p className="text-sm text-muted-foreground">{employee.nameEn}</p>
                      </div>
                    </td>
                    <td>
                      <Badge
                        variant="outline"
                        className={statusConfig[employee.status].class}
                      >
                        {statusConfig[employee.status].label}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {employee.phone}
                      </div>
                    </td>
                    <td>{employee.department}</td>
                    <td>{employee.position}</td>
                    <td>{employee.employeeStatus}</td>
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
                            <Eye className="h-4 w-4" />
                            ดูรายละเอียด
                          </DropdownMenuItem>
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

          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t">
            <div className="text-sm text-muted-foreground">
              แสดง 1-{filteredEmployees.length} จาก {filteredEmployees.length} รายการ
            </div>
            <div className="flex items-center gap-2">
              <Select defaultValue="10">
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">ต่อหน้า</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
