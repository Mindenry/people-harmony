import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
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
import { Loader2, Mail, Phone, Eye, EyeOff, Lock } from "lucide-react";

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
  const [showPassword, setShowPassword] = useState(false);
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

  // Handle Enter key press
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !isLoading) {
        const form = document.querySelector("form");
        if (form) {
          form.requestSubmit();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isLoading]);

  const handleSendOtp = () => {
    if (phone.length < 9) {
      toast.error("กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง", { position: "top-center" });
      return;
    }
    setOtpSent(true);
    setCountdown(60);
    toast.success(`ส่งรหัส OTP ไปยัง ${countryCode} ${phone} แล้ว`, { position: "top-center" });
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "phone") {
      if (!phone) {
        toast.error("กรุณากรอกเบอร์โทรศัพท์", { position: "top-center" });
        return;
      }
      if (phone.length < 9) {
        toast.error("กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (อย่างน้อย 9 หลัก)", { position: "top-center" });
        return;
      }
      if (!otp) {
        toast.error("กรุณากรอกรหัส OTP", { position: "top-center" });
        return;
      }
      if (otp.length !== 6) {
        toast.error("รหัส OTP ต้องมี 6 หลัก", { position: "top-center" });
        return;
      }
    } else {
      if (!email) {
        toast.error("กรุณากรอกอีเมล", { position: "top-center" });
        return;
      }
      if (!validateEmail(email)) {
        toast.error("รูปแบบอีเมลไม่ถูกต้อง", { position: "top-center" });
        return;
      }
      if (!password) {
        toast.error("กรุณากรอกรหัสผ่าน", { position: "top-center" });
        return;
      }
      if (password.length < 6) {
        toast.error("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร", { position: "top-center" });
        return;
      }
    }

    setIsLoading(true);
    try {
      if (activeTab === "phone") {
        // Mock phone login for now or map to backend if needed
        toast.error("การเข้าสู่ระบบด้วยเบอร์โทรศัพท์ยังไม่พร้อมใช้งาน กรุณาใช้ E-mail", { 
          position: "top-center",
          duration: 3000,
        });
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
    <div className="w-full space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 bg-clip-text text-transparent">
          ลงชื่อเข้าใช้ <span className="text-orange-600">TakoHR</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          ยินดีต้อนรับสู่ระบบจัดการทรัพยากรบุคคล
        </p>
      </div>

      {/* Custom Tabs */}
      <div className="flex border-b border-gray-200 w-full space-x-1">
        <button
          onClick={() => {
            setActiveTab("email");
            setEmail("");
            setPassword("");
          }}
          className={`pb-3 sm:pb-4 px-3 sm:px-4 text-sm sm:text-base font-medium transition-all relative flex items-center gap-2 ${
            activeTab === "email"
              ? "text-orange-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <Mail className="h-4 w-4" />
          <span className="hidden sm:inline">E-mail</span>
          <span className="sm:hidden">E-mail</span>
          {activeTab === "email" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab("phone");
            setPhone("");
            setOtp("");
            setOtpSent(false);
          }}
          className={`pb-3 sm:pb-4 px-3 sm:px-4 text-sm sm:text-base font-medium transition-all relative flex items-center gap-2 ${
            activeTab === "phone"
              ? "text-orange-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">เบอร์โทรศัพท์</span>
          <span className="sm:hidden">โทรศัพท์</span>
          {activeTab === "phone" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-full" />
          )}
        </button>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        {activeTab === "phone" && (
          <div className="space-y-5 animate-slide-in-left">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                ยืนยันตัวผ่าน SMS
              </Label>
              <div className="flex gap-3">
                <Select value={countryCode} onValueChange={setCountryCode}>
                  <SelectTrigger className="w-[120px] h-12 bg-white border-gray-300 shadow-sm hover:border-orange-300 focus:ring-orange-500 focus:ring-2 transition-all">
                    <SelectValue placeholder="+66" />
                  </SelectTrigger>
                  <SelectContent>
                    {countryCodes.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="mr-2">{c.flag}</span>
                        {c.code} {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  placeholder="กรุณากรอกเบอร์โทรศัพท์"
                  type="tel"
                  inputMode="tel"
                  className="flex-1 bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                รหัส OTP
              </Label>
              <div className="flex gap-3">
                <Input
                  placeholder="กรอกรหัส OTP (6 หลัก)"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="flex-1 bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all text-center text-lg tracking-widest font-mono disabled:bg-gray-50 disabled:cursor-not-allowed"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  disabled={!otpSent}
                />
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={countdown > 0 || phone.length < 9}
                  className={`h-12 px-6 font-medium min-w-[130px] transition-all ${
                    countdown > 0 || phone.length < 9
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-orange-600 hover:bg-orange-700 text-white shadow-md hover:shadow-lg"
                  }`}
                >
                  {countdown > 0 ? `${countdown}s` : "ส่ง OTP"}
                </Button>
              </div>
              {otpSent && (
                <p className="text-xs text-gray-500 mt-1">
                  รหัส OTP จะหมดอายุใน 5 นาที
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="remember-phone"
                className="data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600 border-gray-300 w-5 h-5"
              />
              <Label
                htmlFor="remember-phone"
                className="text-sm font-normal text-gray-600 cursor-pointer"
              >
                จดจำฉัน
              </Label>
            </div>
          </div>
        )}

        {activeTab === "email" && (
          <div className="space-y-5 animate-slide-in-left">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-500" />
                อีเมล
              </Label>
              <Input
                placeholder="name@company.com"
                type="email"
                autoComplete="email"
                className="bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all pl-4"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock className="h-4 w-4 text-gray-500" />
                รหัสผ่าน
              </Label>
              <div className="relative">
                <Input
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all pl-4 pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="remember-email"
                className="data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600 border-gray-300 w-5 h-5"
              />
              <Label
                htmlFor="remember-email"
                className="text-sm font-normal text-gray-600 cursor-pointer"
              >
                จดจำฉัน
              </Label>
            </div>
          </div>
        )}

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-orange-600 hover:from-orange-600 hover:via-orange-700 hover:to-orange-700 text-white h-12 sm:h-14 text-sm sm:text-base font-semibold shadow-lg rounded-lg mt-4 sm:mt-6 transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
              <span className="hidden sm:inline">กำลังเข้าสู่ระบบ...</span>
              <span className="sm:hidden">กำลังเข้าสู่ระบบ</span>
            </>
          ) : (
            "เข้าสู่ระบบ"
          )}
        </Button>

        <div className="text-center pt-4">
          <p className="text-sm text-gray-500">
            ยังไม่มีบัญชี?{" "}
            <Link
              to="/auth/register"
              className="text-orange-600 hover:text-orange-700 font-medium hover:underline transition-colors"
            >
              สมัครสมาชิก
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
