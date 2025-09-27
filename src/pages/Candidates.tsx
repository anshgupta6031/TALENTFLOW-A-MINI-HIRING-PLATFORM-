import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { CandidateKanban } from "@/components/candidates/CandidateKanban";
import { Candidate, CandidateStage } from "@/types/candidate";
import { 
  Search, 
  Filter, 
  MoreHorizontal,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Star,
  LayoutGrid,
  List
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Candidates = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState<"list" | "kanban">("list");
  const [candidates, setCandidates] = useState<Candidate[]>([
    {
      id: "1",
      name: "Sarah Johnson",
      email: "sarah.johnson@email.com",
      phone: "+1 (555) 123-4567",
      position: "Senior React Developer",
      location: "San Francisco, CA",
      stage: "tech",
      rating: 4.5,
      appliedDate: "2 days ago",
      experience: "5+ years",
      avatar: "",
      notes: [],
      timeline: []
    },
    {
      id: "2",
      name: "Mike Chen",
      email: "mike.chen@email.com", 
      phone: "+1 (555) 234-5678",
      position: "Product Designer",
      location: "Remote",
      stage: "offer",
      rating: 5.0,
      appliedDate: "1 week ago",
      experience: "3+ years",
      avatar: "",
      notes: [],
      timeline: []
    },
    {
      id: "3",
      name: "Emily Davis",
      email: "emily.davis@email.com",
      phone: "+1 (555) 345-6789",
      position: "DevOps Engineer",
      location: "New York, NY", 
      stage: "screen",
      rating: 4.2,
      appliedDate: "3 days ago",
      experience: "4+ years",
      avatar: "",
      notes: [],
      timeline: []
    },
    {
      id: "4",
      name: "Alex Rodriguez",
      email: "alex.rodriguez@email.com",
      phone: "+1 (555) 456-7890",
      position: "Marketing Manager",
      location: "Los Angeles, CA",
      stage: "applied",
      rating: 3.8,
      appliedDate: "5 days ago", 
      experience: "6+ years",
      avatar: "",
      notes: [],
      timeline: []
    },
    {
      id: "5",
      name: "Jessica Wong",
      email: "jessica.wong@email.com",
      phone: "+1 (555) 567-8901",
      position: "Senior React Developer",
      location: "Seattle, WA",
      stage: "hired",
      rating: 4.8,
      appliedDate: "2 weeks ago",
      experience: "7+ years",
      avatar: "",
      notes: [],
      timeline: []
    }
  ]);

  const navigate = useNavigate();
  const { toast } = useToast();

  const getStageBadge = (stage: CandidateStage) => {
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

  const getStageLabel = (stage: CandidateStage) => {
    const labels = {
      applied: "Applied",
      screen: "Screening",
      tech: "Technical",
      offer: "Offer",
      hired: "Hired",
      rejected: "Rejected"
    };
    return labels[stage as keyof typeof labels];
  };

  const getNextStage = (currentStage: CandidateStage): CandidateStage | null => {
    const stageFlow: { [key in CandidateStage]: CandidateStage | null } = {
      applied: 'screen',
      screen: 'tech',
      tech: 'offer',
      offer: 'hired',
      hired: null,
      rejected: null
    };
    return stageFlow[currentStage];
  };

  const moveToNextStage = (candidateId: string) => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (!candidate) return;

    const nextStage = getNextStage(candidate.stage);
    if (!nextStage) {
      toast({
        title: "Cannot Move Forward",
        description: `${candidate.name} is already at the final stage.`,
        variant: "destructive"
      });
      return;
    }

    setCandidates(prev => prev.map(c => 
      c.id === candidateId 
        ? { 
            ...c, 
            stage: nextStage,
            timeline: [
              ...c.timeline,
              {
                id: crypto.randomUUID(),
                type: 'stage_change',
                title: 'Stage Updated',
                description: `Moved from ${getStageLabel(c.stage)} to ${getStageLabel(nextStage)}`,
                timestamp: new Date().toISOString(),
                author: 'Current User',
                metadata: {
                  fromStage: c.stage,
                  toStage: nextStage
                }
              }
            ]
          }
        : c
    ));

    toast({
      title: "Stage Updated",
      description: `${candidate.name} moved to ${getStageLabel(nextStage)} stage.`,
    });
  };

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    candidate.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-3 w-3 fill-warning text-warning" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-3 w-3 fill-warning/50 text-warning" />);
    }
    
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-3 w-3 text-muted" />);
    }
    
    return stars;
  };

  const handleCandidateMove = (candidateId: string, newStage: CandidateStage) => {
    setCandidates(prev => prev.map(candidate => 
      candidate.id === candidateId 
        ? { ...candidate, stage: newStage }
        : candidate
    ));
  };

  const handleCandidateClick = (candidateId: string) => {
    navigate(`/candidates/${candidateId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Candidates</h1>  
          <p className="text-muted-foreground">
            Manage candidates and track their progress through the hiring pipeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Tabs value={view} onValueChange={(value) => setView(value as "list" | "kanban")}>
            <TabsList>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                List
              </TabsTrigger>
              <TabsTrigger value="kanban" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                Kanban
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <Button 
            variant="outline"
            onClick={() => {
              toast({
                title: "Export Candidates",
                description: "Exporting candidate data to CSV...",
              });
            }}
          >
            Export
          </Button>
          <Button 
            className="bg-gradient-primary hover:bg-primary-hover"
            onClick={() => {
              toast({
                title: "Import Candidates",
                description: "Opening import dialog...",
              });
            }}
          >
            Import Candidates
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search candidates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                toast({
                  title: "Filters Panel",
                  description: "Opening candidate filters...",
                });
              }}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content based on view */}
      {view === "list" ? (
        /* Candidates List */
        <div className="space-y-4">
          {filteredCandidates.map((candidate) => (
            <Card key={candidate.id} className="group transition-all duration-200 hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center gap-6">
                  {/* Avatar & Basic Info */}
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={candidate.avatar} alt={candidate.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {getInitials(candidate.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">{candidate.name}</h3>
                      <p className="text-sm text-muted-foreground">{candidate.position}</p>
                      <div className="flex items-center gap-1">
                        {renderStars(candidate.rating)}
                        <span className="text-xs text-muted-foreground ml-1">
                          ({candidate.rating})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      {candidate.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      {candidate.phone}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {candidate.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Applied {candidate.appliedDate}
                      </div>
                    </div>
                  </div>

                  {/* Status & Experience */}
                  <div className="flex flex-col items-end gap-3">
                    <Badge className={getStageBadge(candidate.stage)}>
                      {getStageLabel(candidate.stage)}
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {candidate.experience} experience
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleCandidateClick(candidate.id)}
                    >
                      View Profile
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => moveToNextStage(candidate.id)}
                          disabled={getNextStage(candidate.stage) === null}
                        >
                          {getNextStage(candidate.stage) 
                            ? `Move to ${getStageLabel(getNextStage(candidate.stage)!)}` 
                            : "Cannot Move Forward"
                          }
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Interview Scheduled", description: `Scheduling interview for ${candidate.name}...` })}>
                          Schedule Interview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Note Added", description: `Adding note for ${candidate.name}...` })}>
                          Add Note
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast({ title: "Email Sent", description: `Sending email to ${candidate.name}...` })}>
                          Send Email
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={() => toast({ title: "Candidate Rejected", description: `${candidate.name} has been rejected.`, variant: "destructive" })}
                        >
                          Reject Candidate
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* Kanban Board */
        <CandidateKanban
          candidates={filteredCandidates}
          onCandidateMove={handleCandidateMove}
          onCandidateClick={handleCandidateClick}
          onMoveToNextStage={moveToNextStage}
        />
      )}

      {/* Empty State */}
      {filteredCandidates.length === 0 && (
        <Card className="p-12 text-center">
          <div className="space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">No candidates found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? "Try adjusting your search criteria" : "No candidates have applied yet"}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Candidates;