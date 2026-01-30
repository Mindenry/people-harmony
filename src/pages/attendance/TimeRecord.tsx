import { useState } from "react";
import { 
  Search, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TimeRecordEmployee {
  id: string;
  employeeId: string;
  name: string;
  department: string;
  position: string;
  status: string; // e.g. "ฝึกงาน", "ทดลองงาน", "พนักงานปัจจุบัน"
  startDate: string;
  probationPassDate: string;
  conditionStatus: "ปกติ" | "ไม่ปกติ"; // Status column at the end
}

const mockEmployees: TimeRecordEmployee[] = [
  {
    id: "1",
    employeeId: "6511800067",
    name: "นางสาวนวตา พุ่มสนธิ",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "ฝึกงาน",
    startDate: "2025-03-03",
    probationPassDate: "2025-08-30",
    conditionStatus: "ปกติ",
  },
  {
    id: "2",
    employeeId: "651130068",
    name: "นายสมรรถชัย จรัสโสภณ",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "ฝึกงาน",
    startDate: "2025-03-03",
    probationPassDate: "2025-08-30",
    conditionStatus: "ปกติ",
  },
  {
    id: "3",
    employeeId: "651130069",
    name: "นายพลาธร อุดมสวัสดิสุข",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "ทดลองงาน",
    startDate: "2025-06-09",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
  {
    id: "4",
    employeeId: "651130070",
    name: "นายวรยศ วิไลรัตน์",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
    {
    id: "5",
    employeeId: "651130071",
    name: "นางดากานดา หงษ์พัตรา",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
  {
    id: "6",
    employeeId: "651130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
   {
    id: "7",
    employeeId: "651130073",
    name: "นางพัทธมน อินทรเกียรติ",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
  {
    id: "8",
    employeeId: "651130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
    {
    id: "9",
    employeeId: "651130073",
    name: "นางพัทธมน อินทรเกียรติ",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
  {
    id: "10",
    employeeId: "651130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร",
    department: "Software Developer",
    position: "Senior Software Developer",
    status: "พนักงานปัจจุบัน",
    startDate: "2024-03-12",
    probationPassDate: "2026-03-22",
    conditionStatus: "ปกติ",
  },
];

export default function TimeRecord() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const filteredEmployees = mockEmployees.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeId.includes(searchTerm) ||
      item.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Page Header (Matching Screenshot: Manage Employees / Employee Info) 
            Note: User explicitly said this is 'Time Record' menu, so we keep the layout code here. 
            The Header text in screenshot says "จัดการพนักงาน / ข้อมูลพนักงาน" which is Employee Info.
            But sidebar active is "บันทึกลงเวลา" (Time Record).
            I will use the Title "จัดการพนักงาน" as per screenshot to be safe, or "จัดการข้อมูลลงเวลา"?
            Let's use "จัดการข้อมูลลงเวลา / บันทึกลงเวลา" to match the sidebar logically, 
            but if user wants EXACT text match to screenshot even if it's wrong, 
            I'll use "จัดการข้อมูลลงเวลา / ข้อมูลการลงเวลา" for now to be safe and logical.
        */}
        <div className="flex items-center gap-3 mb-4">
           {/* Sidebar active icon is Timer/Clock, so we use Clock here */}
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
             จัดการข้อมูลลงเวลา <span className="text-gray-400 mx-2">/</span> บันทึกลงเวลา
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-4">
                 {/* Search Bar - Full Width as per screenshot */}
                 <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="ดิ้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง,เบอร์โทรศัพท์"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                    />
                </div>

                {/* Download Button */}
                <div>
                     <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm border border-transparent font-medium min-w-[140px]">
                        <Download className="h-4 w-4 mr-2" />
                        ดาวน์โหลด
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10 text-sm">
                        <tr className="h-12 border-b border-orange-100">
                             <th className="px-6 py-3 w-[10%]">รหัสพนักงาน</th>
                             <th className="px-6 py-3 w-[15%]">ชื่อ-นามสกุล</th>
                             <th className="px-6 py-3 w-[15%]">แผนก</th>
                             <th className="px-6 py-3 w-[15%]">ตำแหน่ง</th>
                             <th className="px-6 py-3 w-[10%]">สถานะพนักงาน</th>
                             <th className="px-6 py-3 w-[10%]">วันที่เริ่มงาน</th>
                             <th className="px-6 py-3 w-[10%]">วันที่ผ่านทดลองงาน</th>
                             <th className="px-6 py-3 w-[10%] text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-sm">
                        {filteredEmployees.map((item) => (
                            <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-6 py-3 text-gray-600 font-mono">{item.employeeId}</td>
                                <td className="px-6 py-3 font-medium text-gray-800">{item.name}</td>
                                <td className="px-6 py-3 text-gray-600">{item.department}</td>
                                <td className="px-6 py-3 text-gray-600">{item.position}</td>
                                <td className="px-6 py-3 text-gray-900 font-medium">{item.status}</td>
                                <td className="px-6 py-3 text-gray-600">{item.startDate}</td>
                                <td className="px-6 py-3 text-gray-600">{item.probationPassDate}</td>
                                <td className="px-6 py-3 text-center">
                                    <span className="text-orange-600 font-medium">
                                        {item.conditionStatus}
                                    </span>
                                </td>
                            </tr>
                        ))}
                         {filteredEmployees.length === 0 && (
                            <tr>
                                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Search className="h-12 w-12 text-gray-300" />
                                        <p className="font-medium">ไม่พบข้อมูล</p>
                                    </div>
                                </td>
                            </tr>
                        )}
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
