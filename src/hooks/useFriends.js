import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

export function useFriends(userId) {
  const [friends, setFriends] = useState([]);
  const [pendingReceived, setPendingReceived] = useState([]);
  const [pendingSent, setPendingSent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    // Single query: all friend requests involving this user
    const q = query(
      collection(db, 'friendRequests'),
      where('participants', 'array-contains', userId)
    );

    const unsub = onSnapshot(q, async (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      const received = all.filter(
        (r) => r.to === userId && r.status === 'pending'
      );
      const sent = all.filter(
        (r) => r.from === userId && r.status === 'pending'
      );
      const accepted = all.filter((r) => r.status === 'accepted');

      setPendingReceived(received);
      setPendingSent(sent);

      // Enrich accepted with friend profile data
      const enriched = await Promise.all(
        accepted.map(async (req) => {
          const friendId = req.from === userId ? req.to : req.from;
          const snap = await getDoc(doc(db, 'users', friendId));
          return snap.exists()
            ? { requestId: req.id, ...snap.data() }
            : null;
        })
      );
      setFriends(enriched.filter(Boolean));
      setLoading(false);
    });

    return unsub;
  }, [userId]);

  const sendFriendRequest = async (email) => {
    // Look up user by email
    const usersSnap = await getDocs(
      query(collection(db, 'users'), where('email', '==', email.trim()))
    );
    if (usersSnap.empty) throw new Error('No user found with that email.');

    const targetDoc = usersSnap.docs[0];
    const target = { uid: targetDoc.id, ...targetDoc.data() };

    if (target.uid === userId) throw new Error("You can't add yourself.");

    // Check for existing request
    const existingSnap = await getDocs(
      query(
        collection(db, 'friendRequests'),
        where('participants', 'array-contains', userId)
      )
    );
    const existing = existingSnap.docs.find((d) => {
      const data = d.data();
      return data.participants.includes(target.uid);
    });
    if (existing) throw new Error('Friend request already exists.');

    const mySnap = await getDoc(doc(db, 'users', userId));
    const me = mySnap.data();

    await addDoc(collection(db, 'friendRequests'), {
      from: userId,
      to: target.uid,
      fromDisplayName: me.displayName,
      fromPhotoURL: me.photoURL,
      fromEmail: me.email,
      toDisplayName: target.displayName,
      toPhotoURL: target.photoURL,
      toEmail: target.email,
      participants: [userId, target.uid],
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    return target;
  };

  const acceptRequest = async (requestId) => {
    await updateDoc(doc(db, 'friendRequests', requestId), {
      status: 'accepted',
    });
  };

  const declineRequest = async (requestId) => {
    await deleteDoc(doc(db, 'friendRequests', requestId));
  };

  return {
    friends,
    pendingReceived,
    pendingSent,
    loading,
    sendFriendRequest,
    acceptRequest,
    declineRequest,
  };
}
