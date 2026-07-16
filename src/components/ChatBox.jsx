import React, { useState, useEffect, useRef } from 'react'
import assets from '../assets/assets'
import {
  getCurrentUser,
  getMessages,
  sendMessage,
  subscribeToMessages,
  uploadChatImage,
  supabase,
} from '../config/supabase.js'

const ChatBox = ({ selectedUser, onBack, onInfo }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [messages, setMessages]       = useState([])
  const [text, setText]               = useState('')
  const [loading, setLoading]         = useState(false)
  const [imgUploading, setImgUploading] = useState(false)
  const [peerIsTyping, setPeerIsTyping] = useState(false)

  const bottomRef    = useRef(null)
  const typingChannel = useRef(null)   // supabase broadcast channel for typing
  const stopTypingTimer = useRef(null) // debounce timer to detect typing stopped

  useEffect(() => {
    getCurrentUser().then(setCurrentUser)
  }, [])

  useEffect(() => {
    if (!currentUser || !selectedUser) return
    const fetchMessages = async () => {
      setLoading(true)
      const data = await getMessages(currentUser.id, selectedUser.id)
      setMessages(data || [])
      setLoading(false)
    }
    fetchMessages()

    // subscribe to new incoming messages in real time
    const unsubscribe = subscribeToMessages(
      currentUser.id,
      selectedUser.id,
      (newMsg) => {
        setMessages((prev) => [...prev, newMsg])
      }
    )

    return () => unsubscribe()  // cleanup when user changes or unmounts
  }, [currentUser, selectedUser])

  // ── typing indicator via Supabase Broadcast ─────
  useEffect(() => {
    if (!currentUser || !selectedUser) return

    // Deterministic channel name — same for both sides of the chat
    const [id1, id2] = [currentUser.id, selectedUser.id].sort()
    const ch = supabase
      .channel(`typing-${id1}-${id2}`)
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        // Only react to events from the OTHER user
        if (payload.userId !== currentUser.id) {
          setPeerIsTyping(payload.isTyping)
        }
      })
      .subscribe()

    typingChannel.current = ch

    return () => {
      supabase.removeChannel(ch)
      clearTimeout(stopTypingTimer.current)
    }
  }, [currentUser, selectedUser])

  // ── auto scroll to bottom on new message ───────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ── broadcast typing status ────────────────────
  const broadcastTyping = (isTyping) => {
    typingChannel.current?.send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId: currentUser.id, isTyping },
    })
  }

  // ── send text message ──────────────────────────
  const handleSend = async () => {
    if (!text.trim() || !currentUser || !selectedUser) return

    const content = text.trim()
    setText('')  // clear input immediately for snappy UX

    // stop typing indicator immediately on send
    clearTimeout(stopTypingTimer.current)
    broadcastTyping(false)

    await sendMessage(currentUser.id, selectedUser.id, content)
  }

  // ── send on Enter key ──────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // ── send image ─────────────────────────────────
  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file || !currentUser || !selectedUser) return

    setImgUploading(true)
    try {
      const imageUrl = await uploadChatImage(currentUser.id, file)
      // send message with image_url, no text content
      await sendMessage(currentUser.id, selectedUser.id, null, imageUrl)
    } catch (err) {
      console.error('Image upload failed:', err.message)
    } finally {
      setImgUploading(false)
      e.target.value = ''  // reset file input
    }
  }

  // ── no chat selected ───────────────────────────
  if (!selectedUser) {
    return (
      <div className='h-screen w-full flex flex-col items-center justify-center bg-gray-50 text-gray-400'>
        <img src={assets.help_icon} className='size-16 opacity-20 mb-4' alt="" />
        <p className='text-lg'>Select a contact to start chatting</p>
      </div>
    )
  }

  return (
    <div className='h-screen w-full flex flex-col'>

      {/* ── Header ──────────────────────────────── */}
      <div className='p-3 px-4 flex justify-between items-center bg-blue-100 shadow shrink-0'>
        <div className='flex items-center gap-3'>

          {/* Back arrow — mobile only */}
          <button
            onClick={onBack}
            className='md:hidden text-gray-600 mr-1 text-xl font-bold'
          >
            ←
          </button>

          <img
            className='size-10 rounded-full object-cover'
            src={selectedUser.avatar_url || assets.defaultProfile}
            alt=""
          />
          <div>
            <h1 className='font-medium text-sm md:text-base'>{selectedUser.username}</h1>
            <div className='flex items-center gap-1'>
              <img className='size-2' src={assets.green_dot} alt="" />
              <span className='text-xs text-gray-500'>Online</span>
            </div>
          </div>
        </div>

        <img onClick={onInfo} className='size-6 cursor-pointer' src={assets.help_icon} alt="" />
      </div>

      {/* ── Messages area ────────────────────────── */}
      <div className='flex-1 overflow-y-auto flex flex-col px-4 py-3 gap-3'>

        {loading && (
          <p className='text-center text-gray-400 text-sm mt-10'>Loading messages...</p>
        )}

        {!loading && messages.length === 0 && (
          <p className='text-center text-gray-400 text-sm mt-10'>
            No messages yet. Say hi! 👋
          </p>
        )}

        {messages.map((msg) => {
          const isSender = msg.sender_id === currentUser?.id

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 max-w-[75%] ${isSender ? 'self-end flex-row-reverse' : 'self-start'}`}
            >
              {/* Avatar */}
              <img
                className='size-8 rounded-full object-cover shrink-0'
                src={
                  isSender
                    ? (currentUser?.user_metadata?.avatar_url || assets.defaultProfile)
                    : (selectedUser.avatar_url || assets.profile_img)
                }
                alt=""
              />

              {/* Image message */}
              {msg.image_url ? (
                <img
                  src={msg.image_url}
                  className='size-32 md:size-40 object-cover rounded'
                  alt="sent image"
                />
              ) : (
                /* Text message */
                <p className={`px-4 py-2 rounded-2xl text-sm break-words ${
                  isSender
                    ? 'bg-blue-400 text-white rounded-br-sm'
                    : 'bg-gray-200 text-gray-800 rounded-bl-sm'
                }`}>
                  {msg.content}
                </p>
              )}
            </div>
          )
        })}

        {/* invisible div to scroll to */}
        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ────────────────────────────── */}
      <div className='relative bg-[#bbcbef] flex items-center gap-2 px-3 py-3 shadow-[0_-6px_12px_rgba(0,0,0,0.15)] shrink-0'>

        {/* Typing indicator */}
        {peerIsTyping && (
          <div className='absolute -top-8 left-4 flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-1.5 rounded-full shadow'>
            <span>{selectedUser.username} is typing</span>
            <span className='flex gap-0.5'>
              <span className='w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]'></span>
              <span className='w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]'></span>
              <span className='w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]'></span>
            </span>
          </div>
        )}

        <input
          className='flex-1 bg-white rounded-full px-4 py-2 border-none outline-none text-sm min-w-0'
          type="text"
          placeholder='Send a message'
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            // broadcast typing start
            broadcastTyping(true)
            // reset debounce — stop typing after 2s of inactivity
            clearTimeout(stopTypingTimer.current)
            stopTypingTimer.current = setTimeout(() => broadcastTyping(false), 2000)
          }}
          onKeyDown={handleKeyDown}
        />

        {/* Image upload */}
        <label className='cursor-pointer shrink-0'>
          {imgUploading
            ? <span className='text-xs text-gray-500'>...</span>
            : <img className='size-6' src={assets.gallery_icon} alt="" />
          }
          <input
            type="file"
            accept="image/*"
            className='hidden'
            onChange={handleImageUpload}
          />
        </label>

        {/* Send button */}
        <img
          onClick={handleSend}
          className='size-8 cursor-pointer shrink-0'
          src={assets.send_button}
          alt=""
        />
      </div>

    </div>
  )
}

export default ChatBox
