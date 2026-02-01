import { useState, useEffect } from "react";
import { MapPin, Clock, Shield, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { companyApi, CompanyConfig } from "@/services/apiService";

export default function CompanySettings() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<CompanyConfig>({
    id: 0,
    name: "",
    location: undefined,
    workingHours: {
      start: "09:00",
      end: "18:00",
    },
    timezone: "Asia/Bangkok",
    faceVerificationEnabled: true,
    locationVerificationEnabled: false,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await companyApi.getConfig();
        setFormData({
          id: data.id || 0,
          name: data.name || "",
          location: data.location,
          workingHours: data.workingHours || {
            start: "09:00",
            end: "18:00",
          },
          timezone: data.timezone || "Asia/Bangkok",
          faceVerificationEnabled: data.faceVerificationEnabled !== false,
          locationVerificationEnabled: data.locationVerificationEnabled === true,
        });
      } catch (error: any) {
        console.error("Error loading company config:", error);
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

      // Validation
      if (!formData.name.trim()) {
        toast.error("กรุณากรอกชื่อบริษัท");
        return;
      }

      if (formData.locationVerificationEnabled) {
        if (!formData.location?.lat || !formData.location?.lng) {
          toast.error("กรุณากรอกตำแหน่งที่ตั้ง (Latitude และ Longitude)");
          return;
        }
        if (!formData.location?.address) {
          toast.error("กรุณากรอกที่อยู่");
          return;
        }
        if (!formData.location?.radius || formData.location.radius <= 0) {
          toast.error("กรุณากรอกรัศมีที่อนุญาต (เป็นเมตร)");
          return;
        }
      }

      await companyApi.updateConfig(formData);
      toast.success("บันทึกการตั้งค่าสำเร็จ");
    } catch (error: any) {
      console.error("Error saving company config:", error);
      toast.error(error.response?.data?.message || "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      if (field.includes(".")) {
        const [parent, child] = field.split(".");
        return {
          ...prev,
          [parent]: {
            ...(prev[parent as keyof CompanyConfig] as any),
            [child]: value,
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            ตั้งค่าบริษัท <span className="text-gray-400 mx-2">/</span> การตั้งค่าการเข้างาน
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 space-y-6">
            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-base font-semibold text-gray-700">
                ชื่อบริษัท
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="กรอกชื่อบริษัท"
                className="text-base"
              />
            </div>

            {/* Face Verification */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-orange-500" />
                <div>
                  <Label className="text-base font-semibold text-gray-700">
                    ยืนยันตัวตนด้วยใบหน้า
                  </Label>
                  <p className="text-sm text-gray-500 mt-1">
                    เปิดใช้งานการสแกนใบหน้าเพื่อยืนยันตัวตนในการเข้างาน
                  </p>
                </div>
              </div>
              <Switch
                checked={formData.faceVerificationEnabled}
                onCheckedChange={(checked) =>
                  handleInputChange("faceVerificationEnabled", checked)
                }
              />
            </div>

            {/* Location Verification */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-orange-500" />
                <div>
                  <Label className="text-base font-semibold text-gray-700">
                    ตรวจสอบตำแหน่ง
                  </Label>
                  <p className="text-sm text-gray-500 mt-1">
                    เปิดใช้งานการตรวจสอบตำแหน่งที่ตั้งในการเข้างาน
                  </p>
                </div>
              </div>
              <Switch
                checked={formData.locationVerificationEnabled}
                onCheckedChange={(checked) =>
                  handleInputChange("locationVerificationEnabled", checked)
                }
              />
            </div>

            {/* Location Settings */}
            {formData.locationVerificationEnabled && (
              <div className="space-y-4 p-4 bg-orange-50/50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-orange-600" />
                  <h3 className="text-lg font-semibold text-gray-800">
                    ตำแหน่งที่ตั้งบริษัท
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat" className="text-sm font-medium text-gray-700">
                      Latitude
                    </Label>
                    <Input
                      id="lat"
                      type="number"
                      step="any"
                      value={formData.location?.lat || ""}
                      onChange={(e) =>
                        handleInputChange("location", {
                          ...formData.location,
                          lat: parseFloat(e.target.value) || 0,
                          lng: formData.location?.lng || 0,
                          address: formData.location?.address || "",
                          radius: formData.location?.radius || 100,
                        })
                      }
                      placeholder="13.7563"
                      className="text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lng" className="text-sm font-medium text-gray-700">
                      Longitude
                    </Label>
                    <Input
                      id="lng"
                      type="number"
                      step="any"
                      value={formData.location?.lng || ""}
                      onChange={(e) =>
                        handleInputChange("location", {
                          ...formData.location,
                          lat: formData.location?.lat || 0,
                          lng: parseFloat(e.target.value) || 0,
                          address: formData.location?.address || "",
                          radius: formData.location?.radius || 100,
                        })
                      }
                      placeholder="100.5018"
                      className="text-base"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                    ที่อยู่
                  </Label>
                  <Input
                    id="address"
                    value={formData.location?.address || ""}
                    onChange={(e) =>
                      handleInputChange("location", {
                        ...formData.location,
                        lat: formData.location?.lat || 0,
                        lng: formData.location?.lng || 0,
                        address: e.target.value,
                        radius: formData.location?.radius || 100,
                      })
                    }
                    placeholder="กรอกที่อยู่บริษัท"
                    className="text-base"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="radius" className="text-sm font-medium text-gray-700">
                    รัศมีที่อนุญาต (เมตร)
                  </Label>
                  <Input
                    id="radius"
                    type="number"
                    value={formData.location?.radius || 100}
                    onChange={(e) =>
                      handleInputChange("location", {
                        ...formData.location,
                        lat: formData.location?.lat || 0,
                        lng: formData.location?.lng || 0,
                        address: formData.location?.address || "",
                        radius: parseFloat(e.target.value) || 100,
                      })
                    }
                    placeholder="100"
                    className="text-base"
                  />
                  <p className="text-xs text-gray-500">
                    พนักงานต้องอยู่ภายในรัศมีนี้เพื่อลงเวลาได้
                  </p>
                </div>
              </div>
            )}

            {/* Working Hours */}
            <div className="space-y-4 p-4 bg-blue-50/50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">เวลาทำงาน</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start" className="text-sm font-medium text-gray-700">
                    เวลาเริ่มงาน
                  </Label>
                  <Input
                    id="start"
                    type="time"
                    value={formData.workingHours?.start || "09:00"}
                    onChange={(e) =>
                      handleInputChange("workingHours", {
                        ...formData.workingHours,
                        start: e.target.value,
                        end: formData.workingHours?.end || "18:00",
                      })
                    }
                    className="text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end" className="text-sm font-medium text-gray-700">
                    เวลาสิ้นสุดงาน
                  </Label>
                  <Input
                    id="end"
                    type="time"
                    value={formData.workingHours?.end || "18:00"}
                    onChange={(e) =>
                      handleInputChange("workingHours", {
                        ...formData.workingHours,
                        start: formData.workingHours?.start || "09:00",
                        end: e.target.value,
                      })
                    }
                    className="text-base"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t border-gray-200">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-2.5 text-base font-semibold shadow-md"
              >
                {isSaving ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

