import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AssessmentSection, Question, QuestionType, SingleChoiceQuestion, MultiChoiceQuestion, ShortTextQuestion, LongTextQuestion, NumericQuestion, FileUploadQuestion } from "@/types/assessment";
import { QuestionBuilder } from "./QuestionBuilder";
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronRight,
  GripVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface SectionBuilderProps {
  section: AssessmentSection;
  sectionIndex: number;
  onUpdate: (updates: Partial<AssessmentSection>) => void;
  onDelete: () => void;
  canDelete: boolean;
  allQuestions: Question[];
}

export const SectionBuilder = ({ 
  section, 
  sectionIndex, 
  onUpdate, 
  onDelete, 
  canDelete,
  allQuestions 
}: SectionBuilderProps) => {
  const [isOpen, setIsOpen] = useState(true);

  const handleTitleChange = (title: string) => {
    onUpdate({ title });
  };

  const handleDescriptionChange = (description: string) => {
    onUpdate({ description });
  };

  const handleAddQuestion = (type: QuestionType) => {
    const baseQuestion = {
      id: crypto.randomUUID(),
      title: `New ${type.replace('-', ' ')} question`,
      required: false,
      order: section.questions.length,
    };

    let newQuestion: Question;
    
    switch (type) {
      case 'single-choice':
        newQuestion = { ...baseQuestion, type: 'single-choice', options: ['Option 1', 'Option 2'] } as SingleChoiceQuestion;
        break;
      case 'multi-choice':
        newQuestion = { ...baseQuestion, type: 'multi-choice', options: ['Option 1', 'Option 2'] } as MultiChoiceQuestion;
        break;
      case 'short-text':
        newQuestion = { ...baseQuestion, type: 'short-text', maxLength: 255 } as ShortTextQuestion;
        break;
      case 'long-text':
        newQuestion = { ...baseQuestion, type: 'long-text', maxLength: 2000 } as LongTextQuestion;
        break;
      case 'numeric':
        newQuestion = { ...baseQuestion, type: 'numeric', min: 0, max: 100 } as NumericQuestion;
        break;
      case 'file-upload':
        newQuestion = { ...baseQuestion, type: 'file-upload', maxSize: 10 } as FileUploadQuestion;
        break;
      default:
        throw new Error(`Unsupported question type: ${type}`);
    }

    onUpdate({
      questions: [...section.questions, newQuestion]
    });
  };

  const handleUpdateQuestion = (questionId: string, updates: Partial<Question>) => {
    onUpdate({
      questions: section.questions.map(q =>
        q.id === questionId ? { ...q, ...updates } as Question : q
      )
    });
  };

  const handleDeleteQuestion = (questionId: string) => {
    onUpdate({
      questions: section.questions.filter(q => q.id !== questionId)
    });
  };

  const handleMoveQuestion = (questionId: string, direction: 'up' | 'down') => {
    const currentIndex = section.questions.findIndex(q => q.id === questionId);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === section.questions.length - 1)
    ) {
      return;
    }

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const newQuestions = [...section.questions];
    [newQuestions[currentIndex], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[currentIndex]];
    
    // Update order values
    newQuestions.forEach((q, index) => {
      q.order = index;
    });

    onUpdate({ questions: newQuestions });
  };

  const questionTypes: { type: QuestionType; label: string; icon: string }[] = [
    { type: 'single-choice', label: 'Single Choice', icon: '⚪' },
    { type: 'multi-choice', label: 'Multiple Choice', icon: '☑️' },
    { type: 'short-text', label: 'Short Text', icon: '📝' },
    { type: 'long-text', label: 'Long Text', icon: '📄' },
    { type: 'numeric', label: 'Number', icon: '🔢' },
    { type: 'file-upload', label: 'File Upload', icon: '📎' },
  ];

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                </div>
                <div>
                  <CardTitle className="text-lg">{section.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {section.questions.length} question{section.questions.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete();
                    }}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Section Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`section-title-${section.id}`}>Section Title</Label>
                <Input
                  id={`section-title-${section.id}`}
                  value={section.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter section title..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`section-desc-${section.id}`}>Description (Optional)</Label>
                <Textarea
                  id={`section-desc-${section.id}`}
                  value={section.description || ""}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  placeholder="Enter section description..."
                  rows={2}
                />
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Questions</h4>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Question
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {questionTypes.map((type) => (
                      <DropdownMenuItem
                        key={type.type}
                        onClick={() => handleAddQuestion(type.type)}
                      >
                        <span className="mr-2">{type.icon}</span>
                        {type.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {section.questions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                  <p>No questions yet. Add your first question to get started.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {section.questions.map((question, index) => (
                    <QuestionBuilder
                      key={question.id}
                      question={question}
                      questionIndex={index}
                      onUpdate={(updates) => handleUpdateQuestion(question.id, updates)}
                      onDelete={() => handleDeleteQuestion(question.id)}
                      onMove={(direction) => handleMoveQuestion(question.id, direction)}
                      canMoveUp={index > 0}
                      canMoveDown={index < section.questions.length - 1}
                      allQuestions={allQuestions}
                    />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};