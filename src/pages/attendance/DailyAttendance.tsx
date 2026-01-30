import { useState } from "react";
import { 
  Search, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  ChevronDown,
  Clock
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
import { Checkbox } from "@/components/ui/checkbox";

interface DailyRecord {
  id: string;
  name: string;
  position: string;
  department: string; // "Managment", "IT Support"
  group: string; // "เทเลคอร์ป"
  status: string; // "พนักงานปัจจุบัน"
  inDate: string; // "2025-06-01"
  inTime: string; // "08:56" or "วันหยุด"
  outDate: string; // "2025-06-02"
  outTime: string; // "18:01" or "ลงชื่อออก"
  inStatus: "Normal" | "Late" | "Holiday" | "Absent";
  outStatus: "Normal" | "Early" | "Holiday" | "Absent";
}

const mockDailyRecords: DailyRecord[] = [
  {
    id: "1",
    name: "ศรุต ปิ่นประดับภากร",
    position: "Senior Software Developer",
    department: "Management",
    group: "เทเลคอร์ป",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "วันหยุด",
    outTime: "ขาดงาน",
    inStatus: "Holiday",
    outStatus: "Absent",
  },
  {
    id: "2",
    name: "ศรุต ปิ่นประดับภากร",
    position: "Senior Software Developer",
    department: "Admin",
    group: "IT Support",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "วันหยุด",
    outTime: "08:23", // Data in screenshot for "out"? Weird column mapping match. 
                    // Screenshot: 2025-06-01 in | out | 2025-06-02 in | out.
                    // Row 1: Holiday | Holiday | Missed | Missed
                    // Row 2: Holiday | Holiday | 08:23 | Missed... 
                    // Let's look closer at screenshot headers:
                    // Headers: Name, Position, Dept, Group, Status, 2025-06-01 (in | out), 2025-06-02 (in | out)
                    // It seems to be a multi-day view or specific date range columns?
                    // Ah, the headers are: "2025-06-01 in | out", "2025-06-02 in | out".
                    // This suggests it's a "Daily Summary" but actually displaying multiple days or a range?
                    // Or maybe it is just "Summary" report.
                    // Title says "สรุปข้อมูลรายวัน" (Daily Summary).
                    // But columns show 2 days. 
                    // I will replicate the columns exactly as shown.
    inStatus: "Holiday",
    outStatus: "Absent",
  },
  {
    id: "3",
    name: "ศรุต ปิ่นประดับภากร",
    position: "Senior Software Developer",
    department: "Human Resources",
    group: "เทเลคอร์ป",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "วันหยุด",
    outTime: "18:01",
    inStatus: "Holiday",
    outStatus: "Normal",
  },
  {
    id: "4",
    name: "ศรุต ปิ่นประดับภากร",
    position: "Senior Software Developer",
    department: "UX/UI Design",
    group: "เทเลคอร์ป",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "ขาดงาน",
    outTime: "ขาดงาน",
    inStatus: "Holiday",
    outStatus: "Absent",
  },
   {
    id: "5",
    name: "ศรุต ปิ่นประดับภากร",
    position: "Senior Software Developer",
    department: "Product Manager",
    group: "เทเลคอร์ป",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "08:23",
    outTime: "ขาดงาน",
    inStatus: "Holiday",
    outStatus: "Absent",
  },
   {
    id: "6",
    name: "ปุณยธร ศรีวัฒนา",
    position: "Junior Software Developer",
    department: "Software Developer",
    group: "เทเลคอร์ป",
    status: "พนักงานปัจจุบัน",
    inDate: "วันหยุด",
    inTime: "วันหยุด",
    outDate: "09:09", // Yellow
    outTime: "18:01",
    inStatus: "Holiday",
    outStatus: "Normal", // Using normal for now but coloring it yellow
  },
];

export default function DailyAttendance() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("20");

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1800px] mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                 {/* Match sidebar icon for Time Attendance */}
                <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                    <div className="text-white font-bold text-lg leading-none">
                        {/* Using text or icon? Screenshot isn't clear on icon, standard is Clock/Calendar */}
                        <Clock className="h-6 w-6 text-white" />
                    </div>
                </div>
                <h1 className="text-2xl font-bold text-gray-800">
                    จัดการข้อมูลลงเวลา <span className="text-gray-400 mx-2">/</span> สรุปข้อมูลรายวัน
                </h1>
            </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-4">
                 {/* Search Bar - Full Width */}
                 <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                    />
                </div>

                {/* Filter & Actions Row */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                     <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
                        <Download className="h-4 w-4 mr-2" />
                        ดาวน์โหลด
                    </Button>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-4 text-xs md:text-sm text-gray-600 items-center">
                        <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-gray-200"></span>
                            <span>วันหยุด/ยื่นลาหยุดประจำสัปดาห์</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                            <span>มาสาย/เลิกงานก่อนเวลา</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-red-500"></span>
                            <span>ขาดงาน</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-black"></span>
                            <span>ลงเวลาปกติ</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-xs md:text-sm">
                        <tr className="h-12 border-b border-orange-100">
                             <th className="px-4 py-3 min-w-[200px]" rowSpan={2}>ชื่อ-นามสกุล</th>
                             <th className="px-4 py-3 min-w-[150px]" rowSpan={2}>ตำแหน่ง</th>
                             <th className="px-4 py-3 min-w-[120px]" rowSpan={2}>แผนก</th>
                             <th className="px-4 py-3 min-w-[100px]" rowSpan={2}>กลุ่ม</th>
                             <th className="px-4 py-3 min-w-[120px]" rowSpan={2}>สถานะ</th>
                             {/* Date Columns Header */}
                             <th className="px-4 py-2 border-l border-orange-100 text-center bg-[#EBCFB2]/70" colSpan={2}>
                                2025-06-01
                             </th>
                             <th className="px-4 py-2 border-l border-orange-100 text-center bg-[#EBCFB2]/70" colSpan={2}>
                                2025-06-02
                             </th>
                        </tr>
                        <tr className="h-10 border-b border-orange-100 bg-[#EBCFB2]/30">
                            {/* Sub-headers for dates */}
                            <th className="px-2 py-2 text-center border-l border-orange-100">in</th>
                            <th className="px-2 py-2 text-center">out</th>
                            <th className="px-2 py-2 text-center border-l border-orange-100">in</th>
                            <th className="px-2 py-2 text-center">out</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-xs md:text-sm">
                        {mockDailyRecords.map((item) => (
                            <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                                <td className="px-4 py-3 text-gray-600">{item.position}</td>
                                <td className="px-4 py-3 text-gray-600">{item.department}</td>
                                <td className="px-4 py-3 text-gray-600">{item.group}</td>
                                <td className="px-4 py-3 text-gray-900">{item.status}</td>
                                
                                {/* 2025-06-01 Data */}
                                <td className="px-2 py-3 text-center border-l border-gray-100 text-gray-400">วันหยุด</td>
                                <td className="px-2 py-3 text-center text-gray-400">วันหยุด</td>

                                {/* 2025-06-02 Data */}
                                <td className={`px-2 py-3 text-center border-l border-gray-100 font-medium ${
                                    item.outDate === "ขาดงาน" ? "text-red-500" : 
                                    item.outDate === "09:09" ? "text-yellow-600" : "text-black"
                                }`}>
                                    {item.outDate === "ขาดงาน" ? "ขาดงาน" : item.outDate}
                                </td>
                                <td className={`px-2 py-3 text-center font-medium ${
                                    item.outTime === "ขาดงาน" || item.outTime === "ขาดงาน" ? "text-red-500" : "text-black"
                                }`}>
                                    {item.outTime}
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
