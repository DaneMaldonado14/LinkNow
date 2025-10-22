import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Camera, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ReportDialogProps {
  userId: string;
  userName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const REPORT_CATEGORIES = [
  "Inappropriate behavior",
  "Harassment or bullying",
  "Fake profile or scam",
  "Spam or misleading content",
  "Privacy violation",
  "Other safety concern",
];

export default function ReportDialog({ userId, userName, open, onOpenChange }: ReportDialogProps) {
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const { toast } = useToast();

  const submitReportMutation = useMutation({
    mutationFn: async () => {
      let evidencePhotoUrl = null;

      if (evidenceFile) {
        const formData = new FormData();
        formData.append("file", evidenceFile);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload evidence photo");
        }

        const uploadData = await uploadResponse.json();
        evidencePhotoUrl = uploadData.url;
      }

      await apiRequest("POST", "/api/reports", {
        reportedUserId: userId,
        category,
        description,
        evidencePhoto: evidencePhotoUrl,
        reporterEmail: email || null,
      });
    },
    onSuccess: () => {
      toast({
        title: "Report submitted",
        description: "Thank you for helping keep LinkNow safe. We'll review this report.",
      });
      onOpenChange(false);
      setEmail("");
      setCategory(REPORT_CATEGORIES[0]);
      setDescription("");
      setEvidenceFile(null);
      setEvidencePreview(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEvidenceFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEvidencePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!description.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a description of the issue",
        variant: "destructive",
      });
      return;
    }
    submitReportMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-report-user">Report {userName}</DialogTitle>
          <DialogDescription>
            Help us keep LinkNow safe by providing details about the issue
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="report-email" className="text-base font-medium">
              Your Email (optional)
            </Label>
            <Input
              id="report-email"
              type="email"
              data-testid="input-report-email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label className="text-base font-medium">Reason for report</Label>
            <RadioGroup value={category} onValueChange={setCategory} className="mt-3 space-y-2">
              {REPORT_CATEGORIES.map((cat) => (
                <div key={cat} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={cat}
                    id={`category-${cat}`}
                    data-testid={`radio-category-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                  />
                  <Label htmlFor={`category-${cat}`} className="font-normal cursor-pointer">
                    {cat}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="description" className="text-base font-medium">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              data-testid="textarea-report-description"
              placeholder="Please describe what happened..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 min-h-[120px] resize-none"
            />
          </div>

          <div>
            <Label className="text-base font-medium">Evidence (optional)</Label>
            <p className="text-sm text-muted-foreground mt-1 mb-3">
              Upload a screenshot or photo as evidence
            </p>

            {evidencePreview ? (
              <div className="relative">
                <img
                  src={evidencePreview}
                  alt="Evidence preview"
                  className="w-full h-48 object-cover rounded-md"
                  data-testid="img-evidence-preview"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setEvidenceFile(null);
                    setEvidencePreview(null);
                  }}
                  className="absolute top-2 right-2"
                  data-testid="button-remove-evidence"
                >
                  Remove
                </Button>
              </div>
            ) : (
              <label
                htmlFor="evidence-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md cursor-pointer hover-elevate active-elevate-2"
                data-testid="label-evidence-upload"
              >
                <Camera className="w-8 h-8 mb-2 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Tap to upload evidence
                </span>
                <input
                  id="evidence-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  data-testid="input-evidence-file"
                />
              </label>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="button-cancel-report"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitReportMutation.isPending}
              className="flex-1"
              data-testid="button-submit-report"
            >
              {submitReportMutation.isPending ? "Submitting..." : "Submit Report"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
