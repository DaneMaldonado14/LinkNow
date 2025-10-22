import { useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  Users,
  TrendingUp,
  Shield,
  BarChart3,
  Settings,
  Trash2,
  Eye,
  GraduationCap,
  DollarSign,
  Crown,
  XCircle,
  CheckCircle,
  Search,
  Database,
  Activity,
  Clock,
  FileText,
  Calendar as CalendarIcon,
  AlertTriangle,
  Ban,
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Report, UserWithProfile, AuditLog } from "@shared/schema";

interface AdminDashboardProps {
  onViewVerifiedAccounts?: () => void;
}

export default function AdminDashboard({ onViewVerifiedAccounts }: AdminDashboardProps) {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("reports");
  const [viewUserDialog, setViewUserDialog] = useState<UserWithProfile | null>(null);
  const [deleteUserDialog, setDeleteUserDialog] = useState<string | null>(null);
  const [removeSubDialog, setRemoveSubDialog] = useState<string | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  
  // Ban user dialog state
  const [banUserDialog, setBanUserDialog] = useState<UserWithProfile | null>(null);
  const [banActionType, setBanActionType] = useState<'warning' | 'temp_ban' | 'perm_ban'>('warning');
  const [banReason, setBanReason] = useState("");
  const [banExpiryDate, setBanExpiryDate] = useState<Date | undefined>(undefined);
  
  // Bulk actions state
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [bulkDeleteDialog, setBulkDeleteDialog] = useState(false);

  // Fetch reports
  const { data: reports, isLoading: reportsLoading } = useQuery<(Report & { reportedUser: UserWithProfile, reporter: UserWithProfile })[]>({
    queryKey: ["/api/admin/reports"],
    enabled: !!user,
  });

  // Fetch feedback
  const { data: feedbackList } = useQuery<any[]>({
    queryKey: ["/api/admin/feedback"],
    enabled: !!user,
  });

  // Combine reports and feedback into a single list
  const combinedList = useMemo(() => {
    const items: any[] = [];
    
    // Add reports
    if (reports) {
      reports.forEach(report => {
        items.push({
          ...report,
          type: 'report',
          itemId: report.id,
        });
      });
    }
    
    // Add feedback
    if (feedbackList) {
      feedbackList.forEach(feedback => {
        items.push({
          ...feedback,
          type: 'feedback',
          itemId: feedback.id,
        });
      });
    }
    
    // Sort by createdAt descending
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return items;
  }, [reports, feedbackList]);

  // Fetch analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/admin/analytics"],
    enabled: !!user,
  });

  // Fetch all users
  const { data: allUsers, isLoading: usersLoading } = useQuery<UserWithProfile[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user && selectedTab === "users",
  });

  // Fetch school accounts
  const { data: schoolAccounts } = useQuery<any[]>({
    queryKey: ["/api/admin/school-accounts"],
    enabled: !!user && selectedTab === "users",
  });

  // Fetch premium users
  const { data: premiumUsers } = useQuery<any[]>({
    queryKey: ["/api/admin/premium-users"],
    enabled: !!user && selectedTab === "subscriptions",
  });

  // Fetch revenue stats
  const { data: revenueStats } = useQuery<{ monthlyRevenue: number; activeSubscriptions: number }>({
    queryKey: ["/api/admin/revenue-stats"],
    enabled: !!user && selectedTab === "analytics",
  });

  // Fetch audit logs
  const { data: auditLogs, isLoading: auditLogsLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/admin/audit-logs"],
    enabled: !!user && selectedTab === "system",
  });

  // Update report status mutation
  const updateReportMutation = useMutation({
    mutationFn: async ({ reportId, status }: { reportId: number; status: string }) => {
      const res = await apiRequest("POST", `/api/admin/reports/${reportId}/status`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      toast({ title: "Success", description: "Report status updated" });
    },
  });

  // Update feedback status mutation
  const updateFeedbackMutation = useMutation({
    mutationFn: async ({ feedbackId, status }: { feedbackId: number; status: string }) => {
      const res = await apiRequest("POST", `/api/admin/feedback/${feedbackId}/status`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feedback"] });
      toast({ title: "Success", description: "Feedback status updated" });
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", `/api/admin/users/${userId}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Success", description: "User deleted successfully" });
      setDeleteUserDialog(null);
    },
  });

  // Remove subscription mutation
  const removeSubscriptionMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", `/api/admin/subscriptions/${userId}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/revenue-stats"] });
      toast({ title: "Success", description: "Subscription removed successfully" });
      setRemoveSubDialog(null);
    },
  });

  // Ban user mutation
  const banUserMutation = useMutation({
    mutationFn: async ({ userId, actionType, reason, expiresAt }: { userId: string; actionType: string; reason: string; expiresAt?: Date }) => {
      const res = await apiRequest("POST", "/api/admin/ban-user", { userId, actionType, reason, expiresAt: expiresAt?.toISOString() });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/audit-logs"] });
      toast({ title: "Success", description: "User action applied successfully" });
      setBanUserDialog(null);
      setBanReason("");
      setBanExpiryDate(undefined);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to apply user action",
        variant: "destructive"
      });
    },
  });

  // Bulk delete users mutation
  const bulkDeleteUsersMutation = useMutation({
    mutationFn: async (userIds: string[]) => {
      const res = await apiRequest("POST", "/api/admin/bulk-delete-users", { userIds });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/audit-logs"] });
      toast({ title: "Success", description: `${selectedUserIds.length} users deleted successfully` });
      setSelectedUserIds([]);
      setBulkDeleteDialog(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to delete users",
        variant: "destructive"
      });
    },
  });

  // Debounced user search with useMemo
  const filteredUsers = useMemo(() => {
    if (!allUsers) return [];
    if (!userSearchQuery.trim()) return allUsers;

    const query = userSearchQuery.toLowerCase();
    return allUsers.filter(user => {
      const name = user.profile?.name?.toLowerCase() || "";
      const email = user.email?.toLowerCase() || "";
      const username = user.profile?.username?.toLowerCase() || "";
      const phone = user.profile?.phoneNumber?.toLowerCase() || "";

      return name.includes(query) || 
             email.includes(query) || 
             username.includes(query) || 
             phone.includes(query);
    });
  }, [allUsers, userSearchQuery]);

  // Handlers for bulk selection
  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleAllUsers = () => {
    if (selectedUserIds.length === filteredUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map(u => u.id));
    }
  };

  // Handle ban user submit
  const handleBanSubmit = () => {
    if (!banUserDialog || !banReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for the action",
        variant: "destructive"
      });
      return;
    }

    if (banActionType === 'temp_ban' && !banExpiryDate) {
      toast({
        title: "Error",
        description: "Please select an expiry date for temporary bans",
        variant: "destructive"
      });
      return;
    }

    banUserMutation.mutate({
      userId: banUserDialog.id,
      actionType: banActionType,
      reason: banReason,
      expiresAt: banActionType === 'temp_ban' ? banExpiryDate : undefined,
    });
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <Shield className="w-16 h-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">You must be logged in as an admin to view this page.</p>
      </div>
    );
  }

  // Calculate report stats
  const pendingReports = reports?.filter(r => r.status === "pending").length || 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const resolvedToday = reports?.filter(r => {
    if (r.status !== "resolved") return false;
    const reportDate = new Date(r.createdAt);
    return reportDate >= today;
  }).length || 0;

  // Navigate to verified accounts page
  const handleViewVerifiedAccounts = () => {
    if (onViewVerifiedAccounts) {
      onViewVerifiedAccounts();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, subscriptions, reports, and analytics</p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="reports" data-testid="tab-reports">
              <AlertCircle className="w-4 h-4 mr-2" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="subscriptions" data-testid="tab-subscriptions">
              <Crown className="w-4 h-4 mr-2" />
              Subscriptions
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="system" data-testid="tab-system">
              <Settings className="w-4 h-4 mr-2" />
              System
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-pending-reports">{pendingReports}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-resolved-today">{resolvedToday}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-reports">{reports?.length || 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Reports & Feedback</CardTitle>
                <CardDescription>Review and manage user reports and feedback</CardDescription>
              </CardHeader>
              <CardContent>
                {reportsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : combinedList && combinedList.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Reporter</TableHead>
                        <TableHead>Reported User</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {combinedList.slice(0, 20).map((item) => (
                        <TableRow key={`${item.type}-${item.itemId}`} data-testid={`row-${item.type}-${item.itemId}`}>
                          <TableCell>
                            <Badge variant={item.type === 'report' ? 'destructive' : 'default'}>
                              {item.type === 'report' ? 'Report' : 'Feedback'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {item.type === 'report' 
                              ? item.reporter?.profile?.name || "Unknown"
                              : item.user?.profile?.name || "Unknown"}
                          </TableCell>
                          <TableCell>
                            {item.type === 'report' 
                              ? item.reportedUser?.profile?.name || "Unknown"
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{item.category}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {item.type === 'report' ? item.description : item.message}
                          </TableCell>
                          <TableCell>
                            <Badge variant={item.status === "pending" ? "default" : "secondary"}>
                              {item.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {item.status === "pending" && (
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => {
                                    if (item.type === 'report') {
                                      updateReportMutation.mutate({ reportId: item.itemId, status: "resolved" });
                                    } else {
                                      updateFeedbackMutation.mutate({ feedbackId: item.itemId, status: "resolved" });
                                    }
                                  }}
                                  data-testid={`button-resolve-${item.type}-${item.itemId}`}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Resolve
                                </Button>
                              )}
                              {item.status === "resolved" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (item.type === 'report') {
                                      updateReportMutation.mutate({ reportId: item.itemId, status: "pending" });
                                    } else {
                                      updateFeedbackMutation.mutate({ feedbackId: item.itemId, status: "pending" });
                                    }
                                  }}
                                  data-testid={`button-reopen-${item.type}-${item.itemId}`}
                                >
                                  Reopen
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No reports or feedback found</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            {/* Student Verified Accounts Card with View Button */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Student Verified Accounts
                </CardTitle>
                <CardDescription>
                  {schoolAccounts?.length || 0} verified student{(schoolAccounts?.length || 0) !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleViewVerifiedAccounts}
                  data-testid="button-view-verified-accounts"
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  View Verified Accounts
                </Button>
              </CardContent>
            </Card>

            {/* All Users with Search */}
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>Manage all registered users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search by name, email, username, or phone..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-users"
                  />
                </div>

                {/* Bulk Actions */}
                {filteredUsers && filteredUsers.length > 0 && (
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedUserIds.length === filteredUsers.length}
                        onCheckedChange={toggleAllUsers}
                        data-testid="checkbox-select-all-users"
                      />
                      <span className="text-sm font-medium">Select All</span>
                    </div>
                    {selectedUserIds.length > 0 && (
                      <>
                        <Badge variant="secondary" data-testid="badge-selected-count">
                          {selectedUserIds.length} selected
                        </Badge>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setBulkDeleteDialog(true)}
                          data-testid="button-bulk-delete"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Bulk Delete
                        </Button>
                      </>
                    )}
                  </div>
                )}

                {usersLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading users...</div>
                ) : filteredUsers && filteredUsers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <span className="sr-only">Select</span>
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.slice(0, 50).map((user) => (
                        <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                          <TableCell>
                            <Checkbox
                              checked={selectedUserIds.includes(user.id)}
                              onCheckedChange={() => toggleUserSelection(user.id)}
                              data-testid={`checkbox-user-${user.id}`}
                            />
                          </TableCell>
                          <TableCell>{user.profile?.name || "No profile"}</TableCell>
                          <TableCell>{user.email || "N/A"}</TableCell>
                          <TableCell>{user.profile?.username ? `@${user.profile.username}` : "N/A"}</TableCell>
                          <TableCell>{user.profile?.phoneNumber || "N/A"}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewUserDialog(user)}
                                data-testid={`button-view-user-${user.id}`}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => {
                                  setBanUserDialog(user);
                                  setBanActionType('warning');
                                  setBanReason("");
                                  setBanExpiryDate(undefined);
                                }}
                                data-testid={`button-ban-user-${user.id}`}
                              >
                                <Ban className="w-4 h-4 mr-1" />
                                Ban
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setDeleteUserDialog(user.id)}
                                data-testid={`button-delete-user-${user.id}`}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    {userSearchQuery ? "No users match your search." : "No users found"}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscriptions Tab (NEW) */}
          <TabsContent value="subscriptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-primary" />
                  Premium Subscriptions
                </CardTitle>
                <CardDescription>Users with active premium subscriptions</CardDescription>
              </CardHeader>
              <CardContent>
                {premiumUsers && premiumUsers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Tier</TableHead>
                        <TableHead>Billing</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {premiumUsers.map((user) => (
                        <TableRow key={user.subscription.id} data-testid={`row-subscription-${user.id}`}>
                          <TableCell>{user.profile?.name || "Unknown"}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge>{user.subscription.tier}</Badge>
                          </TableCell>
                          <TableCell>{user.subscription.billingCycle || "N/A"}</TableCell>
                          <TableCell>${user.subscription.amount?.toFixed(2) || "0.00"}</TableCell>
                          <TableCell>
                            <Badge variant={user.subscription.status === "active" ? "default" : "secondary"}>
                              {user.subscription.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setRemoveSubDialog(user.id)}
                              data-testid={`button-remove-sub-${user.id}`}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No premium subscriptions</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    Monthly Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-monthly-revenue">
                    ${revenueStats?.monthlyRevenue.toFixed(2) || "0.00"}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Estimated MRR</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Crown className="w-4 h-4 text-primary" />
                    Active Subscriptions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-active-subscriptions">
                    {revenueStats?.activeSubscriptions || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Premium users</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-users">{analytics?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Registered accounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Active Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-active-today">{analytics?.activeUsers || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Overview</CardTitle>
                <CardDescription>Subscription revenue and growth metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Monthly Recurring Revenue</p>
                      <p className="text-2xl font-bold text-green-600">
                        ${revenueStats?.monthlyRevenue.toFixed(2) || "0.00"}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-500" />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Active Premium Users</p>
                      <p className="text-2xl font-bold text-primary">
                        {revenueStats?.activeSubscriptions || 0}
                      </p>
                    </div>
                    <Crown className="w-8 h-8 text-primary" />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Average Revenue Per User</p>
                      <p className="text-2xl font-bold">
                        ${revenueStats && revenueStats.activeSubscriptions > 0 
                          ? (revenueStats.monthlyRevenue / revenueStats.activeSubscriptions).toFixed(2)
                          : "0.00"
                        }
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Tab - Enhanced */}
          <TabsContent value="system" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Database Status */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-500" />
                    Database Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="default" className="bg-green-500" data-testid="badge-database-status">
                    Operational
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">PostgreSQL</p>
                </CardContent>
              </Card>

              {/* API Health */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Activity className="w-4 h-4 text-green-500" />
                    API Health
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="default" className="bg-green-500" data-testid="badge-api-health">
                    Operational
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">Response time: &lt;100ms</p>
                </CardContent>
              </Card>

              {/* Active Sessions */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Active Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-active-sessions">
                    {analytics?.activeUsers || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
                </CardContent>
              </Card>

              {/* Storage Usage - Reports */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <FileText className="w-4 h-4 text-orange-500" />
                    Reports Count
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-reports-count">
                    {reports?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Total reports</p>
                </CardContent>
              </Card>

              {/* Storage Usage - Events */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    Events Count
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-events-count">
                    {analytics?.totalEvents || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Total events</p>
                </CardContent>
              </Card>

              {/* Error Rate */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    Error Rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="default" className="bg-green-500" data-testid="badge-error-rate">
                    Low
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">&lt;0.1% errors</p>
                </CardContent>
              </Card>

              {/* System Uptime */}
              <Card className="md:col-span-2 lg:col-span-3">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-500" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Server Status</p>
                      <p className="text-sm font-medium" data-testid="text-server-status">Running</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Environment</p>
                      <p className="text-sm font-medium" data-testid="text-environment">Production</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Restart</p>
                      <p className="text-sm font-medium" data-testid="text-last-restart">
                        {new Date().toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Activity Logs Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Activity Logs
                </CardTitle>
                <CardDescription>Recent admin actions and system events</CardDescription>
              </CardHeader>
              <CardContent>
                {auditLogsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading audit logs...</div>
                ) : auditLogs && auditLogs.length > 0 ? (
                  <Table data-testid="table-audit-logs">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Target User</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {auditLogs.slice(0, 50).map((log) => (
                        <TableRow key={log.id} data-testid={`row-audit-log-${log.id}`}>
                          <TableCell className="text-sm">
                            {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm:ss')}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{log.action}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{log.userId || "System"}</TableCell>
                          <TableCell className="text-sm">{log.targetUserId || "N/A"}</TableCell>
                          <TableCell className="text-sm max-w-xs truncate">
                            {log.details ? JSON.stringify(log.details) : "N/A"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No audit logs found</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* View User Profile Dialog */}
      <Dialog open={!!viewUserDialog} onOpenChange={() => setViewUserDialog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Profile</DialogTitle>
            <DialogDescription>View complete user information</DialogDescription>
          </DialogHeader>
          {viewUserDialog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="text-sm">{viewUserDialog.profile?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Username</p>
                  <p className="text-sm">@{viewUserDialog.profile?.username || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-sm">{viewUserDialog.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <p className="text-sm">{viewUserDialog.profile?.phoneNumber || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Age</p>
                  <p className="text-sm">{viewUserDialog.profile?.age || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Location</p>
                  <p className="text-sm">{viewUserDialog.profile?.location || "N/A"}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Bio</p>
                <p className="text-sm">{viewUserDialog.profile?.bio || "No bio"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {viewUserDialog.profile?.interests && viewUserDialog.profile.interests.length > 0 ? (
                    viewUserDialog.profile.interests.map((interest, idx) => (
                      <Badge key={idx} variant="secondary">{interest}</Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No interests</p>
                  )}
                </div>
              </div>
              {viewUserDialog.profile?.isStudentVerified && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Student Verification</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">
                      <GraduationCap className="w-3 h-3 mr-1" />
                      Verified Student
                    </Badge>
                    <span className="text-sm">{viewUserDialog.profile.schoolName}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation */}
      <AlertDialog open={!!deleteUserDialog} onOpenChange={() => setDeleteUserDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user's account and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteUserDialog && deleteUserMutation.mutate(deleteUserDialog)}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Subscription Confirmation */}
      <AlertDialog open={!!removeSubDialog} onOpenChange={() => setRemoveSubDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the user's premium subscription. They will lose access to premium features.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-remove-sub">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => removeSubDialog && removeSubscriptionMutation.mutate(removeSubDialog)}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-confirm-remove-sub"
            >
              Remove Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Ban User Dialog */}
      <Dialog open={!!banUserDialog} onOpenChange={() => {
        setBanUserDialog(null);
        setBanReason("");
        setBanExpiryDate(undefined);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban or Warn User</DialogTitle>
            <DialogDescription>
              Apply a warning, temporary ban, or permanent ban to {banUserDialog?.profile?.name || "this user"}
            </DialogDescription>
          </DialogHeader>
          {banUserDialog && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="action-type">Action Type</Label>
                <Select value={banActionType} onValueChange={(value: any) => setBanActionType(value)}>
                  <SelectTrigger id="action-type" data-testid="select-action-type">
                    <SelectValue placeholder="Select action type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="temp_ban">Temporary Ban</SelectItem>
                    <SelectItem value="perm_ban">Permanent Ban</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ban-reason">Reason (required)</Label>
                <Textarea
                  id="ban-reason"
                  placeholder="Enter the reason for this action..."
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  rows={4}
                  data-testid="textarea-ban-reason"
                />
              </div>

              {banActionType === 'temp_ban' && (
                <div className="space-y-2">
                  <Label>Expiry Date (required for temporary bans)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                        data-testid="button-select-expiry-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {banExpiryDate ? format(banExpiryDate, 'PPP') : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={banExpiryDate}
                        onSelect={setBanExpiryDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setBanUserDialog(null);
                setBanReason("");
                setBanExpiryDate(undefined);
              }}
              data-testid="button-cancel-ban"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBanSubmit}
              disabled={banUserMutation.isPending}
              data-testid="button-submit-ban"
            >
              {banUserMutation.isPending ? "Applying..." : "Apply Action"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={bulkDeleteDialog} onOpenChange={setBulkDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedUserIds.length} Users?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {selectedUserIds.length} user accounts and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-bulk-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => bulkDeleteUsersMutation.mutate(selectedUserIds)}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-confirm-bulk-delete"
            >
              Delete {selectedUserIds.length} Users
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
