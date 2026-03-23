'use client'
import { useRef } from 'react'

interface Props {
  input:        string
  setInput:     (v: string) => void
  handleSubmit: (e: React.FormEvent) => void
  isLoading:    boolean
}

export function ChatInput(
  { input, setInput, handleSubmit, isLoading }: Props
) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }

  return (
    <form onSubmit={handleSubmit}
          className='border-t bg-white p-4 flex gap-2 items-end'>
      <textarea
        ref={ref}
        rows={1}
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={isLoading}
        placeholder='Ask about AWS certifications or weather...'
        className='flex-1 resize-none border rounded-xl px-4 py-2
                   text-sm focus:outline-none focus:ring-2
                   focus:ring-blue-500 disabled:opacity-50'
      />
      <button type='submit' disabled={isLoading || !input.trim()}
              className='px-4 py-2 bg-blue-600 text-white rounded-xl
                         text-sm hover:bg-blue-700 disabled:opacity-50'>
        Send
      </button>
    </form>
  )
}
