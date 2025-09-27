import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Assessment } from "@/types/assessment";
import { Settings } from "lucide-react";

interface AssessmentSettingsProps {
  settings: Assessment['settings'];
  onUpdate: (settings: Assessment['settings']) => void;
}

export const AssessmentSettings = ({ settings, onUpdate }: AssessmentSettingsProps) => {
  const handleTimeLimitChange = (timeLimit: number | undefined) => {
    onUpdate({ ...settings, timeLimit });
  };

  const handleAllowRetakesChange = (allowRetakes: boolean) => {
    onUpdate({ ...settings, allowRetakes });
  };

  const handleRandomizeOrderChange = (randomizeOrder: boolean) => {
    onUpdate({ ...settings, randomizeOrder });
  };

  const handleShowProgressBarChange = (showProgressBar: boolean) => {
    onUpdate({ ...settings, showProgressBar });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-5 w-5" />
        <h2 className="text-xl font-semibold">Assessment Settings</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Time Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Time Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="time-limit">Time Limit (minutes)</Label>
              <Input
                id="time-limit"
                type="number"
                min="1"
                max="480"
                value={settings.timeLimit || ""}
                onChange={(e) => handleTimeLimitChange(e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="No time limit"
              />
              <p className="text-xs text-muted-foreground">
                Leave empty for no time limit. Maximum 8 hours (480 minutes).
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Behavior Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Behavior Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="allow-retakes">Allow Retakes</Label>
                <p className="text-xs text-muted-foreground">
                  Let candidates retake the assessment if they fail
                </p>
              </div>
              <Switch
                id="allow-retakes"
                checked={settings.allowRetakes}
                onCheckedChange={handleAllowRetakesChange}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="randomize-order">Randomize Question Order</Label>
                <p className="text-xs text-muted-foreground">
                  Show questions in random order for each candidate
                </p>
              </div>
              <Switch
                id="randomize-order"
                checked={settings.randomizeOrder}
                onCheckedChange={handleRandomizeOrderChange}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="show-progress">Show Progress Bar</Label>
                <p className="text-xs text-muted-foreground">
                  Display progress indicator to candidates
                </p>
              </div>
              <Switch
                id="show-progress"
                checked={settings.showProgressBar}
                onCheckedChange={handleShowProgressBarChange}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <Label className="font-medium">Auto-Save</Label>
              <p className="text-muted-foreground">Responses are automatically saved every 30 seconds</p>
            </div>
            <div>
              <Label className="font-medium">Browser Requirements</Label>
              <p className="text-muted-foreground">Modern browsers with JavaScript enabled required</p>
            </div>
            <div>
              <Label className="font-medium">Data Storage</Label>
              <p className="text-muted-foreground">All responses are stored locally and can be exported</p>
            </div>
            <div>
              <Label className="font-medium">Mobile Friendly</Label>
              <p className="text-muted-foreground">Assessment works on mobile devices and tablets</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};