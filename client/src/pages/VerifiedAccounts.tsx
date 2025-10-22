import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Search, GraduationCap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface VerifiedAccountsProps {
  onBack?: () => void;
}

export default function VerifiedAccounts({ onBack }: VerifiedAccountsProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch school accounts
  const { data: schoolAccounts, isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/school-accounts"],
    enabled: !!user,
  });

  // Filter accounts based on search
  const filteredAccounts = schoolAccounts?.filter(account => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      account.name?.toLowerCase().includes(query) ||
      account.username?.toLowerCase().includes(query) ||
      account.schoolEmail?.toLowerCase().includes(query) ||
      account.schoolName?.toLowerCase().includes(query) ||
      account.phoneNumber?.toLowerCase().includes(query)
    );
  }) || [];

  const handleBack = () => {
    if (onBack) {
      onBack();
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <GraduationCap className="w-16 h-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">You must be logged in as an admin to view this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            data-testid="button-back"
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Admin Dashboard
          </Button>
          
          <div className="flex items-center gap-3 mb-2">
            <GraduationCap className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Student Verified Accounts</h1>
          </div>
          <p className="text-muted-foreground">View all users who have verified their student status</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Verified Students</CardTitle>
            <CardDescription>
              {filteredAccounts.length} verified student{filteredAccounts.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by name, username, email, school, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-verified"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : filteredAccounts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? "No verified accounts match your search." : "No verified student accounts yet."}
              </div>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead data-testid="header-name">Name</TableHead>
                      <TableHead data-testid="header-username">Username</TableHead>
                      <TableHead data-testid="header-school-email">School Email</TableHead>
                      <TableHead data-testid="header-school-name">School Name</TableHead>
                      <TableHead data-testid="header-phone">Phone</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAccounts.map((account, index) => (
                      <TableRow key={account.userId || index} data-testid={`row-verified-${index}`}>
                        <TableCell data-testid={`cell-name-${index}`}>{account.name || "N/A"}</TableCell>
                        <TableCell data-testid={`cell-username-${index}`}>@{account.username || "N/A"}</TableCell>
                        <TableCell data-testid={`cell-email-${index}`}>{account.schoolEmail || "N/A"}</TableCell>
                        <TableCell data-testid={`cell-school-${index}`}>{account.schoolName || "N/A"}</TableCell>
                        <TableCell data-testid={`cell-phone-${index}`}>{account.phoneNumber || "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
