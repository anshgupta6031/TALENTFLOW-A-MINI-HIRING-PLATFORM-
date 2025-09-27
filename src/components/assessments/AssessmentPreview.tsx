import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Assessment, Question, QuestionResponse } from "@/types/assessment";
import { useToast } from "@/hooks/use-toast";
import { 
  ChevronLeft, 
  ChevronRight, 
  Upload,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";

interface AssessmentPreviewProps {
  assessment: Assessment;
  isTestMode?: boolean;
}

export const AssessmentPreview = ({ assessment, isTestMode = true }: AssessmentPreviewProps) => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, QuestionResponse>>({});
  const [startTime] = useState(new Date());
  const [timeElapsed, setTimeElapsed] = useState(0);
  const { toast } = useToast();

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  const currentSection = assessment.sections[currentSectionIndex];
  const allQuestions = assessment.sections.flatMap(s => s.questions);
  
  // Calculate progress
  const totalQuestions = allQuestions.length;
  const answeredQuestions = Object.keys(responses).length;
  const progressPercentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  // Get visible questions based on conditional logic
  const getVisibleQuestions = (questions: Question[]) => {
    return questions.filter(question => {
      if (!question.conditional) return true;
      
      const dependentResponse = responses[question.conditional.dependsOn];
      if (!dependentResponse || dependentResponse.skipped) return false;
      
      const showWhen = Array.isArray(question.conditional.showWhen) 
        ? question.conditional.showWhen 
        : [question.conditional.showWhen];
        
      return showWhen.includes(String(dependentResponse.answer));
    });
  };

  const visibleQuestions = getVisibleQuestions(currentSection.questions);

  const handleResponseChange = (questionId: string, answer: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        questionId,
        answer,
        skipped: false
      }
    }));
  };

  const handleSkipQuestion = (questionId: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        questionId,
        answer: null,
        skipped: true
      }
    }));
  };

  const isQuestionAnswered = (questionId: string) => {
    const response = responses[questionId];
    return response && !response.skipped && response.answer !== null && response.answer !== "";
  };

  const canProceedToNext = () => {
    const requiredQuestions = visibleQuestions.filter(q => q.required);
    return requiredQuestions.every(q => isQuestionAnswered(q.id));
  };

  const handleNext = () => {
    if (currentSectionIndex < assessment.sections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (isTestMode) {
      toast({
        title: "Assessment Preview Complete",
        description: `You answered ${answeredQuestions} out of ${totalQuestions} questions in ${Math.floor(timeElapsed / 60)}:${(timeElapsed % 60).toString().padStart(2, '0')}.`,
      });
    } else {
      // Save responses to localStorage
      const assessmentResponse = {
        id: crypto.randomUUID(),
        assessmentId: assessment.id,
        responses: Object.values(responses),
        startedAt: startTime.toISOString(),
        completedAt: new Date().toISOString(),
        status: 'completed' as const
      };
      
      localStorage.setItem(`assessment_response_${assessmentResponse.id}`, JSON.stringify(assessmentResponse));
      
      toast({
        title: "Assessment Submitted",
        description: "Your responses have been saved successfully.",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderQuestion = (question: Question) => {
    const response = responses[question.id];
    const isAnswered = isQuestionAnswered(question.id);

    const renderQuestionInput = () => {
      switch (question.type) {
        case 'single-choice':
          return (
            <RadioGroup
              value={String(response?.answer || "")}
              onValueChange={(value) => handleResponseChange(question.id, value)}
            >
              {question.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`${question.id}-${index}`} />
                  <Label htmlFor={`${question.id}-${index}`}>{option}</Label>
                </div>
              ))}
            </RadioGroup>
          );

        case 'multi-choice':
          const selectedOptions = Array.isArray(response?.answer) ? response.answer : [];
          return (
            <div className="space-y-2">
              {question.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${question.id}-${index}`}
                    checked={selectedOptions.includes(option)}
                    onCheckedChange={(checked) => {
                      let newSelected = [...selectedOptions];
                      if (checked) {
                        if (!question.maxSelections || newSelected.length < question.maxSelections) {
                          newSelected.push(option);
                        }
                      } else {
                        newSelected = newSelected.filter(o => o !== option);
                      }
                      handleResponseChange(question.id, newSelected);
                    }}
                  />
                  <Label htmlFor={`${question.id}-${index}`}>{option}</Label>
                </div>
              ))}
              {question.maxSelections && (
                <p className="text-xs text-muted-foreground">
                  Select up to {question.maxSelections} option{question.maxSelections !== 1 ? 's' : ''}
                </p>
              )}
            </div>
          );

        case 'short-text':
          return (
            <Input
              value={String(response?.answer || "")}
              onChange={(e) => handleResponseChange(question.id, e.target.value)}
              placeholder={question.placeholder || "Enter your answer..."}
              maxLength={question.maxLength}
            />
          );

        case 'long-text':
          return (
            <div className="space-y-2">
              <Textarea
                value={String(response?.answer || "")}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                placeholder={question.placeholder || "Enter your detailed response..."}
                rows={4}
                maxLength={question.maxLength}
              />
              {question.maxLength && (
                <p className="text-xs text-muted-foreground text-right">
                  {String(response?.answer || "").length} / {question.maxLength} characters
                </p>
              )}
            </div>
          );

        case 'numeric':
          return (
            <Input
              type="number"
              value={String(response?.answer || "")}
              onChange={(e) => handleResponseChange(question.id, parseFloat(e.target.value) || "")}
              min={question.min}
              max={question.max}
              step={question.step}
              placeholder="Enter a number..."
            />
          );

        case 'file-upload':
          return (
            <div className="space-y-2">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  {isTestMode ? "File upload is disabled in preview mode" : "Click or drag files to upload"}
                </p>
                <Button variant="outline" size="sm" disabled={isTestMode}>
                  Choose File
                </Button>
              </div>
              {question.allowedTypes && (
                <p className="text-xs text-muted-foreground">
                  Allowed types: {question.allowedTypes.join(', ')}
                </p>
              )}
              {question.maxSize && (
                <p className="text-xs text-muted-foreground">
                  Maximum size: {question.maxSize}MB
                </p>
              )}
            </div>
          );

        default:
          return <p className="text-muted-foreground">Unsupported question type</p>;
      }
    };

    return (
      <Card key={question.id} className={`${isAnswered ? 'border-success' : question.required ? 'border-warning' : ''}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Label className="text-base font-medium">
                    {question.title}
                    {question.required && <span className="text-destructive ml-1">*</span>}
                  </Label>
                  {isAnswered && <CheckCircle className="h-4 w-4 text-success" />}
                </div>
                {question.description && (
                  <p className="text-sm text-muted-foreground">{question.description}</p>
                )}
              </div>
            </div>
            
            {renderQuestionInput()}

            {!question.required && (
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSkipQuestion(question.id)}
                  className="text-muted-foreground"
                >
                  Skip this question
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (visibleQuestions.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-warning" />
          <h3 className="text-lg font-semibold mb-2">No Questions Available</h3>
          <p className="text-muted-foreground">
            This section has no visible questions. This may be due to conditional logic.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        {isTestMode && (
          <Badge variant="outline" className="w-fit">
            Preview Mode
          </Badge>
        )}
        
        <div>
          <h1 className="text-2xl font-bold">{assessment.title}</h1>
          {assessment.description && (
            <p className="text-muted-foreground mt-2">{assessment.description}</p>
          )}
        </div>

        {/* Progress and Timer */}
        <div className="flex items-center justify-between">
          <div className="space-y-2 flex-1 mr-8">
            {assessment.settings.showProgressBar && (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span>{answeredQuestions} of {totalQuestions} questions</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Time: {formatTime(timeElapsed)}</span>
            </div>
            {assessment.settings.timeLimit && (
              <span>/ {assessment.settings.timeLimit} min</span>
            )}
          </div>
        </div>
      </div>

      {/* Section Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{currentSection.title}</CardTitle>
              {currentSection.description && (
                <p className="text-sm text-muted-foreground mt-1">{currentSection.description}</p>
              )}
            </div>
            <Badge variant="outline">
              Section {currentSectionIndex + 1} of {assessment.sections.length}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        {visibleQuestions.map(renderQuestion)}
      </div>

      {/* Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentSectionIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            <div className="text-sm text-muted-foreground">
              {!canProceedToNext() && (
                <div className="flex items-center gap-2 text-warning">
                  <AlertTriangle className="h-4 w-4" />
                  Please answer all required questions
                </div>
              )}
            </div>

            <Button
              onClick={handleNext}
              disabled={!canProceedToNext()}
            >
              {currentSectionIndex === assessment.sections.length - 1 ? "Submit" : "Next"}
              {currentSectionIndex < assessment.sections.length - 1 && (
                <ChevronRight className="h-4 w-4 ml-2" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};