import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info, Plus } from "lucide-react";

interface HolidayCriteriaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HolidayCriteriaModal({ isOpen, onClose }: HolidayCriteriaModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="p-6 pb-2 border-b border-border">
          <DialogTitle className="text-xl font-bold text-foreground">แก้ไขหลักเกณฑ์วันหยุด</DialogTitle>
        </DialogHeader>

        <div className="p-8 space-y-6">
            
            {/* Leave Type Names */}
            <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">ประเภทการลา (ภาษาอังกฤษ)<span className="text-red-500">*</span></Label>
                <Input defaultValue="Vacation" className="max-w-md" />
            </div>
            <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">ประเภทการลา (ภาษาไทย)<span className="text-red-500">*</span></Label>
                <Input defaultValue="ลาพักร้อน" className="max-w-md" />
            </div>

            {/* Eligibility */}
            <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">จำนวนผู้ที่มีสิทธิ์<span className="text-red-500">*</span></Label>
                <div className="flex items-center gap-8">
                     <div className="flex items-center space-x-2">
                        <div className="bg-green-500 rounded-full p-0.5">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <Label className="text-foreground font-medium">ทุกคน</Label>
                     </div>
                     <div className="flex items-center space-x-2">
                        <div className="h-5 w-5 rounded-full border border-gray-300"></div>
                        <Label className="text-muted-foreground">สมาชิกที่กำหนด(0)</Label>
                     </div>
                </div>
            </div>

            {/* Leave Unit */}
             <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">กำหนดหน่วยการลา</Label>
                <Select defaultValue="daily">
                    <SelectTrigger className="w-[300px]">
                        <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="daily">การลาแบบรายวัน</SelectItem>
                        <SelectItem value="half">การลาแบบครึ่งวัน</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Calculation */}
             <div className="grid grid-cols-[220px_1fr] items-start gap-6">
                <Label className="text-right font-medium text-foreground pt-2">คำนวณวันลา</Label>
                <div className="grid gap-1">
                    <Select defaultValue="working">
                        <SelectTrigger className="w-[300px]">
                            <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="every">ทุกวัน</SelectItem>
                            <SelectItem value="working">เฉพาะวันทำงาน</SelectItem>
                        </SelectContent>
                    </Select>
                    <span className="text-xs text-red-500 font-medium">การตั้งค่านี้จะไม่นับรวมวันหยุดประจำสัปดาห์และวันหยุดนักขัตฤกษ์</span>
                </div>
            </div>

            {/* Additional Rules */}
             <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground">หลักเกณฑ์เพิ่มเติม</Label>
                <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Checkbox id="new-emp" className="data-[state=checked]:bg-orange-600 border-gray-400 h-5 w-5 rounded-full" />
                        <span className="text-foreground">พนักงานใหม่เริ่มงานน้อยกว่า</span>
                        <div className="flex items-center">
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-r-none border-r-0">-</Button>
                            <div className="h-8 px-3 border-y border-border flex items-center justify-center min-w-[3rem]">0</div>
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-l-none border-l-0 bg-[#C25E28] text-white border-[#C25E28] hover:bg-[#A04D20]">+</Button>
                        </div>
                        <span className="text-foreground">วัน,ไม่สามารถขอลาวันหยุดประเภทนี้ได้</span>
                     </div>
                     <div className="flex items-center gap-3">
                        <Checkbox className="h-5 w-5 border-gray-400 rounded-full" />
                        <span className="text-foreground">พนักงานที่ผ่านช่วงทดลองงานสามารถใช้วันหยุดนี้ได้</span>
                     </div>
                </div>
            </div>

            {/* Payment */}
             <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">เงื่อนไขการจ่าย</Label>
                <Select defaultValue="paid">
                    <SelectTrigger className="w-[300px]">
                        <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="paid">ได้รับค่าจ้าง</SelectItem>
                        <SelectItem value="unpaid">ไม่ได้รับค่าจ้าง</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Limits */}
             <div className="grid grid-cols-[220px_1fr] items-center gap-6">
                <div className="flex items-center justify-end gap-2">
                    <Label className="text-right font-medium text-foreground">ข้อจำกัด</Label>
                    <Info className="h-4 w-4 text-muted-foreground/70" />
                </div>
                <Switch disabled />
            </div>

            {/* Start Date */}
            <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground pt-1">เวลาที่เริ่มต้นให้ใช้สิทธิ์</Label>
                <RadioGroup defaultValue="fiscal" className="grid gap-4">
                     <div className="flex items-center gap-8">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="fiscal" id="fiscal" className="text-orange-600 border-orange-600" />
                            <Label htmlFor="fiscal" className="text-foreground font-medium">ปีปฏิทิน (ปี มกราคม - ธันวาคม)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="join" id="join" />
                            <Label htmlFor="join" className="text-muted-foreground">วันที่เริ่มงาน</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="once" id="once" />
                            <Label htmlFor="once" className="text-muted-foreground">ใช้สิทธิ์ได้ครั้งเดียวตลอดอายุงาน</Label>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 pl-7">
                        <span className="text-foreground">ทุกปีของ</span>
                        <Select defaultValue="jan">
                            <SelectTrigger className="w-[120px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="jan">มกราคม</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select defaultValue="1">
                            <SelectTrigger className="w-[120px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">วันที่ 1</SelectItem>
                            </SelectContent>
                        </Select>
                        <span className="text-foreground">ให้สิทธิ์</span>
                     </div>
                </RadioGroup>
            </div>

             {/* Quota Rules */}
             <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground"></Label>
                <div className="space-y-4">
                     <div className="flex flex-col gap-2">
                        <Label className="font-medium text-foreground">เกณฑ์การให้สิทธิ์วันลาในรอบปีแรกสำหรับพนักงานใหม่</Label>
                        <Select defaultValue="pro" disabled>
                            <SelectTrigger className="w-[300px] bg-muted/40">
                                <SelectValue placeholder="ให้สิทธิ์ทั้งหมดเต็มจำนวน" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pro">ให้สิทธิ์ทั้งหมดเต็มจำนวน</SelectItem>
                            </SelectContent>
                        </Select>
                     </div>
                     <div className="flex items-center gap-2">
                        <Checkbox className="h-5 w-5 border-gray-400" />
                        <span className="text-foreground">ให้สิทธิ์ตามสัดส่วนอายุงาน</span>
                     </div>
                </div>
            </div>

            {/* Quota Type */}
            <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground">กฎโควต้า<span className="text-red-500">*</span></Label>
                <div className="space-y-4">
                     <div className="flex items-center gap-8">
                         <div className="flex items-center space-x-2">
                            <Checkbox id="fixed" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                            <Label htmlFor="fixed" className="text-orange-600 font-medium">ยอดคงที่</Label>
                         </div>
                         <div className="flex items-center space-x-2">
                             <div className="h-4 w-4 rounded-full border border-gray-300"></div>
                             <Label className="text-muted-foreground">เพิ่มตามอายุงาน</Label>
                         </div>
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-foreground font-medium">ให้สิทธิ์</span>
                         <div className="flex items-center">
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-r-none border-r-0">-</Button>
                            <div className="h-8 px-4 border-y border-border flex items-center justify-center min-w-[3rem]">12</div>
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-l-none border-l-0 bg-[#C25E28] text-white border-[#C25E28] hover:bg-[#A04D20]">+</Button>
                        </div>
                        <span className="text-foreground">วัน</span>
                     </div>
                </div>
            </div>

            {/* Expiry */}
             <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground pt-1">วันที่สิ้นสุดให้ใช้สิทธิ์</Label>
                <div className="flex items-center gap-8">
                     <div className="flex items-center space-x-2">
                        <Checkbox id="year-end" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                        <Label htmlFor="year-end" className="text-foreground">1 ปีหมดอายุ</Label>
                     </div>
                     <div className="flex items-center space-x-2">
                         <div className="h-4 w-4 rounded-full border border-gray-300"></div>
                         <Label className="text-muted-foreground">ไม่กำหนดระยะเวลา</Label>
                     </div>
                </div>
            </div>

            {/* Remark / Accumulate */}
            <div className="grid grid-cols-[220px_1fr] items-start gap-6 pt-2">
                <Label className="text-right font-medium text-foreground pt-2">หมายเหตุ</Label>
                <div className="space-y-4 w-full max-w-2xl">
                     <div className="flex items-center gap-3">
                         <span className="text-foreground">อนุญาตให้จำนวนวันลาหยุด</span>
                         <div className="flex items-center">
                             <Button variant="outline" size="icon" className="h-8 w-8 rounded-r-none border-r-0 pb-1">-</Button>
                             <div className="h-8 px-3 border-y border-border flex items-center justify-center min-w-[2.5rem]">0</div>
                             <Button variant="outline" size="icon" className="h-8 w-8 rounded-l-none border-l-0 bg-[#C25E28] text-white border-[#C25E28] pb-1">+</Button>
                         </div>
                         <span className="text-foreground">วัน</span>
                         <span className="text-foreground ml-4">ขยายวันมีผลออกไป</span>
                         <div className="flex items-center">
                             <Button variant="outline" size="icon" className="h-8 w-8 rounded-r-none border-r-0 pb-1">-</Button>
                             <div className="h-8 px-3 border-y border-border flex items-center justify-center min-w-[2.5rem]">0</div>
                             <Button variant="outline" size="icon" className="h-8 w-8 rounded-l-none border-l-0 bg-[#C25E28] text-white border-[#C25E28] pb-1">+</Button>
                         </div>
                         <span className="text-foreground">เดือน</span>
                     </div>
                     
                     <div className="relative">
                        <textarea 
                            className="w-full h-24 p-3 border border-border rounded-md text-sm resize-none focus:outline-none focus:border-orange-500"
                            placeholder="หมายเหตุ"
                        />
                        <span className="absolute bottom-2 right-2 text-xs text-gray-300">0/1000</span>
                     </div>
                </div>
            </div>

        </div>

        <DialogFooter className="p-6 border-t border-border flex justify-end gap-3 sticky bottom-0 bg-white">
             <Button variant="outline" onClick={onClose} className="min-w-[100px] border-border">
                ยกเลิก
             </Button>
             <Button className="bg-[#C25E28] hover:bg-[#A04D20] text-white min-w-[100px]">
                ยืนยัน
             </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
