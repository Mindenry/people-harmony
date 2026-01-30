import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Briefcase,
  Users,
  Layers,
  ArrowUpDown,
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface Position {
  id: string;
  name: string;
  nameTh: string;
  type: string;
  level: string;
  hierarchyLevel: number;
  employeeCount: number;
  description?: string;
}

const mockPositions: Position[] = [
  {
    id: "1",
    name: "Chief Executive Officer",
    nameTh: "ประธานเจ้าหน้าที่บริหาร",
    type: "Management",
    level: "Executive",
    hierarchyLevel: 1,
    employeeCount: 1,
    description: "บริหารจัดการองค์กรทั้งหมด",
  },
  {
    id: "2",
    name: "HR Manager",
    nameTh: "ผู้จัดการฝ่ายทรัพยากรบุคคล",
    type: "Management",
    level: "Manager",
    hierarchyLevel: 2,
    employeeCount: 1,
    description: "บริหารจัดการทรัพยากรบุคคล",
  },
  {
    id: "3",
    name: "Senior Developer",
    nameTh: "นักพัฒนาอาวุโส",
    type: "Technical",
    level: "Senior",
    hierarchyLevel: 3,
    employeeCount: 2,
    description: "พัฒนาและดูแลระบบซอฟต์แวร์",
  },
  {
    id: "4",
    name: "Junior Developer",
    nameTh: "นักพัฒนาจูเนียร์",
    type: "Technical",
    level: "Junior",
    hierarchyLevel: 4,
    employeeCount: 3,
    description: "พัฒนาซอฟต์แวร์ภายใต้การดูแล",
  },
  {
    id: "5",
    name: "UX/UI Designer",
    nameTh: "นักออกแบบ UX/UI",
    type: "Creative",
    level: "Staff",
    hierarchyLevel: 3,
    employeeCount: 1,
    description: "ออกแบบประสบการณ์ผู้ใช้และส่วนติดต่อ",
  },
  {
    id: "6",
    name: "Accountant",
    nameTh: "นักบัญชี",
    type: "Support",
    level: "Staff",
    hierarchyLevel: 3,
    employeeCount: 1,
    description: "จัดการบัญชีและการเงิน",
  },
  {
    id: "7",
    name: "Technical Service",
    nameTh: "ช่างเทคนิค",
    type: "Technical",
    level: "Staff",
    hierarchyLevel: 4,
    employeeCount: 2,
    description: "ให้บริการด้านเทคนิค",
  },
  {
    id: "8",
    name: "HR Officer",
    nameTh: "เจ้าหน้าที่ทรัพยากรบุคคล",
    type: "Support",
    level: "Staff",
    hierarchyLevel: 4,
    employeeCount: 1,
    description: "ดูแลงานทรัพยากรบุคคล",
  },
];

const typeColors: Record<string, string> = {
  Management: "bg-primary/10 text-primary border-primary/20",
  Technical: "bg-info/10 text-info border-info/20",
  Creative: "bg-warning/10 text-warning border-warning/20",
  Support: "bg-success/10 text-success border-success/20",
};

const levelColors: Record<string, string> = {
  Executive: "bg-destructive/10 text-destructive border-destructive/20",
  Manager: "bg-primary/10 text-primary border-primary/20",
  Senior: "bg-info/10 text-info border-info/20",
  Staff: "bg-muted text-muted-foreground border-border",
  Junior: "bg-muted text-muted-foreground border-border",
};

export default function Positions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredPositions = mockPositions.filter(
    (pos) =>
      pos.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pos.nameTh.includes(searchTerm)
  );

  const totalEmployees = mockPositions.reduce(
    (sum, pos) => sum + pos.employeeCount,
    0
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">การจัดการข้อมูลตำแหน่ง</h1>
        <p className="page-subtitle">Position Management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="widget-card">
          <div className="flex items-center gap-3">
            <div className="stat-card-icon bg-primary/10">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">จำนวนตำแหน่ง</p>
              <p className="text-2xl font-bold">{mockPositions.length}</p>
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
              <Layers className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ระดับตำแหน่ง</p>
              <p className="text-2xl font-bold">4</p>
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
                placeholder="ค้นหาตำแหน่ง..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2">
                <ArrowUpDown className="h-4 w-4" />
                จัดการระดับตำแหน่ง
              </Button>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    เพิ่มตำแหน่ง
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>เพิ่มตำแหน่งใหม่</DialogTitle>
                    <DialogDescription>
                      กรอกข้อมูลตำแหน่งที่ต้องการเพิ่ม
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>ชื่อตำแหน่ง (ไทย) *</Label>
                        <Input placeholder="กรอกชื่อตำแหน่ง" />
                      </div>
                      <div className="space-y-2">
                        <Label>ชื่อตำแหน่ง (อังกฤษ)</Label>
                        <Input placeholder="Position name" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>ประเภทตำแหน่ง</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกประเภท" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover">
                            <SelectItem value="Management">Management</SelectItem>
                            <SelectItem value="Technical">Technical</SelectItem>
                            <SelectItem value="Creative">Creative</SelectItem>
                            <SelectItem value="Support">Support</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>ระดับตำแหน่ง</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกระดับ" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover">
                            <SelectItem value="Executive">Executive</SelectItem>
                            <SelectItem value="Manager">Manager</SelectItem>
                            <SelectItem value="Senior">Senior</SelectItem>
                            <SelectItem value="Staff">Staff</SelectItem>
                            <SelectItem value="Junior">Junior</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>ลำดับในโครงสร้าง</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกลำดับ" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="1">ระดับ 1 (สูงสุด)</SelectItem>
                          <SelectItem value="2">ระดับ 2</SelectItem>
                          <SelectItem value="3">ระดับ 3</SelectItem>
                          <SelectItem value="4">ระดับ 4</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>รายละเอียดงาน</Label>
                      <Textarea
                        placeholder="อธิบายหน้าที่และความรับผิดชอบ"
                        rows={3}
                      />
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
          </div>
        </CardContent>
      </Card>

      {/* Positions Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-lg">รายการตำแหน่ง</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">#</th>
                  <th>ชื่อตำแหน่ง</th>
                  <th>จำนวนพนักงาน</th>
                  <th>ประเภท</th>
                  <th>ระดับ</th>
                  <th>ลำดับโครงสร้าง</th>
                  <th>รายละเอียด</th>
                  <th className="w-20">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredPositions.map((pos, index) => (
                  <tr key={pos.id} className="group">
                    <td className="text-muted-foreground">{index + 1}</td>
                    <td>
                      <div>
                        <p className="font-medium">{pos.nameTh}</p>
                        <p className="text-sm text-muted-foreground">{pos.name}</p>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{pos.employeeCount} คน</span>
                      </div>
                    </td>
                    <td>
                      <Badge variant="outline" className={typeColors[pos.type]}>
                        {pos.type}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant="outline" className={levelColors[pos.level]}>
                        {pos.level}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-medium">
                        {pos.hierarchyLevel}
                      </span>
                    </td>
                    <td className="max-w-[200px]">
                      <p className="text-sm text-muted-foreground truncate">
                        {pos.description}
                      </p>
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
    </div>
  );
}
