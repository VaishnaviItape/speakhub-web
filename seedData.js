import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, addDoc, collection, Timestamp, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCeL-ERiFO8MEkguguI6zeYGjaoESp7nUw",
  authDomain: "speakhubacademy-cb02c.firebaseapp.com",
  projectId: "speakhubacademy-cb02c",
  storageBucket: "speakhubacademy-cb02c.firebasestorage.app",
  messagingSenderId: "897542136110",
  appId: "1:897542136110:web:e7b3b153db8fafdbaddabf",
  measurementId: "G-E1T90E5EGH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function seedData() {
  console.log("Starting data seed process...");

  let studentId = "";
  let teacherId = "";

  // 1. Create Auth Users & Users Documents
  try {
    const sCred = await createUserWithEmailAndPassword(auth, "student@speakhub.com", "password123");
    studentId = sCred.user.uid;
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') {
      console.log("Student already exists. Skipping auth creation.");
      // For testing, we'll just hardcode or assume the user exists, but it's hard to get UID without login
      // We will login to get UID
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const sCred = await signInWithEmailAndPassword(auth, "student@speakhub.com", "password123");
      studentId = sCred.user.uid;
    } else throw e;
  }

  try {
    const tCred = await createUserWithEmailAndPassword(auth, "teacher@speakhub.com", "password123");
    teacherId = tCred.user.uid;
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') {
      console.log("Teacher already exists. Skipping auth creation.");
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const tCred = await signInWithEmailAndPassword(auth, "teacher@speakhub.com", "password123");
      teacherId = tCred.user.uid;
    } else throw e;
  }

  console.log(`Student ID: ${studentId}, Teacher ID: ${teacherId}`);

  // Create users in Firestore
  await setDoc(doc(db, "users", studentId), {
    name: "John Student",
    email: "student@speakhub.com",
    role: "student",
    status: "active",
    phone: "9876543210",
    address: "Mumbai, India",
    createdAt: Timestamp.now()
  });

  await setDoc(doc(db, "users", teacherId), {
    name: "Sarah Teacher",
    email: "teacher@speakhub.com",
    role: "teacher",
    status: "active",
    phone: "9876543211",
    specialization: "English Grammar",
    createdAt: Timestamp.now()
  });

  // 2. Create Official 5 Courses
  console.log("Creating Speak Hub Official Courses...");
  const officialCourses = [
    {
      courseName: "Foundation - Spoken English",
      description: "Build strong English grammar, Present To Be & Tenses, bilingual Marathi-to-English notes, and daily speaking practice.",
      duration: "3 Months",
      mode: "online",
      monthlyFee: 1000,
      offlineOneTimeFee: 4000,
      hasInstallments: true,
      offlineInstallmentFee: 4000,
      installmentsCount: 2,
      installmentAmount: 2000,
      modeBadge: "ONLINE & OFFLINE",
      demoVideoUrl: "https://youtu.be/Uhg80b2TJVs?si=38ohmD_0kXfjgDhl",
      status: "active",
      createdAt: Timestamp.now()
    },
    {
      courseName: "Abacus Mental Arithmetic",
      description: "Boost mental math speed, concentration, memory, and love for numbers through visual Abacus training.",
      duration: "Level-wise (3 Months / Level)",
      mode: "offline",
      monthlyFee: 800,
      offlineOneTimeFee: 4000,
      hasInstallments: true,
      offlineInstallmentFee: 4000,
      installmentsCount: 2,
      installmentAmount: 2000,
      modeBadge: "OFFLINE & ONLINE",
      demoVideoUrl: "https://youtube.com/@speakhubacademy",
      status: "active",
      createdAt: Timestamp.now()
    },
    {
      courseName: "Phonics (3 Levels)",
      description: "3-level Phonics mastery helping kids read English fluently, blend letter sounds, and pronounce words accurately.",
      duration: "3 Levels (6 Months)",
      mode: "offline",
      monthlyFee: 900,
      offlineOneTimeFee: 4500,
      hasInstallments: true,
      offlineInstallmentFee: 4500,
      installmentsCount: 2,
      installmentAmount: 2250,
      modeBadge: "OFFLINE & ONLINE",
      demoVideoUrl: "https://youtu.be/nFfnnaJFV_U?si=ckhBwk4sW1mYbZQw",
      status: "active",
      createdAt: Timestamp.now()
    },
    {
      courseName: "Junior Spoken English",
      description: "Confident English speaking for school students with Saturday activity games, quizzes, and storytelling.",
      duration: "3 Months",
      mode: "offline",
      monthlyFee: 900,
      offlineOneTimeFee: 4000,
      hasInstallments: true,
      offlineInstallmentFee: 4000,
      installmentsCount: 2,
      installmentAmount: 2000,
      modeBadge: "OFFLINE & ONLINE",
      demoVideoUrl: "https://youtu.be/dA5qExik1Q4?si=IPRSxQibhLvupI1Q",
      status: "active",
      createdAt: Timestamp.now()
    },
    {
      courseName: "Advance English & Interview Prep",
      description: "Corporate communication, 20-min fluency, American vocabulary, Group Discussions, Debates, and Interview preparation.",
      duration: "3 Months",
      mode: "online",
      monthlyFee: 1500,
      offlineOneTimeFee: 5000,
      hasInstallments: true,
      offlineInstallmentFee: 5000,
      installmentsCount: 2,
      installmentAmount: 2500,
      modeBadge: "ONLINE & OFFLINE",
      demoVideoUrl: "https://youtu.be/Rax0DFWQ5qc?si=a6MQlguJSlIIbWol",
      status: "active",
      createdAt: Timestamp.now()
    },
    {
      courseName: "Vocabulary Building & Word Power",
      description: "Daily themed vocabulary lists, American phrases, idioms, synonyms, pronunciation practice, and weekly word quizzes.",
      duration: "2 Months",
      mode: "online",
      monthlyFee: 800,
      offlineOneTimeFee: 3500,
      hasInstallments: true,
      offlineInstallmentFee: 3500,
      installmentsCount: 2,
      installmentAmount: 1750,
      modeBadge: "ONLINE & OFFLINE",
      demoVideoUrl: "https://youtube.com/@speakhubacademy",
      status: "active",
      createdAt: Timestamp.now()
    }
  ];

  let courseId = "";
  for (const c of officialCourses) {
    const cRef = await addDoc(collection(db, "courses"), c);
    if (!courseId) courseId = cRef.id;
  }

  // 3. Create Batch
  console.log("Creating Batch...");
  const batchRef = await addDoc(collection(db, "batches"), {
    batchName: "Morning Batch A1",
    courseId: courseId,
    teacherId: teacherId,
    teacherName: "Sarah Teacher",
    scheduleDays: ["Monday", "Wednesday", "Friday"],
    startTime: "09:00 AM",
    endTime: "10:30 AM",
    status: "active",
    createdAt: Timestamp.now()
  });
  const batchId = batchRef.id;

  // Link users to batch and course
  await updateDoc(doc(db, "users", studentId), {
    batchIds: [batchId],
    courseIds: [courseId]
  });
  
  await updateDoc(doc(db, "users", teacherId), {
    batchIds: [batchId]
  });

  // 4. Create Notes
  console.log("Creating Notes...");
  await addDoc(collection(db, "notes"), {
    title: "Grammar Basics PDF",
    description: "Introduction to Nouns and Verbs",
    batchId: batchId,
    courseId: courseId,
    teacherId: teacherId,
    fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    fileName: "Grammar_Basics.pdf",
    type: "pdf",
    createdAt: Timestamp.now()
  });

  // 6. Create Homework
  console.log("Creating Homework...");
  await addDoc(collection(db, "homeworks"), {
    title: "Write 10 sentences",
    description: "Write 10 sentences using different verbs we learned today.",
    batchId: batchId,
    courseId: courseId,
    teacherId: teacherId,
    dueDate: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)), // Due in 7 days
    status: "active",
    createdAt: Timestamp.now()
  });

  // 7. Fee Plans & Transactions
  console.log("Creating Fees...");
  const feePlanRef = await addDoc(collection(db, "fee_plans"), {
    planName: "Standard 3 Month Plan",
    courseId: courseId,
    totalFee: 4500,
    installmentCount: 3,
    status: "active"
  });

  await addDoc(collection(db, "student_fee_plans"), {
    studentId: studentId,
    feePlanId: feePlanRef.id,
    assignedDate: Timestamp.now()
  });

  await addDoc(collection(db, "fee_transactions"), {
    studentId: studentId,
    studentName: "John Student",
    courseId: courseId,
    amountPaid: 1500,
    paymentDate: Timestamp.now(),
    paymentMethod: "UPI",
    transactionId: "TXN123456789",
    status: "success",
    receiptUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  });

  // 8. Attendance
  console.log("Creating Attendance...");
  await addDoc(collection(db, "attendance"), {
    studentId: studentId,
    batchId: batchId,
    date: Timestamp.now(),
    status: "present",
    markedBy: teacherId
  });

  console.log("-----------------------------------------");
  console.log("SUCCESS! All dummy data seeded successfully.");
  console.log("Test Accounts:");
  console.log("Student: student@speakhub.com / password123");
  console.log("Teacher: teacher@speakhub.com / password123");
  console.log("-----------------------------------------");
  process.exit(0);
}

seedData().catch(console.error);
