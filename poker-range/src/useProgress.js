import { useState, useEffect, useCallback } from 'react'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

function getOrCreateUserId() {
  let userId = localStorage.getItem('userId')
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    localStorage.setItem('userId', userId)
  }
  return userId
}

export function useProgress() {
  const [userId] = useState(getOrCreateUserId)
  const [progress, setProgress] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const ref = doc(db, 'progress', userId)
        const snap = await getDoc(ref)
        if (snap.exists()) {
          setProgress(snap.data().items ?? {})
        }
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userId])

  const saveProgress = useCallback(async (items) => {
    try {
      const ref = doc(db, 'progress', userId)
      await setDoc(ref, { items, updatedAt: serverTimestamp() }, { merge: true })
      setProgress(items)
    } catch (e) {
      setError(e.message)
    }
  }, [userId])

  const markLearned = useCallback(async (key) => {
    const next = { ...progress, [key]: true }
    await saveProgress(next)
  }, [progress, saveProgress])

  const markUnlearned = useCallback(async (key) => {
    const next = { ...progress, [key]: false }
    await saveProgress(next)
  }, [progress, saveProgress])

  return { userId, progress, loading, error, markLearned, markUnlearned }
}
