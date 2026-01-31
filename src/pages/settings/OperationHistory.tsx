import { useState } from "react";
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Settings,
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

interface HistoryRecord {
  id: string;
  timestamp: string;
  operator: string;
  menu: string;
  operationType: string;
  editDetails: string;
  actionDate: string;
}

const mockHistoryData: HistoryRecord[] = [
  {
    id: "1",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางสาวนวตา พุ่มสนธิ",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2025-03-03",
  },
  {
    id: "2",
    timestamp: "2025-06-18 09:47:00",
    operator: "นายสมรรถชัย จรัสโสภณ",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2025-03-03",
  },
  {
    id: "3",
    timestamp: "2025-06-18 09:47:00",
    operator: "นายพลาธร อุดมสวัสดิสุข",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2025-06-09",
  },
  {
    id: "4",
    timestamp: "2025-06-18 09:47:00",
    operator: "นายวรยศ วิไลรัตน์",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "5",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางดากานดา หงษ์พัตรา",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "6",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางวรรณภา ณัฐพงศ์คุณากร",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "7",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางพัทธมน อินทรเกียรติ",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "8",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางวรรณภา ณัฐพงศ์คุณากร",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "9",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางพัทธมน อินทรเกียรติ",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
  {
    id: "10",
    timestamp: "2025-06-18 09:47:00",
    operator: "นางวรรณภา ณัฐพงศ์คุณากร",
    menu: "จัดการข้อมูลลงเวลา-สรุปข้อมูล",
    operationType: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    editDetails: "ดาวน์โหลดสรุปข้อมูลลงเวลารายวัน",
    actionDate: "2024-03-12",
  },
];

export default function OperationHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const filteredData = mockHistoryData.filter(
    (item) =>
      item.operator.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.menu.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            ตั้งค่า <span className="text-gray-400 mx-2">/</span>{" "}
            ประวัติการดำเนินการ
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
          {/* Top Action Section */}
          <div className="p-6 space-y-4">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหา ผู้ดำเนินการ,เมนูที่แก้ไข"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
              />
            </div>

            {/* Download Button */}
            <div>
              <Button className="bg-[#D97706] hover:bg-[#B45309] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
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
                  <th className="px-6 py-3 min-w-[160px]">เวลา</th>
                  <th className="px-6 py-3 min-w-[180px]">ผู้ดำเนินการ</th>
                  <th className="px-6 py-3 min-w-[200px]">เมนูที่แก้ไข</th>
                  <th className="px-6 py-3 min-w-[200px]">ประเภทการดำเนินการ</th>
                  <th className="px-6 py-3 min-w-[220px]">
                    รายละเอียดการแก้ไขข้อมูล
                  </th>
                  <th className="px-6 py-3 min-w-[120px]">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-sm">
                {filteredData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-orange-50/30 transition-colors h-14 group"
                  >
                    <td className="px-6 py-3 text-gray-600">{item.timestamp}</td>
                    <td className="px-6 py-3 font-medium text-gray-800">
                      {item.operator}
                    </td>
                    <td className="px-6 py-3 text-gray-600">{item.menu}</td>
                    <td className="px-6 py-3 text-gray-600">
                      {item.operationType}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {item.editDetails}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {item.actionDate}
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-gray-500"
                    >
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
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-orange-600 disabled:opacity-50"
                disabled
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1">
                <Button
                  variant="default"
                  className="h-8 w-8 bg-[#D97706] hover:bg-[#B45309] text-white p-0 text-xs rounded-md shadow-sm"
                >
                  1
                </Button>
                <Button
                  variant="ghost"
                  className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md"
                >
                  2
                </Button>
                <Button
                  variant="ghost"
                  className="h-8 w-8 text-gray-600 hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md"
                >
                  3
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600 hover:bg-orange-50"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
