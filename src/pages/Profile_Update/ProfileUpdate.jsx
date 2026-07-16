import React, { useState, useEffect } from "react";
import assets from "../../assets/assets";
import { getCurrentUser, updateProfile, uploadAvatar } from "../../config/supabase.js";
import { useNavigate } from "react-router-dom";

const ProfileUpdate = () => {
  const [image, Setimage]     = useState(false)

  const [name, setName]       = useState('')
  const [bio, setBio]         = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [user, setUser]       = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        navigate('/')
      } else {
        setUser(currentUser)
      }
    }
    fetchUser()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let avatarUrl = null

      if (image) {
        avatarUrl = await uploadAvatar(user.id, image)
      }

      const updates = {
        username: name,
        bio: bio,
        ...(avatarUrl && { avatar_url: avatarUrl }),
      }

      await updateProfile(user.id, updates)
      navigate('/chat')

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-[url("/background.png")] bg-cover bg-center flex items-center justify-center p-4'>
      <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col gap-8 w-full max-w-sm md:flex-row md:max-w-4xl">

        <div className="flex flex-col flex-1 gap-4">
          <h1 className="text-2xl font-semibold">Profile Details</h1>

          <label className="flex items-center gap-4 cursor-pointer">
            <img
              className="w-14 h-14 rounded-full object-cover border shrink-0"
              src={image ? URL.createObjectURL(image) : assets.defaultProfile}
              alt="Profile"
            />
            <p className="text-gray-500 text-sm">Upload profile image</p>
            <input
              onChange={(e) => Setimage(e.target.files[0])}   type="file"  accept="image/*"
              className="hidden"
            />
          </label>
          <div className="flex justify-center md:hidden">
            <img src={image ? URL.createObjectURL(image) : "/wisp.png"} className="w-40 h-40 object-cover rounded-full border-4 border-blue-100" alt="Profile preview"
            />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input  className="border rounded-md p-3 outline-none focus:border-blue-500 w-full"
              type="text"  placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)}
              required
            />

            <textarea
              className="border rounded-md p-3 outline-none focus:border-blue-500 resize-none h-28 w-full"  placeholder="Write profile bio"  value={bio}  onChange={(e) => setBio(e.target.value)}
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white rounded-md p-3 hover:bg-blue-600 transition cursor-pointer disabled:opacity-60 w-full"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </form>
        </div>
        <div className="hidden md:flex justify-center items-center">
          <img
            src={image ? URL.createObjectURL(image) : "/wisp.png"}
            className="w-72 h-72 object-cover rounded-full"
            alt="Profile Illustration"
          />
        </div>

      </div>
    </div>
  );
};

export default ProfileUpdate;