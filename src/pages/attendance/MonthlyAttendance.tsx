import { useState } from "react";
import { 
  Download, 
  Lightbulb,
  Clock,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MonthlyRecord {
  id: string;
  month: string;
  cycle: string; // "2025-01-01 - 2025-01-31"
  status: "Pending" | "Done"; // Represented by icon
}

const monthlyData: MonthlyRecord[] = [
  { id: "1", month: "มกราคม", cycle: "2025-01-01 - 2025-01-31", status: "Done" },
  { id: "2", month: "กุมภาพันธ์", cycle: "2025-02-01 - 2025-02-28", status: "Done" },
  { id: "3", month: "มีนาคม", cycle: "2025-03-01 - 2025-03-31", status: "Done" },
  { id: "4", month: "เมษายน", cycle: "2025-04-01 - 2025-04-30", status: "Done" },
  { id: "5", month: "พฤษภาคม", cycle: "2025-05-01 - 2025-05-31", status: "Done" },
  { id: "6", month: "มิถุนายน", cycle: "2025-06-01 - 2025-06-30", status: "Done" },
  { id: "7", month: "กรกฎาคม", cycle: "2025-07-01 - 2025-07-31", status: "Done" },
  { id: "8", month: "สิงหาคม", cycle: "2025-08-01 - 2025-08-31", status: "Done" },
];

export default function MonthlyAttendance() {
  const [year, setYear] = useState("2025");

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                 {/* Match sidebar icon for Time Attendance */}
                <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                    <Clock className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">
                    จัดการข้อมูลลงเวลา <span className="text-gray-400 mx-2">/</span> สรุปข้อมูลรายเดือน
                </h1>
            </div>
        </div>

        {/* Year Selector & Action Button */}
        <div className="flex justify-between items-center">
            <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-[180px] h-10 bg-[#C25E09] text-white border-none rounded-lg shadow-sm font-medium">
                    <SelectValue placeholder="2025" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2026">2026</SelectItem>
                </SelectContent>
            </Select>

            <Button className="bg-[#C25E09] hover:bg-[#A04D07] text-white h-10 px-4 rounded-lg shadow-sm font-medium">
                <div className="bg-white/20 p-1 rounded-full mr-2">
                    <Clock className="h-3 w-3" />
                </div>
                ตั้งค่าการคำนวณเวลา
            </Button>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            
            {/* Table Header Group - Beige Background */}
            <div className="grid grid-cols-3 bg-[#EBCFB2]/50 px-6 py-4 border-b border-orange-100 text-sm font-semibold text-gray-800">
                <div>การลงเวลารายเดือน</div>
                <div className="pl-8">รอบการคำนวณลงเวลา</div>
                <div className="text-center">การดำเนินการ</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-100">
                {monthlyData.map((item) => (
                    <div key={item.id} className="grid grid-cols-3 px-6 py-5 hover:bg-orange-50/30 transition-colors group items-center">
                        <div className="font-medium text-gray-800 text-sm">
                            {item.month}
                        </div>
                        <div className="text-gray-600 text-sm pl-8">
                            {item.cycle}
                        </div>
                        <div className="flex justify-center">
                            {/* The orange lightbulb/exclamation mark icon from screenshot. 
                                It looks like an orange icon with a question mark or lightbulb?
                                I will use Lightbulb for now as it matches "status/check" concept vaguely relative to the unique icon in screenshot.
                                Actually in screenshot it is an orange circular icon with a white symbol inside.
                                Let's use Lightbulb in orange color.
                            */}
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[#C25E09] hover:bg-orange-50 rounded-full">
                                <Lightbulb className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Footer / Pagination empty as screenshot shows full list. */}
             <div className="h-4 bg-white"></div>
        </div>
      </div>
    </div>
  );
}
