import { useState } from "react";
import { 
  Search, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  ChevronDown,
  Camera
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

interface PhotoRecord {
  id: string;
  employeeId: string;
  name: string;
  company: string;
  position: string;
  group: string;
}

const mockPhotoRecords: PhotoRecord[] = [
  { id: "1", employeeId: "6511800067", name: "นางสาวนวตา พุ่มสนธิ", company: "บริษัทเทเลคอร์ป", position: "IT Support", group: "บริษัทเทเลคอร์ป" },
  { id: "2", employeeId: "6511130068", name: "นายสมรรถชัย จรัสโสภณ", company: "บริษัทเทเลคอร์ป", position: "IT Support", group: "บริษัทเทเลคอร์ป" },
  { id: "3", employeeId: "6511130069", name: "นายพลาธร อุดมสวัสดิสุข", company: "บริษัทเทเลคอร์ป", position: "Project Cooedinator", group: "บริษัทเทเลคอร์ป" },
  { id: "4", employeeId: "6511130070", name: "นายวรยศ วิไลรัตน์", company: "Officer", position: "Admin", group: "บริษัทเทเลคอร์ป" },
  { id: "5", employeeId: "651130071", name: "นางดากานดา หงษ์พัตรา", company: "Officer", position: "Product Manager", group: "บริษัทเทเลคอร์ป" },
  { id: "6", employeeId: "651130072", name: "นางวรรณภา ณัฐพงศ์คุณากร", company: "Officer", position: "Product Manager", group: "บริษัทเทเลคอร์ป" },
  { id: "7", employeeId: "651130073", name: "นางพัทธมน อินทรเกียรติ", company: "HR", position: "Human Resources", group: "บริษัทเทเลคอร์ป" },
  { id: "8", employeeId: "651130072", name: "นางวรรณภา ณัฐพงศ์คุณากร", company: "Management", position: "Product Manager", group: "บริษัทเทเลคอร์ป" },
  { id: "9", employeeId: "651130073", name: "นางพัทธมน อินทรเกียรติ", company: "Management", position: "Product Manager", group: "บริษัทเทเลคอร์ป" },
  { id: "10", employeeId: "651130072", name: "นางวรรณภา ณัฐพงศ์คุณากร", company: "Software Developer", position: "Senior Software Developer", group: "บริษัทเทเลคอร์ป" },
];

export default function OriginalPhotos() {
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");

  const filteredRecords = mockPhotoRecords.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.employeeId.includes(searchTerm)
  );

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                 {/* Match sidebar icon for Time Attendance */}
                <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                    <Camera className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-foreground">
                    จัดการข้อมูลลงเวลา <span className="text-muted-foreground/70 mx-2">/</span> แก้ไขภาพต้นฉบับ
                </h1>
            </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">
            
            {/* Search Section */}
            <div className="p-6">
                 <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                    <Input
                        placeholder="ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-11 border-border bg-muted/40/20 focus:bg-white rounded-lg w-full"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 w-full overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10 text-sm">
                        <tr className="h-12 border-b border-orange-100">
                             <th className="px-6 py-3 w-[15%]">รหัสพนักงาน</th>
                             <th className="px-6 py-3 w-[20%]">ชื่อ-นามสกุล</th>
                             <th className="px-6 py-3 w-[15%]">แผนก</th>
                             <th className="px-6 py-3 w-[15%]">ตำแหน่ง</th>
                             <th className="px-6 py-3 w-[15%]">กลุ่ม</th>
                             <th className="px-6 py-3 w-[20%] text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white text-sm">
                        {filteredRecords.map((item) => (
                            <tr key={item.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                                <td className="px-6 py-3 text-muted-foreground font-mono">{item.employeeId}</td>
                                <td className="px-6 py-3 font-medium text-foreground">{item.name}</td>
                                <td className="px-6 py-3 text-muted-foreground">{item.company}</td>
                                <td className="px-6 py-3 text-muted-foreground">{item.position}</td>
                                <td className="px-6 py-3 text-gray-900">{item.group}</td>
                                <td className="px-6 py-3">
                                    <div className="flex items-center justify-center gap-4">
                                        <button className="text-[#C25E09] hover:text-[#A04D07] text-xs font-semibold hover:underline">
                                           รายละเอียด
                                        </button>
                                        <button className="text-[#C25E09] hover:text-[#A04D07] text-xs font-semibold hover:underline">
                                           ดูรูปตั้งต้น
                                        </button>
                                        <button className="text-[#C25E09] hover:text-[#A04D07] text-xs font-semibold hover:underline">
                                           รีเซ็ตรูปตั้งต้น
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                 <div className="flex items-center gap-2 text-sm text-muted-foreground pl-2">
                    <span>แสดงผลทีละ (หน้า)</span>
                    <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                        <SelectTrigger className="w-[70px] h-8 border-border bg-white">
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
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/70 hover:text-orange-600 disabled:opacity-50" disabled>
                         <ChevronLeft className="h-4 w-4" />
                     </Button>
                     <div className="flex items-center gap-1">
                         <Button variant="default" className="h-8 w-8 bg-[#C2410C] hover:bg-[#9A3412] text-white p-0 text-xs rounded-md shadow-sm">1</Button>
                         <Button variant="ghost" className="h-8 w-8 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">2</Button>
                         <Button variant="ghost" className="h-8 w-8 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md">3</Button>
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
