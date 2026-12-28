import { Code2, Film, GraduationCap, Image as ImageIcon, MessageSquare, Music } from 'lucide-react';
import { CategoryMeta } from '../types';

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: CategoryMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'MessageSquare':
      return <MessageSquare className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Film':
      return <Film className={className} />;
    case 'Image':
      return <ImageIcon className={className} />;
    case 'Music':
      return <Music className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
  }
}
