import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { JobForm } from "@/components/jobs/JobForm";
import { 
  ArrowLeft, 
  Edit, 
  Archive, 
  Users, 
  MapPin, 
  DollarSign, 
  Calendar, 
  Briefcase,
  MoreHorizontal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Job, JobFormData } from "@/types/job";

// Mock data - in real app, this would come from API/database
const mockJobs: Job[] = [
  {
    id: "1",
    title: "Senior React Developer",
    slug: "senior-react-developer",
    department: "Engineering",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$120k - $160k",
    applicants: 24,
    status: "active",
    postedDate: "2 days ago",
    tags: ["React", "TypeScript", "Node.js"],
    description: "We are looking for a Senior React Developer to join our growing engineering team. You will be responsible for building and maintaining our web applications using modern React patterns and best practices.",
    requirements: [
      "5+ years of experience with React and JavaScript",
      "Strong knowledge of TypeScript",
      "Experience with Node.js and Express",
      "Familiarity with modern build tools (Webpack, Vite)",
      "Experience with testing frameworks (Jest, React Testing Library)",
      "Strong understanding of web performance optimization"
    ],
    order: 1
  },
  {
    id: "2",
    title: "Product Designer",
    slug: "product-designer",
    department: "Design",
    location: "Remote",
    type: "Full-time", 
    salary: "$90k - $120k",
    applicants: 18,
    status: "active",
    postedDate: "1 week ago",
    tags: ["Figma", "UI/UX", "Prototyping"],
    description: "Join our design team to create beautiful and intuitive user experiences. You'll work closely with product managers and engineers to bring ideas to life.",
    requirements: [
      "3+ years of product design experience",
      "Proficiency in Figma and design systems",
      "Strong portfolio showcasing UX/UI work",
      "Experience with user research and testing",
      "Understanding of front-end development constraints"
    ],
    order: 2
  }
];

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState<Job | null>(null);

  const job = mockJobs.find(j => j.id === jobId);

  const handleEditJob = () => {
    if (job) {
      setCurrentJob(job);
      setEditDialogOpen(true);
    }
  };

  const handleJobUpdate = (data: JobFormData) => {
    // In a real app, this would call an API to update the job
    toast({
      title: "Job Updated",
      description: `${data.title} has been updated successfully.`,
    });
    // Optionally refresh the job data here
  };

  // Get existing slugs for validation (excluding current job)
  const existingSlugs = mockJobs
    .filter(j => j.id !== jobId)
    .map(j => j.slug);

  if (!job) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Job Not Found</h2>
          <p className="text-muted-foreground">The job you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/jobs')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success-light text-success border-success/20",
      draft: "bg-warning-light text-warning border-warning/20",
      archived: "bg-muted text-muted-foreground border-border"
    };
    return variants[status as keyof typeof variants];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/jobs')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{job.title}</h1>
            <p className="text-muted-foreground">{job.department}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge className={getStatusBadge(job.status)}>
            {job.status}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEditJob}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Job
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast({ title: "Archive Job", description: `Archiving ${job.title}...` })}>
                <Archive className="mr-2 h-4 w-4" />
                Archive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Details */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{job.type}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>{job.salary}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Posted {job.postedDate}</span>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <h4 className="font-medium">Skills</h4>
                <div className="flex flex-wrap gap-1">
                  {job.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </CardContent>
          </Card>

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.requirements.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-primary">•</span>
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Application Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{job.applicants}</div>
                <p className="text-sm text-muted-foreground">Total Applicants</p>
              </div>
              <Button className="w-full mt-4" onClick={() => toast({ title: "View Applicants", description: `Viewing applicants for ${job.title}...` })}>
                View All Applicants
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full" onClick={handleEditJob}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Job
              </Button>
              <Button variant="outline" className="w-full" onClick={() => toast({ title: "Share Job", description: `Sharing ${job.title}...` })}>
                Share Job
              </Button>
              <Button variant="outline" className="w-full" onClick={() => toast({ title: "Duplicate Job", description: `Duplicating ${job.title}...` })}>
                Duplicate Job
              </Button>
              <Button variant="destructive" className="w-full" onClick={() => toast({ title: "Archive Job", description: `Archiving ${job.title}...` })}>
                <Archive className="mr-2 h-4 w-4" />
                Archive Job
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Job Dialog */}
      <JobForm
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        job={currentJob}
        onSubmit={handleJobUpdate}
        existingSlugs={existingSlugs}
      />
    </div>
  );
};

export default JobDetails;