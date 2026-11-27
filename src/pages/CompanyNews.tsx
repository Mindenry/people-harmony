import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
    Pin,
    CheckCircle2,
    XCircle,
    ChevronLeft,
    ChevronRight,
    Megaphone,
    Image as ImageIcon,
    Upload,
    X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { newsApi, uploadApi, NewsItem } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

type DialogMode = "add" | "edit" | "view" | null;

export default function CompanyNews() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { data: news = [], isLoading } = useQuery({ queryKey: ['news'], queryFn: newsApi.getAll });
    
    const createMutation = useMutation({
        mutationFn: newsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
            toast.success(t('companyNews.toast.addSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => newsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
            toast.success(t('companyNews.toast.updateSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const deleteMutation = useMutation({
        mutationFn: newsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['news'] });
            toast.success(t('companyNews.toast.deleteSuccess'));
        },
        onError: () => toast.error("เกิดข้อผิดพลาด")
    });

    const [activeTab, setActiveTab] = useState<"General" | "Important">("General");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState("10");
    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [newsToDelete, setNewsToDelete] = useState<NewsItem | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        type: "General" as NewsItem["type"],
        isPublished: true,
        image: undefined as File | undefined,
        imageUrl: "",
    });

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    // Filter by tab and search
    const filteredNews = news.filter(
        (item) =>
            item.type === activeTab &&
            (item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.content.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const perPage = parseInt(itemsPerPage);
    const totalPages = Math.ceil(filteredNews.length / perPage);
    const currentItems = filteredNews.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage
    );

    const openAddDialog = () => {
        setFormData({
            title: "",
            content: "",
            type: activeTab,
            isPublished: true,
            image: undefined,
            imageUrl: "",
        });
        setDialogMode("add");
    };

    const openEditDialog = (item: NewsItem) => {
        setSelectedNews(item);
        setFormData({
            title: item.title,
            content: item.content,
            type: item.type,
            isPublished: true, // Mock value as backend doesn't have status
            image: undefined,
            imageUrl: item.imageUrl || "",
        });
        setDialogMode("edit");
    };

    const openViewDialog = (item: NewsItem) => {
        setSelectedNews(item);
        setDialogMode("view");
    };

    const handleSave = async () => {
        if (!formData.title || !formData.content) {
            return;
        }

        let uploadedImageUrl = formData.imageUrl;
        if (formData.image) {
            try {
                uploadedImageUrl = await uploadApi.upload(formData.image, "image");
            } catch (error) {
                toast.error("Upload failed");
                return;
            }
        }

        if (dialogMode === "add") {
            createMutation.mutate({
                title: formData.title,
                titleTh: formData.title,
                content: formData.content,
                type: formData.type,
                pinned: false,
                image: uploadedImageUrl,
            });
        } else if (dialogMode === "edit" && selectedNews) {
            updateMutation.mutate({
                id: selectedNews.id,
                data: {
                    title: formData.title,
                    titleTh: formData.title,
                    content: formData.content,
                    type: formData.type,
                    image: uploadedImageUrl,
                }
            });
        }

        setDialogMode(null);
        setSelectedNews(null);
    };

    const handleDelete = () => {
        if (newsToDelete) {
            deleteMutation.mutate(newsToDelete.id);
            setDeleteDialogOpen(false);
            setNewsToDelete(null);
        }
    };

    const handleTogglePin = (item: NewsItem) => {
        updateMutation.mutate({
            id: item.id,
            data: { pinned: !item.pinned }
        });
    };

    const handleTogglePublish = (item: NewsItem) => {
        // Note: isPublished is not in the backend schema, so this might need adjustment
        // For now, we'll just toggle pinned as a workaround
        handleTogglePin(item);
    };

    return (
        <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
            <div className="max-w-[1600px] mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
                        <Megaphone className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">{t('companyNews.breadcrumb')}</h1>
                </div>

                {/* Top Controls */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    {/* Tabs */}
                    <div className="flex bg-white rounded-lg border border-border p-1 shadow-sm">
                        <button
                            onClick={() => {
                                setActiveTab("General");
                                setCurrentPage(1);
                            }}
                            className={cn(
                                "px-6 py-2 rounded-md text-sm font-medium transition-all",
                                activeTab === "General"
                                    ? "bg-[#C2410C] text-white shadow-sm"
                                    : "text-muted-foreground hover:bg-muted/40"
                            )}
                        >
                            {t('companyNews.tabs.general')}
                        </button>
                        <div className="w-[1px] bg-gray-200 my-1 mx-1"></div>
                        <button
                            onClick={() => {
                                setActiveTab("Important");
                                setCurrentPage(1);
                            }}
                            className={cn(
                                "px-6 py-2 rounded-md text-sm font-medium transition-all",
                                activeTab === "Important"
                                    ? "bg-[#C2410C] text-white shadow-sm"
                                    : "text-muted-foreground hover:bg-muted/40"
                            )}
                        >
                            {t('companyNews.tabs.important')}
                        </button>
                    </div>
                </div>

                {/* Search & Add */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 min-w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                        <Input
                            placeholder={t('companyNews.searchPlaceholder')}
                            className="pl-10 h-11 border-border shadow-sm focus:border-orange-500 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <Button
                        className="bg-[#C2410C] hover:bg-[#9A3412] text-white px-8 h-11 min-w-[120px]"
                        onClick={openAddDialog}
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        {t('companyNews.addButton')}
                    </Button>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-transparent border-b border-orange-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-bold text-foreground w-[5%]">
                                    #
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-foreground w-[30%]">
                                    {t('companyNews.table.title')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-foreground w-[25%]">
                                    {t('companyNews.table.content')}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-foreground w-[15%]">
                                    {t('companyNews.table.dateCreated')}
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-bold text-foreground w-[10%]">
                                    {t('companyNews.table.status')}
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-bold text-foreground w-[15%]">
                                    {t('companyNews.table.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {currentItems.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="hover:bg-orange-50/30 transition-colors group"
                                >
                                    <td className="px-6 py-4 text-muted-foreground">
                                        {(currentPage - 1) * perPage + index + 1}
                                    </td>
                                    <td className="px-6 py-4 text-foreground font-medium">
                                        <div className="flex items-center gap-2">
                                            {item.pinned && (
                                                <Pin className="h-4 w-4 text-orange-500" />
                                            )}
                                            {item.title}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground text-sm truncate max-w-[300px]">
                                        {item.content}
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground text-sm">
                                        {item.date}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => handleTogglePublish(item)}
                                            className="focus:outline-none"
                                        >
                                           <div className="flex justify-center">
                                                <div className="h-6 w-6 rounded-full border-2 border-green-500 flex items-center justify-center hover:bg-green-50 transition-colors">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                </div>
                                            </div>
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8 rounded-full border-border text-muted-foreground hover:bg-muted/40"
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
                                                            className={cn(
                                                                "h-8 w-8 rounded-full",
                                                                item.pinned
                                                                    ? "border-orange-400 bg-orange-50 text-orange-600"
                                                                    : "border-border text-muted-foreground/70 hover:bg-muted/40"
                                                            )}
                                                            onClick={() => handleTogglePin(item)}
                                                        >
                                                            <Pin className="h-4 w-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        {item.pinned ? "ยกเลิกปักหมุด" : "ปักหมุด"}
                                                    </TooltipContent>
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
                                                                setNewsToDelete(item);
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
                                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-2">
                                            <Megaphone className="h-12 w-12 text-gray-300" />
                                            <p className="font-medium">ไม่พบข่าวสาร</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    <div className="p-4 border-t border-border flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{t('companyNews.pagination.rowsPerPage')}</span>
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
                            <span className="text-muted-foreground/70">({filteredNews.length} {t('companyNews.pagination.items')})</span>
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground/70"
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
                                                ? "bg-[#C2410C] hover:bg-[#9A3412] text-white"
                                                : "text-muted-foreground hover:bg-orange-50"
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
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {dialogMode === "add" ? "สร้างข่าวสารใหม่" : "แก้ไขข่าวสาร"}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>
                                {t('companyNews.dialog.titleLabel')} <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder={t('companyNews.dialog.titlePlaceholder')}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>รูปภาพปก</Label>
                            <div className="flex flex-col gap-3">
                                {(formData.imageUrl || formData.image) && (
                                    <div className="relative w-full h-40 bg-muted rounded-lg overflow-hidden border border-border">
                                         <img 
                                            src={formData.image ? URL.createObjectURL(formData.image) : formData.imageUrl} 
                                            alt="Preview" 
                                            className="w-full h-full object-cover"
                                         />
                                         <button 
                                            className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-white text-muted-foreground"
                                            onClick={() => setFormData({...formData, image: undefined, imageUrl: ""})}
                                         >
                                            <X className="h-4 w-4" />
                                         </button>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="picture" 
                                        type="file" 
                                        accept="image/*"
                                        className="cursor-pointer"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setFormData({ ...formData, image: e.target.files[0] });
                                            }
                                        }} 
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>
                                {t('companyNews.dialog.contentLabel')} <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                className="min-h-[150px]"
                                value={formData.content}
                                onChange={(e) =>
                                    setFormData({ ...formData, content: e.target.value })
                                }
                                placeholder="รายละเอียดข่าวสาร..."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t('companyNews.dialog.typeLabel')}</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, type: v as NewsItem["type"] })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="General">{t('companyNews.tabs.general')}</SelectItem>
                                        <SelectItem value="Important">{t('companyNews.tabs.important')}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t('companyNews.dialog.statusLabel')}</Label>
                                <Select
                                    value={formData.isPublished ? "published" : "unpublished"}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, isPublished: v === "published" })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="published">{t('companyNews.dialog.published')}</SelectItem>
                                        <SelectItem value="unpublished">ไม่เผยแพร่</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            {t('employees.dialog.actions.cancel')}
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412] text-white"
                            onClick={handleSave}
                        >
                            {dialogMode === "add" ? t('companyNews.addButton') : t('employees.dialog.saveEdit')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog open={dialogMode === "view"} onOpenChange={() => setDialogMode(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{t('companyNews.dialog.viewTitle')}</DialogTitle>
                    </DialogHeader>
                    {selectedNews && (
                        <div className="space-y-4 py-4">
                            {selectedNews.imageUrl && (
                                <div className="w-full h-48 bg-muted rounded-lg overflow-hidden mb-4">
                                    <img src={selectedNews.imageUrl} alt={selectedNews.title} className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div>
                                <Label className="text-muted-foreground text-sm">{t('companyNews.dialog.titleLabel')}</Label>
                                <p className="text-lg font-medium text-foreground mt-1">
                                    {selectedNews.title}
                                </p>
                            </div>
                            <div>
                                <Label className="text-muted-foreground text-sm">{t('companyNews.dialog.contentLabel')}</Label>
                                <p className="text-muted-foreground mt-1 whitespace-pre-wrap">
                                    {selectedNews.content}
                                </p>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                    <Label className="text-muted-foreground">{t('companyNews.dialog.typeLabel')}</Label>
                                    <p className="text-foreground mt-1">
                                        {selectedNews.type === "General" ? t('companyNews.tabs.general') : t('companyNews.tabs.important')}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">{t('companyNews.dialog.dateCreatedLabel')}</Label>
                                    <p className="text-foreground mt-1">{selectedNews.date}</p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">{t('companyNews.dialog.statusLabel')}</Label>
                                    <p className="mt-1">
                                        <span className="text-green-600">{t('companyNews.dialog.published')}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogMode(null)}>
                            ปิด
                        </Button>
                        <Button
                            className="bg-[#C2410C] hover:bg-[#9A3412]"
                            onClick={() => selectedNews && openEditDialog(selectedNews)}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            แก้ไข
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">
                            {t('companyNews.dialog.deleteTitle')}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('companyNews.dialog.deleteDesc')}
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
