import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Login() {
  const [activeTab, setActiveTab] = useState<"phone" | "email">("email");
  const [countryCode, setCountryCode] = useState("+66");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();

  const countryCodes = [
    { code: "+66", flag: "🇹🇭", label: "Thailand" },
    { code: "+1", flag: "🇺🇸", label: "USA" },
    { code: "+44", flag: "🇬🇧", label: "UK" },
    { code: "+81", flag: "🇯🇵", label: "Japan" },
    { code: "+86", flag: "🇨🇳", label: "China" },
    { code: "+65", flag: "🇸🇬", label: "Singapore" },
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = () => {
    if (phone.length < 9) {
      toast.error("กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง", { position: "top-center" });
      return;
    }
    setOtpSent(true);
    setCountdown(60);
    toast.success(`ส่งรหัส OTP ไปยัง ${countryCode} ${phone} แล้ว`, { position: "top-center" });
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "phone") {
      if (!phone) {
        toast.error("กรุณากรอกเบอร์โทรศัพท์", { position: "top-center" });
        return;
      }
      if (!otp) {
        toast.error("กรุณากรอกรหัส OTP", { position: "top-center" });
        return;
      }
    } else {
      if (!email || !password) {
        toast.error("กรุณากรอกอีเมลและรหัสผ่าน", { position: "top-center" });
        return;
      }
    }

    setIsLoading(true);
    try {
      if (activeTab === "phone") {
        // Mock phone login for now or map to backend if needed
        toast.error("Phone login not connected to backend yet. Use Email.", { position: "top-center" });
        setIsLoading(false);
        return;
      }

      // Email Login
      const success = await login(email, password);
      if (success) {
        toast.success("เข้าสู่ระบบสำเร็จ", { position: "top-center" });
        navigate("/");
      } else {
        toast.error("อีเมลหรือรหัสผ่านไม่ถูกต้อง", { position: "top-center" });
      }
    } catch (error: any) {
      if (error.message === "ACCESS_DENIED_EMPLOYEE") {
        toast.error("ขออภัย พนักงานทั่วไปไม่สามารถเข้าใช้งานระบบได้ กรุณาใช้งานผ่าน Mobile App", {
          position: "top-center",
          duration: 4000,
        });
      } else {
        toast.error("เกิดข้อผิดพลาดในการเข้าสู่ระบบ", { position: "top-center" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1 mb-2">
        <h1 className="text-3xl font-bold text-gray-800">
          ลงชื่อเข้าใช้ <span className="text-gray-800">TakoHR</span>
        </h1>
      </div>

      {/* Custom Tabs */}
      <div className="flex border-b border-gray-200 w-full mb-8 space-x-6">
        <button
          onClick={() => setActiveTab("email")}
          className={`pb-3 px-2 text-base font-medium transition-all relative ${activeTab === "email" ? "text-[#F97316]" : "text-gray-400 hover:text-gray-600"}`}
        >
          E-mail
          {activeTab === "email" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F97316] rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("phone")}
          className={`pb-3 px-2 text-base font-medium transition-all relative ${activeTab === "phone" ? "text-[#F97316]" : "text-gray-400 hover:text-gray-600"}`}
        >
          เบอร์โทรศัพท์
          {activeTab === "phone" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F97316] rounded-t-full" />
          )}
        </button>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">

        {activeTab === "phone" && (
          <>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label className="text-xs text-gray-500 font-normal">ยืนยันตัวผ่าน SMS</Label>
                <div className="flex gap-3">
                  <Select value={countryCode} onValueChange={setCountryCode}>
                    <SelectTrigger className="w-[100px] h-11 bg-white border-gray-200 shadow-sm focus:ring-[#F97316]">
                      <SelectValue placeholder="+66" />
                    </SelectTrigger>
                    <SelectContent>
                      {countryCodes.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          <span className="mr-2">{c.flag}</span>
                          {c.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    placeholder="กรุณากรอกเบอร์โทรศัพท์"
                    className="flex-1 bg-white border-gray-200 h-11 focus-visible:ring-[#F97316] shadow-sm placeholder:text-gray-300"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Input
                  placeholder="กรอกรหัส OTP"
                  className="bg-white border-gray-200 h-11 focus-visible:ring-[#F97316] shadow-sm placeholder:text-gray-300"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={countdown > 0}
                  className={`h-11 px-6 font-medium min-w-[120px] transition-colors ${countdown > 0 ? 'bg-gray-100 text-gray-400' : 'bg-[#C2410C] hover:bg-[#9A3412] text-white shadow-md'}`}
                >
                  {countdown > 0 ? `${countdown}s` : 'ส่ง OTP'}
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <Checkbox id="remember" className="data-[state=checked]:bg-[#F97316] data-[state=checked]:border-[#F97316] border-gray-300 w-5 h-5" />
              <Label htmlFor="remember" className="text-sm font-normal text-gray-600 cursor-pointer">
                จดจำฉัน
              </Label>
            </div>
          </>
        )}

        {activeTab === "email" && (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500 font-normal">อีเมล</Label>
              <Input
                placeholder="name@company.com"
                type="email"
                className="bg-white border-gray-200 h-11 focus-visible:ring-[#F97316] shadow-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-gray-500 font-normal">รหัสผ่าน</Label>
              <Input
                placeholder="••••••••"
                type="password"
                className="bg-white border-gray-200 h-11 focus-visible:ring-[#F97316] shadow-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
        )}

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-[#FF8C42] to-[#FF7626] hover:from-[#F97316] hover:to-[#EA580C] text-white h-12 text-lg font-medium shadow-md rounded-md mt-4 transition-all hover:shadow-lg"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            "เข้าสู่ระบบ"
          )}
        </Button>
      </form>
    </div>
  );
}
