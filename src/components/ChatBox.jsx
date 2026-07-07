import React from 'react'
import assets from '../assets/assets'

const ChatBox = () => {
  return (
    <div className='h-screen w-full flex flex-col justify-between bg-cover bg-center'>

  
 <div className='p-3 px-5 flex justify-between items-center bg-blue-100 shadow'>
    <div className='flex items-center gap-3'>
      <img className='size-11 rounded-full object-cover' src={assets.friend2} alt="" />
      <div>
        <h1 className='font-medium'>Friend</h1>
        <div className='flex items-center gap-1'>
          <img className='size-2' src={assets.green_dot} alt="" />
          <span className='text-xs text-gray-500'>Online</span>
        </div>
      </div>
    </div>
    <img className='size-6 cursor-pointer' src={assets.help_icon} alt="" />
  </div>

  
  <div id='chatbox' className='flex-1 overflow-y-auto flex flex-col-reverse px-4 py-3 gap-3'>

    <div className='flex items-end gap-2 self-end max-w-[75%]' id='sender'>
        <p className='bg-blue-400 text-white px-4 py-2 rounded-2xl rounded-br-sm text-sm break-words'>
        hii this is senders message how are you
        </p>
        <img className='size-8 rounded-full object-cover shrink-0' src={assets.friend3} alt="" />
     
    </div>
    <div className='flex items-end gap-2 self-end max-w-[75%]' id='sender'>
        <img className='size-40 object-cover shrink-0 rounded' src={assets.pic3} alt="" />
        <img className='size-8 rounded-full object-cover shrink-0' src={assets.friend3} alt="" />
     
    </div>

    <div className='flex items-end gap-2 self-start max-w-[75%]' id='receiver'>
      <img className='size-8 rounded-full object-cover shrink-0' src={assets.friend2} alt="" />
      <p className='bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl rounded-bl-sm text-sm break-words'>
        hii this is recievers message how are you
      </p>
    </div>

  </div>

  <div
    id='typebox'
    className='bg-[#bbcbef] flex items-center gap-3 px-4 py-3 shadow-[0_-6px_12px_rgba(0,0,0,0.15)]'
  >
    <input
      className='flex-1 bg-white rounded-full px-4 py-2 border-none outline-none text-sm'
      type="text"
      placeholder='Send a message'
    />
    <img className='size-7 cursor-pointer' src={assets.gallery_icon} alt="" />
    <img className='size-9 cursor-pointer' src={assets.send_button} alt="" />
  </div>

</div>
  )
}

export default ChatBox
