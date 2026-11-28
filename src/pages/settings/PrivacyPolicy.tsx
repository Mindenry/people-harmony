import { useState } from "react";
import { Settings, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PrivacyPolicy() {
  const [isEditing, setIsEditing] = useState(false);
  const [policyContent, setPolicyContent] = useState(
    "นโยบายการคุ้มครองข้อมูลส่วนบุคคลของบริษัท...\n\nบริษัทมีความมุ่งมั่นในการปกป้องข้อมูลส่วนบุคคลของพนักงานและลูกค้าทุกท่าน โดยปฏิบัติตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)\n\n1. ข้อมูลที่เก็บรวบรวม\n- ข้อมูลส่วนตัว เช่น ชื่อ ที่อยู่ เบอร์โทรศัพท์\n- ข้อมูลการจ้างงาน เช่น ตำแหน่ง แผนก เงินเดือน\n- ข้อมูลการลงเวลา และการลา\n\n2. วัตถุประสงค์ในการใช้ข้อมูล\n- เพื่อบริหารจัดการทรัพยากรบุคคล\n- เพื่อคำนวณเงินเดือนและสวัสดิการ\n- เพื่อปฏิบัติตามกฎหมายที่เกี่ยวข้อง\n\n3. การรักษาความปลอดภัยข้อมูล\nบริษัทใช้มาตรการรักษาความปลอดภัยที่เหมาะสมเพื่อป้องกันการเข้าถึง การเปลี่ยนแปลง หรือการเปิดเผยข้อมูลโดยไม่ได้รับอนุญาต"
  );
  const lastUpdated = "2025-05-05 11:40:30";

  const handleSave = () => {
    toast.success("บันทึกนโยบายเรียบร้อย");
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[24px] font-semibold text-foreground">
            ตั้งค่า <span className="text-muted-foreground/70 mx-2">/</span>{" "}
            ตั้งค่านโยบายข้อมูลส่วนตัว
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="p-6">
            {/* Card Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                ตั้งค่านโยบายข้อมูลส่วนตัว
              </h2>
              <Button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                className="bg-[#C25E09] hover:bg-[#A04D07] text-white h-10 px-6 rounded-lg shadow-sm font-medium"
              >
                {isEditing ? "บันทึก" : "แก้ไขข้อตกลง"}
              </Button>
            </div>

            {/* Policy Content Box */}
            <div className="bg-[#EBCFB2]/40 rounded-lg p-4 mb-4">
              <p className="text-foreground font-medium text-center">
                นโยบายการคุ้มครองข้อมูลส่วนบุคคล
              </p>
            </div>

            {/* Last Updated */}
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium">เวลาอัปเดตล่าสุด:</span>{" "}
                {lastUpdated}
              </p>
            </div>

            {/* Content Section */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">เนื้อหา:</p>
              {isEditing ? (
                <textarea
                  value={policyContent}
                  onChange={(e) => setPolicyContent(e.target.value)}
                  className="w-full min-h-[400px] p-4 border border-border rounded-lg bg-white focus:ring-2 focus:ring-primary focus:border-transparent resize-y"
                  placeholder="กรอกเนื้อหานโยบาย..."
                />
              ) : (
                <div className="bg-muted/40 rounded-lg p-4 min-h-[200px] whitespace-pre-wrap text-foreground">
                  {policyContent || "ยังไม่มีเนื้อหานโยบาย"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
