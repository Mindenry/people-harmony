import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Clock, ChevronLeft } from "lucide-react";

const days = [
  { id: "mon", label: "วันจันทร์", default: true },
  { id: "tue", label: "วันอังคาร", default: true },
  { id: "wed", label: "วันพุธ", default: true },
  { id: "thu", label: "วันพฤหัสบดี", default: true },
  { id: "fri", label: "วันศุกร์", default: true },
  { id: "sat", label: "วันเสาร์", default: false },
  { id: "sun", label: "วันอาทิตย์", default: false },
];

export default function TimeGroupForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    groupName: "",
    approver: "อรจิรา พุทธศิลป์ประทีป",
    scanType: "anywhere",
  });

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-20">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="flex items-center gap-2">
                 <Link to="/attendance/settings" className="text-muted-foreground/70 hover:text-muted-foreground transition-colors">
                    ตั้งค่าการลงเวลา
                 </Link>
                 <span className="text-gray-300">/</span>
                <h1 className="text-2xl font-bold text-foreground">
                    สร้างกลุ่ม
                </h1>
            </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-8 min-h-[800px]">
            <div className="space-y-8 max-w-5xl mx-auto pt-4">
                
                {/* Group Name */}
                <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                    <Label className="text-right font-medium text-foreground text-base">ชื่อกลุ่ม</Label>
                    <Input 
                        placeholder="ระบุชื่อกลุ่มเพื่อค้นหา" 
                        className="bg-white h-11 border-border focus:border-orange-500 focus:ring-orange-500/20" 
                    />
                </div>

                {/* Employees */}
                <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                    <Label className="text-right font-medium text-foreground text-base">เลือกพนักงาน</Label>
                    <Input 
                        placeholder="0 คน" 
                        readOnly 
                        className="bg-muted/40 text-muted-foreground cursor-not-allowed h-11 border-border" 
                    />
                </div>

                 {/* Approver */}
                 <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                    <Label className="text-right font-medium text-foreground text-base">ผู้รับผิดชอบกลุ่มการลงเวลา</Label>
                    <Input 
                        value={formData.approver} 
                        readOnly 
                        className="bg-white h-11 border-border" 
                    />
                </div>

                {/* Scan Logic */}
                <div className="grid grid-cols-[220px_1fr] items-start gap-6">
                    <Label className="text-right font-medium text-foreground pt-2 text-base">กำหนดการลงชื่อเข้ากลุ่ม</Label>
                    <RadioGroup defaultValue="anywhere" className="flex flex-wrap gap-6 pt-2">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="anywhere" id="r1" className="text-orange-600 border-orange-600" />
                            <div className="grid gap-0.5">
                                <Label htmlFor="r1" className="text-orange-600 font-medium text-base">กำหนดเวลาการลงชื่อเข้าออก</Label>
                                <span className="text-xs text-muted-foreground">ทุกคนในกลุ่มจะต้องลงชื่อเข้าระบบตามเวลาที่กำหนด</span>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="restricted" id="r2" />
                            <Label htmlFor="r2" className="text-foreground text-base">ไม่จำกัดเวลาลงชื่อเข้าออก</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="hybrid" id="r3" />
                            <Label htmlFor="r3" className="text-foreground text-base">ตั้งกะงาน</Label>
                        </div>
                         <div className="flex items-center space-x-2">
                            <RadioGroupItem value="none" id="r4" />
                            <Label htmlFor="r4" className="text-foreground text-base">ไม่จำเป็นต้องลงชื่อเข้างาน</Label>
                        </div>
                    </RadioGroup>
                </div>

                 {/* Shift Settings */}
                 <div className="grid grid-cols-[220px_1fr] items-start gap-6">
                    <Label className="text-right font-medium text-foreground pt-2 text-base">การตั้งค่ากะ</Label>
                    <div className="space-y-4 w-full">
                         <div className="flex items-center gap-2 bg-orange-50/50 p-2 rounded-lg border border-orange-100 w-fit">
                            <span className="font-bold text-sm text-foreground pl-2">ตั้งค่าด่วน:</span>
                            <span className="text-sm text-muted-foreground">1 Default Shift 09:00-18:00</span>
                            <span className="text-sm text-orange-600 cursor-pointer hover:underline font-medium px-2">แก้ไข</span>
                         </div>

                         {/* Table */}
                         <div className="border border-border rounded-lg overflow-hidden shadow-sm">
                             <table className="w-full text-sm">
                                 <thead className="bg-[#EBCFB2]/40 bg-opacity-50">
                                     <tr>
                                         <th className="w-16 py-3 text-center border-r border-orange-100 bg-[#EBCFB2]">
                                             <Checkbox className="border-gray-600 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600" />
                                         </th>
                                         <th className="px-6 py-3 text-left font-semibold text-foreground border-r border-[#D9BBA0] bg-[#EBCFB2]">วันธรรมดา</th>
                                         <th className="px-6 py-3 text-left font-semibold text-foreground border-r border-[#D9BBA0] bg-[#EBCFB2]">กะการทำงาน</th>
                                         <th className="px-6 py-3 text-center font-semibold text-foreground bg-[#EBCFB2]">ดำเนินการ</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-gray-100">
                                     {days.map((day) => (
                                         <tr key={day.id} className="bg-white hover:bg-orange-50/20 transition-colors">
                                             <td className="py-3 text-center border-r border-border">
                                                 <Checkbox defaultChecked={day.default} className="border-gray-400 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600" />
                                             </td>
                                             <td className="px-6 py-3 border-r border-border text-foreground font-medium">{day.label}</td>
                                             <td className="px-6 py-3 border-r border-border text-muted-foreground">
                                                {day.default ? "Default Shift 09:00-18:00" : "-"}
                                             </td>
                                             <td className="px-6 py-3 text-center">
                                                 <span className="text-orange-600 cursor-pointer hover:underline font-medium hover:text-orange-800">แก้ไข</span>
                                             </td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         </div>
                    </div>
                </div>

                {/* Calculation Conditions */}
                <div className="grid grid-cols-[220px_1fr] items-center gap-6 pt-2">
                    <Label className="text-right font-medium text-foreground text-base">เงื่อนไขการคำนวณเวลาทำงาน<span className="text-red-500 ml-1">*</span></Label>
                    <div className="grid grid-cols-[100px_100px_1fr] gap-4 items-center">
                        <span className="text-sm text-muted-foreground">ทำงานครบ</span>
                        <Input className="h-9 text-center" />
                        <span className="text-sm text-muted-foreground">ชั่วโมง นับเป็นการทำงานเต็มวัน</span>
                    </div>
                </div>
                 <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                    <div />
                    <div className="grid grid-cols-[100px_100px_1fr] gap-4 items-center">
                        <span className="text-sm text-muted-foreground">ทำงานครบ</span>
                        <Input className="h-9 text-center" />
                        <span className="text-sm text-muted-foreground">ชั่วโมง นับเป็นการทำงานครึ่งวัน</span>
                    </div>
                </div>

                {/* Holiday Settings */}
                <div className="grid grid-cols-[220px_1fr] items-center gap-6 pt-4">
                    <Label className="text-right font-medium text-foreground text-base">ตั้งค่าวันหยุดตามประเพณี</Label>
                    <div className="flex items-center gap-4 p-4 bg-muted/40 rounded-lg border border-border w-fit">
                        <Checkbox id="holidays" className="data-[state=checked]:bg-orange-600" />
                        <Label htmlFor="holidays" className="font-bold text-foreground">อ้างอิง</Label>
                        <Input placeholder="วันหยุดประจำปี" className="w-[200px] h-9 bg-white" disabled />
                        <span className="font-medium text-muted-foreground ml-2">เป็นวันหยุดอัตโนมัติ</span>
                    </div>
                </div>

                 {/* Checkboxes */}
                 <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-4">
                    <Label className="text-right font-medium text-foreground pt-1 text-base">ระยะของการเข้างาน</Label>
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                             <Checkbox id="late" className="border-gray-400 data-[state=checked]:bg-orange-600" />
                             <Label htmlFor="late" className="font-bold text-foreground">เปิดใช้งานระบบสแกนหน้าเข้างาน</Label>
                        </div>

                         <div className="flex items-center gap-8">
                             <span className="text-sm font-medium w-40 text-muted-foreground">สามารถลงชื่อได้ทุกพื้นที่<span className="text-red-500 ml-1">*</span></span>
                             <RadioGroup defaultValue="allow1" className="flex gap-6">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="allow1" id="a1" />
                                    <Label htmlFor="a1">อนุญาต</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="deny1" id="d1" />
                                    <Label htmlFor="d1">ไม่อนุญาต</Label>
                                </div>
                             </RadioGroup>
                               <div className="flex-1 text-right">
                                    <Button size="sm" className="bg-[#C25E28] hover:bg-[#A04D20] text-white text-xs h-8 px-4 font-medium rounded-full">
                                        + เลือกสถานที่ทำงาน
                                    </Button>
                               </div>
                        </div>

                        <div className="flex items-center gap-8">
                             <span className="text-sm font-medium w-40 text-muted-foreground">สามารถยื่นขอทำงานนอกสถานที่<span className="text-red-500 ml-1">*</span></span>
                             <RadioGroup defaultValue="allow2" className="flex gap-6">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="allow2" id="a2" />
                                    <Label htmlFor="a2">อนุญาต</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="deny2" id="d2" />
                                    <Label htmlFor="d2">ไม่อนุญาต</Label>
                                </div>
                             </RadioGroup>
                        </div>

                         <div className="flex items-center gap-8">
                             <span className="text-sm font-medium w-40 text-muted-foreground">วันที่ทีมีผล<span className="text-red-500 ml-1">*</span></span>
                             <RadioGroup defaultValue="immediate" className="flex gap-6">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="immediate" id="i1" />
                                    <Label htmlFor="i1">มีผลทันที</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="nextday" id="n1" />
                                    <Label htmlFor="n1">มีผลในวันถัดไป</Label>
                                </div>
                             </RadioGroup>
                        </div>
                    </div>
                </div>


            </div>
            
            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 mt-12 pt-6 border-t border-border">
                <Button variant="outline" onClick={() => navigate(-1)} className="min-w-[120px] h-10 border-border text-muted-foreground hover:bg-muted/40">
                    ยกเลิก
                </Button>
                <Button className="bg-[#C25E28] hover:bg-[#A04D20] text-white min-w-[120px] h-10 shadow-md">
                    ยืนยัน
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
