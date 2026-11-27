import { useState } from "react";
import {
    Search,
    Download,
    ChevronLeft,
    ChevronRight,
    Clock,
    Lightbulb,
    MoreVertical,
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

// Types
interface MonthlyRecord {
    id: string;
    month: string;
    cycle: string;
    status: "Pending" | "Done";
}

interface DailyRecord {
    id: string;
    name: string;
    position: string;
    department: string;
    group: string;
    status: string;
    day1In: string;
    day1Out: string;
    day2In: string;
    day2Out: string;
    day1InStatus: "Normal" | "Late" | "Holiday" | "Absent";
    day1OutStatus: "Normal" | "Early" | "Holiday" | "Absent";
    day2InStatus: "Normal" | "Late" | "Holiday" | "Absent";
    day2OutStatus: "Normal" | "Early" | "Holiday" | "Absent";
}

interface TimeRecordEmployee {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    position: string;
    employeeStatus: string;
    startDate: string;
    probationPassDate: string;
    conditionStatus: "ปกติ" | "ไม่ปกติ";
}

// Mock Data
const monthlyData: MonthlyRecord[] = [
    { id: "1", month: "มกราคม", cycle: "2025-01-01 - 2025-01-31", status: "Done" },
    { id: "2", month: "กุมภาพันธ์", cycle: "2025-02-01 - 2025-02-28", status: "Done" },
    { id: "3", month: "มีนาคม", cycle: "2025-03-01 - 2025-03-31", status: "Done" },
    { id: "4", month: "เมษายน", cycle: "2025-04-01 - 2025-04-30", status: "Done" },
    { id: "5", month: "พฤษภาคม", cycle: "2025-05-01 - 2025-05-31", status: "Done" },
    { id: "6", month: "มิถุนายน", cycle: "2025-06-01 - 2025-06-30", status: "Done" },
    { id: "7", month: "กรกฎาคม", cycle: "2025-07-01 - 2025-07-31", status: "Done" },
];

const dailyRecords: DailyRecord[] = [
    {
        id: "1",
        name: "ศรุต ปิ่นประดับภากร",
        position: "Senior Software Developer",
        department: "Management",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "วันหยุด",
        day2Out: "ขาดงาน",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Holiday",
        day2OutStatus: "Absent",
    },
    {
        id: "2",
        name: "ศรุต ปิ่นประดับภากร",
        position: "Senior Software Developer",
        department: "Admin",
        group: "IT Support",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "วันหยุด",
        day2Out: "08:23",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Holiday",
        day2OutStatus: "Normal",
    },
    {
        id: "3",
        name: "ศรุต ปิ่นประดับภากร",
        position: "Senior Software Developer",
        department: "Human Resources",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "08:56",
        day2Out: "18:01",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Normal",
        day2OutStatus: "Normal",
    },
    {
        id: "4",
        name: "ศรุต ปิ่นประดับภากร",
        position: "Senior Software Developer",
        department: "UX/UI Design",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "ขาดงาน",
        day2Out: "ขาดงาน",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Absent",
        day2OutStatus: "Absent",
    },
    {
        id: "5",
        name: "ศรุต ปิ่นประดับภากร",
        position: "Senior Software Developer",
        department: "Product Manager",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "08:23",
        day2Out: "ขาดงาน",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Normal",
        day2OutStatus: "Absent",
    },
    {
        id: "6",
        name: "ปุณยธร ศรีวัฒนา",
        position: "Junior Software Developer",
        department: "Software Developer",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "09:09",
        day2Out: "18:01",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Late",
        day2OutStatus: "Normal",
    },
    {
        id: "7",
        name: "ปุณยธร ศรีวัฒนา",
        position: "Junior Software Developer",
        department: "Software Developer",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "ขาดงาน",
        day2Out: "ขาดงาน",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Absent",
        day2OutStatus: "Absent",
    },
    {
        id: "8",
        name: "ปุณยธร ศรีวัฒนา",
        position: "Junior Software Developer",
        department: "Software Developer",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "กำลังนอกพื้นที่ 08:12",
        day2Out: "18:00",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Normal",
        day2OutStatus: "Normal",
    },
    {
        id: "9",
        name: "ปุณยธร ศรีวัฒนา",
        position: "Junior Software Developer",
        department: "Software Developer",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "08:56",
        day2Out: "18:01",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Normal",
        day2OutStatus: "Normal",
    },
    {
        id: "10",
        name: "พีรวุฒิ จันทร์โชซา",
        position: "Junior Software Developer",
        department: "Software Developer",
        group: "เทเลคอร์ป",
        status: "พนักงานปัจจุบัน",
        day1In: "วันหยุด",
        day1Out: "วันหยุด",
        day2In: "08:45",
        day2Out: "18:09",
        day1InStatus: "Holiday",
        day1OutStatus: "Holiday",
        day2InStatus: "Normal",
        day2OutStatus: "Normal",
    },
];

const timeRecordEmployees: TimeRecordEmployee[] = [
    {
        id: "1",
        employeeId: "6511800067",
        name: "นางสาวนวตา พุ่มสนธิ",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "ฝึกงาน",
        startDate: "2025-03-03",
        probationPassDate: "2025-08-30",
        conditionStatus: "ปกติ",
    },
    {
        id: "2",
        employeeId: "6511130068",
        name: "นายสมรรถชัย จรัสโสภณ",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "ฝึกงาน",
        startDate: "2025-03-03",
        probationPassDate: "2025-08-30",
        conditionStatus: "ปกติ",
    },
    {
        id: "3",
        employeeId: "6511130069",
        name: "นายพลาธร อุดมสวัสดิสุข",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "ทดลองงาน",
        startDate: "2025-06-09",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "4",
        employeeId: "6511130070",
        name: "นายวรยศ วิไลรัตน์",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "5",
        employeeId: "6511130071",
        name: "นางดากานดา หงษ์พัตรา",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "6",
        employeeId: "6511130072",
        name: "นางวรรณภา ณัฐพงศ์คุณากร",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "7",
        employeeId: "6511130073",
        name: "นางพัทธมน อินทรเกียรติ",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "8",
        employeeId: "6511130072",
        name: "นางวรรณภา ณัฐพงศ์คุณากร",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "9",
        employeeId: "6511130073",
        name: "นางพัทธมน อินทรเกียรติ",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
    {
        id: "10",
        employeeId: "6511130072",
        name: "นางวรรณภา ณัฐพงศ์คุณากร",
        department: "Software Developer",
        position: "Senior Software Developer",
        employeeStatus: "พนักงานปัจจุบัน",
        startDate: "2024-03-12",
        probationPassDate: "2026-03-22",
        conditionStatus: "ปกติ",
    },
];

type TabType = "monthly" | "daily" | "record";

export default function DailyOperations() {
    const [activeTab, setActiveTab] = useState<TabType>("daily");
    const [year, setYear] = useState("2025");
    const [searchTerm, setSearchTerm] = useState("");
    const [itemsPerPage, setItemsPerPage] = useState("20");

    const getStatusColor = (status: string, value: string) => {
        if (value === "วันหยุด" || status === "Holiday") return "text-muted-foreground/70";
        if (value === "ขาดงาน" || status === "Absent") return "text-red-500";
        if (status === "Late" || status === "Early") return "text-yellow-600";
        return "text-black";
    };

    const filteredTimeRecords = timeRecordEmployees.filter(
        (item) =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.employeeId.includes(searchTerm) ||
            item.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredDailyRecords = dailyRecords.filter(
        (item) =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1800px] mx-auto space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                            <Clock className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground">
                            จัดการข้อมูลลงเวลา <span className="text-muted-foreground/70 mx-2">/</span>
                            {activeTab === "monthly" && "สรุปข้อมูลรายเดือน"}
                            {activeTab === "daily" && "สรุปข้อมูลรายวัน"}
                            {activeTab === "record" && "บันทึกการลงเวลา"}
                        </h1>
                    </div>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col min-h-[600px]">
                    {/* Tab Navigation */}
                    <div className="p-6 pb-4 space-y-4">
                        <div className="flex flex-wrap items-center gap-4">
                            {/* Tabs */}
                            <div className="flex bg-muted rounded-lg p-1">
                                <button
                                    onClick={() => setActiveTab("monthly")}
                                    className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === "monthly"
                                        ? "bg-[#C25E09] text-white shadow-sm"
                                        : "text-muted-foreground hover:text-gray-900"
                                        }`}
                                >
                                    ข้อมูลรายเดือน
                                </button>
                                <button
                                    onClick={() => setActiveTab("daily")}
                                    className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === "daily"
                                        ? "bg-[#C25E09] text-white shadow-sm"
                                        : "text-muted-foreground hover:text-gray-900"
                                        }`}
                                >
                                    ข้อมูลรายวัน
                                </button>
                                <button
                                    onClick={() => setActiveTab("record")}
                                    className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === "record"
                                        ? "bg-[#C25E09] text-white shadow-sm"
                                        : "text-muted-foreground hover:text-gray-900"
                                        }`}
                                >
                                    บันทึกการลงเวลา
                                </button>
                            </div>

                            {/* Actions based on tab */}
                            {activeTab === "monthly" && (
                                <div className="flex items-center gap-4 ml-auto">
                                    <Button className="bg-[#C25E09] hover:bg-[#A04D07] text-white h-10 px-4 rounded-lg shadow-sm font-medium">
                                        <div className="bg-white/20 p-1 rounded-full mr-2">
                                            <Clock className="h-3 w-3" />
                                        </div>
                                        ตั้งค่าการคำนวณเวลา
                                    </Button>
                                    <Select value={year} onValueChange={setYear}>
                                        <SelectTrigger className="w-[120px] h-10 bg-[#C25E09] text-white border-none rounded-lg shadow-sm font-medium">
                                            <SelectValue placeholder="2025" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="2024">2024</SelectItem>
                                            <SelectItem value="2025">2025</SelectItem>
                                            <SelectItem value="2026">2026</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>

                        {/* Search and Actions for daily/record tabs */}
                        {(activeTab === "daily" || activeTab === "record") && (
                            <div className="space-y-4">
                                <div className="relative w-full">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                                    <Input
                                        placeholder={
                                            activeTab === "daily"
                                                ? "ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง"
                                                : "ค้นหา ชื่อ-นามสกุล,รหัสพนักงาน,ตำแหน่ง,เบอร์โทรศัพท์"
                                        }
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
                                    />
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                                    <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-10 px-6 rounded-lg shadow-sm font-medium min-w-[140px]">
                                        <Download className="h-4 w-4 mr-2" />
                                        ดาวน์โหลด
                                    </Button>

                                    {activeTab === "daily" && (
                                        <div className="flex flex-wrap gap-4 text-xs md:text-sm text-muted-foreground items-center">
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
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 w-full overflow-auto">
                        {/* Monthly Tab */}
                        {activeTab === "monthly" && (
                            <div>
                                <div className="grid grid-cols-2 bg-transparent px-6 py-4 border-b border-orange-100 text-sm font-semibold text-foreground">
                                    <div>การลงเวลารายเดือน</div>
                                    <div className="pl-8">รอบการคำนวณลงเวลา</div>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {monthlyData.map((item) => (
                                        <div
                                            key={item.id}
                                            className="grid grid-cols-2 px-6 py-5 hover:bg-orange-50/30 transition-colors group items-center"
                                        >
                                            <div className="font-medium text-foreground text-sm">
                                                {item.month}
                                            </div>
                                            <div className="text-muted-foreground text-sm pl-8">
                                                {item.cycle}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Daily Tab */}
                        {activeTab === "daily" && (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10 text-xs md:text-sm">
                                    <tr className="h-12 border-b border-orange-100">
                                        <th className="px-4 py-3 min-w-[200px]" rowSpan={2}>
                                            ชื่อ-นามสกุล
                                        </th>
                                        <th className="px-4 py-3 min-w-[150px]" rowSpan={2}>
                                            ตำแหน่ง
                                        </th>
                                        <th className="px-4 py-3 min-w-[120px]" rowSpan={2}>
                                            แผนก
                                        </th>
                                        <th className="px-4 py-3 min-w-[100px]" rowSpan={2}>
                                            กลุ่ม
                                        </th>
                                        <th className="px-4 py-3 min-w-[120px]" rowSpan={2}>
                                            สถานะ
                                        </th>
                                        <th
                                            className="px-4 py-2 border-l border-orange-100 text-center bg-[#EBCFB2]/70"
                                            colSpan={2}
                                        >
                                            2025-06-01
                                        </th>
                                        <th
                                            className="px-4 py-2 border-l border-orange-100 text-center bg-[#EBCFB2]/70"
                                            colSpan={2}
                                        >
                                            2025-06-02
                                        </th>
                                    </tr>
                                    <tr className="h-10 border-b border-orange-100 bg-[#EBCFB2]/30">
                                        <th className="px-2 py-2 text-center border-l border-orange-100">
                                            in
                                        </th>
                                        <th className="px-2 py-2 text-center">out</th>
                                        <th className="px-2 py-2 text-center border-l border-orange-100">
                                            in
                                        </th>
                                        <th className="px-2 py-2 text-center">out</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white text-xs md:text-sm">
                                    {filteredDailyRecords.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-orange-50/30 transition-colors h-14 group"
                                        >
                                            <td className="px-4 py-3 font-medium text-foreground">
                                                {item.name}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {item.position}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {item.department}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">{item.group}</td>
                                            <td className="px-4 py-3 text-gray-900">{item.status}</td>
                                            <td
                                                className={`px-2 py-3 text-center border-l border-border font-medium ${getStatusColor(
                                                    item.day1InStatus,
                                                    item.day1In
                                                )}`}
                                            >
                                                {item.day1In}
                                            </td>
                                            <td
                                                className={`px-2 py-3 text-center font-medium ${getStatusColor(
                                                    item.day1OutStatus,
                                                    item.day1Out
                                                )}`}
                                            >
                                                {item.day1Out}
                                            </td>
                                            <td
                                                className={`px-2 py-3 text-center border-l border-border font-medium ${getStatusColor(
                                                    item.day2InStatus,
                                                    item.day2In
                                                )}`}
                                            >
                                                {item.day2In}
                                            </td>
                                            <td
                                                className={`px-2 py-3 text-center font-medium ${getStatusColor(
                                                    item.day2OutStatus,
                                                    item.day2Out
                                                )}`}
                                            >
                                                {item.day2Out}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {/* Time Record Tab */}
                        {activeTab === "record" && (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10 text-sm">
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
                                    {filteredTimeRecords.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-orange-50/30 transition-colors h-14 group"
                                        >
                                            <td className="px-6 py-3 text-muted-foreground font-mono">
                                                {item.employeeId}
                                            </td>
                                            <td className="px-6 py-3 font-medium text-foreground">
                                                {item.name}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {item.department}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {item.position}
                                            </td>
                                            <td className="px-6 py-3 text-gray-900 font-medium">
                                                {item.employeeStatus}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {item.startDate}
                                            </td>
                                            <td className="px-6 py-3 text-muted-foreground">
                                                {item.probationPassDate}
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <span className="text-orange-600 font-medium">
                                                    {item.conditionStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredTimeRecords.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-6 py-12 text-center text-muted-foreground"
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
                        )}
                    </div>

                    {/* Pagination - for daily and record tabs */}
                    {(activeTab === "daily" || activeTab === "record") && (
                        <div className="p-4 border-t border-border flex items-center justify-between bg-white">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground pl-2">
                                <span>แสดงผลทีละ (หน้า)</span>
                                <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                                    <SelectTrigger className="w-[70px] h-8 border-border bg-white">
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
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground/70 hover:text-orange-600 disabled:opacity-50"
                                    disabled
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="default"
                                        className="h-8 w-8 bg-[#C2410C] hover:bg-[#9A3412] text-white p-0 text-xs rounded-md shadow-sm"
                                    >
                                        1
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className="h-8 w-8 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md"
                                    >
                                        2
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        className="h-8 w-8 text-muted-foreground hover:bg-orange-50 hover:text-orange-600 p-0 text-xs rounded-md"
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
                    )}
                </div>
            </div>
        </div>
    );
}
