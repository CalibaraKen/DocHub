import { Section, ROLE_COLORS } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export function DiffView({ original, modified }: { original: Section[]; modified: Section[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="bg-red-50">
          <CardTitle className="text-base">Current Version</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-80">
            <div className="p-4 space-y-4">
              {original.map((section) => (
                <div key={section.role}>
                  <Badge className={ROLE_COLORS[section.role] ?? "bg-muted text-foreground border-border"}>{section.role}</Badge>
                  <div className="mt-2 text-sm whitespace-pre-wrap">
                    {section.content.items.slice(0, 10).map((item, i) => (
                      <div key={i} className="py-0.5">{item}</div>
                    ))}
                    {section.content.items.length > 10 && (
                      <div className="text-muted-foreground">... and {section.content.items.length - 10} more lines</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="bg-green-50">
          <CardTitle className="text-base">Proposed Changes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-80">
            <div className="p-4 space-y-4">
              {modified.map((section) => (
                <div key={section.role}>
                  <Badge className={ROLE_COLORS[section.role] ?? "bg-muted text-foreground border-border"}>{section.role}</Badge>
                  <div className="mt-2 text-sm whitespace-pre-wrap">
                    {section.content.items.slice(0, 10).map((item, i) => (
                      <div key={i} className="py-0.5">{item}</div>
                    ))}
                    {section.content.items.length > 10 && (
                      <div className="text-muted-foreground">... and {section.content.items.length - 10} more lines</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

