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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  Settings,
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
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedType, setSelectedType] = useState<LeaveType | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<LeaveType | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    nameTh: "",
    defaultDays: 0,
    isPaid: true,
    isActive: true,
  });

  const openAddDialog = () => {
    setFormData({
      name: "",
      nameTh: "",
      defaultDays: 10,
      isPaid: true,
      isActive: true,
    });
    setDialogMode("add");
  };

  const openEditDialog = (type: LeaveType) => {
    setSelectedType(type);
    setFormData({
      name: type.name,
      nameTh: type.nameTh,
      defaultDays: type.defaultDays,
      isPaid: type.isPaid,
      isActive: type.isActive,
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
        defaultDays: formData.defaultDays,
        isPaid: formData.isPaid,
        isActive: formData.isActive,
      });
    } else if (dialogMode === "edit" && selectedType) {
      updateLeaveType(selectedType.id, {
        name: formData.name,
        nameTh: formData.nameTh,
        defaultDays: formData.defaultDays,
        isPaid: formData.isPaid,
        isActive: formData.isActive,
      });
    }

    setDialogMode(null);
    setSelectedType(null);
  };

  const handleDelete = () => {
    if (typeToDelete) {
      deleteLeaveType(typeToDelete.id);
      setDeleteDialogOpen(false);
      setTypeToDelete(null);
    }
  };

  const handleToggleActive = (type: LeaveType) => {
    updateLeaveType(type.id, { isActive: !type.isActive });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
              <CalendarRange className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{t('leaveSettings.title')}</h1>
              <p className="text-sm text-gray-500">
                {t('leaveSettings.subtitle')}
              </p>
            </div>
          </div>
          <Button
            className="bg-[#D97706] hover:bg-[#B45309] text-white"
            onClick={openAddDialog}
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('leaveSettings.addButton')}
          </Button>
        </div>

        {/* Leave Types Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {leaveTypes.map((type) => (
            <Card
              key={type.id}
              className={`border shadow-sm transition-all hover:shadow-md ${type.isActive ? "border-orange-200" : "border-gray-200 opacity-60"
                }`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg font-semibold text-gray-800">
                    {type.nameTh}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={type.isPaid ? "default" : "secondary"}
                      className={
                        type.isPaid
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {type.isPaid ? "จ่ายเงินเดือน" : "ไม่จ่ายเงินเดือน"}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-gray-500">{type.name}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{t('leaveSettings.table.daysPerYear')}</span>
                    <span className="font-semibold text-gray-800">
                      {type.defaultDays > 0 ? `${type.defaultDays} ${t('leaveRequest.dialog.daysUnit')}` : t('leaveSettings.table.unlimited')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">เปิดใช้งาน</span>
                    <Switch
                      checked={type.isActive}
                      onCheckedChange={() => handleToggleActive(type)}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-100">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-gray-200 text-gray-500 hover:bg-gray-50"
                            onClick={() => openViewDialog(type)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t('leaveRequest.actions.view')}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-orange-200 text-orange-600 hover:bg-orange-50"
                            onClick={() => openEditDialog(type)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t('employees.dialog.actions.edit')}</TooltipContent>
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
                        <TooltipContent>{t('employees.dialog.actions.delete')}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {leaveTypes.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              <CalendarRange className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium">{t('leaveSettings.emptyState.title')}</p>
              <p className="text-sm">{t('leaveSettings.emptyState.hint')}</p>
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
              {dialogMode === "add" ? t('leaveSettings.dialog.addTitle') : t('leaveSettings.dialog.editTitle')}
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
              <Label>{t('leaveSettings.dialog.daysPerYearLabel')}</Label>
              <Input
                type="number"
                value={formData.defaultDays}
                onChange={(e) =>
                  setFormData({ ...formData, defaultDays: parseInt(e.target.value) })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>จ่ายเงินเดือน</Label>
              <Switch
                checked={formData.isPaid}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isPaid: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>เปิดใช้งาน</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isActive: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button className="bg-[#D97706] hover:bg-[#B45309]" onClick={handleSave}>
              {dialogMode === "add" ? t('employees.dialog.actions.save') : t('employees.dialog.actions.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('leaveSettings.dialog.viewTitle')}</DialogTitle>
          </DialogHeader>
          {selectedType && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">ชื่อ (EN):</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {selectedType.name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">ชื่อ (TH):</span>
                  <span className="ml-2 font-medium text-gray-800">
                    {selectedType.nameTh}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('leaveSettings.dialog.daysPerYearValue')}:</span>
                  <span className="ml-2 text-gray-800">
                    {selectedType.defaultDays > 0
                      ? `${selectedType.defaultDays} ${t('leaveRequest.dialog.daysUnit')}`
                      : t('leaveSettings.table.unlimited')}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">จ่ายเงินเดือน:</span>
                  <span className="ml-2">
                    <Badge
                      variant={selectedType.isPaid ? "default" : "secondary"}
                      className={
                        selectedType.isPaid
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {selectedType.isPaid ? "ใช่" : "ไม่"}
                    </Badge>
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('leaveSettings.dialog.statusLabel')}:</span>
                  <span className="ml-2">
                    <Badge
                      variant={selectedType.isActive ? "default" : "secondary"}
                      className={
                        selectedType.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }
                    >
                      {selectedType.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                    </Badge>
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogMode(null)}>
              {t('employees.dialog.actions.close')}
            </Button>
            <Button
              className="bg-[#D97706] hover:bg-[#B45309]"
              onClick={() => selectedType && openEditDialog(selectedType)}
            >
              <Edit className="h-4 w-4 mr-2" />
              {t('employees.dialog.actions.edit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">
              {t('leaveSettings.dialog.deleteTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('leaveSettings.dialog.deleteDesc', { name: typeToDelete?.nameTh })}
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
