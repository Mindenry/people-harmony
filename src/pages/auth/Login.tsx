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
import { Loader2, Mail, Phone, Eye, EyeOff, Lock, Globe, Smartphone, Download, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import robotImage from "@/assets/robot.png";

export default function Login() {
  const { t, i18n } = useTranslation();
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

  const toggleLanguage = () => {
    const newLang = i18n.language === "th" ? "en" : "th";
    i18n.changeLanguage(newLang);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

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
      toast.error(t("login.errors.phoneInvalid"), { position: "top-center" });
      return;
    }
    setOtpSent(true);
    setCountdown(60);
    toast.success(t("login.success.otpSent", { phone: `${countryCode} ${phone}` }), { position: "top-center" });
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "phone") {
      if (!phone) {
        toast.error(t("login.errors.phoneRequired"), { position: "top-center" });
        return;
      }
      if (phone.length < 9) {
        toast.error(t("login.errors.phoneInvalid"), { position: "top-center" });
        return;
      }
      if (!otp) {
        toast.error(t("login.errors.otpRequired"), { position: "top-center" });
        return;
      }
      if (otp.length !== 6) {
        toast.error(t("login.errors.otpInvalid"), { position: "top-center" });
        return;
      }
    } else {
      if (!email) {
        toast.error(t("login.errors.emailRequired"), { position: "top-center" });
        return;
      }
      if (!validateEmail(email)) {
        toast.error(t("login.errors.emailInvalid"), { position: "top-center" });
        return;
      }
      if (!password) {
        toast.error(t("login.errors.passwordRequired"), { position: "top-center" });
        return;
      }
      if (password.length < 6) {
        toast.error(t("login.errors.passwordMin"), { position: "top-center" });
        return;
      }
    }

    setIsLoading(true);
    try {
      if (activeTab === "phone") {
        toast.error(t("login.errors.phoneNotAvailable"), {
          position: "top-center",
          duration: 3000,
        });
        setIsLoading(false);
        return;
      }

      const success = await login(email, password);
      if (success) {
        toast.success(t("login.success.loginSuccess"), { position: "top-center" });
        navigate("/");
      } else {
        toast.error(t("login.errors.invalidCredentials"), { position: "top-center" });
      }
    } catch (error: any) {
      if (
        error.response?.data?.code === "ACCESS_DENIED" ||
        error.response?.data?.code === "ACCESS_DENIED_EMPLOYEE" ||
        error.message === "ACCESS_DENIED" ||
        error.message === "ACCESS_DENIED_EMPLOYEE"
      ) {
        toast.error(t("login.errors.accessDenied"), {
          position: "top-center",
          duration: 4000,
        });
      } else {
        toast.error(t("login.errors.loginError"), { position: "top-center" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-white via-orange-50/40 to-amber-50/30 font-sans relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-orange-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-100/40 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
        <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-orange-100/25 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }}></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `linear-gradient(to right, #D97706 1px, transparent 1px),
                            linear-gradient(to bottom, #D97706 1px, transparent 1px)`,
          backgroundSize: "50px 50px"
        }}></div>
      </div>

      {/* Header */}
      <header className="relative z-50 flex items-center justify-between px-6 lg:px-12 py-5 border-b border-orange-100/60 shadow-sm bg-white/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          {/* Logo with enhanced design */}
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all duration-300 hover:scale-105">
              <span className="text-2xl pt-1">🐙</span>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-400 rounded-full animate-ping"></div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 bg-clip-text text-transparent tracking-tight">
              TakoHR
            </span>
            <span className="text-[10px] text-gray-400 font-medium -mt-1">HR Management System</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            className="rounded-full text-gray-600 hover:text-orange-600 hover:bg-orange-50 gap-2 border border-gray-200/60 hover:border-orange-200 transition-all shadow-sm hover:shadow-md"
          >
            <Smartphone className="h-4 w-4" />
            <span className="font-normal text-sm hidden sm:inline">{i18n.language === "th" ? "ดาวน์โหลดแอพ" : "Download App"}</span>
            <Download className="h-4 w-4 sm:hidden" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLanguage}
            className="rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-50 border border-gray-200/60 transition-all shadow-sm hover:shadow-md"
            title={i18n.language === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}
          >
            <Globe className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 container mx-auto flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-12">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 xl:gap-20 items-center w-full max-w-7xl">
          {/* Left: Enhanced Illustration Panel */}
          <div className="hidden lg:flex flex-col justify-center items-center p-4 sm:p-6 xl:p-8">
            <div className="relative w-full max-w-[600px]">
              {/* Multiple layered backgrounds for depth */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-100/50 via-amber-50/40 to-orange-50/30 rounded-[2.5rem] blur-3xl -z-10 transform scale-110"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-orange-200/30 via-amber-100/25 to-orange-100/20 rounded-[2.5rem] blur-2xl -z-10 transform scale-105"></div>
              
              {/* Main Content Container with enhanced styling */}
              <div className="relative bg-gradient-to-br from-orange-50/95 via-amber-50/85 to-orange-100/75 backdrop-blur-md rounded-[2.5rem] p-10 xl:p-14 border-2 border-orange-100/60 shadow-2xl shadow-orange-500/20">
                {/* Enhanced Circuit Pattern Overlay */}
                <div className="absolute inset-0 opacity-[0.08] rounded-[2.5rem] overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 500 500" fill="none">
                    <defs>
                      <pattern id="circuit-enhanced" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
                        <path d="M25 0V25M0 25H50M25 25V50M25 0L15 10M25 0L35 10M25 50L15 40M25 50L35 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        <circle cx="25" cy="25" r="2" fill="currentColor"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#circuit-enhanced)" className="text-orange-600"/>
                  </svg>
                </div>

                {/* Decorative corner elements */}
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-orange-300/40 rounded-tl-2xl"></div>
                <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-orange-300/40 rounded-tr-2xl"></div>
                <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-orange-300/40 rounded-bl-2xl"></div>
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-orange-300/40 rounded-br-2xl"></div>

                {/* Text Content with enhanced styling */}
                <div className="relative z-10 space-y-8">
                  <div className="text-center">
                    <h2 className="text-5xl xl:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-700 to-orange-600 tracking-tight leading-tight">
                      SAY HELLO!
                    </h2>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <div className="h-1 w-12 bg-gradient-to-r from-transparent to-orange-400"></div>
                      <Sparkles className="h-4 w-4 text-orange-500 animate-pulse" />
                      <div className="h-1 w-12 bg-gradient-to-l from-transparent to-orange-400"></div>
                    </div>
                  </div>
                  
                  {/* Enhanced Robot Image Container */}
                  <div className="relative flex justify-center items-center py-8">
                    <div className="relative w-full max-w-[400px] aspect-square">
                      {/* Multiple glow layers */}
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-300/40 to-amber-200/30 rounded-full blur-3xl animate-pulse"></div>
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-200/30 to-amber-100/20 rounded-full blur-2xl"></div>
                      
                      {/* Floating particles effect */}
                      <div className="absolute top-10 left-10 w-2 h-2 bg-orange-400 rounded-full opacity-60 animate-ping" style={{ animationDelay: "0s" }}></div>
                      <div className="absolute top-20 right-16 w-1.5 h-1.5 bg-amber-400 rounded-full opacity-50 animate-ping" style={{ animationDelay: "1s" }}></div>
                      <div className="absolute bottom-16 left-20 w-2 h-2 bg-orange-300 rounded-full opacity-60 animate-ping" style={{ animationDelay: "2s" }}></div>
                      <div className="absolute bottom-10 right-10 w-1.5 h-1.5 bg-amber-300 rounded-full opacity-50 animate-ping" style={{ animationDelay: "1.5s" }}></div>
                      
                      <img
                        src={robotImage}
                        alt="TakoHR Robot"
                        className="relative w-full h-full object-contain drop-shadow-2xl filter brightness-105"
                        style={{
                          animation: "float 6s ease-in-out infinite"
                        }}
                      />
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="h-1 w-12 bg-gradient-to-r from-transparent to-orange-400"></div>
                      <Zap className="h-4 w-4 text-orange-500 animate-pulse" />
                      <div className="h-1 w-12 bg-gradient-to-l from-transparent to-orange-400"></div>
                    </div>
                    <h2 className="text-5xl xl:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-700 to-orange-600 tracking-tight leading-tight">
                      HR BOTS
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Enhanced Login Form */}
          <div className="flex flex-col items-center lg:items-start w-full max-w-[500px] mx-auto lg:mx-0">
            <div className="w-full space-y-7 sm:space-y-8 animate-fade-in">
              {/* Enhanced Header Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                    <Lock className="h-5 w-5 text-white" />
                  </div>
                  <div className="h-10 w-px bg-gradient-to-b from-transparent via-orange-200 to-transparent"></div>
                </div>
                <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent leading-tight">
                  {t("login.title")}
                </h1>
                <p className="text-sm sm:text-base text-gray-600 font-light leading-relaxed">
                  {t("login.subtitle")}
                </p>
              </div>

              {/* Enhanced Tabs */}
              <div className="relative">
                <div className="flex border-b-2 border-gray-200/60 w-full space-x-2 bg-gradient-to-r from-transparent via-gray-50/50 to-transparent p-1 rounded-t-xl">
                  <button
                    onClick={() => {
                      setActiveTab("email");
                      setEmail("");
                      setPassword("");
                    }}
                    className={`pb-4 px-6 text-sm sm:text-base font-semibold transition-all relative flex items-center gap-2 flex-1 justify-center rounded-t-lg ${
                      activeTab === "email"
                        ? "text-orange-600 bg-white shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <Mail className={`h-4 w-4 transition-transform ${activeTab === "email" ? "scale-110" : ""}`} />
                    <span>{t("login.email")}</span>
                    {activeTab === "email" && (
                      <>
                        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 rounded-t-full"></div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-orange-500 rounded-full"></div>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("phone");
                      setPhone("");
                      setOtp("");
                      setOtpSent(false);
                    }}
                    className={`pb-4 px-6 text-sm sm:text-base font-semibold transition-all relative flex items-center gap-2 flex-1 justify-center rounded-t-lg ${
                      activeTab === "phone"
                        ? "text-orange-600 bg-white shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <Phone className={`h-4 w-4 transition-transform ${activeTab === "phone" ? "scale-110" : ""}`} />
                    <span className="hidden sm:inline">{t("login.phone")}</span>
                    <span className="sm:hidden">{t("login.phoneShort")}</span>
                    {activeTab === "phone" && (
                      <>
                        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 rounded-t-full"></div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-orange-500 rounded-full"></div>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Enhanced Form Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl shadow-orange-500/10 border border-orange-100/60 p-6 sm:p-8 space-y-6">
                <form onSubmit={handleLogin} className="space-y-6">
                  {activeTab === "phone" && (
                    <div className="space-y-5 animate-slide-in-left">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Phone className="h-4 w-4 text-orange-500" />
                          {t("login.verifyViaSms")}
                        </Label>
                        <div className="flex gap-3">
                          <Select value={countryCode} onValueChange={setCountryCode}>
                            <SelectTrigger className="w-[130px] h-12 bg-white border-gray-300 shadow-sm hover:border-orange-300 focus:ring-orange-500 focus:ring-2 transition-all font-medium">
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
                            placeholder={t("login.phonePlaceholder")}
                            type="tel"
                            inputMode="tel"
                            className="flex-1 bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all font-medium"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Lock className="h-4 w-4 text-orange-500" />
                          {t("login.otp")}
                        </Label>
                        <div className="flex gap-3">
                          <Input
                            placeholder={t("login.otpPlaceholder")}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            className="flex-1 bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all text-center text-lg tracking-widest font-mono font-semibold disabled:bg-gray-50 disabled:cursor-not-allowed"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            disabled={!otpSent}
                          />
                          <Button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={countdown > 0 || phone.length < 9}
                            className={`h-12 px-6 font-semibold min-w-[140px] transition-all ${
                              countdown > 0 || phone.length < 9
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md hover:shadow-lg hover:scale-105"
                            }`}
                          >
                            {countdown > 0 ? `${countdown}s` : t("login.sendOtp")}
                          </Button>
                        </div>
                        {otpSent && (
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                            {t("login.otpExpire")}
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
                          {t("login.rememberMe")}
                        </Label>
                      </div>
                    </div>
                  )}

                  {activeTab === "email" && (
                    <div className="space-y-5 animate-slide-in-left">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Mail className="h-4 w-4 text-orange-500" />
                          {t("login.email")}
                        </Label>
                        <Input
                          placeholder={t("login.emailPlaceholder")}
                          type="email"
                          autoComplete="email"
                          className="bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all pl-4 font-medium"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Lock className="h-4 w-4 text-orange-500" />
                          {t("login.password")}
                        </Label>
                        <div className="relative">
                          <Input
                            placeholder={t("login.passwordPlaceholder")}
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            className="bg-white border-gray-300 h-12 focus-visible:ring-orange-500 focus-visible:ring-2 shadow-sm placeholder:text-gray-400 hover:border-orange-300 transition-all pl-4 pr-12 font-medium"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-colors p-1 rounded hover:bg-orange-50"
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
                          {t("login.rememberMe")}
                        </Label>
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-orange-600 hover:from-orange-600 hover:via-orange-700 hover:to-orange-700 text-white h-12 sm:h-14 text-sm sm:text-base font-bold shadow-lg shadow-orange-500/30 rounded-xl mt-6 transition-all hover:shadow-xl hover:shadow-orange-500/40 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                    disabled={isLoading}
                  >
                    <span className="relative z-10 flex items-center justify-center">
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                          <span className="hidden sm:inline">{t("login.loggingIn")}</span>
                          <span className="sm:hidden">{t("login.loggingInShort")}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="mr-2 h-4 w-4" />
                          {t("login.loginButton")}
                        </>
                      )}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Enhanced Footer */}
      <footer className="relative z-50 py-6 text-center bg-white/60 backdrop-blur-sm border-t border-orange-100/60">
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={() => i18n.changeLanguage("en")}
            className={`px-4 py-2 rounded-lg transition-all font-medium text-sm ${
              i18n.language === "en"
                ? "text-orange-600 font-semibold bg-orange-50 shadow-sm"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            }`}
          >
            English
          </button>
          <div className="w-px h-6 bg-gray-300"></div>
          <button
            onClick={() => i18n.changeLanguage("th")}
            className={`px-4 py-2 rounded-lg transition-all font-medium text-sm ${
              i18n.language === "th"
                ? "text-orange-600 font-semibold bg-orange-50 shadow-sm"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            }`}
          >
            ภาษาไทย
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          © 2024 TakoHR. All rights reserved.
        </p>
      </footer>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-10px) rotate(1deg);
          }
          50% {
            transform: translateY(-20px) rotate(0deg);
          }
          75% {
            transform: translateY(-10px) rotate(-1deg);
          }
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-slide-in-left {
          animation: slide-in-left 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
