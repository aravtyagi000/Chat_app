import React, { useState, useEffect } from 'react'
import assets from '../assets/assets'
import { getMessages, logout, getCurrentUser, supabase } from '../config/supabase.js'
import { useNavigate } from 'react-router-dom'

const RightSide = ({ selectedUser, onBack }) => {
  const [mediaImages, setMediaImages] = useState([])  
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getCurrentUser().then(setCurrentUser)
  }, [])

  useEffect(() => {
    if (!currentUser || !selectedUser) return

    const fetchMedia = async () => {
      const msgs = await getMessages(currentUser.id, selectedUser.id)
      const images = msgs
        .filter(m => m.image_url)
        .map(m => m.image_url)
      setMediaImages(images)
    }

    fetchMedia()
  }, [currentUser, selectedUser])

  useEffect(() => {
    if (!currentUser || !selectedUser) return

    const channel = supabase
      .channel(`rightside-media-${currentUser.id}-${selectedUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const msg = payload.new
          if (!msg.image_url) return

          const isRelevant =
            (msg.sender_id === currentUser.id && msg.receiver_id === selectedUser.id) ||
            (msg.sender_id === selectedUser.id && msg.receiver_id === currentUser.id)

          if (isRelevant) {
            setMediaImages((prev) => [...prev, msg.image_url])
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [currentUser, selectedUser])
  const handleLogout = async () => {
    await logout()
    navigate('/')
  }
  if (!selectedUser) {
    return (
      <div className="w-full h-screen bg-[#001030] px-6 text-white flex flex-col items-center justify-center">
        <p className='text-gray-400 text-sm'>Select a contact to view info</p>
      </div>
    )
  }

  return (
    <div className="w-full h-screen bg-[#001030] px-6 text-white flex flex-col">

      <button
        onClick={onBack}
        className='md:hidden self-start mt-5 text-white text-xl font-bold'
      >
        ← Back
      </button>

      <div className='flex flex-col items-center gap-4 pt-8'>
        <img
          className='size-32 md:size-40 rounded-full object-cover border-4 border-white/10'
          src={selectedUser.avatar_url || assets.defaultProfile}
          alt=""
        />
        <div className='flex items-center gap-2'>
          <h1 className='text-2xl font-semibold'>{selectedUser.username}</h1>
          <img src={assets.green_dot} alt="" />
        </div>
        <p className='opacity-60 text-sm text-center px-2'>
          {selectedUser.bio || 'No bio yet'}
        </p>
      </div>

      <hr className='mt-6 opacity-30' />

      <div className='flex flex-col flex-1 overflow-hidden mt-4'>
        <h1 className='mb-4 font-medium'>
          Media
          {mediaImages.length > 0 && (
            <span className='text-sm opacity-50 ml-2'>({mediaImages.length})</span>
          )}
        </h1>

        {mediaImages.length === 0 ? (
          <p className='text-gray-400 text-sm'>No media shared yet</p>
        ) : (
          <div className='flex gap-3 flex-wrap overflow-y-auto flex-1'>
            {mediaImages.map((url, index) => (
              <img
                key={index}
                src={url}
                className='size-24 md:size-28 rounded-lg object-cover shrink-0 cursor-pointer hover:opacity-80 transition'
                alt={`shared media ${index + 1}`}
                onClick={() => window.open(url, '_blank')} 
              />
            ))}
          </div>
        )}
      </div>

      <button
        onClick={handleLogout}
        className='w-full bg-blue-600 px-2 py-3 my-6 rounded-xl cursor-pointer text-lg hover:bg-blue-700 transition'
      >
        Log out
      </button>

    </div>
  )
}

export default RightSide
