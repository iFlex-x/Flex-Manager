import type { CSSProperties } from 'react'
import { Bot, Code2, Sparkles } from 'lucide-react'
import { toolColor } from '../core/derive'
import type { Tool } from '../core/types'

interface Props {
  tool: Tool
  size?: 'sm' | 'md' | 'lg'
}

export default function ToolIcon({ tool, size = 'md' }: Props) {
  const Icon = tool.category === 'developer' ? Code2 : tool.category === 'idle' ? Bot : Sparkles
  return (
    <span
      className={`tool-icon tool-icon-${size}`}
      style={{ '--tool-color': toolColor(tool) } as CSSProperties}
      aria-hidden="true"
    >
      <Icon />
    </span>
  )
}
