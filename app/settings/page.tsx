import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"

export default function SettingsPage() {
  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your platform preferences and defaults.</p>
      </div>

      <div className="space-y-6">
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader>
            <CardTitle className="text-lg">General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-sm font-medium">Theme</label>
                <p className="text-xs text-zinc-400">Select the default application theme.</p>
              </div>
              <select className="bg-zinc-900 border border-zinc-800 rounded-md p-2 text-sm text-white">
                <option>System Default</option>
                <option>Dark Mode</option>
                <option>Light Mode</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-sm font-medium">Default Analysis Mode</label>
                <p className="text-xs text-zinc-400">Set the default mode for new uploads.</p>
              </div>
              <select className="bg-zinc-900 border border-zinc-800 rounded-md p-2 text-sm text-white">
                <option>Deep Analysis</option>
                <option>Standard Analysis</option>
                <option>Quick Analysis</option>
              </select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader>
            <CardTitle className="text-lg">Verification & Testing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-sm font-medium">Test Case Generation</label>
                <p className="text-xs text-zinc-400">Default number of test cases to generate for code.</p>
              </div>
              <input type="number" defaultValue={10} className="bg-zinc-900 border border-zinc-800 rounded-md p-2 text-sm text-white w-24" />
            </div>
            <div className="grid grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-sm font-medium">Enable Adversarial Tests</label>
                <p className="text-xs text-zinc-400">Automatically test edge cases and boundary conditions.</p>
              </div>
              <input type="checkbox" defaultChecked className="rounded border-zinc-800 bg-zinc-900 text-white focus:ring-white h-4 w-4" />
            </div>
          </CardContent>
        </Card>
        
        <div className="flex justify-end gap-4 pt-4">
          <Button variant="ghost">Reset Defaults</Button>
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  )
}
