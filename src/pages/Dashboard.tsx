import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { JobForm } from "@/components/jobs/JobForm";
import { JobFormData } from "@/types/job";
import { 
  Briefcase, 
  Users, 
  Clock, 
  CheckCircle, 
  Plus,
  TrendingUp,
  Eye,
  UserPlus,
  CalendarPlus,
  FileText,
  Settings
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [jobFormOpen, setJobFormOpen] = useState(false);
  
  const recentJobs = [
    { id: 1, title: "Senior React Developer", applicants: 24, status: "active" },
    { id: 2, title: "Product Designer", applicants: 18, status: "active" },
    { id: 3, title: "DevOps Engineer", applicants: 12, status: "draft" },
  ];

  const recentCandidates = [
    { id: 1, name: "Sarah Johnson", position: "Senior React Developer", stage: "tech" },
    { id: 2, name: "Mike Chen", position: "Product Designer", stage: "offer" },
    { id: 3, name: "Emily Davis", position: "DevOps Engineer", stage: "screen" },
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success-light text-success border-success/20",
      draft: "bg-warning-light text-warning border-warning/20",
      archived: "bg-muted text-muted-foreground border-border"
    };
    return variants[status as keyof typeof variants];
  };

  const getStageBadge = (stage: string) => {
    const variants = {
      applied: "bg-muted text-muted-foreground border-border",
      screen: "bg-primary-light text-primary border-primary/20",
      tech: "bg-warning-light text-warning border-warning/20",
      offer: "bg-success-light text-success border-success/20",
      hired: "bg-success text-success-foreground border-success",
      rejected: "bg-destructive-light text-destructive border-destructive/20"
    };
    return variants[stage as keyof typeof variants];
  };

  const handleCreateJob = (data: JobFormData) => {
    toast({
      title: "Job Created",
      description: `${data.title} has been created successfully.`,
    });
    // In a real app, this would save to the backend
  };

  // Get existing slugs for validation
  const existingSlugs = recentJobs.map(job => job.title.toLowerCase().replace(/\s+/g, '-'));

  const quickActions = [
    {
      label: "Create New Job",
      icon: Briefcase,
      action: () => setJobFormOpen(true),
      description: "Post a new job opening"
    },
    {
      label: "Add Candidate",
      icon: UserPlus,
      action: () => {
        toast({
          title: "Add Candidate",
          description: "Opening candidate form...",
        });
        // In a real app, this would open a candidate form or navigate to add candidate page
      },
      description: "Add a new candidate to the system"
    },
    {
      label: "Schedule Interview",
      icon: CalendarPlus,
      action: () => {
        toast({
          title: "Schedule Interview",
          description: "Opening interview scheduler...",
        });
        // In a real app, this would open calendar/scheduler
      },
      description: "Schedule an interview with a candidate"
    },
    {
      label: "Create Assessment",
      icon: FileText,
      action: () => navigate("/assessments"),
      description: "Build a new candidate assessment"
    },
    {
      label: "View Reports",
      icon: TrendingUp,
      action: () => {
        toast({
          title: "Reports",
          description: "Opening analytics dashboard...",
        });
        // In a real app, this would navigate to reports page
      },
      description: "View hiring analytics and reports"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your hiring pipeline.
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="bg-gradient-primary hover:bg-primary-hover">
              <Plus className="mr-2 h-4 w-4" />
              Quick Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {quickActions.map((action, index) => (
              <DropdownMenuItem
                key={index}
                onClick={action.action}
                className="flex items-center gap-2 p-3"
              >
                <action.icon className="h-4 w-4" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{action.label}</span>
                  <span className="text-xs text-muted-foreground">{action.description}</span>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                toast({
                  title: "Settings",
                  description: "Opening application settings...",
                });
              }}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Jobs"
          value={23}
          description="2 new this week"
          icon={Briefcase}
          trend={{ value: "12%", isPositive: true }}
          variant="default"
        />
        <StatsCard
          title="Total Candidates"
          value="1,247"
          description="89 new applications"
          icon={Users}
          trend={{ value: "8%", isPositive: true }}
          variant="success"
        />
        <StatsCard
          title="In Review"
          value={156}
          description="Pending screening"
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="Hired This Month"
          value={12}
          description="Target: 15"
          icon={CheckCircle}
          trend={{ value: "3", isPositive: true }}
          variant="success"
        />
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Jobs */}
        <Card className="transition-all duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold">Recent Jobs</CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/jobs')}
            >
              <Eye className="mr-2 h-4 w-4" />
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border bg-gradient-card hover:shadow-sm transition-all duration-200"
              >
                <div className="space-y-1">
                  <h4 className="font-medium text-foreground">{job.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {job.applicants} applicants
                  </p>
                </div>
                <Badge className={getStatusBadge(job.status)}>
                  {job.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Candidates */}
        <Card className="transition-all duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold">Recent Candidates</CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/candidates')}
            >
              <Eye className="mr-2 h-4 w-4" />
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border bg-gradient-card hover:shadow-sm transition-all duration-200"
              >
                <div className="space-y-1">
                  <h4 className="font-medium text-foreground">{candidate.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {candidate.position}
                  </p>
                </div>
                <Badge className={getStageBadge(candidate.stage)}>
                  {candidate.stage}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-hero text-primary-foreground">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Ready to hire top talent?</h3>
              <p className="text-primary-foreground/80">
                Create a new job posting and start attracting qualified candidates today.
              </p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                size="lg"
                onClick={() => navigate('/jobs')}
              >
                Create Job
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => {
                  toast({
                    title: "Analytics Dashboard",
                    description: "Opening detailed analytics view...",
                  });
                }}
              >
                <TrendingUp className="mr-2 h-4 w-4" />
                View Analytics
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Job Form Dialog */}
      <JobForm
        open={jobFormOpen}
        onOpenChange={setJobFormOpen}
        job={null}
        onSubmit={handleCreateJob}
        existingSlugs={existingSlugs}
      />
    </div>
  );
};

export default Dashboard;