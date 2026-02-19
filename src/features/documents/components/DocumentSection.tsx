import { Section, ROLE_COLORS } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronRight } from 'lucide-react';

export function DocumentSection({ section, isExpanded, onToggle }: { section: Section; isExpanded: boolean; onToggle: () => void }) {
  return (
    <Card>
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge className={ROLE_COLORS[section.role] ?? "bg-muted text-foreground border-border"}>{section.role}</Badge>
            <CardTitle className="text-lg">{section.content.title}</CardTitle>
          </div>
          {isExpanded ? (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent>
          <div className="prose prose-sm max-w-none">
            {section.content.items.map((item, idx) => (
              <div key={idx} className="whitespace-pre-wrap text-sm leading-relaxed py-1">
                {item.startsWith('- ') || item.startsWith('  ') || item.startsWith('#') ? (
                  <span className="text-muted-foreground">{item}</span>
                ) : (
                  item
                )}
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

