import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Assessment } from "@/types/assessment";
import { AssessmentBuilder } from "@/components/assessments/AssessmentBuilder";
import { 
  Plus, 
  Search, 
  Eye,
  Edit,
  Copy,
  MoreHorizontal,
  ClipboardList,
  Users,
  Calendar,
  Play,
  ArrowLeft
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Assessments = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'builder'>('list');
  const [editingAssessment, setEditingAssessment] = useState<Assessment | undefined>();
  const { toast } = useToast();

  // Load assessments from localStorage on mount
  useEffect(() => {
    const savedAssessments = localStorage.getItem('assessments');
    if (savedAssessments) {
      try {
        setAssessments(JSON.parse(savedAssessments));
      } catch (error) {
        console.error('Failed to load assessments:', error);
      }
    } else {
      // Initialize with mock data
      const mockAssessments: Assessment[] = [
        {
          id: "1",
          title: "React Developer Technical Assessment",
          description: "Comprehensive assessment for React developers covering components, hooks, and state management.",
          jobTitle: "Senior React Developer",
          status: "active",
          createdAt: "2024-01-15T10:00:00Z",
          updatedAt: "2024-01-20T14:30:00Z",
          sections: [
            {
              id: "s1",
              title: "Technical Knowledge",
              description: "Test understanding of React concepts",
              order: 0,
              questions: [
                {
                  id: "q1",
                  type: "single-choice",
                  title: "What is the purpose of useEffect hook?",
                  required: true,
                  order: 0,
                  options: ["Managing side effects", "Creating components", "Styling elements", "Routing"]
                }
              ]
            }
          ],
          settings: {
            allowRetakes: false,
            randomizeOrder: false,
            showProgressBar: true,
            timeLimit: 60
          }
        }
      ];
      setAssessments(mockAssessments);
      localStorage.setItem('assessments', JSON.stringify(mockAssessments));
    }
  }, []);

  // Save assessments to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('assessments', JSON.stringify(assessments));
  }, [assessments]);

  const handleCreateAssessment = () => {
    setEditingAssessment(undefined);
    setCurrentView('builder');
  };

  const handleEditAssessment = (assessment: Assessment) => {
    setEditingAssessment(assessment);
    setCurrentView('builder');
  };

  const handleSaveAssessment = (assessment: Assessment) => {
    setAssessments(prev => {
      const existing = prev.find(a => a.id === assessment.id);
      if (existing) {
        return prev.map(a => a.id === assessment.id ? assessment : a);
      } else {
        return [...prev, assessment];
      }
    });
    setCurrentView('list');
    setEditingAssessment(undefined);
  };

  const handleCancelBuilder = () => {
    setCurrentView('list');
    setEditingAssessment(undefined);
  };

  const handleDuplicateAssessment = (assessment: Assessment) => {
    const duplicated: Assessment = {
      ...assessment,
      id: crypto.randomUUID(),
      title: `${assessment.title} (Copy)`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAssessments(prev => [...prev, duplicated]);
    toast({
      title: "Assessment Duplicated",
      description: `"${duplicated.title}" has been created.`,
    });
  };

  const handleArchiveAssessment = (assessmentId: string) => {
    setAssessments(prev => prev.map(a => 
      a.id === assessmentId ? { ...a, status: 'archived' as const } : a
    ));
    toast({
      title: "Assessment Archived",
      description: "The assessment has been archived.",
    });
  };

  // Mock data for display
  const getAssessmentStats = (assessment: Assessment) => {
    const totalQuestions = assessment.sections.reduce((sum, section) => sum + section.questions.length, 0);
    return {
      questions: totalQuestions,
      completions: Math.floor(Math.random() * 50) + 1,
      averageScore: Math.floor(Math.random() * 30) + 70,
      createdDate: new Date(assessment.createdAt).toLocaleDateString(),
      lastModified: new Date(assessment.updatedAt).toLocaleDateString(),
      type: assessment.jobTitle ? 'Technical' : 'General'
    };
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success-light text-success border-success/20",
      draft: "bg-warning-light text-warning border-warning/20",
      archived: "bg-muted text-muted-foreground border-border"
    };
    return variants[status as keyof typeof variants];
  };

  const getTypeBadge = (type: string) => {
    const variants = {
      Technical: "bg-primary-light text-primary border-primary/20",
      Creative: "bg-purple-100 text-purple-700 border-purple-200",
      Strategic: "bg-orange-100 text-orange-700 border-orange-200"
    };
    return variants[type as keyof typeof variants] || "bg-muted text-muted-foreground border-border";
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-success";
    if (score >= 80) return "text-warning";
    return "text-destructive";
  };

  const filteredAssessments = assessments.filter(assessment =>
    assessment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (assessment.jobTitle || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (currentView === 'builder') {
    return (
      <AssessmentBuilder
        assessment={editingAssessment}
        onSave={handleSaveAssessment}
        onCancel={handleCancelBuilder}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Assessments</h1>
          <p className="text-muted-foreground">
            Create and manage job-specific assessments for candidates
          </p>
        </div>
        <Button 
          className="bg-gradient-primary hover:bg-primary-hover"
          onClick={handleCreateAssessment}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Assessment
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search assessments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Assessments Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredAssessments.map((assessment) => {
          const stats = getAssessmentStats(assessment);
          return (
            <Card key={assessment.id} className="group transition-all duration-200 hover:shadow-md hover:-translate-y-1">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge className={getTypeBadge(stats.type)}>
                        {stats.type}
                      </Badge>
                      <Badge className={getStatusBadge(assessment.status)}>
                        {assessment.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg leading-tight">{assessment.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{assessment.jobTitle || "General Assessment"}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditAssessment(assessment)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Assessment
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDuplicateAssessment(assessment)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEditAssessment(assessment)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleArchiveAssessment(assessment.id)}
                      >
                        Archive
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <ClipboardList className="h-4 w-4" />
                      Questions
                    </div>
                    <p className="text-lg font-semibold text-foreground">{stats.questions}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      Completions
                    </div>
                    <p className="text-lg font-semibold text-foreground">{stats.completions}</p>
                  </div>
                </div>

                {/* Average Score */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Average Score</span>
                    <span className={`text-sm font-semibold ${getScoreColor(stats.averageScore)}`}>
                      {stats.averageScore}%
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        stats.averageScore >= 90 ? 'bg-success' :
                        stats.averageScore >= 80 ? 'bg-warning' : 'bg-destructive'
                      }`}
                      style={{ width: `${stats.averageScore}%` }}
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    Created {stats.createdDate}
                  </div>
                  <div className="flex items-center gap-2">
                    <Edit className="h-3 w-3" />
                    Modified {stats.lastModified}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleEditAssessment(assessment)}
                  >
                    <Eye className="mr-2 h-3 w-3" />
                    Preview
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleEditAssessment(assessment)}
                  >
                    <Play className="mr-2 h-3 w-3" />
                    Test Run
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredAssessments.length === 0 && (
        <Card className="p-12 text-center">
          <div className="space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <ClipboardList className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">No assessments found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? "Try adjusting your search criteria" : "Create your first assessment to evaluate candidates"}
              </p>
            </div>
            <Button 
              className="bg-gradient-primary hover:bg-primary-hover"
              onClick={handleCreateAssessment}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Assessment
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Assessments;