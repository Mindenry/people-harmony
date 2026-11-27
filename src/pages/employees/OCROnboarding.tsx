import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Camera, 
  Upload, 
  CheckCircle2, 
  ArrowLeft, 
  Save,
  FileText,
  Loader2,
  AlertCircle,
  Scan,
  User,
  MapPin,
  Calendar,
  CreditCard
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { departmentApi, positionApi, userApi, ocrApi } from "@/services/apiService";

interface OCRResult {
  firstName: string;
  lastName: string;
  firstNameTh: string;
  lastNameTh: string;
  idCardNumber: string;
  dateOfBirth: string;
  address: {
    houseNo?: string;
    village?: string;
    street?: string;
    district?: string;
    subDistrict?: string;
    province?: string;
    postalCode?: string;
  };
  photo?: string;
}

export default function OCROnboarding() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Upload, 2: Review, 3: Employment
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [signatureDialogOpen, setSignatureDialogOpen] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  // Employment form data
  const [employmentData, setEmploymentData] = useState({
    employeeCode: "",
    departmentId: 0,
    positionId: 0,
    startDate: new Date().toISOString().split("T")[0],
    status: "Probation" as const,
    probationPeriod: 119,
    workLocation: "hq",
    supervisorId: 0,
    baseSalary: 0,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll
  });

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: positionApi.getAll
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: userApi.getAll
  });

  const createMutation = useMutation({
    mutationFn: userApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success("เพิ่มพนักงานใหม่เรียบร้อย!");
      navigate("/employees");
    },
    onError: () => toast.error("เกิดข้อผิดพลาดในการเพิ่มพนักงาน")
  });

  // Process OCR using real API
  const processOCR = async (file: File): Promise<OCRResult> => {
    try {
      const result = await ocrApi.scanIdCard(file);
      
      // Map API response to our OCRResult format
      return {
        firstName: result.data.firstName || "",
        lastName: result.data.lastName || "",
        firstNameTh: result.data.firstNameTh || "",
        lastNameTh: result.data.lastNameTh || "",
        idCardNumber: result.data.documentNo || "",
        dateOfBirth: result.data.dateOfBirth || "",
        address: {
          // Parse address string if needed
          houseNo: "",
          village: "",
          street: "",
          district: "",
          subDistrict: "",
          province: "",
          postalCode: "",
          ...(result.data.address ? { full: result.data.address } : {}),
        },
        photo: URL.createObjectURL(file),
      };
    } catch (error: any) {
      console.error('OCR Error:', error);
      toast.error(error.response?.data?.error || "เกิดข้อผิดพลาดในการอ่านข้อมูล");
      throw error;
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("กรุณาเลือกไฟล์รูปภาพ");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("ไฟล์ขนาดใหญ่เกินไป (สูงสุด 5MB)");
      return;
    }

    setPreviewImage(URL.createObjectURL(file));
    setIsProcessing(true);
    toast.info("กำลังประมวลผล OCR...");

    try {
      const result = await processOCR(file);
      setOcrResult(result);
      setStep(2);
      toast.success("อ่านข้อมูลจากบัตรประชาชนสำเร็จ!");
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการอ่านข้อมูล");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCapturePhoto = () => {
    fileInputRef.current?.click();
  };

  const handleNext = () => {
    if (step === 2) {
      setStep(3);
    }
  };

  const handleSave = async () => {
    if (!ocrResult) return;

    // Validate employment data
    if (!employmentData.employeeCode || !employmentData.departmentId || !employmentData.positionId) {
      toast.error("กรุณากรอกข้อมูลการจ้างงานให้ครบถ้วน");
      return;
    }

    const dept = departments.find((d) => d.id === employmentData.departmentId);
    const pos = positions.find((p) => p.id === employmentData.positionId);

    const payload = {
      employeeId: employmentData.employeeCode,
      firstName: ocrResult.firstName,
      lastName: ocrResult.lastName,
      firstNameTh: ocrResult.firstNameTh,
      lastNameTh: ocrResult.lastNameTh,
      email: `${ocrResult.firstName.toLowerCase()}.${ocrResult.lastName.toLowerCase()}@company.com`,
      phone: "",
      departmentId: employmentData.departmentId,
      department: dept?.name || "",
      positionId: employmentData.positionId,
      position: pos?.name || "",
      baseSalary: employmentData.baseSalary,
      role: "EMPLOYEE",
      startDate: employmentData.startDate,
      status: employmentData.status,
      idCardNumber: ocrResult.idCardNumber,
      dateOfBirth: ocrResult.dateOfBirth,
      address: ocrResult.address,
    };

    createMutation.mutate({ ...payload, password: 'password123' });
  };

  const handleSignContract = () => {
    setSignatureDialogOpen(true);
  };

  const handleSignatureComplete = (signature: string) => {
    setSignatureData(signature);
    setSignatureDialogOpen(false);
    toast.success("เซ็นสัญญาเรียบร้อย!");
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/employees")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              One-Click Onboarding
            </h1>
            <p className="text-muted-foreground">
              ถ่ายรูปบัตรประชาชน → ระบบอ่านข้อมูลอัตโนมัติ → เพิ่มพนักงานใน 5 วินาที
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-orange-600' : 'text-muted-foreground/70'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-orange-500 text-white' : 'bg-gray-200'}`}>
              {step > 1 ? <CheckCircle2 className="h-5 w-5" /> : <Camera className="h-4 w-4" />}
            </div>
            <span className="font-medium">ถ่ายรูปบัตร</span>
          </div>
          <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-orange-500' : 'bg-gray-200'}`} />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-orange-600' : 'text-muted-foreground/70'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-orange-500 text-white' : 'bg-gray-200'}`}>
              {step > 2 ? <CheckCircle2 className="h-5 w-5" /> : <FileText className="h-4 w-4" />}
            </div>
            <span className="font-medium">ตรวจสอบข้อมูล</span>
          </div>
          <div className={`flex-1 h-1 mx-4 ${step >= 3 ? 'bg-orange-500' : 'bg-gray-200'}`} />
          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-orange-600' : 'text-muted-foreground/70'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-orange-500 text-white' : 'bg-gray-200'}`}>
              <User className="h-4 w-4" />
            </div>
            <span className="font-medium">ข้อมูลการจ้างงาน</span>
          </div>
        </div>

        {/* Step 1: Upload ID Card */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scan className="h-5 w-5 text-orange-600" />
                ถ่ายรูปบัตรประชาชน
              </CardTitle>
              <CardDescription>
                ถ่ายรูปบัตรประชาชนหรือ Passport ระบบจะอ่านข้อมูลอัตโนมัติ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-orange-300 rounded-xl p-12 text-center bg-orange-50/30">
                {previewImage ? (
                  <div className="space-y-4">
                    <img 
                      src={previewImage} 
                      alt="Preview" 
                      className="max-w-full max-h-64 mx-auto rounded-lg shadow-md"
                    />
                    <div className="flex gap-2 justify-center">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setPreviewImage(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                      >
                        ลบรูป
                      </Button>
                      {isProcessing ? (
                        <Button disabled>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          กำลังประมวลผล...
                        </Button>
                      ) : (
                        <Button onClick={handleCapturePhoto}>
                          <Camera className="h-4 w-4 mr-2" />
                          ถ่ายใหม่
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-24 h-24 mx-auto bg-orange-100 rounded-full flex items-center justify-center">
                      <Camera className="h-12 w-12 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-foreground mb-2">
                        คลิกเพื่อถ่ายรูปหรืออัปโหลดไฟล์
                      </p>
                      <p className="text-sm text-muted-foreground">
                        รองรับไฟล์ JPG, PNG (สูงสุด 5MB)
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className="bg-orange-600 hover:bg-orange-700"
                      onClick={handleCapturePhoto}
                    >
                      <Camera className="h-5 w-5 mr-2" />
                      ถ่ายรูปบัตรประชาชน
                    </Button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">คำแนะนำ:</p>
                    <ul className="list-disc list-inside space-y-1 text-blue-700">
                      <li>ถ่ายรูปให้ชัดเจน แสงสว่างเพียงพอ</li>
                      <li>ให้บัตรอยู่ในกรอบภาพทั้งหมด</li>
                      <li>หลีกเลี่ยงเงาหรือแสงสะท้อน</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Review OCR Results */}
        {step === 2 && ocrResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                ตรวจสอบข้อมูลที่อ่านได้
              </CardTitle>
              <CardDescription>
                กรุณาตรวจสอบและแก้ไขข้อมูลหากจำเป็น
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>ชื่อ (ไทย)</Label>
                  <Input value={ocrResult.firstNameTh} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>นามสกุล (ไทย)</Label>
                  <Input value={ocrResult.lastNameTh} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>ชื่อ (อังกฤษ)</Label>
                  <Input value={ocrResult.firstName} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>นามสกุล (อังกฤษ)</Label>
                  <Input value={ocrResult.lastName} readOnly className="bg-muted/40" />
                </div>
                <div className="space-y-2">
                  <Label>เลขบัตรประชาชน</Label>
                  <Input value={ocrResult.idCardNumber} readOnly className="bg-muted/40 font-mono" />
                </div>
                <div className="space-y-2">
                  <Label>วันเกิด</Label>
                  <Input value={ocrResult.dateOfBirth} type="date" readOnly className="bg-muted/40" />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-4 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  ที่อยู่
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>บ้านเลขที่</Label>
                    <Input value={ocrResult.address.houseNo || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>หมู่บ้าน/อาคาร</Label>
                    <Input value={ocrResult.address.village || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>ถนน/ซอย</Label>
                    <Input value={ocrResult.address.street || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>จังหวัด</Label>
                    <Input value={ocrResult.address.province || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>อำเภอ/เขต</Label>
                    <Input value={ocrResult.address.district || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>ตำบล/แขวง</Label>
                    <Input value={ocrResult.address.subDistrict || ''} readOnly className="bg-muted/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>รหัสไปรษณีย์</Label>
                    <Input value={ocrResult.address.postalCode || ''} readOnly className="bg-muted/40" />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setStep(1)}>
                  กลับ
                </Button>
                <Button onClick={handleNext} className="bg-orange-600 hover:bg-orange-700">
                  ต่อไป <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Employment Details */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-orange-600" />
                ข้อมูลการจ้างงาน
              </CardTitle>
              <CardDescription>
                กรอกข้อมูลการจ้างงานและตำแหน่งงาน
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>รหัสพนักงาน *</Label>
                  <Input
                    value={employmentData.employeeCode}
                    onChange={(e) => setEmploymentData({ ...employmentData, employeeCode: e.target.value })}
                    placeholder="EMP001"
                  />
                </div>
                <div className="space-y-2">
                  <Label>วันที่เริ่มงาน *</Label>
                  <Input
                    type="date"
                    value={employmentData.startDate}
                    onChange={(e) => setEmploymentData({ ...employmentData, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>แผนก *</Label>
                  <Select
                    value={employmentData.departmentId ? String(employmentData.departmentId) : undefined}
                    onValueChange={(v) => setEmploymentData({ ...employmentData, departmentId: parseInt(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="เลือกแผนก" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={String(d.id)}>
                          {d.nameTh || d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>ตำแหน่ง *</Label>
                  <Select
                    value={employmentData.positionId ? String(employmentData.positionId) : undefined}
                    onValueChange={(v) => setEmploymentData({ ...employmentData, positionId: parseInt(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="เลือกตำแหน่ง" />
                    </SelectTrigger>
                    <SelectContent>
                      {positions
                        .filter((p) => !employmentData.departmentId || p.departmentId === employmentData.departmentId)
                        .map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>
                            {p.nameTh || p.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>เงินเดือน</Label>
                  <Input
                    type="number"
                    value={employmentData.baseSalary}
                    onChange={(e) => setEmploymentData({ ...employmentData, baseSalary: parseFloat(e.target.value) })}
                    placeholder="25000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>สถานะ</Label>
                  <Select
                    value={employmentData.status}
                    onValueChange={(v) => setEmploymentData({ ...employmentData, status: v as "Probation" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Probation">ทดลองงาน</SelectItem>
                      <SelectItem value="Active">ประจำ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setStep(2)}>
                  กลับ
                </Button>
                <Button
                  onClick={handleSignContract}
                  variant="outline"
                  className="border-orange-300 text-orange-600 hover:bg-orange-50"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  เซ็นสัญญา
                </Button>
                <Button onClick={handleSave} className="bg-orange-600 hover:bg-orange-700">
                  <Save className="h-4 w-4 mr-2" />
                  บันทึก
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* E-Signature Dialog */}
        <Dialog open={signatureDialogOpen} onOpenChange={setSignatureDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>เซ็นสัญญาจ้างงาน</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="border rounded-lg p-4 bg-muted/40 max-h-96 overflow-y-auto">
                <h3 className="font-semibold mb-2">สัญญาจ้างงาน</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  สัญญานี้ทำขึ้นระหว่างบริษัท กับ {ocrResult?.firstNameTh} {ocrResult?.lastNameTh}
                </p>
                <p className="text-sm text-muted-foreground">
                  ข้อกำหนดและเงื่อนไขต่างๆ...
                </p>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 bg-white">
                <p className="text-center text-muted-foreground mb-4">
                  ลากเมาส์เพื่อเซ็นชื่อด้านล่าง
                </p>
                <canvas
                  className="w-full h-32 border border-border rounded cursor-crosshair"
                  onMouseDown={(e) => {
                    // Simple signature capture - in production, use a proper signature library
                    const canvas = e.currentTarget;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                      ctx.strokeStyle = '#000';
                      ctx.lineWidth = 2;
                      ctx.beginPath();
                      const rect = canvas.getBoundingClientRect();
                      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                    }
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSignatureDialogOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                onClick={() => {
                  handleSignatureComplete("signature_data");
                }}
                className="bg-orange-600 hover:bg-orange-700"
              >
                ยืนยันการเซ็น
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
