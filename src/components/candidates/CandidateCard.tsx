import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Candidate, CandidateStage } from "@/types/candidate";
import { Mail, Phone, Star, GripVertical, ArrowRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CandidateCardProps {
  candidate: Candidate;
  onClick: (candidateId: string) => void;
  onMoveToNextStage?: (candidateId: string) => void;
  isDragging?: boolean;
}

export const CandidateCard = ({ candidate, onClick, onMoveToNextStage, isDragging = false }: CandidateCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isOver,
  } = useSortable({ id: candidate.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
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

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-3 w-3 fill-warning text-warning" />);
    }
    
    const remainingStars = 5 - fullStars;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-3 w-3 text-muted" />);
    }
    
    return stars;
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isOver ? 'ring-2 ring-primary' : ''
      } ${isDragging ? 'opacity-75' : ''}`}
      onClick={() => onClick(candidate.id)}
    >
      <CardContent className="p-4 space-y-3">
        {/* Drag Handle */}
        <div 
          {...attributes}
          {...listeners}
          className="flex items-center justify-between cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
          <Badge variant="secondary" className="text-xs">
            {candidate.appliedDate}
          </Badge>
        </div>

        {/* Candidate Info */}
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={candidate.avatar} alt={candidate.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
              {getInitials(candidate.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm truncate">{candidate.name}</h4>
            <p className="text-xs text-muted-foreground truncate">{candidate.position}</p>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1">
          {renderStars(candidate.rating)}
          <span className="text-xs text-muted-foreground ml-1">
            ({candidate.rating})
          </span>
        </div>

        {/* Contact */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{candidate.email}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Phone className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{candidate.phone}</span>
          </div>
        </div>

        {/* Experience */}
        <div className="text-xs text-muted-foreground">
          {candidate.experience} experience
        </div>

        {/* Notes count */}
        {candidate.notes.length > 0 && (
          <Badge variant="outline" className="text-xs">
            {candidate.notes.length} note{candidate.notes.length !== 1 ? 's' : ''}
          </Badge>
        )}

        {/* Move to Next Stage Button */}
        {onMoveToNextStage && getNextStage(candidate.stage) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={(e) => e.stopPropagation()}
              >
                <ArrowRight className="h-3 w-3 mr-1" />
                Next Stage
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveToNextStage(candidate.id);
                }}
              >
                Move to {getStageLabel(getNextStage(candidate.stage)!)}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardContent>
    </Card>
  );
};