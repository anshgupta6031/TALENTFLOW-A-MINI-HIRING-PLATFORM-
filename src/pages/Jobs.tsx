import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Calendar,
  Users,
  MapPin,
  DollarSign,
  Briefcase,
  GripVertical,
  Archive,
  ArchiveRestore,
  Edit,
  Eye,
  X
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Job, JobFormData, JobFilters, PaginationInfo } from "@/types/job";
import { JobForm } from "@/components/jobs/JobForm";

// Mock data - in real app, this would come from API/database
const initialJobs: Job[] = [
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
    description: "We are looking for a Senior React Developer to join our growing engineering team.",
    requirements: ["5+ years of experience with React", "Strong knowledge of TypeScript"],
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
    description: "Join our design team to create beautiful and intuitive user experiences.",
    requirements: ["3+ years of product design experience", "Proficiency in Figma"],
    order: 2
  },
  {
    id: "3",
    title: "DevOps Engineer",
    slug: "devops-engineer",
    department: "Engineering",
    location: "New York, NY",
    type: "Full-time",
    salary: "$110k - $140k", 
    applicants: 12,
    status: "draft",
    postedDate: "3 days ago",
    tags: ["AWS", "Docker", "Kubernetes"],
    description: "Help us scale our infrastructure and improve deployment processes.",
    requirements: ["Experience with cloud platforms", "Knowledge of containerization"],
    order: 3
  },
  {
    id: "4",
    title: "Marketing Manager",
    slug: "marketing-manager",
    department: "Marketing",
    location: "Los Angeles, CA",
    type: "Full-time",
    salary: "$80k - $100k",
    applicants: 31,
    status: "archived",
    postedDate: "1 week ago",
    tags: ["Digital Marketing", "Analytics", "Growth"],
    description: "Lead our marketing efforts and drive growth initiatives.",
    requirements: ["5+ years marketing experience", "Data-driven approach"],
    order: 4
  }
];

// Sortable Job Card Component
interface SortableJobCardProps {
  job: Job;
  onEdit: (job: Job) => void;
  onArchive: (jobId: string) => void;
  onUnarchive: (jobId: string) => void;
  onView: (jobId: string) => void;
}

const SortableJobCard = ({ job, onEdit, onArchive, onUnarchive, onView }: SortableJobCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: job.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success-light text-success border-success/20",
      draft: "bg-warning-light text-warning border-warning/20",
      archived: "bg-muted text-muted-foreground border-border"
    };
    return variants[status as keyof typeof variants];
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style} 
      className="group transition-all duration-200 hover:shadow-md hover:-translate-y-1"
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-2 flex-1 min-w-0">
              <CardTitle className="text-lg leading-tight cursor-pointer hover:text-primary" onClick={() => onView(job.id)}>
                {job.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{job.department}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusBadge(job.status)}>
              {job.status}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(job.id)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(job)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Job
                </DropdownMenuItem>
                {job.status === 'archived' ? (
                  <DropdownMenuItem onClick={() => onUnarchive(job.id)}>
                    <ArchiveRestore className="mr-2 h-4 w-4" />
                    Unarchive
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => onArchive(job.id)}>
                    <Archive className="mr-2 h-4 w-4" />
                    Archive
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Job Details */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {job.location} • {job.type}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            {job.salary}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {job.applicants} applicants
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Posted {job.postedDate}
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {job.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {job.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{job.tags.length - 3}
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => onView(job.id)}
          >
            View Details
          </Button>
          <Button 
            size="sm" 
            className="flex-1"
            onClick={() => onEdit(job)}
          >
            Manage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const Jobs = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // State
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [filters, setFilters] = useState<JobFilters>({
    search: "",
    status: "all",
    tags: [],
    department: "all"
  });
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    pageSize: 6,
    total: 0,
    totalPages: 0
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Get unique departments and tags
  const { departments, allTags } = useMemo(() => {
    const depts = Array.from(new Set(jobs.map(job => job.department)));
    const tags = Array.from(new Set(jobs.flatMap(job => job.tags)));
    return { departments: depts, allTags: tags };
  }, [jobs]);

  // Filter and paginate jobs
  const { filteredJobs, paginatedJobs } = useMemo(() => {
    let filtered = jobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                           job.department.toLowerCase().includes(filters.search.toLowerCase()) ||
                           job.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()));
      
      const matchesStatus = filters.status === "all" || job.status === filters.status;
      const matchesDepartment = filters.department === "all" || job.department === filters.department;
      const matchesTags = filters.tags.length === 0 || filters.tags.some(tag => job.tags.includes(tag));

      return matchesSearch && matchesStatus && matchesDepartment && matchesTags;
    });

    // Sort by order
    filtered.sort((a, b) => a.order - b.order);

    const total = filtered.length;
    const totalPages = Math.ceil(total / pagination.pageSize);
    const startIndex = (pagination.page - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    const paginated = filtered.slice(startIndex, endIndex);

    // Update pagination info
    if (pagination.total !== total || pagination.totalPages !== totalPages) {
      setPagination(prev => ({ ...prev, total, totalPages }));
    }

    return { filteredJobs: filtered, paginatedJobs: paginated };
  }, [jobs, filters, pagination.page, pagination.pageSize]);

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setJobs((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over?.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        // Update order values
        const updatedItems = newItems.map((item, index) => ({ ...item, order: index + 1 }));
        
        // Simulate API call with optimistic update
        toast({
          title: "Job Reordered",
          description: "Job order has been updated successfully.",
        });

        return updatedItems;
      });
    }
  };

  // Handle job creation/editing
  const handleJobSubmit = (data: JobFormData) => {
    if (editingJob) {
      // Update existing job
      setJobs(prev => prev.map(job => 
        job.id === editingJob.id 
          ? { ...job, ...data }
          : job
      ));
      toast({
        title: "Job Updated",
        description: `${data.title} has been updated successfully.`,
      });
    } else {
      // Create new job
      const newJob: Job = {
        ...data,
        id: Date.now().toString(),
        applicants: 0,
        status: "draft",
        postedDate: "Just now",
        order: jobs.length + 1
      };
      setJobs(prev => [...prev, newJob]);
      toast({
        title: "Job Created",
        description: `${data.title} has been created successfully.`,
      });
    }
    setEditingJob(null);
  };

  // Handle archive/unarchive
  const handleArchive = (jobId: string) => {
    setJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, status: "archived" as const } : job
    ));
    toast({
      title: "Job Archived",
      description: "Job has been archived successfully.",
    });
  };

  const handleUnarchive = (jobId: string) => {
    setJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, status: "active" as const } : job
    ));
    toast({
      title: "Job Unarchived", 
      description: "Job has been activated successfully.",
    });
  };

  // Handle job view
  const handleView = (jobId: string) => {
    navigate(`/jobs/${jobId}`);
  };

  // Handle job edit
  const handleEdit = (job: Job) => {
    setEditingJob(job);
    setIsJobFormOpen(true);
  };

  // Handle create new job
  const handleCreateJob = () => {
    setEditingJob(null);
    setIsJobFormOpen(true);
  };

  // Handle tag filter
  const toggleTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const removeTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Jobs</h1>
          <p className="text-muted-foreground">
            Manage your job postings and track applications
          </p>
        </div>
        <Button 
          className="bg-gradient-primary hover:bg-primary-hover"
          onClick={handleCreateJob}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Job
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search jobs, departments, or tags..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Department</label>
                  <Select value={filters.department} onValueChange={(value) => setFilters(prev => ({ ...prev, department: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tags</label>
                  <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                    {allTags.map(tag => (
                      <Badge 
                        key={tag} 
                        variant={filters.tags.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer text-xs"
                        onClick={() => toggleTagFilter(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Active Filters */}
            {(filters.tags.length > 0 || filters.status !== "all" || filters.department !== "all") && (
              <div className="flex flex-wrap gap-2 pt-4 border-t">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {filters.status !== "all" && (
                  <Badge variant="secondary" className="cursor-pointer">
                    Status: {filters.status}
                    <X className="ml-1 h-3 w-3" onClick={() => setFilters(prev => ({ ...prev, status: "all" }))} />
                  </Badge>
                )}
                {filters.department !== "all" && (
                  <Badge variant="secondary" className="cursor-pointer">
                    Dept: {filters.department}
                    <X className="ml-1 h-3 w-3" onClick={() => setFilters(prev => ({ ...prev, department: "all" }))} />
                  </Badge>
                )}
                {filters.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="cursor-pointer">
                    {tag}
                    <X className="ml-1 h-3 w-3" onClick={() => removeTagFilter(tag)} />
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Jobs Grid with Drag and Drop */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={paginatedJobs.map(job => job.id)} strategy={verticalListSortingStrategy}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedJobs.map((job) => (
              <SortableJobCard
                key={job.id}
                job={job}
                onEdit={handleEdit}
                onArchive={handleArchive}
                onUnarchive={handleUnarchive}
                onView={handleView}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  className={pagination.page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pageNum => (
                <PaginationItem key={pageNum}>
                  <PaginationLink
                    onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                    isActive={pageNum === pagination.page}
                    className="cursor-pointer"
                  >
                    {pageNum}
                  </PaginationLink>
                </PaginationItem>
              ))}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                  className={pagination.page === pagination.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Empty State */}
      {filteredJobs.length === 0 && (
        <Card className="p-12 text-center">
          <div className="space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">No jobs found</h3>
              <p className="text-muted-foreground">
                {filters.search || filters.status !== "all" || filters.department !== "all" || filters.tags.length > 0
                  ? "Try adjusting your search criteria" 
                  : "Create your first job posting to get started"}
              </p>
            </div>
            <Button 
              className="bg-gradient-primary hover:bg-primary-hover"
              onClick={handleCreateJob}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Job
            </Button>
          </div>
        </Card>
      )}

      {/* Job Form Modal */}
      <JobForm
        open={isJobFormOpen}
        onOpenChange={setIsJobFormOpen}
        job={editingJob}
        onSubmit={handleJobSubmit}
        existingSlugs={jobs.map(job => job.slug)}
      />
    </div>
  );
};

export default Jobs;