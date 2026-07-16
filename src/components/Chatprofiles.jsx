import React from 'react'
import assets from '../assets/assets'

const Chatprofiles = ({ user, lastMessage, onClick }) => {
  const getPreview = () => {
    if (!lastMessage) return 'No messages yet'
    if (lastMessage.image_url) return '📷 Photo'
    if (lastMessage.content) return lastMessage.content
    return 'No messages yet'
  }

  const getTime = () => {
    if (!lastMessage?.created_at) return ''
    const date = new Date(lastMessage.created_at)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div
      onClick={onClick}
      className='mt-5 gap-4 flex justify-start cursor-pointer hover:bg-white/10 rounded-lg px-2 py-1 transition'
    >
      <img
        src={user?.avatar_url || assets.defaultProfile}
        className='size-11 rounded-full object-cover shrink-0'
        alt=""
      />

      <div className='w-full min-w-0'>
        <div className='flex justify-between items-center'>
          <h1 className='truncate font-medium'>{user?.username || 'Unknown'}</h1>
          <span className='text-xs opacity-55 shrink-0 ml-2'>{getTime()}</span>
        </div>
        <div className='flex justify-between items-center'>
          <h3 className='text-sm opacity-60 truncate'>{getPreview()}</h3>
          <img src={assets.green_dot} alt="" className='shrink-0 ml-2' />
        </div>
      </div>

    </div>
  )
}

export default Chatprofiles
