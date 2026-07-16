import React, { useState } from 'react'
import LeftSide from '../../components/LeftSide'
import ChatBox from '../../components/ChatBox'
import RightSide from '../../components/RightSide'

const Chat = () => {
  const [activePanel, setActivePanel] = useState('left')
  const [selectedUser, setSelectedUser] = useState(null)

  const handleSelectChat = (user) => {
    setSelectedUser(user)      
    setActivePanel('chat')      
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">

      <div className={`
        h-screen w-full md:w-[280px] md:block shrink-0
        ${activePanel === 'left' ? 'block' : 'hidden'}
      `}>
        <LeftSide onSelectChat={handleSelectChat} selectedUser={selectedUser} />
      </div>
      <div className={`
        h-screen flex-1 md:block
        ${activePanel === 'chat' ? 'block' : 'hidden'}
      `}>
        <ChatBox
          selectedUser={selectedUser}
          onBack={() => setActivePanel('left')}
          onInfo={() => setActivePanel('right')}
        />
      </div>
      <div className={`
        h-screen w-full md:w-[280px] md:block shrink-0
        ${activePanel === 'right' ? 'block' : 'hidden'}
      `}>
        <RightSide
          selectedUser={selectedUser}
          onBack={() => setActivePanel('chat')}
        />
      </div>

    </div>
  )
}

export default Chat