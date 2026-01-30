import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Settings,
  Briefcase,
  Users,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { useAuth } from "@/contexts/AuthContext";

interface Position {
  id: string;
  name: string; // English Name
  nameTh: string; // Thai Name (Main Display)
  currentEmployees: number;
  type: string;
  level: string;
  grade: string;
  description: string;
}

const mockPositions: Position[] = [
  {
    id: "1",
    name: "UX/UI Designer",
    nameTh: "UX/UI Design",
    currentEmployees: 2,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "2",
    name: "Human Resources",
    nameTh: "Human Resources",
    currentEmployees: 1,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "3",
    name: "Junior Developer",
    nameTh: "Junior Software Developer",
    currentEmployees: 3,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "4",
    name: "Admin",
    nameTh: "Admin",
    currentEmployees: 2,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "5",
    name: "Technical Service",
    nameTh: "Technical Service",
    currentEmployees: 3,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "6",
    name: "Implementer",
    nameTh: "Implementer",
    currentEmployees: 3,
    type: "บริการลูกค้า",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "7",
    name: "Accountant",
    nameTh: "Accountant",
    currentEmployees: 2,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "8",
    name: "CEO",
    nameTh: "Chief Executive Officer",
    currentEmployees: 2,
    type: "บริหาร",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "9",
    name: "IOT Engineer",
    nameTh: "IOT Engineer",
    currentEmployees: 5,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
  {
    id: "10",
    name: "Product Manager",
    nameTh: "Product Manager",
    currentEmployees: 2,
    type: "-",
    level: "-",
    grade: "-",
    description: "-",
  },
];

export default function Positions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const { user } = useAuth();
  
  const filtersPositions = mockPositions.filter(
    (pos) =>
      pos.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pos.nameTh.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Briefcase className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            การจัดการองค์กร <span className="text-gray-400 mx-2">/</span> การจัดการข้อมูลตำแหน่ง
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Briefcase className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">จำนวนตำแหน่งทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{mockPositions.length}</p>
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
                  {mockPositions.reduce((sum, p) => sum + p.currentEmployees, 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">อันดับตำแหน่งสูงสุด</p>
                <p className="text-2xl font-bold text-gray-800">10</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card - Clean White Style */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    {/* Search Bar */}
                     <div className="relative flex-1 w-full md:max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input 
                            placeholder="ค้นหาชื่อตำแหน่ง..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                        />
                     </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <Button 
                             className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 h-11 px-4 rounded-lg shadow-sm font-medium flex items-center gap-2"
                        >
                            <Settings className="h-5 w-5" />
                            จัดการระดับตำแหน่ง
                        </Button>

                        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                             <DialogTrigger asChild>
                                <Button 
                                    className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium flex items-center gap-2"
                                >
                                    <Plus className="h-5 w-5" />
                                    เพิ่มตำแหน่งงาน
                                </Button>
                             </DialogTrigger>
                             <DialogContent>
                                 <DialogHeader>
                                    <DialogTitle>เพิ่มตำแหน่งงาน</DialogTitle>
                                    <DialogDescription>เพิ่มตำแหน่งงานใหม่ในองค์กร</DialogDescription>
                                 </DialogHeader>
                                 <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>ชื่อตำแหน่ง</Label>
                                        <Input placeholder="ระบุชื่อตำแหน่ง" />
                                    </div>
                                 </div>
                                 <DialogFooter>
                                     <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>ยกเลิก</Button>
                                     <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={() => setIsAddDialogOpen(false)}>บันทึก</Button>
                                 </DialogFooter>
                             </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </div>

            {/* Table Content */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F0EBE6] text-gray-800 font-semibold sticky top-0 z-10">
                        <tr className="h-12 border-b border-gray-200">
                            <th className="px-6 py-4 w-[25%]">ชื่อตำแหน่งงาน</th>
                            <th className="px-6 py-4 text-center w-[15%]">จำนวนพนักงาน</th>
                            <th className="px-6 py-4 w-[15%]">ประเภท</th>
                            <th className="px-6 py-4 w-[15%]">ระดับ</th>
                            <th className="px-6 py-4 text-center w-[10%]">ขั้นอันดับ</th>
                            <th className="px-6 py-4 w-[15%]">คำบรรยาย</th>
                            <th className="px-6 py-4 text-center w-[5%]">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {filtersPositions.map((pos) => (
                            <tr key={pos.id} className="hover:bg-orange-50/30 transition-colors group h-14">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                                            <Briefcase className="h-4 w-4 text-orange-600" />
                                        </div>
                                        <span className="font-medium text-gray-900">{pos.nameTh}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-100">
                                        {pos.currentEmployees}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{pos.type !== '-' ? pos.type : ''}</td>
                                <td className="px-6 py-4 text-gray-600">{pos.level !== '-' ? pos.level : ''}</td>
                                <td className="px-6 py-4 text-center text-gray-600">{pos.grade !== '-' ? pos.grade : ''}</td>
                                <td className="px-6 py-4 text-gray-500 text-sm truncate max-w-[150px]">{pos.description !== '-' ? pos.description : ''}</td>
                                <td className="px-6 py-4 text-center">
                                    <div className="flex items-center justify-center gap-1 opacity-100">
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>แก้ไข</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                        
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-all">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>ลบ</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filtersPositions.length === 0 && (
                             <tr>
                                 <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                     <div className="flex flex-col items-center gap-2">
                                         <Search className="h-12 w-12 text-gray-300" />
                                         <p className="font-medium">ไม่พบข้อมูลตำแหน่งงาน</p>
                                     </div>
                                 </td>
                             </tr>
                         )}
                    </tbody>
                </table>
            </div>

            {/* Footer / Pagination */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                 <div className="flex items-center gap-2 text-sm text-gray-600 pl-2">
                    <span>แสดงผลทีละ (หน้า)</span>
                    <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                        <SelectTrigger className="w-[70px] h-8 border-gray-200 bg-white">
                            <SelectValue placeholder="10" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="20">20</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>

                 <div className="flex items-center gap-1 pr-2">
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-orange-600 disabled:opacity-50" disabled>
                         <ChevronLeft className="h-4 w-4" />
                     </Button>
                     <div className="flex items-center gap-1">
                         <Button variant="default" className="h-8 w-8 bg-[#D97706] hover:bg-[#B45309] text-white p-0 text-xs rounded-md shadow-sm">1</Button>
                         <Button variant="ghost" className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">2</Button>
                     </div>
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600 hover:bg-orange-50">
                         <ChevronRight className="h-4 w-4" />
                     </Button>
                 </div>
            </div>

        </div>
      </div>
    </div>
  );
}
