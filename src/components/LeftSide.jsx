import React from 'react';
import assets from '../assets/assets';
import Chatprofiles from './Chatprofiles';

const LeftSide = () => {
  return (
    <div className=" h-screen bg-[#001030] flex flex-col text-white p-5 ">
      <div>
        <div className='flex justify-between items-center  '>
          <div className='flex items-center gap-2 justify-between'>
            <img className="size-11 rounded-full cursor-pointer " src={assets.friend3} />
            <span>my name</span>
          </div>
          <img className='size-10 cursor-pointer' src={assets.menu_icon} alt="" />
        </div>

        <div className='flex gap-4 mt-5 border p-2 rounded-xl'>
          <img className='max-w-6' src={assets.search_icon} alt="" />
          <input className='outline-none border-none' type="text" placeholder='Search here ' />
        </div>
        <hr className='mt-7 bg-[#CDCDCD] opacity-50'/>
      </div>
      <div className='flex flex-col overflow-y-auto'> 
        <Chatprofiles/>
         {Array(12).fill("").map((item,index)=>(<Chatprofiles key={index} />))}
        </div>
       
    </div>


  );
};


export default LeftSide;
