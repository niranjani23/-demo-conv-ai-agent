'use client'

export function ToolIndicator({ lastMessage }: { lastMessage: string }) {
  const lower = lastMessage.toLowerCase()
  const label =
    lower.match(/weather|temperature|forecast|rain|humid/)
      ? 'Getting live weather data...'
    : lower.match(/aws|exam|cert|bedrock|sagemaker|domain|practitioner/)
      ? 'Searching AWS certification docs...'
    : 'Thinking...'

  return (
    <div className='flex items-center gap-2 text-sm text-gray-500 pl-2'>
      <span className='flex gap-1'>
        {[0,1,2].map(i => (
          <span key={i}
                className='w-2 h-2 bg-blue-400 rounded-full animate-bounce'
                style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      {label}
    </div>
  )
}
