'use client'
import ReactMarkdown from 'react-markdown'
import remarkGfm    from 'remark-gfm'
import type { UIMessage } from 'ai'

export function MessageBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === 'user'

  // Extract plain text from the parts array (TextUIPart has { type:'text', text:string })
  const content = message.parts
    .filter((p: any) => p.type === 'text')
    .map((p: any) => p.text as string)
    .join('')

  if (!content) return null

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm
        shadow-sm
        ${isUser
          ? 'bg-blue-600 text-white rounded-br-sm'
          : 'bg-white text-gray-800 rounded-bl-sm'}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content}
        </ReactMarkdown>
        <p className={`text-xs mt-1
          ${isUser ? 'text-blue-200' : 'text-gray-400'}`}>
          {new Date().toLocaleTimeString([], {
            hour: '2-digit', minute: '2-digit'
          })}
        </p>
      </div>
    </div>
  )
}
