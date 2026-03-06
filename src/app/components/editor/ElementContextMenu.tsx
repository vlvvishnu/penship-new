import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/app/components/ui/context-menu';
import { ElementType, ELEMENT_TYPE_LABELS } from '@/types/screenplay';
import { Type, Trash2 } from 'lucide-react';

interface ElementContextMenuProps {
  children: React.ReactNode;
  elementId: string;
  currentType: ElementType;
  onChangeType: (id: string, newType: ElementType) => void;
  onDelete: (id: string) => void;
}

const typeOptions: ElementType[] = [
  'scene-heading',
  'action',
  'character',
  'dialogue',
  'parenthetical',
  'transition',
  'description',
];

export function ElementContextMenu({
  children,
  elementId,
  currentType,
  onChangeType,
  onDelete,
}: ElementContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuSub>
          <ContextMenuSubTrigger className="gap-2">
            <Type className="w-4 h-4" />
            <span>Change to...</span>
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-40">
            {typeOptions.map((type) => (
              <ContextMenuItem
                key={type}
                onClick={() => onChangeType(elementId, type)}
                disabled={type === currentType}
                className={type === currentType ? 'bg-muted' : ''}
              >
                {type === 'scene-heading' ? 'Scene Heading' : ELEMENT_TYPE_LABELS[type]}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem 
          onClick={() => onDelete(elementId)}
          className="text-destructive focus:text-destructive gap-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete</span>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
