import { useState } from "react";
import { Settings, Mail, Plus, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import api from "@/services/api";

export default function InviteMembers() {
  const [emails, setEmails] = useState([""]);
  const [loading, setLoading] = useState(false);

  const addEmail = () => setEmails([...emails, ""]);

  const removeEmail = (index: number) => {
    const newEmails = [...emails];
    newEmails.splice(index, 1);
    setEmails(newEmails);
  };

  const updateEmail = (index: number, value: string) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleInvite = async () => {
    const validEmails = emails.filter((e) => e.trim() !== "");
    if (validEmails.length === 0) {
      toast.error("กรุณากรอกอีเมลอย่างน้อย 1 รายการ");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = validEmails.filter((e) => !emailRegex.test(e.trim()));
    if (invalidEmails.length > 0) {
      toast.error(`อีเมลไม่ถูกต้อง: ${invalidEmails.join(", ")}`);
      return;
    }

    setLoading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      // Send invitations one by one
      for (const email of validEmails) {
        try {
          const response = await api.post('/auth/invite', { email: email.trim() });
          if (response.data.success) {
            successCount++;
          } else {
            errorCount++;
            console.error(`Failed to invite ${email}:`, response.data.message);
          }
        } catch (error: any) {
          errorCount++;
          console.error(`Error inviting ${email}:`, error);
        }
      }

      if (successCount > 0) {
        toast.success(`ส่งคำเชิญเรียบร้อย ${successCount} รายการ${errorCount > 0 ? ` (ล้มเหลว ${errorCount} รายการ)` : ''}`);
        setEmails([""]);
      } else {
        toast.error(`ไม่สามารถส่งคำเชิญได้ (ล้มเหลวทั้งหมด ${errorCount} รายการ)`);
      }
    } catch (error) {
      console.error('Invite error:', error);
      toast.error('เกิดข้อผิดพลาดในการส่งคำเชิญ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/30 via-white to-orange-50/20 p-6 animate-fade-in font-sans pb-10">
      <div className="max-w-[800px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            ตั้งค่า <span className="text-gray-400 mx-2">/</span>{" "}
            ส่งคำเชิญเข้าร่วม
          </h1>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6">
            {/* Card Header */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                ส่งคำเชิญเข้าร่วมองค์กร
              </h2>
              <p className="text-sm text-gray-500">
                กรอกอีเมลของพนักงานที่ต้องการเชิญเข้าร่วมระบบ
              </p>
            </div>

            {/* Email Inputs */}
            <div className="space-y-4 mb-6">
              <Label className="text-sm font-medium text-gray-700">
                อีเมลพนักงาน
              </Label>
              {emails.map((email, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="ตัวอย่าง: employee@company.com"
                      className="pl-10 h-11 border-gray-200 bg-gray-50/50 focus:bg-white rounded-lg"
                      value={email}
                      onChange={(e) => updateEmail(index, e.target.value)}
                    />
                  </div>
                  {emails.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeEmail(index)}
                      className="h-10 w-10 text-gray-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Button */}
            <Button
              variant="outline"
              onClick={addEmail}
              className="w-full border-dashed border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 mb-6"
            >
              <Plus className="mr-2 h-4 w-4" />
              เพิ่มอีเมล
            </Button>

            {/* Divider */}
            <div className="border-t border-gray-100 my-6"></div>

            {/* Submit Button */}
            <Button
              className="w-full bg-[#C25E09] hover:bg-[#A04D07] text-white h-12 rounded-lg shadow-sm font-medium text-base"
              onClick={handleInvite}
              disabled={loading || emails.filter((e) => e.trim()).length === 0}
            >
              <Send className="mr-2 h-4 w-4" />
              {loading ? 'กำลังส่ง...' : `ส่งคำเชิญ${emails.filter((e) => e.trim()).length > 0 ? ` (${emails.filter((e) => e.trim()).length} รายการ)` : ''}`}
            </Button>

            {/* Info Note */}
            <p className="text-xs text-gray-500 text-center mt-4">
              ผู้รับจะได้รับอีเมลพร้อมลิงก์สำหรับลงทะเบียนเข้าสู่ระบบ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
