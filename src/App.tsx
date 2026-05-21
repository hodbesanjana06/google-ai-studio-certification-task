import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Mail, 
  Send, 
  Copy, 
  Check, 
  RefreshCcw, 
  Wand2, 
  Info, 
  User, 
  Type, 
  FileText,
  Paperclip,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export default function App() {
  const [purpose, setPurpose] = useState("");
  const [recipient, setRecipient] = useState("");
  const [senderName, setSenderName] = useState("");
  const [tone, setTone] = useState("Formal");
  const [keyPoints, setKeyPoints] = useState("");
  const [attachments, setAttachments] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!purpose) {
      toast.error("Please specify the purpose of the email.");
      return;
    }

    setIsGenerating(true);
    // Note: We don't clear generatedEmail here to show the loading overlay over the old one if it exists
    // but if we want a fresh start we can. Let's keep it for a smoother transition.

    try {
      const response = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose,
          recipient,
          senderName,
          tone,
          keyPoints,
          attachments
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate email");
      }

      const data = await response.json();
      setGeneratedEmail(data.email);
      toast.success("Email generated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedEmail) return;
    navigator.clipboard.writeText(generatedEmail);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setPurpose("");
    setRecipient("");
    setSenderName("");
    setTone("Formal");
    setKeyPoints("");
    setAttachments("");
    setGeneratedEmail("");
    toast.info("Form reset");
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-neutral-200">
      <Toaster position="top-center" />
      
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-neutral-200/50 blur-3xl" />
        <div className="absolute top-[60%] -left-[5%] w-[30%] h-[30%] rounded-full bg-neutral-200/30 blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 relative">
        <header className="mb-12 md:mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <div className="bg-neutral-900 p-2 rounded-xl shadow-lg">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Smart Email Generator</h1>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-neutral-500 max-w-lg text-lg"
          >
            Generate professional, context-aware emails in seconds. 
            Perfect tone, every time.
          </motion.p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Panel */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-5"
          >
            <Card className="border-none shadow-xl shadow-neutral-200/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wand2 className="w-4 h-4" />
                  Email Details
                </CardTitle>
                <CardDescription>
                  Tell us what you want to write about.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="purpose" className="text-sm font-medium flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    Purpose / Topic <span className="text-red-500">*</span>
                  </Label>
                  <Textarea 
                    id="purpose" 
                    placeholder="e.g., Requesting a meeting to discuss the Q3 roadmap..."
                    className="min-h-[100px] resize-none bg-neutral-50/50 border-neutral-200 focus:ring-neutral-900 focus:border-neutral-900"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipient" className="text-sm font-medium flex items-center gap-2">
                      <User className="w-3.5 h-3.5" />
                      Recipient
                    </Label>
                    <Input 
                      id="recipient" 
                      placeholder="e.g., Mr. Smith"
                      className="bg-neutral-50/50 border-neutral-200 focus:ring-neutral-900"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tone" className="text-sm font-medium flex items-center gap-2">
                      <Type className="w-3.5 h-3.5" />
                      Tone
                    </Label>
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger className="bg-neutral-50/50 border-neutral-200">
                        <SelectValue placeholder="Tone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Formal">Formal</SelectItem>
                        <SelectItem value="Semi-formal">Semi-formal</SelectItem>
                        <SelectItem value="Casual">Casual</SelectItem>
                        <SelectItem value="Friendly">Friendly</SelectItem>
                        <SelectItem value="Assertive">Assertive</SelectItem>
                        <SelectItem value="Apologetic">Apologetic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keyPoints" className="text-sm font-medium flex items-center gap-2">
                    <Info className="w-3.5 h-3.5" />
                    Key Points (Optional)
                  </Label>
                  <Textarea 
                    id="keyPoints" 
                    placeholder="Mention the deadline is Friday, I've attached the report..."
                    className="min-h-[80px] resize-none bg-neutral-50/50 border-neutral-200"
                    value={keyPoints}
                    onChange={(e) => setKeyPoints(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="attachments" className="text-sm font-medium flex items-center gap-2">
                    <Paperclip className="w-3.5 h-3.5" />
                    Mention Attachments (Optional)
                  </Label>
                  <Input 
                    id="attachments" 
                    placeholder="e.g., Q2 Report, Resume, Project Specs..."
                    className="bg-neutral-50/50 border-neutral-200"
                    value={attachments}
                    onChange={(e) => setAttachments(e.target.value)}
                  />
                  <p className="text-[10px] text-neutral-400">
                    AI will mention these files in the email body.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sender" className="text-sm font-medium flex items-center gap-2">
                    <User className="w-3.5 h-3.5" />
                    Sender Name
                  </Label>
                  <Input 
                    id="sender" 
                    placeholder="Your name"
                    className="bg-neutral-50/50 border-neutral-200"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex gap-3 pt-2">
                <Button 
                  onClick={handleGenerate} 
                  className="flex-1 rounded-xl bg-neutral-900 hover:bg-neutral-800 h-11"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Generate Email
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={handleReset}
                  className="rounded-xl h-11 w-11 border-neutral-200 hover:bg-neutral-100"
                >
                  <RefreshCcw className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          </motion.div>

          {/* Output Panel */}
          <div className="lg:col-span-7 h-full">
            <AnimatePresence mode="wait">
              {!generatedEmail && !isGenerating ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-neutral-100/50 rounded-3xl border-2 border-dashed border-neutral-200 text-lg"
                >
                  <div className="bg-white p-4 rounded-2xl shadow-sm mb-4">
                    <Mail className="w-8 h-8 text-neutral-300" />
                  </div>
                  <h3 className="font-semibold text-neutral-900">No email generated yet</h3>
                  <p className="text-neutral-500 max-w-[240px] mt-2 text-sm">
                    Fill in the details and click generate to see your email here.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="output"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full"
                >
                  <Card className="h-full min-h-[500px] flex flex-col overflow-hidden border-none shadow-2xl shadow-neutral-200/60">
                    <CardHeader className="bg-neutral-900 text-white flex-row items-center justify-between space-y-0">
                      <div>
                        <CardTitle className="text-lg">Generated Draft</CardTitle>
                        <Badge variant="secondary" className="mt-1 bg-white/10 text-white/90 border-transparent hover:bg-white/20">
                          {tone} Tone
                        </Badge>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={copyToClipboard}
                        className="text-white hover:bg-white/10"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4 mr-2" />}
                        {copied ? "Copied" : "Copy Content"}
                      </Button>
                    </CardHeader>
                    <CardContent className="flex-1 p-8 bg-white overflow-auto relative">
                      {isGenerating ? (
                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin" />
                            <p className="text-neutral-500 font-medium animate-pulse">Drafting your email...</p>
                          </div>
                        </div>
                      ) : null}
                      
                      <div className="prose prose-neutral max-w-none">
                        <pre className="whitespace-pre-wrap font-sans text-neutral-800 leading-relaxed text-[15px]">
                          {generatedEmail}
                        </pre>
                      </div>
                    </CardContent>
                    <CardFooter className="bg-neutral-50 border-t p-4 flex justify-between items-center">
                      <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3 h-3" />
                        AI generated. Please review before sending.
                      </p>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="text-xs" onClick={handleGenerate}>
                          Re-generate
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        <footer className="mt-20 text-center">
          <Separator className="mb-8" />
          <p className="text-neutral-400 text-sm">
            © 2026 Smart Email Generator. Built with Gemini AI.
          </p>
        </footer>
      </div>
    </div>
  );
}
