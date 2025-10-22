import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GraduationCap, ShieldCheck, CheckCircle2 } from "lucide-react";

interface StudentVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolName?: string;
}

export default function StudentVerificationDialog({ open, onOpenChange, schoolName }: StudentVerificationDialogProps) {
  if (!schoolName) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-chart-3/10 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-chart-3" />
            </div>
            Verified Student
          </DialogTitle>
          <DialogDescription>
            This user has verified their student status with a .edu email address
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="p-4 bg-chart-3/10 border border-chart-3/30 rounded-lg">
            <div className="flex items-start gap-3">
              <GraduationCap className="w-5 h-5 text-chart-3 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">School</p>
                <p className="text-lg text-foreground font-semibold flex items-center gap-2">
                  {schoolName}
                  <CheckCircle2 className="w-4 h-4 text-chart-3" />
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
              <span>Verified through official .edu email address</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
              <span>Email verification completed successfully</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
              <span>Trusted member of the LinkNow student community</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
