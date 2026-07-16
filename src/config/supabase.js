import { createClient } from '@supabase/supabase-js'


const supabaseUrl = 'https://qdgmrrnwrjjjqtozrhbl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZ21ycm53cmpqanF0b3pyaGJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxMTU2NDgsImV4cCI6MjA5OTY5MTY0OH0.1-bWMCVSOO1Rk8QRGQ3huh_85N2lYowPmxHDujLy1Fs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)


export const signUp = async (username, email, password) => {

  
  const { data, error } = await supabase.auth.signUp({ email, password })

  if (error) throw new Error(error.message)

  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: data.user.id,      
      username: username,
      avatar_url: null,
    })

  if (profileError) throw new Error(profileError.message)

  return data.user
}
export const login = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw new Error(error.message)
  return data.user
}
export const logout = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
}
export const deleteAccount = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('No active session')
  const response = await fetch(
    `${supabaseUrl}/functions/v1/delete-user`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
    }
  )
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error || 'Failed to delete account')
  }
  await supabase.auth.signOut()

  return result
}
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user   
}
export const onAuthStateChange = (callback) => {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user ?? null)
  })
  return { unsubscribe: data.subscription.unsubscribe }
}

export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
  if (error) throw new Error(error.message)
  return data
}
export const getUserById = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)  
    .single()         
  if (error) throw new Error(error.message)

  return data
}
export const updateProfile = async (userId, updates) => {

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)     
    .eq('id', userId)
  if (error) throw new Error(error.message)
  return data
}
export const sendMessage = async (senderId, receiverId, content, imageUrl = null) => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      content: content,
      image_url: imageUrl,
    })

  if (error) throw new Error(error.message)

  return data
}

export const getMessages = async (userId1, userId2) => {

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(
      `and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),` +
      `and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`
    )
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)

  return data
}

export const getLastMessage = async (userId1, userId2) => {

  const { data, error } = await supabase
    .from('messages')
    .select('content, image_url, sender_id, created_at')
    .or(
      `and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),` +
      `and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`
    )
    .order('created_at', { ascending: false })  
    .limit(1)                                  
    .single()

  if (error) return null 

  return data
}

export const deleteMessage = async (messageId) => {

  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', messageId)

  if (error) throw new Error(error.message)
}
export const uploadAvatar = async (userId, file) => {
  const fileExt = file.name.split('.').pop()     
  const fileName = `${userId}.${fileExt}`     
  const { error } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true })      

  if (error) throw new Error(error.message)

  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName)
  return data.publicUrl 
}

export const uploadChatImage = async (senderId, file) => {
  const fileExt = file.name.split('.').pop()
  const fileName = `${senderId}-${Date.now()}.${fileExt}`

  const { error } = await supabase.storage
    .from('chat-images')
    .upload(fileName, file)

  if (error) throw new Error(error.message)
  const { data } = supabase.storage
    .from('chat-images')
    .getPublicUrl(fileName)

  return data.publicUrl 
}
export const deleteFile = async (bucket, fileName) => {

  const { error } = await supabase.storage
    .from(bucket)
    .remove([fileName])

  if (error) throw new Error(error.message)
}

export const subscribeToMessages = (userId1, userId2, callback) => {
  const [id1, id2] = [userId1, userId2].sort()
  const channelName = `messages-${id1}-${id2}`

  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      },
      (payload) => {
        const newMessage = payload.new
        const isRelevant =
          (newMessage.sender_id === userId1 && newMessage.receiver_id === userId2) ||
          (newMessage.sender_id === userId2 && newMessage.receiver_id === userId1)

        if (isRelevant) callback(newMessage)
      }
    )
    .subscribe()

  return () => supabase.removeChannel(channel)
}

export const subscribeToProfile = (userId, callback) => {

  const channel = supabase
    .channel(`profile-${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',                           
        schema: 'public',
        table: 'profiles',
        filter: `id=eq.${userId}`,                 
      },
      (payload) => {
        callback(payload.new)                  
      }
    )
    .subscribe()

  return () => supabase.removeChannel(channel)
}


