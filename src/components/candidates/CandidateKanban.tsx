import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Candidate, CandidateStage, KanbanColumn } from "@/types/candidate";
import { CandidateCard } from "./CandidateCard";
import { DroppableColumn } from "./DroppableColumn";

interface CandidateKanbanProps {
  candidates: Candidate[];
  onCandidateMove: (candidateId: string, newStage: CandidateStage) => void;
  onCandidateClick: (candidateId: string) => void;
  onMoveToNextStage?: (candidateId: string) => void;
}

export const CandidateKanban = ({ candidates, onCandidateMove, onCandidateClick, onMoveToNextStage }: CandidateKanbanProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { toast } = useToast();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const stages: { id: CandidateStage; title: string; color: string }[] = [
    { id: 'applied', title: 'Applied', color: 'bg-muted' },
    { id: 'screen', title: 'Screening', color: 'bg-primary' },
    { id: 'tech', title: 'Technical', color: 'bg-warning' },
    { id: 'offer', title: 'Offer', color: 'bg-success' },
    { id: 'hired', title: 'Hired', color: 'bg-success' },
    { id: 'rejected', title: 'Rejected', color: 'bg-destructive' },
  ];

  const columns: KanbanColumn[] = stages.map(stage => ({
    id: stage.id,
    title: stage.title,
    candidates: candidates.filter(candidate => candidate.stage === stage.id),
  }));

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const candidateId = active.id as string;
    const newStage = over.id as CandidateStage;
    
    const candidate = candidates.find(c => c.id === candidateId);
    
    if (candidate && candidate.stage !== newStage) {
      onCandidateMove(candidateId, newStage);
      
      toast({
        title: "Candidate Moved",
        description: `${candidate.name} moved to ${stages.find(s => s.id === newStage)?.title}`,
      });
    }
    
    setActiveId(null);
  };

  const activeCandidate = activeId ? candidates.find(c => c.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 h-[calc(100vh-12rem)] overflow-x-auto">
        {columns.map((column, index) => (
          <DroppableColumn
            key={column.id}
            column={column}
            stage={stages[index]}
            onCandidateClick={onCandidateClick}
            onMoveToNextStage={onMoveToNextStage}
          />
        ))}
      </div>

      <DragOverlay>
        {activeCandidate ? (
          <div className="rotate-3 opacity-90">
            <CandidateCard 
              candidate={activeCandidate} 
              onClick={() => {}} 
              isDragging
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};