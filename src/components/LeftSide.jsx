import React, { useState, useEffect, useRef } from "react";
import assets from "../assets/assets";
import Chatprofiles from "./Chatprofiles";
import { getAllUsers, getCurrentUser, logout, deleteAccount, getLastMessage, supabase } from "../config/supabase.js";
import { useNavigate } from "react-router-dom";

const LeftSide = ({ onSelectChat, selectedUser }) => {
  const [showMenu, setShowMenu]               = useState(false);
  const [users, setUsers]                     = useState([])
  const [filtered, setFiltered]               = useState([])
  const [searchTerm, setSearchTerm]           = useState('')
  const [currentUser, setCurrentUser]         = useState(null)
  const [lastMessages, setLastMessages]       = useState({})
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading]     = useState(false)
  const [deleteError, setDeleteError]         = useState('')

  const soundRef = useRef(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      const me = await getCurrentUser()
      setCurrentUser(me)

      const allUsers = await getAllUsers()
      const others = allUsers.filter(u => u.id !== me?.id)
      setUsers(others)
      setFiltered(others)

      const lastMsgEntries = await Promise.all(
        others.map(async (u) => {
          const msg = await getLastMessage(me.id, u.id)
          return [u.id, msg]   
        })
      )
      setLastMessages(Object.fromEntries(lastMsgEntries))
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (!currentUser) return

    const channel = supabase
      .channel('leftside-messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const msg = payload.new
          if (msg.sender_id !== currentUser.id && msg.receiver_id !== currentUser.id) return

          const contactId = msg.sender_id === currentUser.id
            ? msg.receiver_id 
            : msg.sender_id 
          if (msg.receiver_id === currentUser.id && msg.sender_id !== selectedUser?.id) {
            if (soundRef.current) {
              const audioEl = document.getElementById('notification-audio')
              if (audioEl) {
                audioEl.currentTime = 0
                audioEl.play().catch(e => console.warn('Audio blocked by browser:', e))
              }
            }
          }
          setLastMessages((prev) => ({
            ...prev,
            [contactId]: {
              content:    msg.content,
              image_url:  msg.image_url,
              sender_id:  msg.sender_id,
              created_at: msg.created_at,
            },
          }))
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [currentUser, selectedUser])
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFiltered(users)
    } else {
      setFiltered(
        users.filter(u =>
          u.username.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }
  }, [searchTerm, users])
  const handleLogout = async () => {
    setShowMenu(false)
    await logout()
    navigate('/')
  }
  const handleDeleteAccount = async () => {
    setDeleteError('')
    setDeleteLoading(true)
    try {
      await deleteAccount()
      navigate('/')
    } catch (err) {
      setDeleteError(err.message)
      setDeleteLoading(false)
    }
  }

  return (
    <div className="h-screen bg-[#001030] flex flex-col text-white p-5 w-full">
      <div>
        <div className="flex justify-between items-center">
          <span className="font-fredoka text-3xl font-semibold text-white">
            WISP
          </span>

          <div className="relative">
            <img
              className="size-8 cursor-pointer"
              src={assets.menu_icon}
              alt="Menu"
              onClick={() => setShowMenu(!showMenu)}
            />
            {showMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white text-black rounded-lg shadow-xl overflow-hidden z-50">
                <p
                  onClick={() => { setShowMenu(false); navigate('/profile') }}
                  className="px-4 py-3 hover:bg-gray-100 cursor-pointer flex items-center gap-2 text-sm"
                >
                 Edit Profile
                </p>
               
                <hr />
                <p
                  onClick={handleLogout}
                  className="px-4 py-3 hover:bg-gray-100 cursor-pointer flex items-center gap-2 text-sm text-red-500"
                >
                 Logout
                </p>

                <hr />
                <p
                  onClick={() => { setShowMenu(false); setDeleteError(''); setShowDeleteModal(true) }}
                  className="px-4 py-3 hover:bg-red-50 cursor-pointer flex items-center gap-2 text-sm text-red-700 font-semibold"
                >
                  Delete Account
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-4 mt-3 border p-2 rounded-xl">
          <img className="max-w-6" src={assets.search_icon} alt="Search" />
          <input
            className="outline-none border-none bg-transparent flex-1 placeholder:text-gray-300"
            type="text"
            placeholder="Search here"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <hr className="mt-5 bg-[#CDCDCD] opacity-50" />
      </div>
      <div className="flex flex-col overflow-y-auto flex-1">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 mt-10 text-sm">
            {searchTerm ? 'No users found' : 'No contacts yet'}
          </p>
        ) : (
          filtered.map((user) => (
            <Chatprofiles
              key={user.id}
              user={user}
              lastMessage={lastMessages[user.id]}
              onClick={() => onSelectChat(user)}
            />
          ))
        )}
      </div>
      <audio id="notification-audio" src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3" preload="auto" />

      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="bg-white rounded shadow-2xl w-full max-w-sm p-6 flex flex-col gap-4 animate-fadeIn"
            style={{ animation: 'fadeSlideUp 0.25s ease' }}
          >

            <div className="flex justify-center">
              
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">Delete Account</h2>
              <p className="text-sm text-gray-500 mt-1">
                This will permanently delete your account, profile, and all messages.
                <br />
                <span className="font-semibold text-red-600">This action cannot be undone.</span>
              </p>
            </div>
            {deleteError && (
              <p className="text-sm text-red-500 text-center bg-red-50 rounded-lg px-3 py-2">
                {deleteError}
              </p>
            )}

            <div className="flex gap-3 mt-1">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Deleting…
                  </>
                ) : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>

    </div>
  );
};

export default LeftSide;
