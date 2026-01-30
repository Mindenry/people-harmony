import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Moon,
  Mail,
  Globe,
  Edit,
  RotateCcw,
  Trash2,
  CheckCircle2,
  XCircle,
  Plus,
  Settings,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ApprovalType {
  id: string;
  name: string;
  category: "Time Attendance" | "Human Resources";
  icon: any;
  scope: string;
  lastUpdate: string;
  status: "Active" | "Inactive";
}

const mockApprovalTypes: ApprovalType[] = [
  {
    id: "1",
    name: "ทำงานล่วงเวลา", // Overtime
    category: "Time Attendance",
    icon: Clock,
    scope: "ขอบเขตที่มองเห็น\nมองเห็นทุกคน",
    lastUpdate: "---",
    status: "Active",
  },
  {
    id: "2",
    name: "การลาหยุด", // Leave
    category: "Time Attendance",
    icon: Moon,
    scope: "ขอบเขตที่มองเห็น\nมองเห็นทุกคน",
    lastUpdate: "---",
    status: "Active",
  },
  {
    id: "3",
    name: "ลงชื่อย้อนหลัง", // Retroactive
    category: "Time Attendance",
    icon: Mail,
    scope: "ขอบเขตที่มองเห็น\nมองเห็นทุกคน",
    lastUpdate: "---",
    status: "Active",
  },
  // Duplicated Overtime in screenshot but with different status icon? 
  // Maybe "ทำงานล่วงเวลา" again? Or maybe shift change.
  // I will stick to what seems unique or typical.
  // Screenshot item 4: "ทำงานล่วงเวลา" again.
  {
    id: "4",
    name: "ทำงานล่วงเวลา (พิเศษ)", 
    category: "Time Attendance",
    icon: Clock,
    scope: "ขอบเขตที่มองเห็น\nมองเห็นทุกคน",
    lastUpdate: "---",
    status: "Active", // Screenshot has a green check.
  },
  {
    id: "5",
    name: "ทำงานนอกสถานที่", // Off-site
    category: "Human Resources",
    icon: Globe,
    scope: "ขอบเขตที่มองเห็น\nมองเห็นทุกคน",
    lastUpdate: "---",
    status: "Active",
  },
];

export default function ApprovalSettings() {
  
  const renderApprovalGroup = (category: string, title: string) => {
    const items = mockApprovalTypes.filter(i => i.category === category);
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden mb-6">
        {/* Category Header */}
        <div className="bg-[#EBCFB2]/50 px-6 py-4 flex justify-between items-center border-b border-orange-100">
           <h3 className="font-bold text-gray-800">{title}</h3>
           <div className="flex gap-2">
               <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600 hover:bg-orange-100 rounded-lg">
                   <Edit className="h-4 w-4" />
               </Button>
               <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-lg">
                   <Trash2 className="h-4 w-4" />
               </Button>
           </div>
        </div>

        {/* List Items */}
        <div className="divide-y divide-gray-100">
            {items.map((item) => (
                <div key={item.id} className="p-6 flex flex-col md:flex-row items-center justify-between hover:bg-orange-50/20 transition-colors gap-4">
                    {/* Icon & Name */}
                    <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                        <div className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center bg-white shadow-sm">
                            <item.icon className="h-5 w-5 text-gray-700" />
                        </div>
                        <span className="font-medium text-gray-800">{item.name}</span>
                    </div>

                    {/* Scope */}
                    <div className="flex-1 text-sm text-gray-600 hidden md:block">
                        <p className="font-medium">ขอบเขตที่มองเห็น</p>
                        <p>มองเห็นทุกคน</p>
                    </div>

                    {/* Last Update */}
                    <div className="flex-1 text-sm text-gray-600 hidden md:block text-center">
                        <p className="font-medium">อัพเดทล่าสุด</p>
                        <p>{item.lastUpdate}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-orange-500 hover:text-orange-600 hover:bg-orange-50 border border-orange-200 rounded-lg">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>แก้ไข</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                         {/* History/Restore Icon (Clock like symbol in screenshot) */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-gray-400 hover:text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-lg">
                                        <RotateCcw className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>ประวัติ</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        {/* Status/Delete - Screenshot shows Red Circle or Green Check */}
                        {item.id === "4" ? (
                             <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="h-9 w-9 flex items-center justify-center text-green-500 border border-green-200 rounded-lg bg-green-50">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>ใช้งานอยู่</TooltipContent>
                                </Tooltip>
                             </TooltipProvider>
                        ) : (
                             <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-50 border border-red-200 rounded-lg">
                                            <Trash2 className="h-4 w-4" /> 
                                            {/* Note: Screenshot uses a red circle icon, possibly delete or deactivate. 
                                                Using Trash2 for clear intent, or could use XCircle. 
                                                Screenshot actually has a plain red circle (outline?). 
                                                I'll use Trash for functionality clarity. 
                                            */}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>ลบ</TooltipContent>
                                </Tooltip>
                             </TooltipProvider>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                    <Settings className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">
                    จัดการการอนุมัติ <span className="text-gray-400 mx-2">/</span> ตั้งค่าการอนุมัติ
                </h1>
            </div>

            <div className="flex items-center gap-3">
                <Button variant="outline" className="bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm h-10">
                    สร้างกลุ่มการอนุมัติใหม่
                </Button>
                <Button className="bg-[#D97706] hover:bg-[#B45309] text-white shadow-sm h-10 px-6">
                    สร้างการอนุมัติ
                </Button>
            </div>
        </div>

        {/* Content Groups */}
        {renderApprovalGroup("Time Attendance", "การลงเวลาเข้างาน")}
        {renderApprovalGroup("Human Resources", "ฝ่ายทรัพยากรบุคคล")}

      </div>
    </div>
  );
}
