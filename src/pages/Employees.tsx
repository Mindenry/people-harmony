import { useState } from "react";
import {
  Search,
  Plus,
  Upload,
  Download,
  Filter,
  Eye,
  Edit,
  Trash2,
  Phone,
  UserPlus,
  ArrowRightLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Users,
  LogOut,
} from "lucide-react";
import { Link } from "react-router-dom";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";

interface Employee {
  id: string;
  employeeId: string;
  nameTh: string;
  nameEn: string;
  phone: string;
  accountStatus: boolean; // true = Active (Green Check)
}

const mockEmployees: Employee[] = [
  {
    id: "1",
    employeeId: "6511800067",
    nameTh: "นางสาวนวตา พุ่มสนธิ",
    nameEn: "Ms. Nawata Phumsonti",
    accountStatus: true,
    phone: "098-XXX-XXXX",
  },
  {
    id: "2",
    employeeId: "6511130068",
    nameTh: "นายสมรรถชัย จรัสโสภณ",
    nameEn: "Mr. Samatchai Jarassopon",
    accountStatus: true,
    phone: "098-XXX-XXXX",
  },
  {
    id: "3",
    employeeId: "6511130069",
    nameTh: "นายพลาธร อุดมสวัสดิสุข",
    nameEn: "Mr. Phlathon Udomsawasdisuk",
    accountStatus: true,
    phone: "012-XXX-XXXX",
  },
  {
    id: "4",
    employeeId: "6511130070",
    nameTh: "นายวรยศ วิไลรัตน์",
    nameEn: "Mr. Warayot Wilairat",
    accountStatus: true,
    phone: "012-XXX-XXXX",
  },
  {
    id: "5",
    employeeId: "6511130071",
    nameTh: "นางดากานดา หงษ์พัตรา",
    nameEn: "Mrs. Dakanda Hongsapatra",
    accountStatus: true,
    phone: "098-XXX-XXXX",
  },
  {
    id: "6",
    employeeId: "6511130072",
    nameTh: "นางวรรณภา ณัฐพงศ์คุณากร",
    nameEn: "Mrs. Wannapha Natthaphongkhunakon",
    accountStatus: true,
    phone: "099-XXX-XXXX",
  },
  {
    id: "7",
    employeeId: "6511130073",
    nameTh: "นางพัทธมน อินทรเกียรติ",
    nameEn: "Mrs. Phattamon Intharakiat",
    accountStatus: true,
    phone: "099-XXX-XXXX",
  },
];

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("7");

  const { user } = useAuth();

  const filteredEmployees = mockEmployees.filter((employee) =>
    employee.nameTh.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.employeeId.includes(searchTerm)
  );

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
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Users className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            การจัดการพนักงาน <span className="text-gray-400 mx-2">/</span> ข้อมูลพนักงาน
          </h1>
        </div>

        {/* Main Content Card - Using the clean white card style from Departments/Positions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[800px] flex flex-col">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-6">
                {/* Search Bar - Full Width */}
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง,เบอร์โทรศัพท์"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                    />
                </div>

                {/* Buttons Row */}
                <div className="flex flex-wrap items-center gap-3">
                    <Link to="/employees/add">
                        <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm border border-transparent font-medium min-w-[140px]">
                            <Plus className="h-4 w-4 mr-2" />
                            เพิ่มสมาชิก
                        </Button>
                    </Link>
                    
                    <Button variant="outline" className="h-10 px-6 rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-orange-600 font-medium min-w-[120px]">
                        เชิญสมาชิก
                    </Button>

                    <Button variant="outline" className="h-10 px-6 rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-orange-600 font-medium min-w-[140px]">
                        โอนย้ายแผนก
                    </Button>

                    <Button variant="outline" className="h-10 px-6 rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-orange-600 font-medium min-w-[200px]">
                        อัปโหลดเป็นชุด/แก้ไขเป็นชุด
                    </Button>

                    <div className="flex-1"></div>

                    <Button className="bg-[#A0522D] hover:bg-[#8B4513] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
                        <Download className="h-4 w-4 mr-2" />
                        ดาวน์โหลด
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F0EBE6] text-gray-800 font-semibold sticky top-0 z-10">
                        <tr className="h-12 border-b border-gray-200">
                             <th className="w-14 px-4 py-3 text-center">
                                <Checkbox 
                                    className="border-gray-400 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                    checked={selectedEmployees.length === filteredEmployees.length && filteredEmployees.length > 0}
                                    onCheckedChange={toggleSelectAll}
                                />
                             </th>
                             <th className="px-4 py-3 text-center w-16">ลำดับ</th>
                             <th className="px-4 py-3 w-32">รหัสพนักงาน</th>
                             <th className="px-4 py-3 w-1/4">ชื่อ-นามสกุล</th>
                             <th className="px-4 py-3 w-1/4">Name</th>
                             <th className="px-4 py-3 text-center w-24">Account<br/>Status</th>
                             <th className="px-4 py-3 text-left w-32">เบอร์โทรศัพท์</th>
                             <th className="px-4 py-3 text-center w-48">ดำเนินการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {filteredEmployees.map((employee, index) => (
                            <tr key={employee.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-4 py-3 text-center">
                                    <Checkbox 
                                        className="border-gray-300 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                        checked={selectedEmployees.includes(employee.id)}
                                        onCheckedChange={() => toggleSelect(employee.id)}
                                    />
                                </td>
                                <td className="px-4 py-3 text-center text-gray-600">{index + 1}</td>
                                <td className="px-4 py-3 text-gray-600 font-mono">{employee.employeeId}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{employee.nameTh}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.nameEn}</td>
                                <td className="px-4 py-3 text-center">
                                    {employee.accountStatus ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-500 mx-auto" />
                                    ) : (
                                        <div className="h-4 w-4 rounded-full bg-gray-200 mx-auto" />
                                    )}
                                </td>
                                <td className="px-4 py-3 text-gray-600">{employee.phone}</td>
                                <td className="px-4 py-3 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>ดูรายละเอียด</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>

                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Link to={`/employees/edit/${employee.id}`}>
                                                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                </TooltipTrigger>
                                                <TooltipContent>แก้ไข</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>

                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all">
                                                        <LogOut className="h-4 w-4 transform rotate-180" /> {/* Simulate Transfer Icon */}
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>โอนย้าย</TooltipContent>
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
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                 <div className="flex items-center gap-2 text-sm text-gray-600 pl-2">
                    <span>แสดงผลทีละ (หน้า)</span>
                    <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                        <SelectTrigger className="w-[70px] h-8 border-gray-200 bg-white">
                            <SelectValue placeholder="7" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">7</SelectItem>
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
                         <Button variant="ghost" className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">3</Button>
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
