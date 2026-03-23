'use client'
import { useChat }               from '@ai-sdk/react'
import { TextStreamChatTransport } from 'ai'
import { useEffect, useRef, useState } from 'react'
import { MessageBubble }         from './MessageBubble'
import { ChatInput }             from './ChatInput'
import { ToolIndicator }         from './ToolIndicator'

export function ChatWindow() {
  const bottomRef           = useRef<HTMLDivElement>(null)
  const [input, setInput]   = useState('')

  const { messages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({
      api:  '/api/chat',
      body: { userId: 'user-1' },
    }),
  })

  const isLoading = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || isLoading) return
    sendMessage({ text })
    setInput('')
  }

  const suggestions = [
    'What are the AWS AI Practitioner exam domains?',
    'Explain SageMaker vs Bedrock for the ML Engineer exam',
    'What is the weather in San Francisco?',
  ]

  return (
    <div className='flex flex-col h-screen bg-gray-50'>
      <div className='flex-1 overflow-y-auto p-4 space-y-4'>
        {messages.length === 0 && (
          <div className='flex flex-wrap gap-2 mt-8 justify-center'>
            {suggestions.map(s => (
              <button key={s}
                onClick={() => setInput(s)}
                className='px-4 py-2 bg-white border border-blue-200
                           rounded-full text-sm text-blue-700
                           hover:bg-blue-50 shadow-sm'>
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map(m => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {isLoading && (
          <ToolIndicator
            lastMessage={
              messages[messages.length - 1]?.parts
                .filter((p: any) => p.type === 'text')
                .map((p: any) => p.text as string)
                .join('') ?? ''
            }
          />
        )}
        <div ref={bottomRef} />
      </div>
      <ChatInput
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  )
}
