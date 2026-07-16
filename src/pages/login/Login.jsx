import React, { useState } from 'react'
import assets from '../../assets/assets.js'
import { signUp, login } from '../../config/supabase.js'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const [currState, setcurrState] = useState("Sign Up")

  const [username, setUsername] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (currState === 'Sign Up') {
        await signUp(username, email, password)
        navigate('/profile')
      } else {
        await login(email, password)
        navigate('/chat')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-[url("/background.png")] bg-cover bg-center flex flex-col items-center justify-center gap-8 px-4 py-10 md:flex-row md:justify-evenly'>

      <div className="hidden md:block relative overflow-hidden rounded-[32px] backdrop-blur-60px border border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.25)]">
        <img className='w-100 h-100' src="/wisp.png" alt="" />
      </div>

      <div className="md:hidden relative overflow-hidden rounded-[24px] backdrop-blur-60px border border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.25)]">
        <img className='w-40 h-40 object-cover' src="/wisp.png" alt="" />
      </div>

      <form
        onSubmit={handleSubmit}
        className='bg-amber-50 flex flex-col justify-center px-6 py-8 gap-6 rounded-2xl w-full max-w-sm md:max-w-md'
      >
        <div className='flex justify-center items-center flex-col'>
          <h1 className="text-black text-2xl font-bold">
            {currState === "Sign Up" ? "Create account" : "Login"}
          </h1>
        </div>

        {currState === 'Sign Up' ?
          <input
            className='box-border border-2 rounded-[10px] py-2 px-3 text-black/70 text-base font-normal w-full' type="text" placeholder='Enter Your Username' value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          /> : null}

        <input
          className='box-border border-2 rounded-[10px] py-2 px-3 text-black/70 text-base font-normal w-full'
          type="email"
          placeholder='Enter Your Email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className='box-border border-2 rounded-[10px] py-2 px-3 text-black/70 text-base font-normal w-full'
          type="password"
          placeholder='Enter Your Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className='text-red-500 text-sm text-center -mt-2'>{error}</p>}

        <button
          className="h-12 bg-blue-700 rounded-[5px] text-white/90 text-base font-semibold cursor-pointer disabled:opacity-60 w-full"
          type='submit'
          disabled={loading}
        >
          {loading ? 'Please wait...' : currState}
        </button>

        <div className='flex gap-2 text-[#808080] items-start'>
          <input type="checkbox" required className='mt-1 shrink-0' />
          <p className='text-sm'>Agree to user terms of use & privacy policy</p>
        </div>
        <div className='flex flex-col gap-2'>
          {currState === 'Login' ?
            <p className='text-gray-600 text-sm'>
              Don't have an account? <span onClick={() => setcurrState('Sign Up')} className='text-blue-600 cursor-pointer'>Click here</span>
            </p> :
            <p className='text-gray-600 text-sm'>
              Already have an account <span onClick={() => setcurrState('Login')} className='text-blue-600 cursor-pointer'>Login here</span>
            </p>}
        </div>
      </form>
    </div>
  )
}

export default Login
