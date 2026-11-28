import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  CalendarRange,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useData, LeaveType } from "@/contexts/DataContext";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

type DialogMode = "add" | "edit" | "view" | null;

export default function LeaveSettings() {
  const { leaveTypes, addLeaveType, updateLeaveType, deleteLeaveType } = useData();
  const { t } = useTranslation();
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedType, setSelectedType] = useState<LeaveType | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<LeaveType | null>(null);

  // Form state - using correct property names from LeaveType interface
  const [formData, setFormData] = useState({
    name: "",
    nameTh: "",
    quota: 10,
    carryOver: false,
    paidLeave: true,
  });

  const openAddDialog = () => {
    setFormData({
      name: "",
      nameTh: "",
      quota: 10,
      carryOver: false,
      paidLeave: true,
    });
    setDialogMode("add");
  };

  const openEditDialog = (type: LeaveType) => {
    setSelectedType(type);
    setFormData({
      name: type.name,
      nameTh: type.nameTh,
      quota: type.quota,
      carryOver: type.carryOver,
      paidLeave: type.paidLeave,
    });
    setDialogMode("edit");
  };

  const openViewDialog = (type: LeaveType) => {
    setSelectedType(type);
    setDialogMode("view");
  };

  const handleSave = () => {
    if (!formData.name || !formData.nameTh) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    if (dialogMode === "add") {
      addLeaveType({
        name: formData.name,
        nameTh: formData.nameTh,
        quota: formData.quota,
        carryOver: formData.carryOver,
        paidLeave: formData.paidLeave,
      });
      toast.success("เพิ่มประเภทการลาเรียบร้อย");
    } else if (dialogMode === "edit" && selectedType) {
      updateLeaveType(selectedType.id, {
        name: formData.name,
        nameTh: formData.nameTh,
        quota: formData.quota,
        carryOver: formData.carryOver,
        paidLeave: formData.paidLeave,
      });
      toast.success("อัปเดตประเภทการลาเรียบร้อย");
    }

    setDialogMode(null);
    setSelectedType(null);
  };

  const handleDelete = () => {
    if (typeToDelete) {
      deleteLeaveType(typeToDelete.id);
      toast.success("ลบประเภทการลาเรียบร้อย");
      setDeleteDialogOpen(false);
      setTypeToDelete(null);
    }
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CalendarRange className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-[24px] font-semibold text-foreground">ตั้งค่าประเภทการลา</h1>
              <p className="text-sm text-muted-foreground">
                จัดการประเภทการลาและโควต้าการลาของพนักงาน
              </p>
            </div>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90 text-white"
            onClick={openAddDialog}
          >
            <Plus className="mr-2 h-4 w-4" />
            เพิ่มประเภทการลา
          </Button>
        </div>

        {/* Leave Types Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {leaveTypes.map((type) => (
            <Card
              key={type.id}
              className="border shadow-sm transition-all hover:shadow-md border-primary/20"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg font-semibold text-foreground">
                    {type.nameTh}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={type.paidLeave ? "default" : "secondary"}
                      className={
                        type.paidLeave
                          ? "bg-green-100 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {type.paidLeave ? "จ่ายเงินเดือน" : "ไม่จ่ายเงินเดือน"}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{type.name}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">โควต้าต่อปี</span>
                    <span className="font-semibold text-foreground">
                      {type.quota > 0 ? `${type.quota} วัน` : "ไม่จำกัด"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">สะสมข้ามปี</span>
                    <Badge
                      variant={type.carryOver ? "default" : "secondary"}
                      className={
                        type.carryOver
                          ? "bg-blue-100 text-blue-700"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {type.carryOver ? "ได้" : "ไม่ได้"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-border">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40"
                            onClick={() => openViewDialog(type)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>ดูรายละเอียด</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5"
                            onClick={() => openEditDialog(type)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>แก้ไข</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => {
                              setTypeToDelete(type);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>ลบ</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {leaveTypes.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <CalendarRange className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium">ยังไม่มีประเภทการลา</p>
              <p className="text-sm">กดปุ่ม "เพิ่มประเภทการลา" เพื่อเริ่มต้น</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialogMode === "add" || dialogMode === "edit"}
        onOpenChange={() => setDialogMode(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? "เพิ่มประเภทการลา" : "แก้ไขประเภทการลา"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>ชื่อ (ภาษาอังกฤษ)</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Vacation Leave"
              />
            </div>
            <div className="space-y-2">
              <Label>ชื่อ (ภาษาไทย)</Label>
              <Input
                value={formData.nameTh}
                onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
                placeholder="ลาพักร้อน"
              />
            </div>
            <div className="space-y-2">
              <Label>โควต้าต่อปี (วัน)</Label>
              <Input
                type="number"
                value={formData.quota}
                onChange={(e) =>
                  setFormData({ ...formData, quota: parseInt(e.target.value) || 0 })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>จ่ายเงินเดือน</Label>
              <Switch
                checked={formData.paidLeave}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, paidLeave: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>สะสมข้ามปีได้</Label>
              <Switch
                checked={formData.carryOver}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, carryOver: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ยกเลิก
            </Button>
            <Button className="bg-primary hover:bg-primary/90" onClick={handleSave}>
              บันทึก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>รายละเอียดประเภทการลา</DialogTitle>
          </DialogHeader>
          {selectedType && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">ชื่อ (EN):</span>
                  <span className="ml-2 font-medium text-foreground">
                    {selectedType.name}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">ชื่อ (TH):</span>
                  <span className="ml-2 font-medium text-foreground">
                    {selectedType.nameTh}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">โควต้าต่อปี:</span>
                  <span className="ml-2 text-foreground">
                    {selectedType.quota > 0 ? `${selectedType.quota} วัน` : "ไม่จำกัด"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">จ่ายเงินเดือน:</span>
                  <span className="ml-2">
                    <Badge
                      variant={selectedType.paidLeave ? "default" : "secondary"}
                      className={
                        selectedType.paidLeave
                          ? "bg-green-100 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {selectedType.paidLeave ? "ใช่" : "ไม่"}
                    </Badge>
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">สะสมข้ามปี:</span>
                  <span className="ml-2">
                    <Badge
                      variant={selectedType.carryOver ? "default" : "secondary"}
                      className={
                        selectedType.carryOver
                          ? "bg-blue-100 text-blue-700"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {selectedType.carryOver ? "ได้" : "ไม่ได้"}
                    </Badge>
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              ปิด
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={() => selectedType && openEditDialog(selectedType)}
            >
              <Edit className="h-4 w-4 mr-2" />
              แก้ไข
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              ยืนยันการลบ
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการลบประเภทการลา "{typeToDelete?.nameTh}" หรือไม่?
              การกระทำนี้ไม่สามารถยกเลิกได้
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              ลบ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
