import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import api from "@/services/api";
import { User, Camera, Save, Mail, Phone, Building2, Briefcase, Hash } from "lucide-react";
import { uploadApi } from "@/services/apiService";

export default function Profile() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch user profile
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const res = await api.get('/auth/me');
      return res.data;
    },
    enabled: !!user,
  });

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    firstNameTh: "",
    lastNameTh: "",
    email: "",
    phone: "",
    employeeId: "",
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        firstName: profileData.firstName || "",
        lastName: profileData.lastName || "",
        firstNameTh: profileData.firstNameTh || "",
        lastNameTh: profileData.lastNameTh || "",
        email: profileData.email || "",
        phone: profileData.phone || "",
        employeeId: profileData.employeeId || "",
      });
    }
  }, [profileData]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.put(`/users/${user?.id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast.success(t('profile.updateSuccess') || 'อัปเดตโปรไฟล์สำเร็จ');
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('profile.updateFailed') || 'อัปเดตโปรไฟล์ไม่สำเร็จ');
    },
  });

  // Upload profile image mutation
  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      setIsUploading(true);
      try {
        const imageUrl = await uploadApi.upload(file, 'image');
        const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5001';
        const res = await api.put(`/users/${user?.id}`, { profileImage: imageUrl.replace(baseUrl, '') });
        return res.data;
      } finally {
        setIsUploading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast.success(t('profile.imageUploadSuccess') || 'อัปโหลดรูปภาพสำเร็จ');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('profile.imageUploadFailed') || 'อัปโหลดรูปภาพไม่สำเร็จ');
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t('profile.imageTooLarge') || 'รูปภาพต้องมีขนาดไม่เกิน 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error(t('profile.invalidImageType') || 'กรุณาเลือกรูปภาพ');
        return;
      }
      uploadImageMutation.mutate(file);
    }
  };

  const getDisplayName = () => {
    if (!profileData) return "";
    if (i18n.language === "th" && profileData.firstNameTh && profileData.lastNameTh) {
      return `${profileData.firstNameTh} ${profileData.lastNameTh}`;
    }
    return `${profileData.firstName || ""} ${profileData.lastName || ""}`.trim();
  };

  const getInitials = () => {
    if (!profileData) return "U";
    const first = profileData.firstName?.[0] || profileData.firstNameTh?.[0] || "";
    const last = profileData.lastName?.[0] || profileData.lastNameTh?.[0] || "";
    return (first + last).toUpperCase() || profileData.email?.[0]?.toUpperCase() || "U";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">{t('loading') || 'กำลังโหลด...'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <User className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[24px] font-semibold text-foreground">
            {t('myProfile') || 'โปรไฟล์ของฉัน'}
          </h1>
        </div>

        {/* Profile Card */}
        <Card className="border-primary/20 shadow-sm bg-gradient-to-br from-white to-primary/5">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-foreground">
                {t('personalInfo') || 'ข้อมูลส่วนตัว'}
              </CardTitle>
              {!isEditing && (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  className="border-primary/20 text-primary hover:bg-primary/5"
                >
                  {t('edit') || 'แก้ไข'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Image */}
            <div className="flex flex-col items-center gap-4 pb-6 border-b border-border">
              <div className="relative">
                <Avatar className="h-24 w-24 border-4 border-primary/20 shadow-lg">
                  <AvatarImage
                    src={profileData?.profileImage || undefined}
                    alt={getDisplayName()}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-[24px] font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 shadow-lg transition-colors">
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </label>
                )}
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-foreground">{getDisplayName()}</h2>
                <p className="text-sm text-muted-foreground mt-1">{profileData?.email}</p>
                {profileData?.employeeId && (
                  <p className="text-xs text-muted-foreground/70 mt-1 font-mono">{profileData.employeeId}</p>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* First Name (EN) */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground">
                  {t('firstName') || 'ชื่อ (อังกฤษ)'}
                </Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  disabled={!isEditing}
                  className="bg-white border-border"
                />
              </div>

              {/* Last Name (EN) */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground">
                  {t('lastName') || 'นามสกุล (อังกฤษ)'}
                </Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  disabled={!isEditing}
                  className="bg-white border-border"
                />
              </div>

              {/* First Name (TH) */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground">
                  {t('firstNameThai') || 'ชื่อ (ไทย)'}
                </Label>
                <Input
                  value={formData.firstNameTh}
                  onChange={(e) => handleInputChange('firstNameTh', e.target.value)}
                  disabled={!isEditing}
                  className="bg-white border-border"
                />
              </div>

              {/* Last Name (TH) */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground">
                  {t('lastNameThai') || 'นามสกุล (ไทย)'}
                </Label>
                <Input
                  value={formData.lastNameTh}
                  onChange={(e) => handleInputChange('lastNameTh', e.target.value)}
                  disabled={!isEditing}
                  className="bg-white border-border"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground/70" />
                  {t('email') || 'อีเมล'}
                </Label>
                <Input
                  value={formData.email}
                  disabled
                  className="bg-muted/40 border-border text-muted-foreground"
                />
                <p className="text-xs text-muted-foreground/70">ไม่สามารถแก้ไขอีเมลได้</p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground/70" />
                  {t('phoneNumber') || 'เบอร์โทรศัพท์'}
                </Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  disabled={!isEditing}
                  className="bg-white border-border"
                  placeholder="08X-XXX-XXXX"
                />
              </div>

              {/* Employee ID */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Hash className="h-4 w-4 text-muted-foreground/70" />
                  {t('employeeId') || 'รหัสพนักงาน'}
                </Label>
                <Input
                  value={formData.employeeId}
                  disabled
                  className="bg-muted/40 border-border text-muted-foreground font-mono"
                />
                <p className="text-xs text-muted-foreground/70">ไม่สามารถแก้ไขรหัสพนักงานได้</p>
              </div>

              {/* Department */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground/70" />
                  {t('department') || 'แผนก'}
                </Label>
                <Input
                  value={
                    i18n.language === "th"
                      ? profileData?.department?.nameTh || profileData?.department?.name || "-"
                      : profileData?.department?.name || "-"
                  }
                  disabled
                  className="bg-muted/40 border-border text-muted-foreground"
                />
              </div>

              {/* Position */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground/70" />
                  {t('position') || 'ตำแหน่ง'}
                </Label>
                <Input
                  value={
                    i18n.language === "th"
                      ? profileData?.position?.nameTh || profileData?.position?.name || "-"
                      : profileData?.position?.name || "-"
                  }
                  disabled
                  className="bg-muted/40 border-border text-muted-foreground"
                />
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    // Reset form data
                    if (profileData) {
                      setFormData({
                        firstName: profileData.firstName || "",
                        lastName: profileData.lastName || "",
                        firstNameTh: profileData.firstNameTh || "",
                        lastNameTh: profileData.lastNameTh || "",
                        email: profileData.email || "",
                        phone: profileData.phone || "",
                        employeeId: profileData.employeeId || "",
                      });
                    }
                  }}
                  className="border-border"
                >
                  {t('cancel') || 'ยกเลิก'}
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={updateProfileMutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateProfileMutation.isPending
                    ? t('loading') || 'กำลังบันทึก...'
                    : t('save') || 'บันทึก'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

