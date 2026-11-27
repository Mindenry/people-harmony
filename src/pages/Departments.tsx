import { useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Building2,
  Users,
  Layers,
  Database,
  MoreVertical,
  User,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from "react-i18next";

import { useData, Department as ContextDepartment } from "@/contexts/DataContext";

export default function Departments() {
  const { t } = useTranslation();
  const { departments, addDepartment, updateDepartment, deleteDepartment, users } = useData();
  // Actually useAuth is imported on line 32.
  // useData return departments, add/upd/del.

  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<ContextDepartment | null>(null);
  const [newDepartment, setNewDepartment] = useState({
    name: "",
    nameTh: "",
    managerId: "0",
  });

  // const { user } = useAuth(); // Already imported

  const filteredDepartments = departments
    .filter(
      (dept) =>
        dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (dept.nameTh && dept.nameTh.includes(searchTerm))
    )
    .sort((a, b) => a.id - b.id); // Sort by id for stable ordering

  const handleAddDepartment = () => {
    if (newDepartment.name.trim()) {
      addDepartment({
        name: newDepartment.name,
        nameTh: newDepartment.nameTh || newDepartment.name,
        managerId: newDepartment.managerId && newDepartment.managerId !== "0" ? Number(newDepartment.managerId) : null,
        parentId: null,
      });
      setNewDepartment({ name: "", nameTh: "", managerId: "0" });
      setIsAddDialogOpen(false);
    }
  };

  const handleEditDepartment = () => {
    if (selectedDepartment && newDepartment.name.trim()) {
      updateDepartment(selectedDepartment.id, {
        name: newDepartment.name,
        nameTh: newDepartment.nameTh,
        managerId: newDepartment.managerId && newDepartment.managerId !== "0" ? Number(newDepartment.managerId) : null,
      });
      setSelectedDepartment(null);
      setNewDepartment({ name: "", nameTh: "", managerId: "0" });
      setIsEditDialogOpen(false);
    }
  };

  const handleDeleteDepartment = () => {
    if (selectedDepartment) {
      deleteDepartment(selectedDepartment.id);
      setSelectedDepartment(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const openEditDialog = (dept: ContextDepartment) => {
    setSelectedDepartment(dept);
    setNewDepartment({
        name: dept.name,
        nameTh: dept.nameTh || "",
        managerId: dept.managerId ? String(dept.managerId) : "0",
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (dept: ContextDepartment) => {
    setSelectedDepartment(dept);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('departments.title')} <span className="text-muted-foreground/70 mx-2">/</span> {t('departments.subtitle')}
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Layers className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t('departments.stats.total')}</p>
                <p className="text-2xl font-bold text-foreground">{departments.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t('departments.stats.employees')}</p>
                <p className="text-2xl font-bold text-foreground">
                  {departments.reduce((sum, dept) => sum + dept.employeeCount, 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200/50 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-orange-50/30">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Database className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{t('departments.stats.avg')}</p>
                <p className="text-2xl font-bold text-foreground">
                  {departments.length > 0
                    ? Math.round(departments.reduce((sum, dept) => sum + dept.employeeCount, 0) / departments.length)
                    : 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Card (Matching Employees.tsx) */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden min-h-[600px] flex flex-col">

          {/* Top Action Section */}
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 w-full md:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                <Input
                  placeholder={t('departments.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-border bg-muted/40 focus:bg-white rounded-lg w-full"
                />
              </div>

              {/* Add Button */}
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#C2410C] hover:bg-[#9A3412] text-white h-11 px-6 rounded-lg shadow-sm border border-transparent font-medium flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    {t('departments.create')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-xl flex items-center gap-2">
                      <Plus className="h-5 w-5 text-orange-600" />
                      {t('departments.addTitle')}
                    </DialogTitle>
                    <DialogDescription>
                      {t('departments.addDesc')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="add-name">{t('departments.form.name')} (EN) <span className="text-red-500">*</span></Label>
                      <Input
                        id="add-name"
                        placeholder="such as Sales, Marketing"
                        value={newDepartment.name}
                        onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t('departments.form.name')} (TH)</Label>
                      <Input
                        placeholder="Ex. ฝ่ายขาย"
                        value={newDepartment.nameTh}
                        onChange={(e) => setNewDepartment({ ...newDepartment, nameTh: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="add-manager">{t('departments.form.head')}</Label>
                      <Select
                        value={newDepartment.managerId}
                        onValueChange={(value) => setNewDepartment({ ...newDepartment, managerId: value })}
                      >
                        <SelectTrigger id="add-manager">
                          <SelectValue placeholder="Select Manager" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          <SelectItem value="0" className="text-muted-foreground/70">None</SelectItem>
                          {users
                            .filter(u => u.status === 'Active')
                            .map((user) => (
                            <SelectItem key={user.id} value={String(user.id)}>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={user.profileImage} />
                                  <AvatarFallback className="text-[10px]">{user.name.substring(0,2)}</AvatarFallback>
                                </Avatar>
                                <span>{user.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>{t('employees.dialog.actions.cancel')}</Button>
                    <Button className="bg-orange-600 hover:bg-orange-700 text-white" onClick={handleAddDepartment}>{t('departments.create')}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 w-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-transparent text-foreground font-semibold sticky top-0 z-10">
                <tr className="h-12 border-b border-orange-100">
                  <th className="px-6 py-4 w-[25%]">{t('departments.table.name')}</th>
                  <th className="px-6 py-4 w-[25%]">{t('departments.table.headId')}</th>
                  <th className="px-6 py-4 w-[25%]">{t('departments.table.headName')}</th>
                  <th className="px-6 py-4 text-center w-[15%]">{t('departments.table.employees')}</th>
                  <th className="px-6 py-4 text-center w-[10%]">{t('departments.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredDepartments.length > 0 ? (
                  filteredDepartments.map((dept, index) => (
                    <tr key={dept.id} className="hover:bg-orange-50/30 transition-colors h-14 group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors">
                            <Building2 className="h-4 w-4 text-orange-600" />
                          </div>
                          <span className="font-medium text-gray-900">{dept.nameTh || dept.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {dept.managerId ? (
                           <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                              ID: {dept.managerId}
                            </span>
                           </div>
                        ) : (
                          <span className="text-muted-foreground/70 text-sm">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {dept.managerName ? (
                          <div className="flex items-center gap-2">
                             <Avatar className="h-8 w-8 border border-orange-100">
                                <AvatarImage src={dept.managerImage} alt={dept.managerName} className="object-cover" />
                                <AvatarFallback className="bg-orange-100 text-orange-700 text-xs">
                                  {dept.managerName.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-foreground">{dept.managerName}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground/70 text-sm">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-orange-50 text-orange-700 border border-orange-100">
                          {dept.employeeCount} คน
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => openEditDialog(dept)}
                                  className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 transition-all"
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
                                  onClick={() => openDeleteDialog(dept)}
                                  className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-all"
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
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-12 w-12 text-gray-300" />
                        <p className="font-medium">{t('departments.notFound')}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="p-4 bg-white border-t border-orange-100">
            <p className="text-sm text-muted-foreground text-center">
              {t('departments.footer.showing', { count: filteredDepartments.length, total: departments.length })}
            </p>
          </div>
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="h-5 w-5 text-blue-600" />
                {t('departments.editTitle')}
              </DialogTitle>
              <DialogDescription>
                <span dangerouslySetInnerHTML={{ __html: t('departments.editDesc', { name: selectedDepartment?.nameTh }) }} />
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">{t('departments.form.name')} (EN) <span className="text-red-500">*</span></Label>
                <Input
                  id="edit-name"
                  value={newDepartment.name}
                  onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('departments.form.name')} (TH)</Label>
                <Input
                  value={newDepartment.nameTh}
                  onChange={(e) => setNewDepartment({ ...newDepartment, nameTh: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-manager">{t('departments.form.head')}</Label>
                <Select
                  value={newDepartment.managerId}
                  onValueChange={(value) => setNewDepartment({ ...newDepartment, managerId: value })}
                >
                  <SelectTrigger id="edit-manager">
                    <SelectValue placeholder="Select Manager" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <SelectItem value="0" className="text-muted-foreground/70">None</SelectItem>
                    {users
                      .filter(u => u.status === 'Active')
                      .map((user) => (
                      <SelectItem key={user.id} value={String(user.id)}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-5 w-5">
                            <AvatarImage src={user.profileImage} />
                            <AvatarFallback className="text-[10px]">{user.name.substring(0,2)}</AvatarFallback>
                          </Avatar>
                          <span>{user.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>{t('employees.dialog.actions.cancel')}</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleEditDepartment}>{t('employees.dialog.actions.save')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-gray-900">
                {t('departments.deleteTitle')}
              </DialogTitle>
              <DialogDescription className="text-base text-muted-foreground py-3">
                <span dangerouslySetInnerHTML={{ __html: t('departments.deleteDesc', { name: selectedDepartment?.nameTh }) }} />
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="border-gray-300 text-foreground hover:bg-muted/40 font-medium"
              >
                {t('employees.dialog.actions.cancel')}
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white font-medium"
                onClick={handleDeleteDepartment}
              >
                {t('departments.deleteConfirm')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
