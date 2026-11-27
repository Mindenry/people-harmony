import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Users,
  TrendingUp,
  Crown,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { positionApi, departmentApi, Position } from "@/services/apiService";
import { toast } from "sonner";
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

export default function Positions() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: positions = [], isLoading: isPositionsLoading } = useQuery({
    queryKey: ['positions'],
    queryFn: positionApi.getAll
  });

  const { data: departments = [], isLoading: isDepartmentsLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll
  });

  const createMutation = useMutation({
    mutationFn: positionApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('เพิ่มตำแหน่งงานเรียบร้อย');
    },
    onError: () => toast.error('ไม่สามารถเพิ่มตำแหน่งงานได้')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => positionApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('อัปเดตตำแหน่งงานเรียบร้อย');
    },
    onError: () => toast.error('ไม่สามารถอัปเดตตำแหน่งงานได้')
  });

  const deleteMutation = useMutation({
    mutationFn: positionApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('ลบตำแหน่งงานเรียบร้อย');
    },
    onError: () => toast.error('ไม่สามารถลบตำแหน่งงานได้')
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // Dialog States
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Selection State
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    nameTh: "",
    departmentId: 0,
    level: 1,
    isManager: false,
  });

  const { user } = useAuth();

  const isManagerPosition = (pos: Position) => {
    return (
      pos.level >= 5 ||
      pos.name?.toLowerCase().includes('manager') ||
      pos.name?.toLowerCase().includes('head') ||
      pos.name?.toLowerCase().includes('director') ||
      pos.name?.toLowerCase().includes('chief') ||
      pos.nameTh?.toLowerCase().includes('ผู้จัดการ') ||
      pos.nameTh?.toLowerCase().includes('หัวหน้า') ||
      pos.nameTh?.toLowerCase().includes('ผู้อำนวยการ')
    );
  };

  const handleAddPosition = () => {
    if (!formData.name) {
      toast.error('กรุณากรอกชื่อตำแหน่ง');
      return;
    }
    
    const level = formData.isManager ? 5 : formData.level;
    
    createMutation.mutate({
      name: formData.name,
      nameTh: formData.nameTh || formData.name,
      departmentId: formData.departmentId || (departments[0]?.id || 1),
      level: level,
    });
    
    setIsAddDialogOpen(false);
    setFormData({ name: "", nameTh: "", departmentId: 0, level: 1, isManager: false });
  };

  const handleEditPosition = () => {
    if (selectedPosition && formData.name) {
      const level = formData.isManager ? 5 : formData.level;
      
      updateMutation.mutate({
        id: selectedPosition.id,
        data: {
          name: formData.name,
          nameTh: formData.nameTh,
          departmentId: formData.departmentId,
          level: level,
        }
      });
      
      setIsEditDialogOpen(false);
      setSelectedPosition(null);
      setFormData({ name: "", nameTh: "", departmentId: 0, level: 1, isManager: false });
    }
  };

  const handleDeletePosition = () => {
    if (selectedPosition) {
      deleteMutation.mutate(selectedPosition.id);
      setIsDeleteDialogOpen(false);
      setSelectedPosition(null);
    }
  };

  const openEditDialog = (pos: Position) => {
    setSelectedPosition(pos);
    setFormData({
      name: pos.name,
      nameTh: pos.nameTh || "",
      departmentId: pos.departmentId,
      level: pos.level || 1,
      isManager: isManagerPosition(pos),
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (pos: Position) => {
    setSelectedPosition(pos);
    setIsDeleteDialogOpen(true);
  };

  const filtersPositions = positions
    .filter(
      (pos) =>
        pos.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pos.nameTh?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      // Sort by level (higher first), then by name
      if (b.level !== a.level) return b.level - a.level;
      return a.name.localeCompare(b.name);
    });

  // Pagination Logic
  const totalPages = Math.ceil(filtersPositions.length / Number(itemsPerPage));
  const paginatedPositions = filtersPositions.slice(
    (currentPage - 1) * Number(itemsPerPage),
    currentPage * Number(itemsPerPage)
  );

  if (isPositionsLoading || isDepartmentsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Briefcase className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('positions.title')} <span className="text-muted-foreground/70 mx-2">/</span> {t('positions.subtitle')}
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
                <p className="text-sm text-muted-foreground font-medium">{t('positions.stats.total')}</p>
                <p className="text-2xl font-bold text-foreground">{positions.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t('positions.stats.employees')}</p>
                <p className="text-2xl font-bold text-foreground">
                  {positions.reduce((sum, p) => sum + (p.employeeCount || 0), 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Crown className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">ตำแหน่งหัวหน้า</p>
                <p className="text-2xl font-bold text-foreground">
                  {positions.filter(p => isManagerPosition(p)).length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">

          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 w-full md:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                <Input
                  placeholder={t('positions.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium flex items-center gap-2"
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
                        <Label>ชื่อตำแหน่ง (ไทย)</Label>
                        <Input
                          placeholder="เช่น โปรแกรมเมอร์, ผู้จัดการ"
                          value={formData.nameTh}
                          onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>แผนก</Label>
                        <Select
                          value={String(formData.departmentId)}
                          onValueChange={(v) => setFormData({ ...formData, departmentId: Number(v) })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกแผนก" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map(d => (
                              <SelectItem key={d.id} value={String(d.id)}>
                                {d.nameTh || d.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>ระดับตำแหน่ง</Label>
                        <Select
                          value={String(formData.level)}
                          onValueChange={(v) => setFormData({ ...formData, level: Number(v), isManager: Number(v) >= 5 })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="เลือกระดับ" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 - พนักงานทั่วไป</SelectItem>
                            <SelectItem value="2">2 - พนักงานอาวุโส</SelectItem>
                            <SelectItem value="3">3 - หัวหน้างาน</SelectItem>
                            <SelectItem value="4">4 - ผู้จัดการ</SelectItem>
                            <SelectItem value="5">5 - ผู้จัดการระดับสูง</SelectItem>
                            <SelectItem value="6">6 - ผู้อำนวยการ</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {formData.level >= 5 && (
                        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <Crown className="w-5 h-5 text-yellow-600" />
                          <span className="text-sm text-yellow-800 font-medium">ตำแหน่งหัวหน้า</span>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        {t('employees.dialog.actions.cancel')}
                      </Button>
                      <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleAddPosition}>
                        {t('employees.dialog.actions.save')}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Table Content */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-4 w-[30%]">{t('positions.table.name')}</th>
                  <th className="px-6 py-4 text-center w-[15%]">{t('positions.table.employees')}</th>
                  <th className="px-6 py-4 w-[20%]">{t('positions.table.type')}</th>
                  <th className="px-6 py-4 text-center w-[15%]">ระดับ</th>
                  <th className="px-6 py-4 text-center w-[20%]">{t('positions.table.manage')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {paginatedPositions.map((pos) => {
                  const isManager = isManagerPosition(pos);
                  return (
                    <tr
                      key={pos.id}
                      className={`border-b border-border/60 hover:bg-orange-50/30 transition-colors group ${
                        isManager ? 'bg-yellow-50/50' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold uppercase ${
                            isManager 
                              ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-white' 
                              : 'bg-orange-100 text-orange-600'
                          }`}>
                            {isManager ? <Crown className="w-4 h-4" /> : pos.name.substring(0, 2)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{pos.name}</p>
                              {isManager && (
                                <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-xs">
                                  <Crown className="w-3 h-3 mr-1" />
                                  หัวหน้า
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{pos.nameTh || "-"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-muted-foreground text-sm">
                          <Users className="h-3.5 w-3.5" />
                          <span>{pos.employeeCount || 0} คน</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground">
                          {pos.departmentName || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Badge variant="outline" className={isManager ? 'border-yellow-300 bg-yellow-50' : ''}>
                            ระดับ {pos.level || 1}
                          </Badge>
                        </div>
                      </td>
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
                  );
                })}
                {filtersPositions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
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
          <div className="p-4 border-t border-border flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 text-sm text-muted-foreground pl-2">
              <span>{t('positions.rowsPerPage')}</span>
              <Select value={itemsPerPage} onValueChange={(val) => {
                setItemsPerPage(val);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-[70px] h-8 border-border bg-white">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="ml-2 text-xs text-muted-foreground/70">
                Total {filtersPositions.length} items
              </span>
            </div>

            <div className="flex items-center gap-1 pr-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground/70 hover:text-orange-600 disabled:opacity-50"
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
                    className={`h-8 w-8 p-0 text-xs rounded-md ${currentPage === page ? 'bg-[#C2410C] hover:bg-[#9A3412] text-white shadow-sm' : 'text-muted-foreground hover:bg-orange-50 hover:text-orange-600'}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600 hover:bg-orange-50 disabled:opacity-50 disabled:text-muted-foreground/70"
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
            <DialogTitle>{t('positions.editTitle') || "แก้ไขตำแหน่งงาน"}</DialogTitle>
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
              <Label>ชื่อตำแหน่ง (ไทย)</Label>
              <Input
                value={formData.nameTh}
                onChange={(e) => setFormData({ ...formData, nameTh: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>แผนก</Label>
              <Select
                value={String(formData.departmentId)}
                onValueChange={(v) => setFormData({ ...formData, departmentId: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกแผนก" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(d => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.nameTh || d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>ระดับตำแหน่ง</Label>
              <Select
                value={String(formData.level)}
                onValueChange={(v) => setFormData({ ...formData, level: Number(v), isManager: Number(v) >= 5 })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกระดับ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 - พนักงานทั่วไป</SelectItem>
                  <SelectItem value="2">2 - พนักงานอาวุโส</SelectItem>
                  <SelectItem value="3">3 - หัวหน้างาน</SelectItem>
                  <SelectItem value="4">4 - ผู้จัดการ</SelectItem>
                  <SelectItem value="5">5 - ผู้จัดการระดับสูง</SelectItem>
                  <SelectItem value="6">6 - ผู้อำนวยการ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.level >= 5 && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <Crown className="w-5 h-5 text-yellow-600" />
                <span className="text-sm text-yellow-800 font-medium">ตำแหน่งหัวหน้า</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {t('employees.dialog.actions.cancel')}
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleEditPosition}>
              {t('employees.dialog.actions.save')}
            </Button>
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
            <DialogDescription className="text-base text-muted-foreground py-3">
              {t('confirmDelete', 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถยกเลิกได้')}
              {selectedPosition && (
                <>
                  <br />
                  <span className="font-semibold text-foreground">"{selectedPosition.nameTh || selectedPosition.name}"</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="border-gray-300 text-foreground hover:bg-muted/40 font-medium"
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

    </div>
  );
}
