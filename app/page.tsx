import { ChatWindow } from '@/components/chat/ChatWindow'

export default function Home() {
  return (
    <main className='flex flex-col h-screen'>
      <header className='border-b bg-white px-6 py-3
                         flex items-center justify-between'>
        <h1 className='font-semibold text-gray-800'>
          AWS Cert Agent
        </h1>
        <div className='flex items-center gap-2'>
          <span className='text-xs px-2 py-1 bg-green-100
                           text-green-700 rounded-full font-medium'>
            Mastra + MCP
          </span>
          <span className='text-xs px-2 py-1 bg-blue-100
                           text-blue-700 rounded-full font-medium'>
            claude-sonnet-4-5
          </span>
        </div>
      </header>
      <ChatWindow />
    </main>
  )
}
