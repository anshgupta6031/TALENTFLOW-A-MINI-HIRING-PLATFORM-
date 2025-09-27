import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Assessment, AssessmentSection, Question } from "@/types/assessment";
import { SectionBuilder } from "./SectionBuilder";
import { AssessmentPreview } from "./AssessmentPreview";
import { AssessmentSettings } from "./AssessmentSettings";
import { 
  Plus, 
  Save, 
  Eye, 
  Settings, 
  ArrowLeft,
  Play,
  Trash2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AssessmentBuilderProps {
  assessment?: Assessment;
  onSave: (assessment: Assessment) => void;
  onCancel: () => void;
}

export const AssessmentBuilder = ({ assessment, onSave, onCancel }: AssessmentBuilderProps) => {
  const [currentAssessment, setCurrentAssessment] = useState<Assessment>(() => 
    assessment || {
      id: crypto.randomUUID(),
      title: "New Assessment",
      description: "",
      sections: [{
        id: crypto.randomUUID(),
        title: "Section 1",
        description: "",
        questions: [],
        order: 0
      }],
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      settings: {
        allowRetakes: false,
        randomizeOrder: false,
        showProgressBar: true
      }
    }
  );

  const [activeTab, setActiveTab] = useState("builder");
  const { toast } = useToast();

  // Auto-save to localStorage
  useEffect(() => {
    const saveTimer = setTimeout(() => {
      localStorage.setItem(`assessment_draft_${currentAssessment.id}`, JSON.stringify(currentAssessment));
    }, 1000);

    return () => clearTimeout(saveTimer);
  }, [currentAssessment]);

  const handleSave = () => {
    try {
      const updatedAssessment = {
        ...currentAssessment,
        updatedAt: new Date().toISOString()
      };
      
      onSave(updatedAssessment);
      localStorage.removeItem(`assessment_draft_${currentAssessment.id}`);
      
      toast({
        title: "Assessment Saved",
        description: `"${updatedAssessment.title}" has been saved successfully.`,
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "There was an error saving the assessment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTitleChange = (title: string) => {
    setCurrentAssessment(prev => ({ ...prev, title }));
  };

  const handleDescriptionChange = (description: string) => {
    setCurrentAssessment(prev => ({ ...prev, description }));
  };

  const handleAddSection = () => {
    const newSection: AssessmentSection = {
      id: crypto.randomUUID(),
      title: `Section ${currentAssessment.sections.length + 1}`,
      description: "",
      questions: [],
      order: currentAssessment.sections.length
    };

    setCurrentAssessment(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
  };

  const handleUpdateSection = (sectionId: string, updates: Partial<AssessmentSection>) => {
    setCurrentAssessment(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      )
    }));
  };

  const handleDeleteSection = (sectionId: string) => {
    if (currentAssessment.sections.length <= 1) {
      toast({
        title: "Cannot Delete",
        description: "An assessment must have at least one section.",
        variant: "destructive",
      });
      return;
    }

    setCurrentAssessment(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId)
    }));
  };

  const handleSettingsUpdate = (settings: Assessment['settings']) => {
    setCurrentAssessment(prev => ({ ...prev, settings }));
  };

  const totalQuestions = currentAssessment.sections.reduce(
    (total, section) => total + section.questions.length, 
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{currentAssessment.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{currentAssessment.sections.length} sections</span>
              <span>{totalQuestions} questions</span>
              <Badge variant={currentAssessment.status === 'active' ? 'default' : 'secondary'}>
                {currentAssessment.status}
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setActiveTab("preview")}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="builder">Builder</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Assessment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={currentAssessment.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter assessment title..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={currentAssessment.description || ""}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  placeholder="Enter assessment description..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Sections */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Sections</h2>
              <Button onClick={handleAddSection} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Section
              </Button>
            </div>

            {currentAssessment.sections.map((section, index) => (
              <SectionBuilder
                key={section.id}
                section={section}
                sectionIndex={index}
                onUpdate={(updates) => handleUpdateSection(section.id, updates)}
                onDelete={() => handleDeleteSection(section.id)}
                canDelete={currentAssessment.sections.length > 1}
                allQuestions={currentAssessment.sections.flatMap(s => s.questions)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="preview">
          <AssessmentPreview assessment={currentAssessment} />
        </TabsContent>

        <TabsContent value="settings">
          <AssessmentSettings
            settings={currentAssessment.settings}
            onUpdate={handleSettingsUpdate}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};