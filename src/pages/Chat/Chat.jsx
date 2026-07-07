import React from 'react'
import LeftSide from '../../components/LeftSide'
import ChatBox from '../../components/ChatBox'
import RightSide from '../../components/RightSide'

const Chat = () => {
  return (
<div className="grid place-items-center  grid-cols-[0.6fr_2fr_0.5fr] ">
  <LeftSide/>
  <ChatBox/>
  <RightSide/>
</div>
  )
}

export default Chat
 