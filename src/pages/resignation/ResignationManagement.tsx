import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Download, ChevronLeft, ChevronRight, Users } from "lucide-react";

// Mock Data matching the screenshot
const resignationList = [
  { 
    id: "1", 
    employeeId: "6511800001",
    name: "ศรุต ปิ่นประดับภรณ์", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-03-03", 
    resignationDate: "2025-08-30" 
  },
  { 
    id: "2", 
    employeeId: "6511800001",
    name: "ศรุต ปิ่นประดับภรณ์", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-03-03", 
    resignationDate: "2025-08-30" 
  },
  { 
    id: "3", 
    employeeId: "6511800001",
    name: "ศรุต ปิ่นประดับภรณ์", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-03-03", 
    resignationDate: "2025-08-30" 
  },
  { 
    id: "4", 
    employeeId: "6511800001",
    name: "ศรุต ปิ่นประดับภรณ์", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-03-03", 
    resignationDate: "2025-08-30" 
  },
  { 
    id: "5", 
    employeeId: "6511800001",
    name: "ศรุต ปิ่นประดับภรณ์", 
    phone: "0987654321",
    dept: "Software Developer",
    position: "Senior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-03-03", 
    resignationDate: "2025-08-30" 
  },
  { 
    id: "6", 
    employeeId: "6511130068",
    name: "ปุณยธร ศรีวัฒนา", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "7", 
    employeeId: "6511130068",
    name: "ปุณยธร ศรีวัฒนา", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "8", 
    employeeId: "6511130068",
    name: "ปุณยธร ศรีวัฒนา", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "9", 
    employeeId: "6511130068",
    name: "ปุณยธร ศรีวัฒนา", 
    phone: "0123456789",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "10", 
    employeeId: "6511130075",
    name: "พีรวิชญ์ จันทร์โยธา", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "11", 
    employeeId: "6511130075",
    name: "พีรวิชญ์ จันทร์โยธา", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "12", 
    employeeId: "6511130075",
    name: "พีรวิชญ์ จันทร์โยธา", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน",
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
  { 
    id: "13", 
    employeeId: "6511130075",
    name: "พีรวิชญ์ จันทร์โยธา", 
    phone: "0999999999",
    dept: "Software Developer",
    position: "Junior Software Developer", 
    status: "พนักงานปัจจุบัน", 
    startDate: "2025-06-09", 
    resignationDate: "2026-03-22" 
  },
];

export default function ResignationManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState("20");

  const toggleSelectAll = () => {
    if (selectedEmployees.length === resignationList.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(resignationList.map((e) => e.id));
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
            การจัดการพนักงาน <span className="text-gray-400 mx-2">/</span> การจัดการการลาออก
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[800px]">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-6">
                {/* Search Bar - Full Width */}
                <div className="relative w-full">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-orange-500" />
                    <Input
                        placeholder="ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง,เบอร์โทรศัพท์"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-4 pr-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                    />
                </div>

                {/* Buttons Row - Justify Between */}
                <div className="flex items-center justify-between">
                    <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
                         <Download className="h-4 w-4 mr-2" />
                         ดาวน์โหลด
                    </Button>
                    
                    <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[160px]">
                        แก้ไขหลายรายการ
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
                                    checked={selectedEmployees.length === resignationList.length && resignationList.length > 0}
                                    onCheckedChange={toggleSelectAll}
                                />
                             </th>
                             <th className="px-4 py-3 text-left w-32">รหัสพนักงาน</th>
                             <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                             <th className="px-4 py-3">เบอร์โทรศัพท์</th>
                             <th className="px-4 py-3">แผนก</th>
                             <th className="px-4 py-3">ตำแหน่ง</th>
                             <th className="px-4 py-3">สถานะพนักงาน</th>
                             <th className="px-4 py-3 text-center">วันที่เริ่มงาน</th>
                             <th className="px-4 py-3 text-center">วันที่นี่ผลลาออก</th>
                             <th className="px-4 py-3 text-center w-24">ดำเนินการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-xs md:text-sm">
                        {resignationList.map((employee, index) => (
                            <tr key={employee.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-4 py-3 text-center">
                                    <Checkbox 
                                        className="border-gray-400 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                        checked={selectedEmployees.includes(employee.id)}
                                        onCheckedChange={() => toggleSelect(employee.id)}
                                    />
                                </td>
                                <td className="px-4 py-3 text-gray-600 font-mono">{employee.employeeId}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{employee.name}</td>
                                <td className="px-4 py-3 text-gray-600 font-mono">{employee.phone}</td>
                                <td className="px-4 py-3 text-gray-600">{employee.dept}</td>
                                <td className="px-4 py-3 text-gray-600 text-xs">{employee.position}</td>
                                <td className="px-4 py-3 text-gray-800 font-medium">{employee.status}</td>
                                <td className="px-4 py-3 text-gray-600 text-center">{employee.startDate}</td>
                                <td className="px-4 py-3 text-gray-600 text-center">{employee.resignationDate}</td>
                                <td className="px-4 py-3 text-center">
                                    <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-7 px-3 text-xs rounded shadow-sm">
                                        แก้ไข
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
                            <SelectValue placeholder="20" />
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
