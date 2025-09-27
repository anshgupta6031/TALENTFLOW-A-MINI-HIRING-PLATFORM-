import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { NotesSection } from "@/components/candidates/NotesSection";
import { Candidate, CandidateStage, TimelineEvent, TeamMember } from "@/types/candidate";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Star,
  FileText,
  Globe,
  Clock,
  User,
  MessageSquare,
  CheckCircle,
  AlertCircle
} from "lucide-react";

const CandidateProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mock data - in real app, this would come from API
  const [candidate, setCandidate] = useState<Candidate>({
    id: id || "1",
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
    resume: "sarah-johnson-resume.pdf",
    portfolio: "https://sarahjohnson.dev",
    notes: [
      {
        id: "1",
        content: "Great technical skills during the first interview. @john Please schedule the technical assessment.",
        author: "Jane Smith",
        createdAt: "2 hours ago",
        mentions: ["john"],
      },
      {
        id: "2",
        content: "Strong portfolio showcasing React and TypeScript projects. Recommended for next round.",
        author: "Mike Davis",
        createdAt: "1 day ago",
        mentions: [],
      }
    ],
    timeline: [
      {
        id: "1",
        type: "stage_change",
        title: "Moved to Technical Interview",
        description: "Candidate advanced from Screening to Technical Interview stage",
        timestamp: "2 hours ago",
        author: "Jane Smith",
        metadata: { fromStage: "screen", toStage: "tech" }
      },
      {
        id: "2",
        type: "note_added",
        title: "Note Added",
        description: "Great technical skills during the first interview",
        timestamp: "2 hours ago",
        author: "Jane Smith",
        metadata: { noteId: "1" }
      },
      {
        id: "3",
        type: "interview_scheduled",
        title: "Interview Scheduled",
        description: "Technical interview scheduled for tomorrow at 2 PM",
        timestamp: "1 day ago",
        author: "System"
      },
      {
        id: "4",
        type: "stage_change",
        title: "Moved to Screening",
        description: "Candidate advanced from Applied to Screening stage",
        timestamp: "2 days ago",
        author: "HR Team",
        metadata: { fromStage: "applied", toStage: "screen" }
      }
    ]
  });

  const teamMembers: TeamMember[] = [
    { id: "john", name: "John Doe", email: "john@company.com" },
    { id: "jane", name: "Jane Smith", email: "jane@company.com" },
    { id: "mike", name: "Mike Davis", email: "mike@company.com" },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-warning text-warning" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 fill-warning/50 text-warning" />);
    }
    
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-muted" />);
    }
    
    return stars;
  };

  const getStageBadge = (stage: CandidateStage) => {
    const variants = {
      applied: "bg-muted text-muted-foreground border-border",
      screen: "bg-primary/10 text-primary border-primary/20",
      tech: "bg-warning/10 text-warning border-warning/20",
      offer: "bg-success/10 text-success border-success/20",
      hired: "bg-success text-success-foreground border-success",
      rejected: "bg-destructive/10 text-destructive border-destructive/20"
    };
    return variants[stage];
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
    return labels[stage];
  };

  const getTimelineIcon = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'stage_change':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'note_added':
        return <MessageSquare className="h-4 w-4 text-primary" />;
      case 'interview_scheduled':
        return <Calendar className="h-4 w-4 text-warning" />;
      case 'email_sent':
        return <Mail className="h-4 w-4 text-info" />;
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const handleAddNote = (content: string, mentions: string[]) => {
    const newNote = {
      id: Date.now().toString(),
      content,
      author: "Current User",
      createdAt: "Just now",
      mentions,
    };

    const newTimelineEvent = {
      id: Date.now().toString() + "_timeline",
      type: "note_added" as const,
      title: "Note Added",
      description: content.substring(0, 100) + (content.length > 100 ? "..." : ""),
      timestamp: "Just now",
      author: "Current User",
      metadata: { noteId: newNote.id }
    };

    setCandidate(prev => ({
      ...prev,
      notes: [newNote, ...prev.notes],
      timeline: [newTimelineEvent, ...prev.timeline]
    }));
  };

  const handleStageChange = (newStage: CandidateStage) => {
    const oldStage = candidate.stage;
    
    const newTimelineEvent = {
      id: Date.now().toString(),
      type: "stage_change" as const,
      title: `Moved to ${getStageLabel(newStage)}`,
      description: `Candidate advanced from ${getStageLabel(oldStage)} to ${getStageLabel(newStage)} stage`,
      timestamp: "Just now",
      author: "Current User",
      metadata: { fromStage: oldStage, toStage: newStage }
    };

    setCandidate(prev => ({
      ...prev,
      stage: newStage,
      timeline: [newTimelineEvent, ...prev.timeline]
    }));

    toast({
      title: "Stage Updated",
      description: `${candidate.name} moved to ${getStageLabel(newStage)}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/candidates')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Candidates
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Candidate Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic Info Card */}
          <Card>
            <CardHeader className="text-center">
              <Avatar className="h-20 w-20 mx-auto">
                <AvatarImage src={candidate.avatar} alt={candidate.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                  {getInitials(candidate.name)}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-xl">{candidate.name}</CardTitle>
              <p className="text-muted-foreground">{candidate.position}</p>
              <Badge className={getStageBadge(candidate.stage)}>
                {getStageLabel(candidate.stage)}
              </Badge>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Rating */}
              <div className="flex items-center justify-center gap-1">
                {renderStars(candidate.rating)}
                <span className="text-sm text-muted-foreground ml-2">
                  ({candidate.rating})
                </span>
              </div>

              <Separator />

              {/* Contact Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{candidate.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{candidate.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{candidate.location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Applied {candidate.appliedDate}</span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{candidate.experience} experience</span>
                </div>
              </div>

              <Separator />

              {/* Documents */}
              <div className="space-y-2">
                {candidate.resume && (
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    {candidate.resume}
                  </Button>
                )}
                {candidate.portfolio && (
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Globe className="h-4 w-4 mr-2" />
                    Portfolio
                  </Button>
                )}
              </div>

              <Separator />

              {/* Stage Actions */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Move to Stage:</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'] as CandidateStage[]).map((stage) => (
                    <Button
                      key={stage}
                      variant={candidate.stage === stage ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStageChange(stage)}
                      disabled={candidate.stage === stage}
                      className="text-xs"
                    >
                      {getStageLabel(stage)}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Timeline and Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {candidate.timeline.map((event, index) => (
                  <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
                        {getTimelineIcon(event.type)}
                      </div>
                      {index < candidate.timeline.length - 1 && (
                        <div className="w-px h-6 bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium">{event.title}</h4>
                        <span className="text-xs text-muted-foreground">{event.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      <p className="text-xs text-muted-foreground">by {event.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <NotesSection
            notes={candidate.notes}
            onAddNote={handleAddNote}
            teamMembers={teamMembers}
          />
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;