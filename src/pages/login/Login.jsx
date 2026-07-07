import React, { useState } from 'react'
import assets from '../../assets/assets.js'

const Login = () => {
     const [currState, setcurrState] = useState("Sign Up")
  return (
    <div className='min-h-screen bg-[url("/background.png")] bg-cover bg-center flex items-center justify-evenly'>
      <div className="
      relative overflow-hidden rounded-[32px] backdrop-blur-60px border border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.25)]"> <img className='w-100 h-100' src="/wisp.png" alt="" /></div>
      
         <form className='bg-amber-50 flex flex-col justify-center px-4 py-6 gap-8 rounded-2xl '>
          <div className='flex justify-center items-center flex-col'> 
            <h1 className=" text-black text-2xl font-bold">{currState==="Sign Up"?"Create account" : "Login"}</h1>
           
          </div>
         
         {currState==='Sign Up' ?<input className='box-border border-2  rounded-[10px] py-2 px-1 justify-start text-black/70 text-base font-normal ' type="text" placeholder='Enter Your Username' required/>:null} 
          <input className='box-border border-2 rounded-[10px] py-2 px-1 justify-start text-black/70 text-base font-normal ' type="email" placeholder='Enter Your Email'  />
          <input className='box-border border-2 rounded-[10px] py-2 px-1 justify-start text-black/70 text-base font-normal ' type="password" placeholder='Enter Your Password' />
          <button className=" h-12 bg-blue-700 rounded-[5px] text-white/90 text-base font-semibold cursor-pointer " type='submit'>{currState}</button>
          <div className='flex gap-1 text-[#808080] '>
            <input type="checkbox" required/>
            <p>Agree to user terms of use & privacy policy</p>
            
          </div>
          <div className='flex flex-col gap-2.5'>
            {currState==='Login'?<p className='text-gray-600'>
             Don't have an account? <span onClick={()=>setcurrState('Sign Up')} className='text-blue-600 cursor-pointer'>Click here</span>
            </p>:<p className='text-gray-600'>
             Already have an account <span onClick={()=>setcurrState('Login')} className='text-blue-600 cursor-pointer'>Login here</span>
            </p>}
            
          </div>
        </form>
      
    </div>
  )
}

export default Login
