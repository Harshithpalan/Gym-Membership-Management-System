import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, getDocs, addDoc, updateDoc, deleteDoc, query, where, Timestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAhww_3Mh275Y0p2y0fL64ztq_CbTC1So8",
  authDomain: "gym-membership-managemen-de635.firebaseapp.com",
  projectId: "gym-membership-managemen-de635",
  storageBucket: "gym-membership-managemen-de635.firebasestorage.app",
  messagingSenderId: "1067123314007",
  appId: "1:1067123314007:web:39f0e4cf0eabf005450212"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Helper functions for Firestore operations
export const firestoreDb = {
  // Generic helpers
  getCollection: (collectionName: string) => collection(db, collectionName),
  getDocument: (collectionName: string, id: string) => doc(db, collectionName, id),

  // User operations
  getUsers: async () => {
    const usersCol = collection(db, 'users');
    const snapshot = await getDocs(usersCol);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  getUserByEmail: async (email: string) => {
    const usersCol = collection(db, 'users');
    const q = query(usersCol, where('email', '==', email));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
  },

  createUser: async (userData: any) => {
    const usersCol = collection(db, 'users');
    const docRef = await addDoc(usersCol, userData);
    return { id: docRef.id, ...userData };
  },

  // Member operations
  getMembers: async () => {
    const membersCol = collection(db, 'members');
    const snapshot = await getDocs(membersCol);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        joinDate: data.joinDate?.toDate?.() || data.joinDate,
        expiryDate: data.expiryDate?.toDate?.() || data.expiryDate,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt
      };
    });
  },

  addMember: async (memberData: any) => {
    const membersCol = collection(db, 'members');
    const dataWithTimestamps = {
      ...memberData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(membersCol, dataWithTimestamps);
    return { id: docRef.id, ...dataWithTimestamps };
  },

  updateMember: async (id: string, memberData: any) => {
    const memberDoc = doc(db, 'members', id);
    const dataWithTimestamp = {
      ...memberData,
      updatedAt: Timestamp.now()
    };
    await updateDoc(memberDoc, dataWithTimestamp);
    return { id, ...dataWithTimestamp };
  },

  deleteMember: async (id: string) => {
    const memberDoc = doc(db, 'members', id);
    await deleteDoc(memberDoc);
    return id;
  },

  // Plan operations
  getPlans: async () => {
    const plansCol = collection(db, 'plans');
    const snapshot = await getDocs(plansCol);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt
      };
    });
  },

  addPlan: async (planData: any) => {
    const plansCol = collection(db, 'plans');
    const dataWithTimestamps = {
      ...planData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(plansCol, dataWithTimestamps);
    return { id: docRef.id, ...dataWithTimestamps };
  },

  updatePlan: async (id: string, planData: any) => {
    const planDoc = doc(db, 'plans', id);
    const dataWithTimestamp = {
      ...planData,
      updatedAt: Timestamp.now()
    };
    await updateDoc(planDoc, dataWithTimestamp);
    return { id, ...dataWithTimestamp };
  },

  deletePlan: async (id: string) => {
    const planDoc = doc(db, 'plans', id);
    await deleteDoc(planDoc);
    return id;
  },

  // Payment operations
  getPayments: async () => {
    const paymentsCol = collection(db, 'payments');
    const snapshot = await getDocs(paymentsCol);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        paidAt: data.paidAt?.toDate?.() || data.paidAt,
        createdAt: data.createdAt?.toDate?.() || data.createdAt
      };
    });
  },

  addPayment: async (paymentData: any) => {
    const paymentsCol = collection(db, 'payments');
    const dataWithTimestamp = {
      ...paymentData,
      createdAt: Timestamp.now()
    };
    const docRef = await addDoc(paymentsCol, dataWithTimestamp);
    return { id: docRef.id, ...dataWithTimestamp };
  },

  updatePayment: async (id: string, paymentData: any) => {
    const paymentDoc = doc(db, 'payments', id);
    const dataWithTimestamp = {
      ...paymentData,
      updatedAt: Timestamp.now()
    };
    await updateDoc(paymentDoc, dataWithTimestamp);
    return { id, ...dataWithTimestamp };
  },

  deletePayment: async (id: string) => {
    const paymentDoc = doc(db, 'payments', id);
    await deleteDoc(paymentDoc);
    return id;
  },

  // Attendance operations
  getAttendance: async () => {
    const attendanceCol = collection(db, 'attendance');
    const snapshot = await getDocs(attendanceCol);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: data.date?.toDate?.() || data.date,
        createdAt: data.createdAt?.toDate?.() || data.createdAt
      };
    });
  },

  addAttendance: async (attendanceData: any) => {
    const attendanceCol = collection(db, 'attendance');
    const dataWithTimestamp = {
      ...attendanceData,
      createdAt: Timestamp.now()
    };
    const docRef = await addDoc(attendanceCol, dataWithTimestamp);
    return { id: docRef.id, ...dataWithTimestamp };
  }
};

export { db, auth };
