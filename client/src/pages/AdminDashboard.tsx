import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Report, UserWithProfile } from "@shared/schema";

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("reports");
  const [viewUserDialog, setViewUserDialog] = useState<UserWithProfile | null>(null);
  const [deleteUserDialog, setDeleteUserDialog] = useState<string | null>(null);
  const [removeSubDialog, setRemoveSubDialog] = useState<string | null>(null);

  // Fetch reports
  const { data: reports, isLoading: reportsLoading } = useQuery<(Report & { reportedUser: UserWithProfile, reporter: UserWithProfile })[]>({
    queryKey: ["/api/admin/reports"],
    enabled: !!user,
  });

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
    enabled: !!user && selectedTab === "users",
  });

  // Fetch revenue stats
  const { data: revenueStats } = useQuery<{ monthlyRevenue: number; activeSubscriptions: number }>({
    queryKey: ["/api/admin/revenue-stats"],
    enabled: !!user && selectedTab === "analytics",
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, subscriptions, reports, and analytics</p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="reports" data-testid="tab-reports">
              <AlertCircle className="w-4 h-4 mr-2" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              Users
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
                  <div className="text-2xl font-bold">{pendingReports}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{resolvedToday}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reports?.length || 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
                <CardDescription>Review and manage user reports</CardDescription>
              </CardHeader>
              <CardContent>
                {reportsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
                ) : reports && reports.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reporter</TableHead>
                        <TableHead>Reported User</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.slice(0, 20).map((report) => (
                        <TableRow key={report.id}>
                          <TableCell>{report.reporter?.profile?.name || "Unknown"}</TableCell>
                          <TableCell>{report.reportedUser?.profile?.name || "Unknown"}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{report.category}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{report.description}</TableCell>
                          <TableCell>
                            <Badge variant={report.status === "pending" ? "default" : "secondary"}>
                              {report.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {report.status === "pending" && (
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => updateReportMutation.mutate({ reportId: report.id, status: "resolved" })}
                                  data-testid={`button-resolve-report-${report.id}`}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Resolve
                                </Button>
                              )}
                              {report.status === "resolved" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateReportMutation.mutate({ reportId: report.id, status: "pending" })}
                                  data-testid={`button-reopen-report-${report.id}`}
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
                  <div className="text-center py-8 text-muted-foreground">No reports found</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            {/* School Accounts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Student Verified Accounts
                </CardTitle>
                <CardDescription>Users with verified .edu email addresses</CardDescription>
              </CardHeader>
              <CardContent>
                {schoolAccounts && schoolAccounts.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>School Email</TableHead>
                        <TableHead>School Name</TableHead>
                        <TableHead>Phone</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {schoolAccounts.map((account) => (
                        <TableRow key={account.userId}>
                          <TableCell>{account.name}</TableCell>
                          <TableCell>@{account.username}</TableCell>
                          <TableCell>{account.schoolEmail}</TableCell>
                          <TableCell>{account.schoolName}</TableCell>
                          <TableCell>{account.phoneNumber || "N/A"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No verified student accounts</div>
                )}
              </CardContent>
            </Card>

            {/* Premium Users */}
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
                        <TableRow key={user.subscription.id}>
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

            {/* All Users */}
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>Manage all registered users</CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading users...</div>
                ) : allUsers && allUsers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allUsers.slice(0, 50).map((user) => (
                        <TableRow key={user.id}>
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
                  <div className="text-center py-8 text-muted-foreground">No users found</div>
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
                  <div className="text-2xl font-bold">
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
                  <div className="text-2xl font-bold">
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
                  <div className="text-2xl font-bold">{analytics?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">Registered accounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Active Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.activeUsers || 0}</div>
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

          {/* System Tab */}
          <TabsContent value="system" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Application status and metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Database Status</span>
                    <Badge variant="default">Operational</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">API Status</span>
                    <Badge variant="default">Operational</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Reports</span>
                    <span className="text-sm">{analytics?.totalReports || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Events</span>
                    <span className="text-sm">{analytics?.totalEvents || 0}</span>
                  </div>
                </div>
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
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteUserDialog && deleteUserMutation.mutate(deleteUserDialog)}
              className="bg-destructive hover:bg-destructive/90"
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
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => removeSubDialog && removeSubscriptionMutation.mutate(removeSubDialog)}
              className="bg-destructive hover:bg-destructive/90"
            >
              Remove Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
