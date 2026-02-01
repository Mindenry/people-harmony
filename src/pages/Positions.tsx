import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Settings,
  Briefcase,
  Users,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

import { useData, Position as ContextPosition, PositionLevel } from "@/contexts/DataContext";

export default function Positions() {
  const { t } = useTranslation();
  const { positions, addPosition, updatePosition, deletePosition, departments, levels, addLevel, updateLevel, deleteLevel } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  const [isManageLevelsOpen, setIsManageLevelsOpen] = useState(false);
  const [newLevel, setNewLevel] = useState({ name: "", nameTh: "" });

  // Dialog States
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Selection State
  const [selectedPosition, setSelectedPosition] = useState<ContextPosition | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    nameTh: "",
    departmentId: 0
  });

  const { user } = useAuth();

  const handleAddPosition = () => {
    if (!formData.name) return;
    addPosition({
      name: formData.name,
      nameTh: formData.nameTh || formData.name,
      departmentId: formData.departmentId || (departments[0]?.id || 1),
      departmentName: departments.find(d => d.id === formData.departmentId)?.name || "",
      level: 1,
    });
    setIsAddDialogOpen(false);
    setFormData({ name: "", nameTh: "", departmentId: 0 });
  };

  const handleEditPosition = () => {
    if (selectedPosition && formData.name) {
      updatePosition(selectedPosition.id, {
        name: formData.name,
        nameTh: formData.nameTh,
        departmentId: formData.departmentId,
        departmentName: departments.find(d => d.id === formData.departmentId)?.name || "",
      });
      setIsEditDialogOpen(false);
      setSelectedPosition(null);
      setFormData({ name: "", nameTh: "", departmentId: 0 });
    }
  };

  const handleDeletePosition = () => {
    if (selectedPosition) {
      deletePosition(selectedPosition.id);
      setIsDeleteDialogOpen(false);
      setSelectedPosition(null);
    }
  };

  const openEditDialog = (pos: ContextPosition) => {
    setSelectedPosition(pos);
    setFormData({
      name: pos.name,
      nameTh: pos.nameTh || "",
      departmentId: pos.departmentId
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (pos: ContextPosition) => {
    setSelectedPosition(pos);
    setIsDeleteDialogOpen(true);
  };

  const filtersPositions = positions.filter(
    (pos) =>
      pos.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pos.nameTh.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination Logic
  const totalPages = Math.ceil(filtersPositions.length / Number(itemsPerPage));
  const paginatedPositions = filtersPositions.slice(
    (currentPage - 1) * Number(itemsPerPage),
    currentPage * Number(itemsPerPage)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Briefcase className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('positions.title')} <span className="text-gray-400 mx-2">/</span> {t('positions.subtitle')}
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Briefcase className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">{t('positions.stats.total')}</p>
                <p className="text-2xl font-bold text-gray-800">{positions.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">{t('positions.stats.employees')}</p>
                <p className="text-2xl font-bold text-gray-800">
                  {positions.reduce((sum, p) => sum + p.employeeCount, 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">{t('positions.stats.topRank')}</p>
                <p className="text-2xl font-bold text-gray-800">10</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card - Clean White Style */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">

          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 w-full md:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t('positions.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-gray-200 bg-gray-50/30 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <Button
                  className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 h-11 px-4 rounded-lg shadow-sm font-medium flex items-center gap-2"
                  onClick={() => setIsManageLevelsOpen(true)}
                >
                  <Settings className="h-5 w-5" />
                  {t('positions.manageLevel')}
                </Button>

                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      className="bg-[#D97706] hover:bg-[#B45309] text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium flex items-center gap-2"
                    >
                      <Plus className="h-5 w-5" />
                      {t('positions.addPosition')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('positions.addTitle')}</DialogTitle>
                      <DialogDescription>{t('positions.addDesc')}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>{t('positions.form.name')}</Label>
                        <Input
                          placeholder={t('positions.form.placeholder')}
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t('positions.form.nameTh') || "ชื่อตำแหน่ง (ไทย)"}</Label>
                        <Input
                          placeholder="Ex. โปรแกรมเมอร์"
                          value={formData.nameTh}
                          onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t('departments.title')}</Label>
                        <Select
                          value={String(formData.departmentId)}
                          onValueChange={(v) => setFormData({ ...formData, departmentId: Number(v) })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Department" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map(d => (
                              <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>{t('employees.dialog.actions.cancel')}</Button>
                      <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleAddPosition}>{t('employees.dialog.actions.save')}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Table Content */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EBCFB2]/50 text-gray-800 font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-4 w-[25%]">{t('positions.table.name')}</th>
                  <th className="px-6 py-4 text-center w-[15%]">{t('positions.table.employees')}</th>
                  <th className="px-6 py-4 w-[15%]">{t('positions.table.type')}</th>
                  <th className="px-6 py-4 w-[15%]">{t('positions.table.level')}</th>
                  <th className="px-6 py-4 text-center w-[10%]">{t('positions.table.grade')}</th>
                  <th className="px-6 py-4 w-[15%]">{t('positions.table.desc')}</th>
                  <th className="px-6 py-4 text-center w-[5%]">{t('positions.table.manage')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {/* Table Body */}
                {paginatedPositions.map((pos) => (
                  <tr
                    key={pos.id}
                    className="border-b border-gray-50 hover:bg-orange-50/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs uppercase">
                          {pos.name.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{pos.name}</p>
                          <p className="text-xs text-gray-500">{pos.nameTh || "-"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-gray-500 text-sm">
                        <Users className="h-3.5 w-3.5" />
                        <span>{pos.employeeCount || 0} คน</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {pos.departmentName || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                        <span className="text-sm text-gray-600">Level {pos.level}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-500 text-sm">-</td>
                    <td className="px-6 py-4 text-gray-500 text-sm truncate max-w-[150px]">-</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1 opacity-100">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all"
                                onClick={() => openEditDialog(pos)}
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
                                className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-all"
                                onClick={() => openDeleteDialog(pos)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('delete')}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtersPositions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('positions.notFound')}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer / Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-gray-600 pl-2">
              <span>{t('positions.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={(val) => {
                setItemsPerPage(val);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-[70px] h-8 border-gray-200 bg-white">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="ml-2 text-xs text-gray-400">
                Total {filtersPositions.length} items
              </span>
            </div>

            <div className="flex items-center gap-1 pr-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-gray-400 hover:text-orange-600 disabled:opacity-50"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "ghost"}
                    className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page ? 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-sm' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600 hover:bg-orange-50 disabled:opacity-50 disabled:text-gray-400"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('positions.editTitle') || "Edit Position"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('positions.form.name')}</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('positions.form.nameTh') || "ชื่อตำแหน่ง (ไทย)"}</Label>
              <Input
                value={formData.nameTh}
                onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('departments.title')}</Label>
              <Select
                value={String(formData.departmentId)}
                onValueChange={(v) => setFormData({ ...formData, departmentId: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(d => (
                    <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>{t('employees.dialog.actions.cancel')}</Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleEditPosition}>{t('employees.dialog.actions.save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">
              {t('positions.deleteTitle', 'ยืนยันการลบตำแหน่ง')}
            </DialogTitle>
            <DialogDescription className="text-base text-gray-600 py-3">
              {t('confirmDelete', 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถยกเลิกได้')}
              {selectedPosition && (
                <>
                  <br />
                  <span className="font-semibold text-gray-800">"{selectedPosition.nameTh || selectedPosition.name}"</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
            >
              {t('employees.dialog.actions.cancel', 'ยกเลิก')}
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white font-medium"
              onClick={handleDeletePosition}
            >
              {t('delete', 'ลบ')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Levels Dialog */}
      <Dialog open={isManageLevelsOpen} onOpenChange={setIsManageLevelsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">จัดการระดับตำแหน่ง</DialogTitle>
            <DialogDescription>จัดการระดับขั้นตำแหน่งและชื่อเรียก</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Add New Level */}
            <div className="flex gap-2 items-end p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">ชื่อระดับ (EN)</Label>
                <Input
                  value={newLevel.name}
                  onChange={(e) => setNewLevel({ ...newLevel, name: e.target.value })}
                  placeholder="Ex. Senior Manager"
                  className="bg-white"
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label className="text-xs">ชื่อระดับ (TH)</Label>
                <Input
                  value={newLevel.nameTh}
                  onChange={(e) => setNewLevel({ ...newLevel, nameTh: e.target.value })}
                  placeholder="Ex. ผู้จัดการอาวุโส"
                  className="bg-white"
                />
              </div>
              <Button
                className="bg-orange-500 hover:bg-orange-600 text-white"
                onClick={() => {
                  if (newLevel.name) {
                    addLevel({
                      level: levels.length + 1,
                      name: newLevel.name,
                      nameTh: newLevel.nameTh || newLevel.name
                    });
                    setNewLevel({ name: "", nameTh: "" });
                  }
                }}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* List */}
            <div className="border rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-gray-700 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left">Level</th>
                    <th className="px-4 py-2 text-left">Name (EN)</th>
                    <th className="px-4 py-2 text-left">Name (TH)</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y relative">
                  {levels && levels.length > 0 ? (
                    levels.sort((a, b) => a.level - b.level).map((lvl) => (
                      <tr key={lvl.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium bg-gray-50/50">{lvl.level}</td>
                        <td className="px-4 py-3">{lvl.name}</td>
                        <td className="px-4 py-3 text-gray-600">{lvl.nameTh}</td>
                        <td className="px-4 py-3 text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => deleteLevel(lvl.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                        No levels defined
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsManageLevelsOpen(false)}>ปิด</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
