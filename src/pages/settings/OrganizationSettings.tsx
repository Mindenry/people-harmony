import { useState, useEffect } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { organizationApi, Organization } from "@/services/apiService";
import { useTranslation } from "react-i18next";

export default function OrganizationSettings() {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Organization>({
    companyName: "",
    currency: "THB",
    businessType: "",
    businessSize: "",
    taxPayerName: "",
    businessCode: "",
    taxIdNumber: "",
    fax: "",
    taxPayerContact: "",
    branch: "",
    employerAccountSocialSecurity: "",
    branchOrderSocialSecurity: "",
  });

  // Load organization data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await organizationApi.get();
        setFormData({
          companyName: data.companyName || "",
          currency: data.currency || "THB",
          businessType: data.businessType || "",
          businessSize: data.businessSize || "",
          taxPayerName: data.taxPayerName || "",
          businessCode: data.businessCode || "",
          taxIdNumber: data.taxIdNumber || "",
          fax: data.fax || "",
          taxPayerContact: data.taxPayerContact || "",
          branch: data.branch || "",
          employerAccountSocialSecurity: data.employerAccountSocialSecurity || "",
          branchOrderSocialSecurity: data.branchOrderSocialSecurity || "",
        });
      } catch (error: any) {
        console.error("Error loading organization data:", error);
        toast.error("ไม่สามารถโหลดข้อมูลได้");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await organizationApi.update(formData);
      toast.success("บันทึกข้อมูลสำเร็จ");
      setIsEditing(false);
    } catch (error: any) {
      console.error("Error saving organization data:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('organizationSettings.breadcrumb')}
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6">
            {/* Card Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">ข้อมูลพื้นฐาน</h2>
              <Button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                disabled={isLoading || isSaving}
                className="bg-[#C25E09] hover:bg-[#A04D07] text-white h-10 px-6 rounded-lg shadow-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? "กำลังบันทึก..." : isEditing ? "บันทึก" : "แก้ไข"}
              </Button>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
              </div>
            ) : (
              /* Form Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* ชื่อองค์กร */}
              <div className="space-y-2">
                <Label
                  htmlFor="companyName"
                  className="text-sm font-medium text-gray-700"
                >
                  ชื่อองค์กร
                </Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) =>
                    handleInputChange("companyName", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* สกุลเงิน */}
              <div className="space-y-2">
                <Label
                  htmlFor="currency"
                  className="text-sm font-medium text-gray-700"
                >
                  สกุลเงิน
                </Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) =>
                    handleInputChange("currency", value)
                  }
                  disabled={!isEditing}
                >
                  <SelectTrigger className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50">
                    <SelectValue placeholder="เลือกสกุลเงิน" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="THB">THB - บาท</SelectItem>
                    <SelectItem value="USD">USD - ดอลลาร์สหรัฐ</SelectItem>
                    <SelectItem value="EUR">EUR - ยูโร</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* ประเภทธุรกิจ */}
              <div className="space-y-2">
                <Label
                  htmlFor="businessType"
                  className="text-sm font-medium text-gray-700"
                >
                  ประเภทธุรกิจ
                </Label>
                <Input
                  id="businessType"
                  value={formData.businessType}
                  onChange={(e) =>
                    handleInputChange("businessType", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* ขนาดธุรกิจ */}
              <div className="space-y-2">
                <Label
                  htmlFor="businessSize"
                  className="text-sm font-medium text-gray-700"
                >
                  ขนาดธุรกิจ
                </Label>
                <Select
                  value={formData.businessSize}
                  onValueChange={(value) =>
                    handleInputChange("businessSize", value)
                  }
                  disabled={!isEditing}
                >
                  <SelectTrigger className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50">
                    <SelectValue placeholder="เลือกขนาดธุรกิจ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10 คน">1-10 คน</SelectItem>
                    <SelectItem value="11-30 คน">11-30 คน</SelectItem>
                    <SelectItem value="30-60 คน">30-60 คน</SelectItem>
                    <SelectItem value="61-100 คน">61-100 คน</SelectItem>
                    <SelectItem value="100+ คน">100+ คน</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* ชื่อผู้เสียภาษี */}
              <div className="space-y-2">
                <Label
                  htmlFor="taxPayerName"
                  className="text-sm font-medium text-gray-700"
                >
                  ชื่อผู้เสียภาษี
                </Label>
                <Input
                  id="taxPayerName"
                  value={formData.taxPayerName}
                  onChange={(e) =>
                    handleInputChange("taxPayerName", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* รหัสธุรกิจ */}
              <div className="space-y-2">
                <Label
                  htmlFor="businessCode"
                  className="text-sm font-medium text-gray-700"
                >
                  รหัสธุรกิจ
                </Label>
                <Input
                  id="businessCode"
                  value={formData.businessCode}
                  onChange={(e) =>
                    handleInputChange("businessCode", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* บัญชีผู้เสียภาษี */}
              <div className="space-y-2">
                <Label
                  htmlFor="taxIdNumber"
                  className="text-sm font-medium text-gray-700"
                >
                  บัญชีผู้เสียภาษี
                </Label>
                <Input
                  id="taxIdNumber"
                  value={formData.taxIdNumber}
                  onChange={(e) =>
                    handleInputChange("taxIdNumber", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล*"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* โทรสาร */}
              <div className="space-y-2">
                <Label
                  htmlFor="fax"
                  className="text-sm font-medium text-gray-700"
                >
                  โทรสาร
                </Label>
                <Input
                  id="fax"
                  value={formData.fax}
                  onChange={(e) => handleInputChange("fax", e.target.value)}
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* เบอร์โทรติดต่อผู้เสียภาษี */}
              <div className="space-y-2">
                <Label
                  htmlFor="taxPayerContact"
                  className="text-sm font-medium text-gray-700"
                >
                  เบอร์โทรติดต่อผู้เสียภาษี
                </Label>
                <Input
                  id="taxPayerContact"
                  value={formData.taxPayerContact}
                  onChange={(e) =>
                    handleInputChange("taxPayerContact", e.target.value)
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* สาขาที่ */}
              <div className="space-y-2">
                <Label
                  htmlFor="branch"
                  className="text-sm font-medium text-gray-700"
                >
                  สาขาที่
                </Label>
                <Input
                  id="branch"
                  value={formData.branch}
                  onChange={(e) => handleInputChange("branch", e.target.value)}
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* เลขที่บัญชีนายจ้าง (ประกันสังคม) */}
              <div className="space-y-2">
                <Label
                  htmlFor="employerAccountSocialSecurity"
                  className="text-sm font-medium text-gray-700"
                >
                  เลขที่บัญชีนายจ้าง (ประกันสังคม)
                </Label>
                <Input
                  id="employerAccountSocialSecurity"
                  value={formData.employerAccountSocialSecurity}
                  onChange={(e) =>
                    handleInputChange(
                      "employerAccountSocialSecurity",
                      e.target.value
                    )
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>

              {/* ลำดับที่สาขา (ประกันสังคม) */}
              <div className="space-y-2">
                <Label
                  htmlFor="branchOrderSocialSecurity"
                  className="text-sm font-medium text-gray-700"
                >
                  ลำดับที่สาขา (ประกันสังคม)
                </Label>
                <Input
                  id="branchOrderSocialSecurity"
                  value={formData.branchOrderSocialSecurity}
                  onChange={(e) =>
                    handleInputChange(
                      "branchOrderSocialSecurity",
                      e.target.value
                    )
                  }
                  disabled={!isEditing}
                  placeholder="ยังไม่ได้กรอกข้อมูล"
                  className="h-11 border-gray-200 bg-gray-50/50 disabled:bg-gray-50 disabled:text-gray-600"
                />
              </div>
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
