import React from 'react'
import assets from '../assets/assets'

const RightSide = () => {
  return (
   <div className="w-80 h-screen bg-[#001030] px-6 text-white" > 
   <div className='flex flex-col items-center gap-6 pt-12 ' >
        <img className='size-40 rounded-full' src={assets.friend2} alt="" />
        <div className='flex items-center gap-2 justify-between'> <h1 className='text-2xl'>friend1</h1><img src={assets.green_dot} alt="" /></div> 
        <p className='opacity-60 text-sm'>Lorem ipsum dolor sit amet.</p>
       </div>
    <hr className='mt-6 opacity-50'/>   
   <div className=' flex-col'>
         <h1 className='mb-5'>Media</h1>
         <div className='flex gap-6 flex-wrap max-h-65  overflow-y-auto '>
          <img className='size-30 rounded object-cover shrink-0' src={assets.pic1} alt="" />
          <img className='size-30 rounded object-cover shrink-0' src={assets.pic2} alt="" />
          <img className='size-30 rounded object-cover shrink-0' src={assets.pic3} alt="" />
          <img className='size-30 rounded object-cover shrink-0' src={assets.pic4} alt="" />
          
          </div>
          <button className='w-full bg-blue-600 px-2 py-2 mt-9 rounded-xl cursor-pointer text-xl '>Log out</button>
   </div>
   </div>
  )
}

export default RightSide
