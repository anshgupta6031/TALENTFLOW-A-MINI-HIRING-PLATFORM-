import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KanbanColumn, CandidateStage } from "@/types/candidate";
import { CandidateCard } from "./CandidateCard";

interface DroppableColumnProps {
  column: KanbanColumn;
  stage: { id: CandidateStage; title: string; color: string };
  onCandidateClick: (candidateId: string) => void;
  onMoveToNextStage?: (candidateId: string) => void;
}

export const DroppableColumn = ({ column, stage, onCandidateClick, onMoveToNextStage }: DroppableColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <Card className={`flex flex-col h-full ${isOver ? 'ring-2 ring-primary bg-primary/5' : ''}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <span>{stage.title}</span>
          <Badge variant="secondary" className="text-xs">
            {column.candidates.length}
          </Badge>
        </CardTitle>
        <div className={`h-1 rounded-full ${stage.color}`} />
      </CardHeader>
      
      <CardContent className="flex-1 overflow-auto p-3">
        <div
          ref={setNodeRef}
          className="space-y-3 min-h-full"
        >
          <SortableContext
            items={column.candidates.map(c => c.id)}
            strategy={verticalListSortingStrategy}
          >
            {column.candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onClick={onCandidateClick}
                onMoveToNextStage={onMoveToNextStage}
              />
            ))}
          </SortableContext>
          
          {column.candidates.length === 0 && (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              Drop candidates here
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};