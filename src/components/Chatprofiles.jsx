import React from 'react'
import assets from '../assets/assets'

const Chatprofiles = () => {
  return (
    <div className='mt-5 gap-4 flex justify-start cursor-pointer '>
      <img src={assets.profile_img} className='size-11 rounded-full' alt="" />
     
           <div className='w-full'>
                  <div className='flex justify-between items-center'><h1>Asison</h1> <span className='text-sm opacity-55'>10:30</span> </div>
                  <div className='flex justify-between items-center'><h3 className='text-sm opacity-60' >hello bhai kesa</h3> <img src={assets.green_dot} alt="" /> </div>
            </div>
 
    </div>
  )
}

export default Chatprofiles
