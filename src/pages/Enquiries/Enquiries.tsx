import React, { useState, useEffect, useMemo } from 'react';
import { Check, CalendarPlus, Globe, Smartphone, MessageSquare, Star, Layers } from 'lucide-react';
import DataTable, { type Column, extractTimestamp } from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Select from '../../components/forms/Select';
import { db } from '../../config/firebase';
import { collection, query, getDocs, doc, updateDoc, deleteDoc, where, addDoc, onSnapshot } from 'firebase/firestore';
import {
  fetchMergedEnquiries,
  subscribeToMergedEnquiries,
  getInquirySourceMeta,
  normalizePhone10,
  type InquiryRecord,
} from '../../utils/enquiriesHelper';
import '../../components/ui/TableStyles.css';

type Inquiry = InquiryRecord;

interface WebsiteFeedbackRecord {
  documentId: string;
  reviewerName: string;
  course: string;
  roleLabel: string;
  rating: number;
  comment: string;
  createdAt?: any;
}

interface Batch {
  documentId: string;
  batchName: string;
  courseId?: string;
  courseName?: string;
}

const Enquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [feedbacks, setFeedbacks] = useState<WebsiteFeedbackRecord[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'feedbacks'>('enquiries');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'website' | 'mobile' | 'pending' | 'assigned'>('all');

  // Assign Batch Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState('');

  const fetchInquiries = async () => {
    try {
      setIsLoading(true);
      const fetchedInquiries = await fetchMergedEnquiries();
      setInquiries(fetchedInquiries);
    } catch (error) {
      console.error("Error fetching inquiries:", error);
      alert("Failed to load inquiries.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const bq = query(collection(db, 'batches'), where('status', '==', 'active'));
      const querySnapshot = await getDocs(bq);
      const fetchedBatches: Batch[] = [];
      querySnapshot.forEach((doc) => {
        fetchedBatches.push({ documentId: doc.id, ...doc.data() } as Batch);
      });
      setBatches(fetchedBatches);
    } catch (error) {
      console.error("Error fetching batches:", error);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    const unsub = subscribeToMergedEnquiries(
      (fetchedInquiries) => {
        setInquiries(fetchedInquiries);
        setIsLoading(false);
      },
      (error) => {
        console.error("Error listening to inquiries:", error);
        fetchInquiries();
      }
    );

    fetchBatches();

    const unsubFeedbacks = onSnapshot(
      collection(db, 'testimonials'),
      (snap) => {
        const list: WebsiteFeedbackRecord[] = snap.docs.map((d) => {
          const data = d.data() || {};
          return {
            documentId: d.id,
            reviewerName: data.reviewerName || 'Student',
            course: data.course || 'Spoken English',
            roleLabel: data.roleLabel || 'Student',
            rating: Number(data.rating) || 5,
            comment: data.comment || '',
            createdAt: data.createdAt || null,
          };
        });
        setFeedbacks(list);
      },
      (err) => {
        console.warn('Could not listen to testimonials:', err);
      }
    );

    return () => {
      unsub();
      unsubFeedbacks();
    };
  }, []);

  const enquiryStats = useMemo(() => {
    let websiteCount = 0;
    let mobileCount = 0;
    let pendingCount = 0;

    inquiries.forEach((inq) => {
      const meta = getInquirySourceMeta(inq);
      if (meta.channel === 'website') websiteCount++;
      if (meta.channel === 'mobile') mobileCount++;
      const s = String(inq.status || 'pending').toLowerCase().trim();
      if (s === 'pending' || s === 'new') pendingCount++;
    });

    return {
      total: inquiries.length,
      websiteCount,
      mobileCount,
      pendingCount,
    };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      const meta = getInquirySourceMeta(inq);
      const s = String(inq.status || 'pending').toLowerCase().trim();
      if (sourceFilter === 'website') return meta.channel === 'website';
      if (sourceFilter === 'mobile') return meta.channel === 'mobile';
      if (sourceFilter === 'pending') return s === 'pending' || s === 'new';
      if (sourceFilter === 'assigned') return s === 'assigned';
      return true;
    });
  }, [inquiries, sourceFilter]);

  const handleDeleteFeedback = async (fb: WebsiteFeedbackRecord) => {
    if (!fb.documentId) return;
    if (window.confirm(`Delete feedback from "${fb.reviewerName}"?`)) {
      try {
        await deleteDoc(doc(db, 'testimonials', fb.documentId));
      } catch (err) {
        console.error('Failed to delete feedback:', err);
        alert('Failed to delete feedback');
      }
    }
  };

  const buildPersistedInquiryPayload = (inquiry: Inquiry, extraFields: Record<string, any>) => ({
    studentId: inquiry.studentId || '',
    studentName: inquiry.studentName || 'Student',
    parentName: inquiry.parentName || '',
    parentOrHusbandName: inquiry.parentOrHusbandName || inquiry.parentName || '',
    phone: inquiry.phone || '',
    mobile: inquiry.mobile || inquiry.phone || '',
    address: inquiry.address || '',
    dob: inquiry.dob || '',
    courseId: inquiry.courseId || '',
    courseName: inquiry.courseName || 'Student Registration (Free Demo)',
    notes: inquiry.notes || '',
    source: inquiry.source || 'mobile_registration',
    submittedAt: inquiry.submittedAt || new Date().toISOString(),
    createdAt: inquiry.createdAt || new Date(),
    ...extraFields,
  });

  const handleUpdateStatus = async (inquiry: Inquiry, newStatus: string) => {
    try {
      if (inquiry.isSyntheticRegistration) {
        await addDoc(
          collection(db, 'inquiries'),
          buildPersistedInquiryPayload(inquiry, { status: newStatus })
        );
      } else {
        const targetCollection = inquiry.sourceCollection === 'enquiries' ? 'enquiries' : 'inquiries';
        const docRef = doc(db, targetCollection, inquiry.documentId);
        await updateDoc(docRef, { status: newStatus });
      }
      fetchInquiries();
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    }
  };

  const handleAssignBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !selectedBatchId) return;

    const selectedBatch = batches.find(b => b.documentId === selectedBatchId);
    if (!selectedBatch) return;

    try {
      // 1. Update or Create Inquiry Status
      if (selectedInquiry.isSyntheticRegistration) {
        await addDoc(
          collection(db, 'inquiries'),
          buildPersistedInquiryPayload(selectedInquiry, {
            status: 'assigned',
            assignedBatchId: selectedBatch.documentId,
            assignedBatchName: selectedBatch.batchName,
          })
        );
      } else {
        const targetCollection =
          selectedInquiry.sourceCollection === 'enquiries' ? 'enquiries' : 'inquiries';
        const docRef = doc(db, targetCollection, selectedInquiry.documentId);
        await updateDoc(docRef, {
          status: 'assigned',
          assignedBatchId: selectedBatch.documentId,
          assignedBatchName: selectedBatch.batchName,
        });
      }

      // 2. Add / Update Student in users collection
      const rawDigits = String(selectedInquiry.phone || '').replace(/[^0-9]/g, '');
      const cleanPhone = normalizePhone10(rawDigits);
      const phoneCandidates = Array.from(new Set([cleanPhone, rawDigits].filter(Boolean)));

      let matchedUserDocId: string | null = null;
      let matchedUserData: any = null;

      if (selectedInquiry.studentId) {
        try {
          const byIdSnap = await getDocs(
            query(collection(db, 'users'), where('uid', '==', selectedInquiry.studentId))
          );
          if (!byIdSnap.empty) {
            matchedUserDocId = byIdSnap.docs[0].id;
            matchedUserData = byIdSnap.docs[0].data();
          }
        } catch { }
      }

      for (const phoneVal of phoneCandidates) {
        if (matchedUserDocId) break;
        const pSnap = await getDocs(query(collection(db, 'users'), where('phone', '==', phoneVal)));
        if (!pSnap.empty) {
          matchedUserDocId = pSnap.docs[0].id;
          matchedUserData = pSnap.docs[0].data();
          break;
        }
        const mSnap = await getDocs(query(collection(db, 'users'), where('mobile', '==', phoneVal)));
        if (!mSnap.empty) {
          matchedUserDocId = mSnap.docs[0].id;
          matchedUserData = mSnap.docs[0].data();
          break;
        }
      }

      if (matchedUserDocId && matchedUserData) {
        await updateDoc(doc(db, 'users', matchedUserDocId), {
          role: matchedUserData.role || 'student',
          status: 'active',
          batchIds: Array.from(new Set([...(matchedUserData.batchIds || []), selectedBatch.documentId])),
          courseIds: Array.from(new Set([...(matchedUserData.courseIds || []), selectedBatch.courseId || ''].filter(Boolean))),
          batchId: matchedUserData.batchId || selectedBatch.documentId,
          courseId: matchedUserData.courseId || selectedBatch.courseId || '',
        });
      } else if (selectedInquiry.studentId) {
        await updateDoc(doc(db, 'users', selectedInquiry.studentId), {
          batchIds: [selectedBatch.documentId],
          courseIds: selectedBatch.courseId ? [selectedBatch.courseId] : [],
          batchId: selectedBatch.documentId,
          courseId: selectedBatch.courseId || '',
        }).catch(async () => {
          await addDoc(collection(db, 'users'), {
            name: selectedInquiry.studentName,
            phone: cleanPhone,
            mobile: cleanPhone,
            role: 'student',
            status: 'active',
            batchIds: [selectedBatch.documentId],
            courseIds: selectedBatch.courseId ? [selectedBatch.courseId] : [],
            joiningDate: new Date(),
          });
        });
      } else {
        // Create new student
        await addDoc(collection(db, 'users'), {
          name: selectedInquiry.studentName,
          phone: cleanPhone,
          mobile: cleanPhone,
          role: 'student',
          status: 'active',
          batchIds: [selectedBatch.documentId],
          courseIds: selectedBatch.courseId ? [selectedBatch.courseId] : [],
          joiningDate: new Date()
        });
      }

      if (selectedInquiry.studentDocId) {
        await updateDoc(doc(db, 'students', selectedInquiry.studentDocId), {
          batchIds: [selectedBatch.documentId],
          courseIds: selectedBatch.courseId ? [selectedBatch.courseId] : [],
        }).catch(() => {});
      }

      setIsModalOpen(false);
      setSelectedInquiry(null);
      setSelectedBatchId('');
      fetchInquiries();
      if (selectedInquiry.source === 'mobile_registration') {
        alert('Student approved and activated. They should log in with the password they created in the mobile app; approval does not change their password.');
      }
    } catch (error) {
      console.error("Error assigning batch:", error);
      alert("Failed to assign batch.");
    }
  };

  const openAssignModal = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setSelectedBatchId('');
    setIsModalOpen(true);
  };

  const handleDelete = async (inquiry: Inquiry) => {
    if (!inquiry.documentId) return;
    if (window.confirm('Are you sure you want to delete this inquiry?')) {
      try {
        if (inquiry.isSyntheticRegistration) {
          if (inquiry.studentId) {
            await updateDoc(doc(db, 'users', inquiry.studentId), {
              inquiryDismissed: true,
            }).catch(() => {});
          }
          if (inquiry.studentDocId) {
            await updateDoc(doc(db, 'students', inquiry.studentDocId), {
              inquiryDismissed: true,
            }).catch(() => {});
          }
          fetchInquiries();
          return;
        }

        if (inquiry.status === 'assigned' && inquiry.assignedBatchId) {
          const rawDigits = String(inquiry.phone || '').replace(/[^0-9]/g, '');
          const cleanPhone = normalizePhone10(rawDigits);
          const phoneCandidates = Array.from(new Set([cleanPhone, rawDigits].filter(Boolean)));

          for (const phoneVal of phoneCandidates) {
            const pSnap = await getDocs(query(collection(db, 'users'), where('phone', '==', phoneVal)));
            if (!pSnap.empty) {
              const userDoc = pSnap.docs[0];
              const userData = userDoc.data();
              await updateDoc(doc(db, 'users', userDoc.id), {
                batchIds: (userData.batchIds || []).filter((id: string) => id !== inquiry.assignedBatchId)
              });
              break;
            }
            const mSnap = await getDocs(query(collection(db, 'users'), where('mobile', '==', phoneVal)));
            if (!mSnap.empty) {
              const userDoc = mSnap.docs[0];
              const userData = userDoc.data();
              await updateDoc(doc(db, 'users', userDoc.id), {
                batchIds: (userData.batchIds || []).filter((id: string) => id !== inquiry.assignedBatchId)
              });
              break;
            }
          }
        }

        const targetCollection = inquiry.sourceCollection === 'enquiries' ? 'enquiries' : 'inquiries';
        await deleteDoc(doc(db, targetCollection, inquiry.documentId));

        if (
          inquiry.studentId &&
          (inquiry.source === 'mobile_registration' || inquiry.source === 'web_registration')
        ) {
          await updateDoc(doc(db, 'users', inquiry.studentId), {
            inquiryDismissed: true,
          }).catch(() => {});
        }
        fetchInquiries();
      } catch (error) {
        console.error("Error deleting inquiry:", error);
        alert("Failed to delete inquiry");
      }
    }
  };

  const columns: Column<Inquiry>[] = [
    {
      key: 'studentName',
      header: 'Student Name',
      render: (row) => (
        <div>
          <span className="font-bold text-gray-800">{row.studentName}</span>
          {row.parentName && (
            <div className="text-xs text-gray-500">Parent: {row.parentName}</div>
          )}
        </div>
      )
    },
    {
      key: 'source',
      header: 'Inquiry Type / Source',
      exportValue: (row) => getInquirySourceMeta(row).label,
      render: (row) => {
        const meta = getInquirySourceMeta(row);
        return (
          <div className="flex flex-col gap-1">
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                backgroundColor: meta.badgeBg,
                color: meta.badgeColor,
                border: `1px solid ${meta.badgeBorder}`,
                width: 'fit-content',
              }}
            >
              {meta.channel === 'website' ? (
                <Globe size={12} />
              ) : meta.channel === 'mobile' ? (
                <Smartphone size={12} />
              ) : (
                <Layers size={12} />
              )}
              {meta.label}
            </span>
            {row.preferredMode && (
              <span className="text-xs text-gray-500 font-medium">
                Mode: {row.preferredMode === 'online' ? 'Online' : 'Offline'}
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'phone',
      header: 'Phone Number',
      render: (row) => (
        <div>
          <span className="text-gray-600 font-medium">{row.phone}</span>
          {row.email && <div className="text-xs text-gray-500">{row.email}</div>}
        </div>
      )
    },
    {
      key: 'courseName',
      header: 'Interested Course',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-blue-700 font-medium">{row.courseName || '-'}</span>
          {row.assignedBatchName && (
            <span className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <Check size={12} /> {row.assignedBatchName}
            </span>
          )}
        </div>
      )
    },
    {
      key: 'notes',
      header: 'Notes / Time',
      render: (row) => <div className="max-w-xs truncate text-gray-500" title={row.notes}>{row.notes || '-'}</div>
    },
    {
      key: 'createdAt',
      header: 'Date',
      exportValue: (row) => {
        const ts = extractTimestamp(row.createdAt || row.submittedAt || row.timestamp || row.date);
        return ts ? new Date(ts).toLocaleDateString() : '';
      },
      render: (row) => {
        const ts = extractTimestamp(row.createdAt || row.submittedAt || row.timestamp || row.date);
        return (
          <span className="text-sm text-gray-500">
            {ts ? new Date(ts).toLocaleDateString() : '-'}
          </span>
        );
      }
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const statusNorm = (row.status || 'pending').toLowerCase().trim();
        let badgeClass = 'inactive'; 
        if (statusNorm === 'resolved' || statusNorm === 'contacted' || statusNorm === 'assigned') badgeClass = 'active';
        if (statusNorm === 'pending' || statusNorm === 'new') badgeClass = 'pending';
        
        return (
          <div className="flex gap-2 items-center">
            <span className={`dt-badge ${badgeClass}`}>
              {statusNorm ? statusNorm.charAt(0).toUpperCase() + statusNorm.slice(1) : 'Pending'}
            </span>
            {(statusNorm === 'pending' || statusNorm === 'new') && (
              <>
                <button 
                  title="Mark as Contacted"
                  onClick={() => handleUpdateStatus(row, 'contacted')}
                  className="text-green-600 hover:bg-green-50 p-1 rounded transition-colors"
                >
                  <Check size={16} />
                </button>
                <button 
                  title="Assign Batch"
                  onClick={() => openAssignModal(row)}
                  className="text-blue-600 hover:bg-blue-50 p-1 rounded transition-colors"
                >
                  <CalendarPlus size={16} />
                </button>
              </>
            )}
            {statusNorm === 'contacted' && (
              <button 
                title="Assign Batch"
                onClick={() => openAssignModal(row)}
                className="text-blue-600 hover:bg-blue-50 p-1 rounded transition-colors"
              >
                <CalendarPlus size={16} />
              </button>
            )}
          </div>
        );
      }
    }
  ];

  const feedbackColumns: Column<WebsiteFeedbackRecord>[] = [
    {
      key: 'reviewerName',
      header: 'Reviewer',
      render: (row) => (
        <div>
          <div className="font-bold text-gray-800">{row.reviewerName}</div>
          <div className="text-xs text-gray-500">{row.roleLabel}</div>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (row) => <span className="text-blue-700 font-semibold">{row.course}</span>,
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (row) => (
        <div className="flex items-center gap-1 text-amber-500 font-bold">
          <Star size={14} fill="#f59e0b" />
          <span>{row.rating}/5</span>
        </div>
      ),
    },
    {
      key: 'comment',
      header: 'Feedback Message',
      render: (row) => (
        <div className="max-w-md text-sm text-gray-700" title={row.comment}>
          {row.comment}
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Enquiries &amp; Website Feedbacks</h1>
          <div className="breadcrumbs">
            <span>Dashboard</span> <span className="separator">/</span> <span className="current">Enquiries</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'enquiries' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('enquiries')}
          >
            <Globe size={15} />
            <span>Enquiries ({enquiryStats.total})</span>
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'feedbacks' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('feedbacks')}
          >
            <MessageSquare size={15} />
            <span>Website Feedbacks ({feedbacks.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'enquiries' ? (
        <>
          {/* Source Breakdown KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div className="card" style={{ padding: '16px 18px', borderLeft: '4px solid #4f46e5' }}>
              <div className="text-xs font-bold uppercase text-gray-500">Total Enquiries</div>
              <div className="text-2xl font-extrabold text-gray-900 mt-1">{enquiryStats.total}</div>
            </div>
            <div className="card" style={{ padding: '16px 18px', borderLeft: '4px solid #2563eb' }}>
              <div className="text-xs font-bold uppercase text-blue-600 flex items-center gap-1">
                <Globe size={13} /> From Website (Demo / Contact)
              </div>
              <div className="text-2xl font-extrabold text-blue-700 mt-1">{enquiryStats.websiteCount}</div>
            </div>
            <div className="card" style={{ padding: '16px 18px', borderLeft: '4px solid #7e22ce' }}>
              <div className="text-xs font-bold uppercase text-purple-600 flex items-center gap-1">
                <Smartphone size={13} /> From Mobile App
              </div>
              <div className="text-2xl font-extrabold text-purple-700 mt-1">{enquiryStats.mobileCount}</div>
            </div>
            <div className="card" style={{ padding: '16px 18px', borderLeft: '4px solid #e11d48' }}>
              <div className="text-xs font-bold uppercase text-rose-600">Pending Follow-up</div>
              <div className="text-2xl font-extrabold text-rose-700 mt-1">{enquiryStats.pendingCount}</div>
            </div>
          </div>

          {/* Quick Channel & Status Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {[
              { id: 'all', label: `All (${enquiryStats.total})` },
              { id: 'website', label: `Website (${enquiryStats.websiteCount})` },
              { id: 'mobile', label: `Mobile App (${enquiryStats.mobileCount})` },
              { id: 'pending', label: `Pending (${enquiryStats.pendingCount})` },
              { id: 'assigned', label: 'Assigned' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSourceFilter(f.id as any)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: sourceFilter === f.id ? '1px solid #e11d48' : '1px solid #cbd5e1',
                  backgroundColor: sourceFilter === f.id ? '#e11d48' : '#ffffff',
                  color: sourceFilter === f.id ? '#ffffff' : '#334155',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <DataTable
            title="Recent Inquiries"
            data={filteredInquiries}
            columns={columns}
            onDelete={handleDelete}
            onRefresh={fetchInquiries}
            searchPlaceholder="Search enquiries by name, phone, course, or source..."
            isLoading={isLoading}
          />
        </>
      ) : (
        <DataTable
          title="Live Website Feedbacks & Testimonials"
          data={feedbacks}
          columns={feedbackColumns}
          onDelete={handleDeleteFeedback}
          searchPlaceholder="Search feedbacks by reviewer or course..."
          isLoading={isLoading}
        />
      )}

      {/* Assign Batch Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Assign Batch">
        <form onSubmit={handleAssignBatchSubmit} className="modal-form">
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-1">Student:</p>
            <p className="font-medium">{selectedInquiry?.studentName}</p>
          </div>
          
          <Select 
            label="Select Batch"
            options={[
              { label: 'Select a batch...', value: '' },
              ...batches.map(b => ({
                label: b.batchName,
                value: b.documentId
              }))
            ]}
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            required
          />

          <div className="modal-form-footer">
            <button type="button" className="btn-modal-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-modal-primary" disabled={!selectedBatchId}>
              Confirm Batch Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Enquiries;
