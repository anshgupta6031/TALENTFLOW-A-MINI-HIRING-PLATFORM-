import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Question } from "@/types/assessment";
import { 
  ChevronUp, 
  ChevronDown, 
  Trash2, 
  Plus, 
  Minus,
  GripVertical,
  Settings2,
  ChevronRight,
  ChevronDownIcon
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";

interface QuestionBuilderProps {
  question: Question;
  questionIndex: number;
  onUpdate: (updates: Partial<Question>) => void;
  onDelete: () => void;
  onMove: (direction: 'up' | 'down') => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  allQuestions: Question[];
}

export const QuestionBuilder = ({
  question,
  questionIndex,
  onUpdate,
  onDelete,
  onMove,
  canMoveUp,
  canMoveDown,
  allQuestions
}: QuestionBuilderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showConditional, setShowConditional] = useState(!!question.conditional);

  const handleTitleChange = (title: string) => {
    onUpdate({ title });
  };

  const handleDescriptionChange = (description: string) => {
    onUpdate({ description });
  };

  const handleRequiredChange = (required: boolean) => {
    onUpdate({ required });
  };

  const handleOptionsChange = (options: string[]) => {
    if (question.type === 'single-choice' || question.type === 'multi-choice') {
      onUpdate({ options } as any);
    }
  };

  const handleAddOption = () => {
    if (question.type === 'single-choice' || question.type === 'multi-choice') {
      const newOptions = [...question.options, `Option ${question.options.length + 1}`];
      handleOptionsChange(newOptions);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (question.type === 'single-choice' || question.type === 'multi-choice') {
      const newOptions = question.options.filter((_, i) => i !== index);
      if (newOptions.length >= 2) {
        handleOptionsChange(newOptions);
      }
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    if (question.type === 'single-choice' || question.type === 'multi-choice') {
      const newOptions = [...question.options];
      newOptions[index] = value;
      handleOptionsChange(newOptions);
    }
  };

  const handleConditionalChange = (field: string, value: any) => {
    if (showConditional) {
      onUpdate({
        conditional: {
          ...question.conditional,
          [field]: value
        }
      });
    } else {
      onUpdate({ conditional: undefined });
    }
  };

  const getQuestionTypeIcon = (type: string) => {
    const icons = {
      'single-choice': '⚪',
      'multi-choice': '☑️',
      'short-text': '📝',
      'long-text': '📄',
      'numeric': '🔢',
      'file-upload': '📎'
    };
    return icons[type as keyof typeof icons] || '❓';
  };

  const availableQuestions = allQuestions.filter(q => q.id !== question.id);

  return (
    <Card className="border-l-4 border-l-primary/20">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {isOpen ? (
                    <ChevronDownIcon className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                </div>
                <Badge variant="outline" className="text-xs shrink-0">
                  {getQuestionTypeIcon(question.type)} {question.type.replace('-', ' ')}
                </Badge>
                <div className="min-w-0">
                  <CardTitle className="text-sm truncate">{question.title}</CardTitle>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Q{questionIndex + 1}</span>
                    {question.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                    {question.conditional && <Badge variant="secondary" className="text-xs">Conditional</Badge>}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMove('up');
                  }}
                  disabled={!canMoveUp}
                  className="h-8 w-8 p-0"
                >
                  <ChevronUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMove('down');
                  }}
                  disabled={!canMoveDown}
                  className="h-8 w-8 p-0"
                >
                  <ChevronDown className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4 pt-0">
            {/* Basic Question Details */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`question-title-${question.id}`}>Question Title</Label>
                <Input
                  id={`question-title-${question.id}`}
                  value={question.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter your question..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor={`question-desc-${question.id}`}>Description (Optional)</Label>
                <Textarea
                  id={`question-desc-${question.id}`}
                  value={question.description || ""}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  placeholder="Add additional context or instructions..."
                  rows={2}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id={`question-required-${question.id}`}
                  checked={question.required}
                  onCheckedChange={handleRequiredChange}
                />
                <Label htmlFor={`question-required-${question.id}`}>Required question</Label>
              </div>
            </div>

            <Separator />

            {/* Question Type Specific Settings */}
            {(question.type === 'single-choice' || question.type === 'multi-choice') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Options</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddOption}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Option
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {question.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground w-8">
                        {index + 1}.
                      </span>
                      <Input
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Option ${index + 1}`}
                      />
                      {question.options.length > 2 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveOption(index)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {question.type === 'multi-choice' && (
                  <div className="space-y-2">
                    <Label htmlFor={`max-selections-${question.id}`}>Maximum Selections (Optional)</Label>
                    <Input
                      id={`max-selections-${question.id}`}
                      type="number"
                      min="1"
                      max={question.options.length}
                      value={question.maxSelections || ""}
                      onChange={(e) => onUpdate({ maxSelections: e.target.value ? parseInt(e.target.value) : undefined } as any)}
                      placeholder="Leave empty for no limit"
                    />
                  </div>
                )}
              </div>
            )}

            {(question.type === 'short-text' || question.type === 'long-text') && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`max-length-${question.id}`}>Maximum Length</Label>
                    <Input
                      id={`max-length-${question.id}`}
                      type="number"
                      min="1"
                      value={question.maxLength || ""}
                      onChange={(e) => onUpdate({ maxLength: e.target.value ? parseInt(e.target.value) : undefined } as any)}
                      placeholder={question.type === 'short-text' ? "255" : "2000"}
                    />
                  </div>
                  {question.type === 'long-text' && (
                    <div className="space-y-2">
                      <Label htmlFor={`min-length-${question.id}`}>Minimum Length</Label>
                      <Input
                        id={`min-length-${question.id}`}
                        type="number"
                        min="0"
                        value={(question as any).minLength || ""}
                        onChange={(e) => onUpdate({ minLength: e.target.value ? parseInt(e.target.value) : undefined } as any)}
                        placeholder="0"
                      />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`placeholder-${question.id}`}>Placeholder Text</Label>
                  <Input
                    id={`placeholder-${question.id}`}
                    value={question.placeholder || ""}
                    onChange={(e) => onUpdate({ placeholder: e.target.value || undefined } as any)}
                    placeholder="Enter placeholder text..."
                  />
                </div>
              </div>
            )}

            {question.type === 'numeric' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`min-value-${question.id}`}>Minimum Value</Label>
                    <Input
                      id={`min-value-${question.id}`}
                      type="number"
                      value={question.min ?? ""}
                      onChange={(e) => onUpdate({ min: e.target.value ? parseFloat(e.target.value) : undefined } as any)}
                      placeholder="No limit"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`max-value-${question.id}`}>Maximum Value</Label>
                    <Input
                      id={`max-value-${question.id}`}
                      type="number"
                      value={question.max ?? ""}
                      onChange={(e) => onUpdate({ max: e.target.value ? parseFloat(e.target.value) : undefined } as any)}
                      placeholder="No limit"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`step-${question.id}`}>Step</Label>
                    <Input
                      id={`step-${question.id}`}
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={question.step ?? ""}
                      onChange={(e) => onUpdate({ step: e.target.value ? parseFloat(e.target.value) : undefined } as any)}
                      placeholder="1"
                    />
                  </div>
                </div>
              </div>
            )}

            {question.type === 'file-upload' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`max-size-${question.id}`}>Maximum File Size (MB)</Label>
                    <Input
                      id={`max-size-${question.id}`}
                      type="number"
                      min="1"
                      max="20"
                      value={question.maxSize || ""}
                      onChange={(e) => onUpdate({ maxSize: e.target.value ? parseInt(e.target.value) : undefined } as any)}
                      placeholder="10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`allowed-types-${question.id}`}>Allowed File Types</Label>
                    <Input
                      id={`allowed-types-${question.id}`}
                      value={question.allowedTypes?.join(', ') || ""}
                      onChange={(e) => onUpdate({ 
                        allowedTypes: e.target.value ? e.target.value.split(',').map(t => t.trim()) : undefined 
                      } as any)}
                      placeholder="pdf, doc, docx, jpg, png"
                    />
                  </div>
                </div>
              </div>
            )}

            <Separator />

            {/* Conditional Logic */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id={`conditional-${question.id}`}
                  checked={showConditional}
                  onCheckedChange={(checked) => {
                    setShowConditional(checked);
                    if (!checked) {
                      onUpdate({ conditional: undefined });
                    }
                  }}
                />
                <Label htmlFor={`conditional-${question.id}`}>Conditional question</Label>
              </div>

              {showConditional && (
                <div className="space-y-4 p-4 bg-muted/20 rounded-lg">
                  <div className="space-y-2">
                    <Label>Show this question only when:</Label>
                    <Select
                      value={question.conditional?.dependsOn || ""}
                      onValueChange={(value) => handleConditionalChange('dependsOn', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a question..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableQuestions.map((q) => (
                          <SelectItem key={q.id} value={q.id}>
                            {q.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {question.conditional?.dependsOn && (
                    <div className="space-y-2">
                      <Label>Equals:</Label>
                      <Input
                        value={Array.isArray(question.conditional.showWhen) 
                          ? question.conditional.showWhen.join(', ') 
                          : question.conditional.showWhen || ""
                        }
                        onChange={(e) => handleConditionalChange('showWhen', e.target.value)}
                        placeholder="Enter answer value(s), separated by commas"
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter the exact answer value(s) that should trigger this question to show.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};