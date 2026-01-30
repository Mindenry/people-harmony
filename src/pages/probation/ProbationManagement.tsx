import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Download, Plus, ChevronLeft, ChevronRight, Users, Trash2, Settings } from "lucide-react";

// Mock Data matching the screenshot
const probationEmployees = [
  { 
    id: "1", 
    employeeId: "6511800067",
    name: "นางสาวนวตา พุ่มสนธิ", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "ฝึกงาน", // Internship
    startDate: "2025-03-03", 
    days: "180", 
    passDate: "2025-08-30" 
  },
  { 
    id: "2", 
    employeeId: "6511130068",
    name: "นายสมรรถชัย จรัสโสภณ", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "ฝึกงาน",
    startDate: "2025-03-03", 
    days: "180", 
    passDate: "2025-08-30" 
  },
  { 
    id: "3", 
    employeeId: "6511130069",
    name: "นายพลาธร อุดมสวัสดิสุข", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "ทดลองงาน", // Probation
    startDate: "2025-06-09", 
    days: "180", 
    passDate: "2026-03-22" 
  },
  { 
    id: "4", 
    employeeId: "6511130070",
    name: "นายวรยศ วิไลรัตน์", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน", // Current Employee
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "5", 
    employeeId: "6511130071",
    name: "นางดากานดา หงษ์พัตรา", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "6", 
    employeeId: "6511130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "7", 
    employeeId: "6511130073",
    name: "นางพัทธมน อินทรเกียรติ", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "8", 
    employeeId: "6511130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "9", 
    employeeId: "6511130073",
    name: "นางพัทธมน อินทรเกียรติ", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
  { 
    id: "10", 
    employeeId: "6511130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12", 
    days: "270", 
    passDate: "2026-03-22" 
  },
];

export default function ProbationManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const toggleSelectAll = () => {
    if (selectedEmployees.length === probationEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(probationEmployees.map((e) => e.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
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
            การจัดการพนักงาน <span className="text-gray-400 mx-2">/</span> การจัดการพนักงานทดลองงาน
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[800px]">
            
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
                    <Button variant="outline" className="h-10 px-6 rounded-lg border-orange-200 text-orange-600 hover:bg-orange-50 font-medium min-w-[180px]">
                         เพิ่มพนักงานทดลองงาน
                    </Button>
                    
                    <Button variant="outline" className="h-10 px-6 rounded-lg border-orange-200 text-orange-600 hover:bg-orange-50 font-medium min-w-[180px]">
                        ลบพนักงานทดลองงาน
                    </Button>

                    <Button variant="outline" className="h-10 px-6 rounded-lg border-orange-200 text-orange-600 hover:bg-orange-50 font-medium min-w-[180px]">
                        ตั้งค่าการทดลองงาน
                    </Button>

                    <div className="flex-1"></div>{/* Spacer */}

                    <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
                         <Download className="h-4 w-4 mr-2" />
                        ดาวน์โหลด
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F0EBE6] text-gray-800 font-semibold sticky top-0 z-10">
                        <tr className="h-12 border-b border-gray-200 text-xs md:text-sm">
                             <th className="w-14 px-4 py-3 text-center">
                                <Checkbox 
                                    className="border-gray-500 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                    checked={selectedEmployees.length === probationEmployees.length && probationEmployees.length > 0}
                                    onCheckedChange={toggleSelectAll}
                                />
                             </th>
                             <th className="px-4 py-3 text-center w-16">ลำดับ</th>
                             <th className="px-4 py-3">รหัสพนักงาน</th>
                             <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                             <th className="px-4 py-3">เบอร์โทรศัพท์</th>
                             <th className="px-4 py-3">แผนก</th>
                             <th className="px-4 py-3">ตำแหน่ง</th>
                             <th className="px-4 py-3">สถานะพนักงาน</th>
                             <th className="px-4 py-3">วันที่เริ่มงาน</th>
                             <th className="px-4 py-3">ระยะเวลาทดลองงาน(วัน)</th>
                             <th className="px-4 py-3">วันที่ผ่านทดลองงาน</th>
                             <th className="px-4 py-3 text-center">ดำเนินการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-xs md:text-sm">
                        {probationEmployees.map((employee, index) => (
                            <tr key={employee.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-4 py-3 text-center">
                                    <Checkbox 
                                        className="border-gray-400 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                        checked={selectedEmployees.includes(employee.id)}
                                        onCheckedChange={() => toggleSelect(employee.id)}
                                    />
                                </td>
                                <td className="px-4 py-3 text-center text-gray-600">{index + 1}</td>
                                <td className="px-4 py-3 text-gray-600 font-mono">{employee.employeeId}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{employee.name}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.phone}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.dept}</td>
                                <td className="px-4 py-3 text-gray-600 text-xs">{employee.position}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.status}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.startDate}</td>
                                <td className="px-4 py-3 text-gray-600 pl-8">{employee.days}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.passDate}</td>
                                <td className="px-4 py-3 text-center">
                                    <Button variant="link" className="text-orange-600 hover:text-orange-800 font-medium p-0 h-auto">
                                        ดำเนินการ
                                    </Button>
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
