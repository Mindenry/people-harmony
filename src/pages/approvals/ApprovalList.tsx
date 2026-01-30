import { useState } from "react";
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  ClipboardList,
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
import { Badge } from "@/components/ui/badge";

interface ApprovalRecord {
  id: string;
  employeeId: string;
  name: string;
  employeeStatus: string; // e.g., "ฝึกงาน", "พนักงานปัจจุบัน"
  type: string;
  refNo: string;
  approvalStatus: "Reviewing" | "Approved" | "Rejected" | "Pending";
  startTime: string;
  endTime: string;
}

const mockApprovals: ApprovalRecord[] = [
  {
    id: "1",
    employeeId: "6511800067",
    name: "นางสาวนวตา พุ่มสนธิ",
    employeeStatus: "ฝึกงาน",
    type: "ลงชื่อย้อนหลัง",
    refNo: "3502894003",
    approvalStatus: "Reviewing", // รอการอนุมัติ
    startTime: "2025-08-30 9:40:57",
    endTime: "2025-08-30 9:41:30",
  },
  {
    id: "2",
    employeeId: "651130068",
    name: "นายสมรรถชัย จรัสโสภณ",
    employeeStatus: "ฝึกงาน",
    type: "การลาหยุด",
    refNo: "3502894001",
    approvalStatus: "Approved", // อนุมัติแล้ว
    startTime: "2025-08-30 9:00",
    endTime: "2025-08-30 18:00",
  },
  {
    id: "3",
    employeeId: "651130069",
    name: "นายพลาธร อุดมสวัสดิสุข",
    employeeStatus: "ทดลองงาน",
    type: "ลงชื่อย้อนหลัง",
    refNo: "3502894019",
    approvalStatus: "Reviewing",
    startTime: "2026-03-22",
    endTime: "2025-08-30 9:41:30",
  },
  {
    id: "4",
    employeeId: "651130070",
    name: "นายวรยศ วิไลรัตน์",
    employeeStatus: "พนักงานปัจจุบัน",
    type: "ทำงานล่วงเวลา",
    refNo: "3502894031",
    approvalStatus: "Approved",
    startTime: "2026-03-22",
    endTime: "-",
  },
  {
    id: "5",
    employeeId: "651130071",
    name: "นางดากานดา หงษ์พัตรา",
    employeeStatus: "พนักงานปัจจุบัน",
    type: "ทำงานล่วงเวลา",
    refNo: "3502894057",
    approvalStatus: "Approved",
    startTime: "2026-03-22",
    endTime: "-",
  },
  {
    id: "6",
    employeeId: "651130072",
    name: "นางวรรณภา ณัฐพงศ์คุณากร",
    employeeStatus: "พนักงานปัจจุบัน",
    type: "การลาหยุด",
    refNo: "3502894074",
    approvalStatus: "Approved",
    startTime: "2026-03-22",
    endTime: "2025-08-30 9:41:30",
  },
   {
    id: "7",
    employeeId: "651130073",
    name: "นางพัทธมน อินทรเกียรติ",
    employeeStatus: "พนักงานปัจจุบัน",
    type: "ลงชื่อย้อนหลัง",
    refNo: "3502894069",
    approvalStatus: "Approved",
    startTime: "2026-03-22",
    endTime: "2025-08-30 9:41:30",
  },
];

export default function ApprovalList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const filteredApprovals = mockApprovals.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeId.includes(searchTerm) ||
      item.refNo.includes(searchTerm)
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <span className="text-green-600 font-medium">อนุมัติแล้ว</span>;
      case "Reviewing":
        return <span className="text-orange-600 font-medium">รอการอนุมัติ</span>;
      case "Rejected":
        return <span className="text-red-600 font-medium">ไม่อนุมัติ</span>;
      case "Pending":
      default:
        return <span className="text-gray-600 font-medium">รอตรวจสอบ</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <ClipboardList className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            จัดการการอนุมัติ <span className="text-gray-400 mx-2">/</span> ข้อมูลการอนุมัติ
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
            
            {/* Top Action Section */}
            <div className="p-6 space-y-4">
                 {/* Search Bar - Full Width as per screenshot */}
                 <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ประเภทการอนุมัติ"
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
                    <thead className="bg-[#EBCFB2]/40 text-gray-800 font-semibold sticky top-0 z-10">
                        {/* Using a beige-ish header to match screenshot closer than the gray, or stick to standard? 
                            The screenshot header is distinctly beige. I will use #EBCFB2/40 to match. 
                        */}
                        <tr className="h-12 border-b border-orange-100">
                             <th className="px-6 py-3 w-[12%] text-sm">รหัสพนักงาน</th>
                             <th className="px-6 py-3 w-[20%] text-sm">ผู้ยื่นขอ</th>
                             <th className="px-6 py-3 w-[12%] text-sm">สถานะ</th>
                             <th className="px-6 py-3 w-[15%] text-sm">ประเภทการอนุมัติ</th>
                             <th className="px-6 py-3 w-[12%] text-sm">เลขที่อ้างอิง</th>
                             <th className="px-6 py-3 w-[12%] text-sm">สถานะอนุมัติ</th>
                             <th className="px-6 py-3 w-[10%] text-sm">เวลาเริ่ม</th>
                             <th className="px-6 py-3 w-[10%] text-sm">เวลาสิ้นสุด</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {filteredApprovals.map((item) => (
                            <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group text-sm">
                                <td className="px-6 py-3 text-gray-600 font-mono">{item.employeeId}</td>
                                <td className="px-6 py-3 font-medium text-gray-800">{item.name}</td>
                                <td className="px-6 py-3 text-gray-600">{item.employeeStatus}</td>
                                <td className="px-6 py-3 text-gray-600">{item.type}</td>
                                <td className="px-6 py-3 text-gray-500 font-mono">{item.refNo}</td>
                                <td className="px-6 py-3">
                                    {getStatusBadge(item.approvalStatus)}
                                </td>
                                <td className="px-6 py-3 text-gray-600 truncate">{item.startTime}</td>
                                <td className="px-6 py-3 text-gray-600 truncate">{item.endTime}</td>
                            </tr>
                        ))}
                         {filteredApprovals.length === 0 && (
                            <tr>
                                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Search className="h-12 w-12 text-gray-300" />
                                        <p className="font-medium">ไม่พบข้อมูลการอนุมัติ</p>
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
