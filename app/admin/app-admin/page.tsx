"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast";
import {
    Activity,
    CheckCircle2,
    Cpu,
    Eye,
    EyeOff,
    Layers,
    Loader2,
    Mic,
    Play,
    Radio,
    RotateCcw,
    Save,
    ShieldCheck,
    Volume2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export default function AppAdminPage() {
  const { data: session, status } = useSession();

  useEffect(() => {
    redirect("/admin/dashboard");
  }, []);

  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingVoice, setTestingVoice] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testAudioUrl, setTestAudioUrl] = useState<string | null>(null);

  // Settings State - Default voice is Sanchita
  const [settings, setSettings] = useState({
    voiceEnabled: true,
    sarvamApiKey: "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG",
    sarvamSttModel: "saaras:v4",
    sarvamTtsModel: "bulbul:v4-flash",
    defaultSpeakerEn: "sanchita_en_companion",
    defaultSpeakerHi: "sanchita_hi_assistant",
    ollamaUrl: "https://ai.jotish.tech",
    ollamaModel: "qwen3:1.7b",
    ollamaTemperature: 0.2,
    maxOutputTokens: 250,
    offlineMapEnabled: true,
    autoAudioPlayback: true,
    maintenanceMode: false,
    announcementBanner: "Welcome to Maghey Sankranti Mela 2027! Check out the live stage lineup.",
  });

  // Voice Test Text State (Hindi / English sample)
  const [testText, setTestText] = useState(
    "नमस्ते! जोरथांग माघे संक्रांति मेला 2027 में आपका स्वागत है। Welcome to Maghe Mela 2027!"
  );

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user) {
      redirect("/admin/login");
    }
    loadData();
  }, [session, status]);

  const loadData = async () => {
    setLoading(true);
    try {
      const settingsRes = await fetch("/api/admin/app-settings");

      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        if (sData?.data?.settings) {
          setSettings((prev) => ({
            ...prev,
            ...sData.data.settings,
            // Ensure Sanchita is default if not set
            defaultSpeakerHi: sData.data.settings.defaultSpeakerHi || "sanchita_hi_assistant",
            defaultSpeakerEn: sData.data.settings.defaultSpeakerEn || "sanchita_hi_assistant",
          }));
        }
      }
    } catch (e) {
      console.error("Failed to load voice admin data", e);
      toast({
        title: "Error",
        description: "Failed to load voice configuration",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/app-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast({
          title: "Settings Saved",
          description: "Voice and AI configurations updated. Active immediately in the chatbot.",
        });
      } else {
        throw new Error("Failed to save");
      }
    } catch {
      toast({
        title: "Save Failed",
        description: "Could not save settings. Please check server logs.",
        variant: "destructive",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestVoice = async () => {
    setTestingVoice(true);
    setTestAudioUrl(null);
    try {
      const res = await fetch("/api/admin/test-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: testText,
          apiKey: settings.sarvamApiKey,
          speaker: settings.defaultSpeakerHi || "sanchita_hi_assistant",
          model: "bulbul:v4-flash",
          language: "hi-IN",
        }),
      });

      const json = await res.json();
      if (json.success && json.audioBase64) {
        const audioSrc = `data:audio/wav;base64,${json.audioBase64}`;
        setTestAudioUrl(audioSrc);
        toast({
          title: "Voice Test Succeeded",
          description: "Speech synthesized successfully with Sanchita voice.",
        });
      } else {
        throw new Error(json.error || "Synthesis failed");
      }
    } catch (e: any) {
      toast({
        title: "Voice Test Error",
        description: e.message || "Failed to generate speech",
        variant: "destructive",
      });
    } finally {
      setTestingVoice(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Maghe AI Voice Admin
            </h1>
            <Badge className="bg-amber-600 text-white">Maghe AI v2027</Badge>
          </div>
          <p className="text-gray-500 text-sm mt-1">
            Configure Maghe AI voice assistant, API subscription key, default voices, and festival announcements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={loadData}
            disabled={savingSettings}
            className="flex items-center gap-2 border-amber-300 bg-white"
          >
            <RotateCcw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-2 shadow-sm min-w-[140px] justify-center"
          >
            {savingSettings ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-900">
              Speech Synthesis
            </CardTitle>
            <Volume2 className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              Sanchita (Default)
            </div>
            <p className="text-xs text-amber-700 mt-1">
              Active Voice Speaker
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-900">
              Languages
            </CardTitle>
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              EN + HI
            </div>
            <p className="text-xs text-emerald-700 mt-1">
              English &amp; Hindi Voice AI
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">
              Speech Recognition
            </CardTitle>
            <Mic className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              Saaras v4
            </div>
            <p className="text-xs text-blue-700 mt-1">
              Indic STT Online
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-900">
              AI Orchestrator
            </CardTitle>
            <Cpu className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-lg font-bold text-gray-900">Online</span>
            </div>
            <p className="text-xs text-purple-700 mt-1">
              Maghe AI Brain Active
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="voice" className="space-y-4">
        <TabsList className="bg-amber-100/70 p-1 border border-amber-200">
          <TabsTrigger
            value="voice"
            className="text-amber-900/70 hover:text-amber-950 hover:bg-amber-200/50 data-[state=active]:bg-white data-[state=active]:text-amber-950 data-[state=active]:shadow-sm font-semibold flex items-center gap-2 transition-all"
          >
            <Mic className="h-4 w-4" />
            Maghe AI Voice Settings
          </TabsTrigger>
          <TabsTrigger
            value="features"
            className="text-amber-900/70 hover:text-amber-950 hover:bg-amber-200/50 data-[state=active]:bg-white data-[state=active]:text-amber-950 data-[state=active]:shadow-sm font-semibold flex items-center gap-2 transition-all"
          >
            <Layers className="h-4 w-4" />
            Web Features &amp; Broadcast
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Maghe AI Voice Services & API Editor */}
        <TabsContent value="voice" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Maghe AI Voice Configuration */}
            <Card className="lg:col-span-2 border-amber-200 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mic className="h-5 w-5 text-amber-600" />
                      Maghe AI Voice Services
                    </CardTitle>
                    <CardDescription>
                      Configure voice activation, API subscription key, and primary speakers for English &amp; Hindi.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="voice-toggle" className="text-xs font-semibold">
                      Voice Enabled
                    </Label>
                    <Switch
                      id="voice-toggle"
                      checked={settings.voiceEnabled}
                      onCheckedChange={(val) =>
                        setSettings({ ...settings, voiceEnabled: val })
                      }
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* API Key Editor */}
                <div className="space-y-2">
                  <Label htmlFor="sarvam-key" className="text-xs font-semibold flex items-center justify-between">
                    <span>AI API Subscription Key</span>
                    <span className="text-[11px] text-amber-700 font-normal">Active in voice bot</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="sarvam-key"
                      type={showApiKey ? "text" : "password"}
                      value={settings.sarvamApiKey}
                      onChange={(e) =>
                        setSettings({ ...settings, sarvamApiKey: e.target.value })
                      }
                      className="font-mono text-sm pr-10 border-amber-200 bg-white"
                      placeholder="Enter API subscription key..."
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                    >
                      {showApiKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Provides speech synthesis and recognition across the web application.
                  </p>
                </div>

                {/* Voice Speakers Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-amber-100">
                  {/* Default Hindi Speaker (Default: Sanchita) */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold flex items-center justify-between">
                      <span>Hindi Voice Speaker</span>
                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-200">
                        Default: Sanchita
                      </Badge>
                    </Label>
                    <Select
                      value={settings.defaultSpeakerHi}
                      onValueChange={(val) =>
                        setSettings({ ...settings, defaultSpeakerHi: val })
                      }
                    >
                      <SelectTrigger className="border-amber-200 bg-white">
                        <SelectValue placeholder="Select Hindi voice" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sanchita_hi_assistant">
                          Sanchita (Default Assistant, Clear &amp; Natural)
                        </SelectItem>
                        <SelectItem value="simran_hi_assistant">
                          Simran (High Clarity Assistant)
                        </SelectItem>
                        <SelectItem value="roopa_hi_conversational">
                          Roopa (Conversational Female)
                        </SelectItem>
                        <SelectItem value="mohit_hi_conversational">
                          Mohit (Male Assistant)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Default English Speaker */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold flex items-center justify-between">
                      <span>English Voice Speaker</span>
                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-200">
                        Primary
                      </Badge>
                    </Label>
                    <Select
                      value={settings.defaultSpeakerEn}
                      onValueChange={(val) =>
                        setSettings({ ...settings, defaultSpeakerEn: val })
                      }
                    >
                      <SelectTrigger className="border-amber-200 bg-white">
                        <SelectValue placeholder="Select English voice" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sanchita_en_companion">
                          Sanchita (Default Female Assistant &amp; Companion)
                        </SelectItem>
                        <SelectItem value="roopa_en_conversational">
                          Roopa (Warm Conversational)
                        </SelectItem>
                        <SelectItem value="dev_en_conversational">
                          Dev (Conversational Male)
                        </SelectItem>
                        <SelectItem value="aparna_en_companion">
                          Aparna (Festival Guide)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-amber-50/50 border-t border-amber-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  Changes take effect immediately in the Maghe AI voice assistant.
                </span>
                <Button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="bg-amber-600 hover:bg-amber-700 text-white min-w-[140px] justify-center"
                >
                  {savingSettings ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="h-4 w-4" /> Save Voice Settings
                    </span>
                  )}
                </Button>
              </CardFooter>
            </Card>

            {/* Test Voice Card */}
            <Card className="border-amber-200 shadow-sm flex flex-col justify-between">
              <div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Volume2 className="h-5 w-5 text-amber-600" />
                    Test Voice Synthesis
                  </CardTitle>
                  <CardDescription>
                    Verify credentials and listen to the voice output directly in your browser.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="test-phrase" className="text-xs font-semibold">
                      Sample Speech Text
                    </Label>
                    <textarea
                      id="test-phrase"
                      rows={4}
                      value={testText}
                      onChange={(e) => setTestText(e.target.value)}
                      className="w-full text-sm p-3 rounded-md border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>

                  {testAudioUrl && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg space-y-2">
                      <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                        <CheckCircle2 className="h-4 w-4" />
                        Audio Generated Successfully
                      </div>
                      <audio controls src={testAudioUrl} className="w-full h-8" />
                    </div>
                  )}
                </CardContent>
              </div>

              <CardFooter className="border-t border-amber-100 pt-4">
                <Button
                  onClick={handleTestVoice}
                  disabled={testingVoice}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {testingVoice ? (
                    <span className="flex items-center gap-2">
                      <Activity className="h-4 w-4 animate-spin" /> Synthesizing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Play className="h-4 w-4" /> Test Voice Synthesis
                    </span>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: Web Features & Broadcast */}
        <TabsContent value="features" className="space-y-4">
          <Card className="border-amber-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-amber-600" />
                Web App Controls &amp; Feature Flags
              </CardTitle>
              <CardDescription>
                Enable or disable festival features and broadcast banners in real-time.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="space-y-0.5">
                  <div className="font-semibold text-sm text-gray-900">
                    Offline Map &amp; OpenStreetMap Tiles
                  </div>
                  <div className="text-xs text-gray-500">
                    Allow web app to cache Leaflet tiles for low-connectivity zones in Jorethang.
                  </div>
                </div>
                <Switch
                  checked={settings.offlineMapEnabled}
                  onCheckedChange={(val) =>
                    setSettings({ ...settings, offlineMapEnabled: val })
                  }
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="space-y-0.5">
                  <div className="font-semibold text-sm text-gray-900">
                    Auto Audio Playback
                  </div>
                  <div className="text-xs text-gray-500">
                    Automatically speak voice responses aloud as soon as the assistant replies.
                  </div>
                </div>
                <Switch
                  checked={settings.autoAudioPlayback}
                  onCheckedChange={(val) =>
                    setSettings({ ...settings, autoAudioPlayback: val })
                  }
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="space-y-0.5">
                  <div className="font-semibold text-sm text-gray-900">
                    Emergency Maintenance Mode
                  </div>
                  <div className="text-xs text-gray-500">
                    Display festival update banner on web portal and pause heavy queries.
                  </div>
                </div>
                <Switch
                  checked={settings.maintenanceMode}
                  onCheckedChange={(val) =>
                    setSettings({ ...settings, maintenanceMode: val })
                  }
                />
              </div>

              <div className="space-y-2 pt-2">
                <Label htmlFor="banner" className="text-xs font-semibold">
                  Live Festival Announcement Banner
                </Label>
                <Input
                  id="banner"
                  value={settings.announcementBanner}
                  onChange={(e) =>
                    setSettings({ ...settings, announcementBanner: e.target.value })
                  }
                  className="border-amber-200"
                  placeholder="Broadcast message across web festival portal..."
                />
              </div>
            </CardContent>
            <CardFooter className="bg-amber-50/50 border-t border-amber-100 flex justify-end">
              <Button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="bg-amber-600 hover:bg-amber-700 text-white min-w-[140px] justify-center"
              >
                {savingSettings ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save className="h-4 w-4" /> Broadcast &amp; Save Flags
                  </span>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
