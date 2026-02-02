import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
    Search,
    Plus,
    Eye,
    Edit,
    Trash2,
    Calendar,
    Clock,
    MapPin,
    Users,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentApi, userApi, Appointment, Employee } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

type DialogMode = "add" | "edit" | "view" | null;

export default function Appointments() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { data: appointments = [], isLoading } = useQuery({ 
        queryKey: ['appointments'], 
        queryFn: appointmentApi.getAll,
        retry: 1,
        staleTime: 30000, // Cache for 30 seconds
        onError: (error: any) => {
            console.error('Error fetching appointments:', error);
            // Error is already handled in apiService, just log it
        }
    });
    
    const { data: employees = [] } = useQuery({
        queryKey: ['employees'],
        queryFn: userApi.getAll
    });

    const createMutation = useMutation({
        mutationFn: appointmentApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            toast.success(t('appointments.toast.createSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => appointmentApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            toast.success(t('appointments.toast.updateSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const deleteMutation = useMutation({
        mutationFn: appointmentApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            toast.success(t('appointments.toast.deleteSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        titleTh: "",
        description: "",
        location: "",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        participantIds: [] as number[],
    });

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    // Filter by search
    const filteredAppointments = appointments.filter(
        (item) =>
            item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.titleTh && item.titleTh.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredAppointments.length / perPage);
    const currentItems = filteredAppointments.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage
    );

    const openAddDialog = () => {
        setFormData({
            title: "",
            titleTh: "",
            description: "",
            location: "",
            startDate: "",
            startTime: "",
            endDate: "",
            endTime: "",
            participantIds: [],
        });
        setDialogMode("add");
    };

    const openEditDialog = (item: Appointment) => {
        setSelectedAppointment(item);
        const startDate = new Date(item.startDate);
        const endDate = new Date(item.endDate);
        setFormData({
            title: item.title,
            titleTh: item.titleTh || "",
            description: item.description || "",
            location: item.location || "",
            startDate: startDate.toISOString().split('T')[0],
            startTime: startDate.toTimeString().slice(0, 5),
            endDate: endDate.toISOString().split('T')[0],
            endTime: endDate.toTimeString().slice(0, 5),
            participantIds: item.participants.map(p => p.userId),
        });
        setDialogMode("edit");
    };

    const openViewDialog = (item: Appointment) => {
        setSelectedAppointment(item);
        setDialogMode("view");
    };

    const handleSave = async () => {
        if (!formData.title || !formData.startDate || !formData.endDate) {
            toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        const startDateTime = new Date(`${formData.startDate}T${formData.startTime || '09:00'}`);
        const endDateTime = new Date(`${formData.endDate}T${formData.endTime || '17:00'}`);

        if (startDateTime >= endDateTime) {
            toast.error("เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น");
            return;
        }

        const data = {
            title: formData.title,
            titleTh: formData.titleTh || undefined,
            description: formData.description || undefined,
            location: formData.location || undefined,
            startDate: startDateTime.toISOString(),
            endDate: endDateTime.toISOString(),
            participantIds: formData.participantIds,
        };

        if (dialogMode === "add") {
            createMutation.mutate(data);
        } else if (dialogMode === "edit" && selectedAppointment) {
            updateMutation.mutate({
                id: selectedAppointment.id,
                data
            });
        }

        setDialogMode(null);
        setSelectedAppointment(null);
    };

    const handleDelete = () => {
        if (appointmentToDelete) {
            deleteMutation.mutate(appointmentToDelete.id);
            setDeleteDialogOpen(false);
            setAppointmentToDelete(null);
        }
    };

    const formatDateTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Calendar className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">{t('appointments.breadcrumb')}</h1>
                </div>

                {/* Search & Add */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 min-w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder={t('appointments.searchPlaceholder')}
                            className="pl-10 h-11 border-gray-200 shadow-sm focus:border-orange-500 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <Button
                        className="bg-[#D97706] hover:bg-[#B45309] text-white px-8 h-11 min-w-[120px]"
                        onClick={openAddDialog}
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        {t('appointments.createButton')}
                    </Button>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-[#EBCFB2]/50 border-b border-orange-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[5%]">
                                    #
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[25%]">
                                    {t('appointments.table.topic')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[20%]">
                                    {t('appointments.table.dateTime')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[15%]">
                                    {t('appointments.table.location')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[15%]">
                                    {t('appointments.table.participants')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-800 w-[15%]">
                                    {t('appointments.table.creator')}
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-bold text-gray-800 w-[10%]">
                                    {t('appointments.table.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {currentItems.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="hover:bg-orange-50/30 transition-colors group"
                                >
                                    <td className="px-6 py-4 text-gray-500">
                                        {(currentPage - 1) * perPage + index + 1}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700 font-medium">
                                        {item.titleTh || item.title}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-gray-400" />
                                            {formatDateTime(item.startDate)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">
                                        {item.location ? (
                                            <div className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-gray-400" />
                                                {item.location}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-gray-400" />
                                            {t('appointments.dialog.participantsCount', { count: item.participants.length })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm">
                                        {item.creator.firstNameTh && item.creator.lastNameTh
                                            ? `${item.creator.firstNameTh} ${item.creator.lastNameTh}`
                                            : `${item.creator.firstName} ${item.creator.lastName}`}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-full border-gray-200 text-gray-500 hover:bg-gray-50"
                                                            onClick={() => openViewDialog(item)}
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
                                                            className="h-8 w-8 rounded-full border-orange-200 text-orange-500 hover:bg-orange-50"
                                                            onClick={() => openEditDialog(item)}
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
                                                            className="h-8 w-8 rounded-full border-red-200 text-red-500 hover:bg-red-50"
                                                            onClick={() => {
                                                                setAppointmentToDelete(item);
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
                                    </td>
                                </tr>
                            ))}
                            {currentItems.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Calendar className="h-12 w-12 text-gray-300" />
                                            <p className="font-medium">ไม่พบนัดหมาย</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>{t('appointments.pagination.rowsPerPage')}</span>
                            <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
                                <SelectTrigger className="w-[70px] h-8">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="5">5</SelectItem>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="20">20</SelectItem>
                                </SelectContent>
                            </Select>
                            <span className="text-gray-400">({filteredAppointments.length} {t('appointments.pagination.items')})</span>
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-gray-400"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            {Array.from({ length: Math.min(5, totalPages || 1) }, (_, i) => i + 1).map(
                                (page) => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "ghost"}
                                        className={cn(
                                            "h-8 w-8 p-0 text-xs rounded-md",
                                            currentPage === page
                                                ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                                                : "text-gray-600 hover:bg-orange-50"
                                        )}
                                        onClick={() => setCurrentPage(page)}
                                    >
                                        {page}
                                    </Button>
                                )
                            )}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-orange-600"
                                disabled={currentPage === totalPages || totalPages === 0}
                                onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add/Edit Dialog */}
            <Dialog
                open={dialogMode === "add" || dialogMode === "edit"}
                onOpenChange={() => setDialogMode(null)}
            >
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {dialogMode === "add" ? t('appointments.dialog.addTitle') : t('appointments.dialog.editTitle')}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>
                                    {t('appointments.dialog.titleEnLabel')} <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Appointment Title"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>{t('appointments.dialog.titleThLabel')}</Label>
                                <Input
                                    value={formData.titleTh}
                                    onChange={(e) => setFormData({ ...formData, titleTh: e.target.value })}
                                    placeholder={t('appointments.dialog.titlePlaceholder')}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>{t('appointments.dialog.descriptionLabel')}</Label>
                            <Textarea
                                className="min-h-[100px]"
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="รายละเอียดนัดหมาย..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t('appointments.dialog.locationLabel')}</Label>
                            <Input
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="เช่น ห้องประชุม A, Zoom, etc."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>
                                    วันที่เริ่ม <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>เวลาเริ่ม</Label>
                                <Input
                                    type="time"
                                    value={formData.startTime}
                                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>
                                    วันที่สิ้นสุด <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>เวลาสิ้นสุด</Label>
                                <Input
                                    type="time"
                                    value={formData.endTime}
                                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>{t('appointments.dialog.participantsLabel')}</Label>
                            <Select
                                value=""
                                onValueChange={(value) => {
                                    const id = parseInt(value);
                                    if (!formData.participantIds.includes(id)) {
                                        setFormData({
                                            ...formData,
                                            participantIds: [...formData.participantIds, id]
                                        });
                                    }
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="เลือกพนักงาน" />
                                </SelectTrigger>
                                <SelectContent>
                                    {employees
                                        .filter(emp => !formData.participantIds.includes(emp.id))
                                        .map((emp) => (
                                            <SelectItem key={emp.id} value={emp.id.toString()}>
                                                {emp.nameTh || emp.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                            {formData.participantIds.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.participantIds.map((id) => {
                                        const emp = employees.find(e => e.id === id);
                                        return emp ? (
                                            <div
                                                key={id}
                                                className="flex items-center gap-2 bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm"
                                            >
                                                {emp.nameTh || emp.name}
                                                <button
                                                    onClick={() => {
                                                        setFormData({
                                                            ...formData,
                                                            participantIds: formData.participantIds.filter(i => i !== id)
                                                        });
                                                    }}
                                                    className="hover:text-red-600"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ) : null;
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            {t('employees.dialog.actions.cancel')}
                        </Button>
                        <Button
                            className="bg-[#D97706] hover:bg-[#B45309] text-white"
                            onClick={handleSave}
                        >
                            {dialogMode === "add" ? t('appointments.dialog.createButton') : t('appointments.dialog.saveButton')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{t('appointments.dialog.viewTitle')}</DialogTitle>
                    </DialogHeader>
                    {selectedAppointment && (
                        <div className="space-y-4 py-4">
                            <div>
                                <Label className="text-gray-500 text-sm">{t('appointments.table.topic')}</Label>
                                <p className="text-lg font-medium text-gray-800 mt-1">
                                    {selectedAppointment.titleTh || selectedAppointment.title}
                                </p>
                            </div>
                            {selectedAppointment.description && (
                                <div>
                                    <Label className="text-gray-500 text-sm">คำอธิบาย</Label>
                                    <p className="text-gray-600 mt-1 whitespace-pre-wrap">
                                        {selectedAppointment.description}
                                    </p>
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-gray-500 text-sm">{t('appointments.dialog.startDateLabel')}</Label>
                                    <p className="text-gray-800 mt-1">{formatDateTime(selectedAppointment.startDate)}</p>
                                </div>
                                <div>
                                    <Label className="text-gray-500 text-sm">{t('appointments.dialog.endDateLabel')}</Label>
                                    <p className="text-gray-800 mt-1">{formatDateTime(selectedAppointment.endDate)}</p>
                                </div>
                            </div>
                            {selectedAppointment.location && (
                                <div>
                                    <Label className="text-gray-500 text-sm">{t('appointments.table.location')}</Label>
                                    <p className="text-gray-800 mt-1">{selectedAppointment.location}</p>
                                </div>
                            )}
                            <div>
                                <Label className="text-gray-500 text-sm">{t('appointments.dialog.participantsLabel')} ({t('appointments.dialog.participantsCount', { count: selectedAppointment.participants.length })})</Label>
                                <div className="mt-2 space-y-1">
                                    {selectedAppointment.participants.map((p) => (
                                        <div key={p.id} className="text-gray-800">
                                            {p.user.firstNameTh && p.user.lastNameTh
                                                ? `${p.user.firstNameTh} ${p.user.lastNameTh}`
                                                : `${p.user.firstName} ${p.user.lastName}`}
                                            <span className={cn(
                                                "ml-2 text-xs px-2 py-0.5 rounded",
                                                p.status === 'ACCEPTED' ? "bg-green-100 text-green-700" :
                                                p.status === 'DECLINED' ? "bg-red-100 text-red-700" :
                                                "bg-yellow-100 text-yellow-700"
                                            )}>
                                                {p.status === 'ACCEPTED' ? 'ยืนยันแล้ว' :
                                                 p.status === 'DECLINED' ? 'ปฏิเสธ' : 'รอยืนยัน'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <Label className="text-gray-500 text-sm">{t('appointments.dialog.creatorLabel')}</Label>
                                <p className="text-gray-800 mt-1">
                                    {selectedAppointment.creator.firstNameTh && selectedAppointment.creator.lastNameTh
                                        ? `${selectedAppointment.creator.firstNameTh} ${selectedAppointment.creator.lastNameTh}`
                                        : `${selectedAppointment.creator.firstName} ${selectedAppointment.creator.lastName}`}
                                </p>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            ปิด
                        </Button>
                        <Button
                            className="bg-[#D97706] hover:bg-[#B45309]"
                            onClick={() => selectedAppointment && openEditDialog(selectedAppointment)}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            {t('employees.dialog.actions.edit')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">
                            {t('appointments.dialog.deleteTitle')}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('appointments.dialog.deleteDesc')}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{t('employees.dialog.actions.cancel')}</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={handleDelete}
                        >
                            {t('employees.dialog.actions.delete')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

