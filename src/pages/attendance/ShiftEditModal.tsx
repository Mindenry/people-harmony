import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShiftEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  shiftData?: any;
}

export default function ShiftEditModal({ isOpen, onClose }: ShiftEditModalProps) {
  const [activeTab, setActiveTab] = useState<"working" | "holiday_work" | "holiday_ot">("working");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="p-6 pb-2 border-b border-border flex flex-row items-center justify-between">
          <DialogTitle className="text-xl font-bold text-foreground">แก้ไข</DialogTitle>
          {/* Close button is handled by DialogClose or default X */}
        </DialogHeader>

        <div className="p-8 space-y-8">
            {/* Top Config */}
            <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">ประเภทการตั้งค่า<span className="text-red-500">*</span></Label>
                <div className="flex items-center gap-2">
                    <Input defaultValue="Default overtime rule" className="w-[300px]" />
                    <span className="text-muted-foreground/70 text-sm">21/30</span>
                </div>
            </div>

            <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                <Label className="text-right font-medium text-foreground pt-2">จำนวนผู้ที่มีสิทธิ์<span className="text-red-500">*</span></Label>
                <textarea 
                    className="w-full h-24 p-3 border border-border rounded-md text-sm text-muted-foreground resize-none bg-muted/40"
                    placeholder="ทุกคนในองค์กร (ยกเว้นแผนก หรือบุคคลที่มีการตั้งค่าทั่วไป)"
                    disabled
                />
            </div>

            <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                <Label className="text-right font-medium text-foreground">กฎเวลาในการขอยื่น</Label>
                <RadioGroup defaultValue="unlimited" className="flex items-center gap-6">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="unlimited" id="r1" className="text-orange-600 border-orange-600" />
                        <Label htmlFor="r1" className="font-medium text-foreground">ไม่จำกัด</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="hourly" id="r2" />
                        <Label htmlFor="r2" className="text-muted-foreground">ชั่วโมง หรือ ครึ่งชั่วโมง</Label>
                    </div>
                </RadioGroup>
            </div>

            {/* Tabs */}
            <div className="w-full border border-border rounded-full p-1 flex bg-white my-6">
                <button 
                    onClick={() => setActiveTab("working")}
                    className={cn(
                        "flex-1 py-2 rounded-full text-sm font-medium transition-all",
                        activeTab === "working" ? "bg-[#C25E28] text-white shadow-sm" : "text-muted-foreground hover:bg-muted/40"
                    )}
                >
                    ทำโอทีในวันทำงาน
                </button>
                <button 
                    onClick={() => setActiveTab("holiday_work")}
                    className={cn(
                        "flex-1 py-2 rounded-full text-sm font-medium transition-all",
                        activeTab === "holiday_work" ? "bg-[#C25E28] text-white shadow-sm" : "text-muted-foreground hover:bg-muted/40"
                    )}
                >
                    ทำงานในวันหยุด
                </button>
                <button 
                    onClick={() => setActiveTab("holiday_ot")}
                    className={cn(
                        "flex-1 py-2 rounded-full text-sm font-medium transition-all",
                        activeTab === "holiday_ot" ? "bg-[#C25E28] text-white shadow-sm" : "text-muted-foreground hover:bg-muted/40"
                    )}
                >
                    ทำโอทีในวันหยุด
                </button>
            </div>

            {/* Tab Content (Working Day OT) */}
            {activeTab === "working" && (
                <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">อนุญาตให้ทำงานล่วงเวลา</Label>
                        <Switch id="allow-ot" className="data-[state=checked]:bg-orange-600" defaultChecked />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">ใส่ชื่อประเภทโอที<span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-2">
                            <span className="text-foreground">Working day</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">กฎการยื่นขอโอที <Info className="inline h-3 w-3 text-muted-foreground/70 ml-1" /></Label>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-12 max-w-2xl">
                             <div className="flex items-center gap-3">
                                <Checkbox id="retro" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="retro" className="text-orange-600">ขอย้อนหลังได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="sameday" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="sameday" className="text-orange-600">ขอภายในวันเดียว</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="advance" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="advance" className="text-orange-600">ขอล่วงหน้าได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">วิธีคิดคำนวณ:</Label>
                        <div className="space-y-3">
                             <div className="flex items-center gap-3">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
                                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                </span>
                                <Label className="text-orange-600 font-medium">คำนวณหลังได้รับการอนุมัติ โดยไม่อิงกับการลงเวลาเข้า-ออกงาน</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <div className="h-5 w-5 rounded-full border border-gray-300"></div>
                                <Label className="text-muted-foreground">วิธีคิดคำนวณหลังได้รับการอนุมัติ โดยอิงจากเวลาเข้า-ออกงานจะมีผลต่อการขอโอที</Label>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                         <div />
                         <div className="flex items-center gap-3">
                            <span className="text-muted-foreground">ก่อนเวลาเลิกงาน</span>
                            <Input className="w-16 h-8 text-center" defaultValue="9" />
                            <span className="text-muted-foreground">ชั่วโมง จะเริ่มนับเวลาเพื่อนำมาคำนวณโอที</span>
                         </div>
                    </div>
                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                         <div />
                         <div className="flex items-center gap-3">
                            <span className="text-muted-foreground">หลังจากเวลาเลิกงาน</span>
                            <Input className="w-16 h-8 text-center" defaultValue="1" />
                            <span className="text-muted-foreground">ชั่วโมง จะเริ่มนับเวลาเพื่อนำมาคำนวณโอที</span>
                         </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">กำหนดชั่วโมงพัก:</Label>
                        <Switch id="break-time" disabled />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6 pt-2">
                        <Label className="text-right font-medium text-foreground">ข้อกำหนดการทำโอที<span className="text-red-500">*</span></Label>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันน้อยกว่า</span>
                                <Input className="w-20 h-9 text-center" defaultValue="0" />
                                <span className="text-foreground">ชั่วโมง ไม่สามารถยื่นขอได้</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="8" />
                                <span className="text-foreground">ชั่วโมง ทำโอทีต่อเดือนได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="999" />
                                <span className="text-foreground">ชั่วโมง</span>
                            </div>
                        </div>
                    </div>

                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">การเพิ่มหน่วยเวลา:</Label>
                        <div className="flex items-center gap-3">
                            <Input className="w-20 h-9 text-center" defaultValue="0.1" />
                            <span className="text-foreground">ชั่วโมง</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content (Work on Holiday) */}
            {activeTab === "holiday_work" && (
                <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">อนุญาตให้ทำงานล่วงเวลา</Label>
                        <Switch id="allow-holiday-work" className="data-[state=checked]:bg-orange-600" defaultChecked />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">ใส่ชื่อประเภทโอที<span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-2">
                            <span className="text-foreground">Work on holiday</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">กฎการยื่นขอโอที <Info className="inline h-3 w-3 text-muted-foreground/70 ml-1" /></Label>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-12 max-w-2xl">
                             <div className="flex items-center gap-3">
                                <Checkbox id="retro-hw" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="retro-hw" className="text-orange-600">ขอย้อนหลังได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="sameday-hw" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="sameday-hw" className="text-orange-600">ขอภายในวันเดียว</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="advance-hw" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="advance-hw" className="text-orange-600">ขอล่วงหน้าได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">วิธีคิดคำนวณ:</Label>
                        <div className="space-y-3">
                             <div className="flex items-center gap-3">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
                                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                </span>
                                <Label className="text-orange-600 font-medium">คำนวณหลังได้รับการอนุมัติ โดยไม่อิงกับการลงเวลาเข้า-ออกงาน</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <div className="h-5 w-5 rounded-full border border-gray-300"></div>
                                <Label className="text-muted-foreground">วิธีคิดคำนวณหลังได้รับการอนุมัติ โดยอิงจากเวลาเข้า-ออกงานจะมีผลต่อการขอโอที</Label>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">ช่วงเวลาที่ยื่นขอได้<span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-6">
                             <div className="flex items-center gap-2">
                                <div className="h-4 w-4 rounded-full border border-gray-300"></div>
                                <span className="text-foreground">ไม่จำกัดช่วงเวลาการยื่นขอ</span>
                             </div>
                             <div className="flex items-center gap-2">
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-white">
                                    <svg width="8" height="6" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                </span>
                                <span className="text-orange-600 font-medium">จำกัดช่วงเวลาในการยื่นขอ</span>
                             </div>
                        </div>
                    </div>
                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                         <div />
                         <div className="flex items-center gap-3">
                            <Input className="w-32 h-9 text-center" defaultValue="09:00" />
                            <Input className="w-32 h-9 text-center" defaultValue="18:00" />
                         </div>
                    </div>


                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">กำหนดชั่วโมงพัก:</Label>
                        <Switch id="break-time-hw" disabled />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6 pt-2">
                        <Label className="text-right font-medium text-foreground">ข้อกำหนดการทำโอที<span className="text-red-500">*</span></Label>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันน้อยกว่า</span>
                                <Input className="w-20 h-9 text-center" defaultValue="0" />
                                <span className="text-foreground">ชั่วโมง ไม่สามารถยื่นขอได้</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="8" />
                                <span className="text-foreground">ชั่วโมง ทำโอทีต่อเดือนได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="999" />
                                <span className="text-foreground">ชั่วโมง</span>
                            </div>
                        </div>
                    </div>

                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">การเพิ่มหน่วยเวลา:</Label>
                        <div className="flex items-center gap-3">
                            <Input className="w-20 h-9 text-center" defaultValue="0.1" />
                            <span className="text-foreground">ชั่วโมง</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content (OT on Holiday) */}
            {activeTab === "holiday_ot" && (
                <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">อนุญาตให้ทำงานล่วงเวลา</Label>
                        <Switch id="allow-holiday-ot" className="data-[state=checked]:bg-orange-600" defaultChecked />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">ใส่ชื่อประเภทโอที<span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-2">
                            <span className="text-foreground">OT on holiday</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">กฎการยื่นขอโอที <Info className="inline h-3 w-3 text-muted-foreground/70 ml-1" /></Label>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-12 max-w-2xl">
                             <div className="flex items-center gap-3">
                                <Checkbox id="retro-ho" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="retro-ho" className="text-orange-600">ขอย้อนหลังได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="sameday-ho" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="sameday-ho" className="text-orange-600">ขอภายในวันเดียว</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <Checkbox id="advance-ho" className="data-[state=checked]:bg-orange-600 border-gray-400" defaultChecked />
                                <Label htmlFor="advance-ho" className="text-orange-600">ขอล่วงหน้าได้</Label>
                                <Input className="w-16 h-8 text-center" defaultValue="30" />
                                <span className="text-orange-600">วัน</span>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6">
                        <Label className="text-right font-medium text-foreground pt-1">วิธีคิดคำนวณ:</Label>
                        <div className="space-y-3">
                             <div className="flex items-center gap-3">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
                                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                </span>
                                <Label className="text-orange-600 font-medium">คำนวณหลังได้รับการอนุมัติ โดยไม่อิงกับการลงเวลาเข้า-ออกงาน</Label>
                             </div>
                             <div className="flex items-center gap-3">
                                <div className="h-5 w-5 rounded-full border border-gray-300"></div>
                                <Label className="text-muted-foreground">วิธีคิดคำนวณหลังได้รับการอนุมัติ โดยอิงจากเวลาเข้า-ออกงานจะมีผลต่อการขอโอที</Label>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">ช่วงเวลาที่ยื่นขอได้<span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-2">
                             <div className="rounded-full border border-gray-300 w-4 h-4"></div>
                             <span className="text-foreground">ไม่จำกัดช่วงเวลาการยื่นขอ</span>
                        </div>
                    </div>
                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <div />
                        <div className="flex items-center gap-2">
                             <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-white">
                                    <svg width="8" height="6" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                </span>
                             <span className="text-orange-600 font-medium">จำกัดช่วงเวลาในการยื่นขอ</span>
                        </div>
                    </div>
                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                         <div />
                         <div className="flex items-center gap-3">
                            <Input className="w-32 h-9 text-center" defaultValue="09:00" />
                            <Input className="w-32 h-9 text-center" defaultValue="18:00" />
                         </div>
                    </div>


                    <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">กำหนดชั่วโมงพัก:</Label>
                        <Switch id="break-time-ho" disabled />
                    </div>

                    <div className="grid grid-cols-[200px_1fr] items-start gap-6 pt-2">
                        <Label className="text-right font-medium text-foreground">ข้อกำหนดการทำโอที<span className="text-red-500">*</span></Label>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันน้อยกว่า</span>
                                <Input className="w-20 h-9 text-center" defaultValue="0" />
                                <span className="text-foreground">ชั่วโมง ไม่สามารถยื่นขอได้</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-foreground w-32">ทำโอทีต่อวันได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="8" />
                                <span className="text-foreground">ชั่วโมง ทำโอทีต่อเดือนได้สูงสุด</span>
                                <Input className="w-20 h-9 text-center" defaultValue="999" />
                                <span className="text-foreground">ชั่วโมง</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Checkbox id="full-holiday" className="border-gray-400" />
                                <span className="text-foreground">ทำงานในวันหยุดครบ</span>
                                <Input className="w-20 h-9 text-center" defaultValue="8" />
                                <span className="text-foreground">ถึงจะสามารถยื่นขอโอทีวันหยุดได้</span>
                            </div>
                        </div>
                    </div>

                     <div className="grid grid-cols-[200px_1fr] items-center gap-6">
                        <Label className="text-right font-medium text-foreground">การเพิ่มหน่วยเวลา:</Label>
                        <div className="flex items-center gap-3">
                            <Input className="w-20 h-9 text-center" defaultValue="0.1" />
                            <span className="text-foreground">ชั่วโมง</span>
                            <Info className="h-4 w-4 text-muted-foreground/70" />
                        </div>
                    </div>
                </div>
            )}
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
