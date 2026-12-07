import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { extractTimestamp, getRecordTimestamp } from '../components/ui/DataTable';

export interface InquiryRecord {
  documentId: string;
  id?: string;
  studentId?: string;
  studentDocId?: string;
  studentName: string;
  parentName?: string;
  parentOrHusbandName?: string;
  phone: string;
  mobile?: string;
  address?: string;
  dob?: string;
  courseId?: string;
  courseName: string;
  notes: string;
  status: string;
  source?: string;
  sourceChannel?: 'website' | 'mobile' | 'direct';
  inquiryType?: string;
  preferredMode?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  email?: string;
  sourceCollection?: 'inquiries' | 'enquiries' | 'registration';
  isSyntheticRegistration?: boolean;
  assignedBatchId?: string;
  assignedBatchName?: string;
  createdAt: any;
  submittedAt?: any;
  timestamp?: any;
  date?: any;
}

export interface InquirySourceMeta {
  channel: 'website' | 'mobile' | 'direct';
  label: string;
  shortLabel: string;
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
}

export const getInquirySourceMeta = (inquiry: Partial<InquiryRecord>): InquirySourceMeta => {
  const src = String(inquiry.source || '').toLowerCase().trim();
  const explicitChannel = String(inquiry.sourceChannel || '').toLowerCase().trim();
  const explicitType = String(inquiry.inquiryType || '').trim();

  if (src === 'website_demo' || (explicitChannel === 'website' && explicitType.toLowerCase().includes('demo'))) {
    return {
      channel: 'website',
      label: 'Website • Free Demo',
      shortLabel: 'Website Demo',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d',
      badgeBorder: '#86efac',
    };
  }

  if (src === 'website_contact' || (explicitChannel === 'website' && explicitType.toLowerCase().includes('contact'))) {
    return {
      channel: 'website',
      label: 'Website • Contact Us',
      shortLabel: 'Website Contact',
      badgeBg: '#dbeafe',
      badgeColor: '#1d4ed8',
      badgeBorder: '#93c5fd',
    };
  }

  if (src.startsWith('website') || src.startsWith('web_') || explicitChannel === 'website') {
    return {
      channel: 'website',
      label: explicitType || 'Website Inquiry',
      shortLabel: 'Website',
      badgeBg: '#dbeafe',
      badgeColor: '#1d4ed8',
      badgeBorder: '#93c5fd',
    };
  }

  if (src === 'mobile_app') {
    return {
      channel: 'mobile',
      label: 'Mobile App • Course',
      shortLabel: 'Mobile App',
      badgeBg: '#f3e8ff',
      badgeColor: '#7e22ce',
      badgeBorder: '#d8b4fe',
    };
  }

  if (src === 'mobile_registration' || inquiry.isSyntheticRegistration) {
    return {
      channel: 'mobile',
      label: 'Mobile App • Signup',
      shortLabel: 'Mobile Signup',
      badgeBg: '#ede9fe',
      badgeColor: '#5b21b6',
      badgeBorder: '#c4b5fd',
    };
  }

  if (src.startsWith('mobile') || explicitChannel === 'mobile') {
    return {
      channel: 'mobile',
      label: explicitType || 'Mobile App',
      shortLabel: 'Mobile App',
      badgeBg: '#f3e8ff',
      badgeColor: '#7e22ce',
      badgeBorder: '#d8b4fe',
    };
  }

  return {
    channel: 'direct',
    label: explicitType || 'Direct / Portal',
    shortLabel: 'Direct',
    badgeBg: '#f1f5f9',
    badgeColor: '#475569',
    badgeBorder: '#cbd5e1',
  };
};

export const normalizePhone10 = (val: any): string => {
  const digits = String(val || '').replace(/[^0-9]/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
};

const formatDobDisplay = (rawDob: any): string => {
  if (!rawDob) return '';
  if (typeof rawDob === 'string') return rawDob.trim();
  const ts = extractTimestamp(rawDob);
  if (ts) {
    const d = new Date(ts);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return '';
};

export const mapInquiryDoc = (
  docSnap: any,
  sourceCollection: 'inquiries' | 'enquiries' = 'inquiries'
): InquiryRecord => {
  const data = docSnap.data() || {};
  const fallbackName = [data.firstName, data.lastName].filter(Boolean).join(' ').trim();
  return {
    documentId: docSnap.id,
    id: docSnap.id,
    ...data,
    studentName: data.studentName || data.name || fallbackName || 'Student',
    phone: String(data.phone || data.mobile || ''),
    courseName: data.courseName || data.course || '',
    notes: data.notes || data.message || '',
    status: String(data.status || 'pending').toLowerCase().trim(),
    createdAt:
      data.createdAt ||
      data.submittedAt ||
      data.timestamp ||
      data.date ||
      data.joiningDate ||
      null,
    sourceCollection,
    isSyntheticRegistration: false,
  };
};

interface MergeSources {
  inquiriesDocs: any[];
  enquiriesDocs: any[];
  studentDocs: any[];
  userDocs: any[];
  batchMap: Map<string, string>;
}

const mergeInquirySources = ({
  inquiriesDocs,
  enquiriesDocs,
  studentDocs,
  userDocs,
  batchMap,
}: MergeSources): InquiryRecord[] => {
  const merged: InquiryRecord[] = [];
  const seenDocIds = new Set<string>();
  const knownStudentIds = new Set<string>();
  const knownPhones = new Set<string>();

  const registerRealInquiry = (inq: InquiryRecord) => {
    const key = `${inq.sourceCollection}:${inq.documentId}`;
    if (seenDocIds.has(key)) return;
    seenDocIds.add(key);
    merged.push(inq);

    if (inq.studentId) {
      knownStudentIds.add(String(inq.studentId));
    }
    const p10 = normalizePhone10(inq.phone || inq.mobile);
    if (p10) {
      knownPhones.add(p10);
    }
  };

  inquiriesDocs.forEach((d) => registerRealInquiry(mapInquiryDoc(d, 'inquiries')));
  enquiriesDocs.forEach((d) => registerRealInquiry(mapInquiryDoc(d, 'enquiries')));

  // Index users by uid / documentId
  const userById = new Map<string, { id: string; data: any }>();
  userDocs.forEach((d) => {
    const data = d.data() || {};
    userById.set(d.id, { id: d.id, data });
    if (data.uid) {
      userById.set(String(data.uid), { id: d.id, data });
    }
  });

  // Index self-registered `students` docs by userId (or doc id)
  const studentByUserId = new Map<string, { id: string; data: any }>();
  studentDocs.forEach((d) => {
    const data = d.data() || {};
    const uid = String(data.userId || d.id);
    if (!studentByUserId.has(uid)) {
      studentByUserId.set(uid, { id: d.id, data });
    }
  });

  // Collect all candidate self-registered student IDs:
  // 1) Any doc in `students` collection (only created by self-registration flows)
  // 2) Any `users` doc with role=='student', isDemoMode==true, and not created by admin/teacher
  const candidateUserIds = new Set<string>();
  studentByUserId.forEach((_, uid) => candidateUserIds.add(uid));
  userDocs.forEach((d) => {
    const data = d.data() || {};
    const isSelfDemo =
      Boolean(data.isDemoMode) &&
      !data.plainPassword &&
      data.forcePasswordChange !== true;
    if (isSelfDemo) {
      candidateUserIds.add(d.id);
    }
  });

  candidateUserIds.forEach((uid) => {
    const userEntry = userById.get(uid);
    const studentEntry = studentByUserId.get(uid);
    const uData = userEntry?.data || {};
    const sData = studentEntry?.data || {};

    if (uData.inquiryDismissed || sData.inquiryDismissed) return;

    const rawPhone = String(uData.phone || uData.mobile || sData.phone || sData.mobile || '');
    const p10 = normalizePhone10(rawPhone);

    // Skip if already represented in `inquiries` / `enquiries`
    if (knownStudentIds.has(uid)) return;
    if (userEntry && knownStudentIds.has(userEntry.id)) return;
    if (p10 && knownPhones.has(p10)) return;

    const fullName =
      uData.name ||
      sData.name ||
      [uData.firstName || sData.firstName, uData.lastName || sData.lastName]
        .filter(Boolean)
        .join(' ')
        .trim() ||
      'Student';

    const address = String(uData.address || sData.address || '').trim();
    const dobFormatted = formatDobDisplay(
      uData.dob || uData.dateOfBirth || sData.dob || sData.dateOfBirth
    );

    const rawBatches: string[] = [];
    if (Array.isArray(uData.batchIds)) rawBatches.push(...uData.batchIds);
    if (uData.batchId) rawBatches.push(uData.batchId);
    if (Array.isArray(sData.batchIds)) rawBatches.push(...sData.batchIds);
    if (sData.batchId) rawBatches.push(sData.batchId);
    const cleanBatches = rawBatches.map((b) => String(b).trim()).filter(Boolean);
    const assignedBatchId = cleanBatches[0] || '';
    const assignedBatchName =
      (assignedBatchId && batchMap.get(assignedBatchId)) ||
      uData.batchName ||
      sData.batchName ||
      '';

    const createdAtVal =
      uData.createdAt ||
      sData.joiningDate ||
      uData.joiningDate ||
      uData.demoStartDate ||
      uData.updatedAt ||
      null;

    const ts = extractTimestamp(createdAtVal);
    const notesParts = [
      'Registered via Mobile App',
      address ? `Address: ${address}` : '',
      dobFormatted ? `DOB: ${dobFormatted}` : '',
    ].filter(Boolean);

    const resolvedUserId = userEntry?.id || uid;
    merged.push({
      documentId: `reg_${resolvedUserId}`,
      id: `reg_${resolvedUserId}`,
      studentId: resolvedUserId,
      studentDocId: studentEntry?.id || '',
      studentName: fullName,
      parentName: uData.parentName || uData.parentOrHusbandName || sData.parentName || '',
      parentOrHusbandName:
        uData.parentOrHusbandName || uData.parentName || sData.parentOrHusbandName || '',
      phone: rawPhone,
      mobile: rawPhone,
      address,
      dob: dobFormatted,
      courseId: uData.courseId || uData.courseIds?.[0] || '',
      courseName: uData.courseName || 'Student Registration (Free Demo)',
      notes: notesParts.join(' • '),
      status: assignedBatchId ? 'assigned' : 'pending',
      source: 'mobile_registration',
      sourceCollection: 'registration',
      isSyntheticRegistration: true,
      assignedBatchId: assignedBatchId || undefined,
      assignedBatchName: assignedBatchName || undefined,
      createdAt: createdAtVal,
      submittedAt: ts ? new Date(ts).toISOString() : undefined,
    });

    knownStudentIds.add(resolvedUserId);
    if (p10) knownPhones.add(p10);
  });

  merged.sort((a, b) => getRecordTimestamp(b) - getRecordTimestamp(a));
  return merged;
};

const fetchBatchNameMap = async (): Promise<Map<string, string>> => {
  const map = new Map<string, string>();
  try {
    const snap = await getDocs(collection(db, 'batches'));
    snap.forEach((d) => {
      const data = d.data() || {};
      if (data.batchName || data.name) {
        map.set(d.id, data.batchName || data.name);
      }
    });
  } catch (err) {
    console.warn('Error fetching batches map for enquiries:', err);
  }
  return map;
};

export const fetchMergedEnquiries = async (): Promise<InquiryRecord[]> => {
  const [inqSnap, enqSnap, studentsSnap, usersSnap, batchMap] = await Promise.all([
    getDocs(collection(db, 'inquiries')),
    getDocs(collection(db, 'enquiries')).catch(() => null),
    getDocs(collection(db, 'students')).catch(() => null),
    getDocs(query(collection(db, 'users'), where('role', '==', 'student'))).catch(() => null),
    fetchBatchNameMap(),
  ]);

  return mergeInquirySources({
    inquiriesDocs: inqSnap?.docs || [],
    enquiriesDocs: enqSnap?.docs || [],
    studentDocs: studentsSnap?.docs || [],
    userDocs: usersSnap?.docs || [],
    batchMap,
  });
};

export const subscribeToMergedEnquiries = (
  onData: (items: InquiryRecord[]) => void,
  onError?: (err: any) => void
): Unsubscribe => {
  let inquiriesDocs: any[] = [];
  let enquiriesDocs: any[] = [];
  let studentDocs: any[] = [];
  let userDocs: any[] = [];
  let batchMap = new Map<string, string>();
  let hasInquiriesLoaded = false;

  const emit = () => {
    if (!hasInquiriesLoaded) return;
    onData(
      mergeInquirySources({
        inquiriesDocs,
        enquiriesDocs,
        studentDocs,
        userDocs,
        batchMap,
      })
    );
  };

  fetchBatchNameMap().then((map) => {
    batchMap = map;
    emit();
  });

  // Also check legacy `enquiries` collection once
  getDocs(collection(db, 'enquiries'))
    .then((snap) => {
      enquiriesDocs = snap.docs;
      emit();
    })
    .catch(() => {});

  const unsubInquiries = onSnapshot(
    collection(db, 'inquiries'),
    (snap) => {
      inquiriesDocs = snap.docs;
      hasInquiriesLoaded = true;
      emit();
    },
    (err) => {
      console.error('Error listening to inquiries:', err);
      if (onError) onError(err);
    }
  );

  const unsubStudents = onSnapshot(
    collection(db, 'students'),
    (snap) => {
      studentDocs = snap.docs;
      emit();
    },
    (err) => {
      console.warn('Students snapshot skipped in enquiries listener:', err);
    }
  );

  const unsubUsers = onSnapshot(
    query(collection(db, 'users'), where('role', '==', 'student')),
    (snap) => {
      userDocs = snap.docs;
      emit();
    },
    (err) => {
      console.warn('Student users snapshot skipped in enquiries listener:', err);
    }
  );

  return () => {
    unsubInquiries();
    unsubStudents();
    unsubUsers();
  };
};
