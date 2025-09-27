import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CandidateNote, TeamMember } from "@/types/candidate";
import { Plus, Send, AtSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NotesSectionProps {
  notes: CandidateNote[];
  onAddNote: (content: string, mentions: string[]) => void;
  teamMembers: TeamMember[];
}

export const NotesSection = ({ notes, onAddNote, teamMembers }: NotesSectionProps) => {
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [selectedMentions, setSelectedMentions] = useState<string[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const position = e.target.selectionStart;
    
    setNoteContent(value);
    setCursorPosition(position);

    // Check for @ mentions
    const beforeCursor = value.substring(0, position);
    const atMatch = beforeCursor.match(/@(\w*)$/);
    
    if (atMatch) {
      setMentionFilter(atMatch[1]);
      setShowMentions(true);
    } else {
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const handleMentionSelect = (member: TeamMember) => {
    const beforeCursor = noteContent.substring(0, cursorPosition);
    const afterCursor = noteContent.substring(cursorPosition);
    
    // Find the @ symbol position
    const atIndex = beforeCursor.lastIndexOf('@');
    const newContent = beforeCursor.substring(0, atIndex) + `@${member.name} ` + afterCursor;
    
    setNoteContent(newContent);
    setSelectedMentions(prev => [...prev, member.id]);
    setShowMentions(false);
    setMentionFilter("");
    
    // Focus back to textarea
    setTimeout(() => {
      textareaRef.current?.focus();
      const newPosition = atIndex + member.name.length + 2;
      textareaRef.current?.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const handleSubmitNote = () => {
    if (!noteContent.trim()) return;
    
    onAddNote(noteContent, selectedMentions);
    setNoteContent("");
    setSelectedMentions([]);
    setIsAddingNote(false);
    
    toast({
      title: "Note Added",
      description: "Your note has been added successfully.",
    });
  };

  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg">
          Notes ({notes.length})
          {!isAddingNote && (
            <Button
              onClick={() => setIsAddingNote(true)}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Note
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Add Note Form */}
        {isAddingNote && (
          <div className="space-y-3 p-4 border rounded-lg bg-muted/20">
            <div className="relative">
              <Textarea
                ref={textareaRef}
                placeholder="Add a note... Use @name to mention team members"
                value={noteContent}
                onChange={handleTextareaChange}
                className="min-h-[100px] resize-none"
              />
              
              {/* Mentions Dropdown */}
              {showMentions && filteredMembers.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                  {filteredMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handleMentionSelect(member)}
                      className="w-full flex items-center gap-2 p-2 hover:bg-muted text-left"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback className="text-xs">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-sm font-medium">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Selected Mentions */}
            {selectedMentions.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <AtSign className="h-4 w-4 text-muted-foreground" />
                {selectedMentions.map((memberId) => {
                  const member = teamMembers.find(m => m.id === memberId);
                  return member ? (
                    <Badge key={memberId} variant="secondary">
                      {member.name}
                    </Badge>
                  ) : null;
                })}
              </div>
            )}
            
            <div className="flex gap-2">
              <Button onClick={handleSubmitNote} size="sm">
                <Send className="h-4 w-4 mr-2" />
                Add Note
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddingNote(false);
                  setNoteContent("");
                  setSelectedMentions([]);
                }}
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Notes List */}
        <div className="space-y-4">
          {notes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No notes yet. Add the first note to start tracking conversations.
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-sm">{note.author}</div>
                  <div className="text-xs text-muted-foreground">{note.createdAt}</div>
                </div>
                
                <div className="text-sm whitespace-pre-wrap">{note.content}</div>
                
                {note.mentions.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <AtSign className="h-3 w-3 text-muted-foreground" />
                    {note.mentions.map((memberId) => {
                      const member = teamMembers.find(m => m.id === memberId);
                      return member ? (
                        <Badge key={memberId} variant="outline" className="text-xs">
                          {member.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};