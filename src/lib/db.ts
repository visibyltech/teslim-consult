import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  CmsBlock,
  InstallmentFrequency,
  PaymentGateway,
  PaymentOption,
  PropertyItem,
} from '../types/domain';
import { BRIT_PROPERTIES, DEFAULT_CMS_BLOCKS } from '../data/catalog';

function makeDocId(prefix: string): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${stamp}_${rand}`;
}

export async function createEnquiryRecord(input: {
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  division: string;
  subject: string;
  message: string;
}) {
  const id = makeDocId('enq');
  const path = 'enquiries';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId.slice(0, 128),
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      phone: (input.phone || '').trim().slice(0, 40),
      division: input.division.trim().slice(0, 80),
      subject: input.subject.trim().slice(0, 160),
      message: input.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createPropertyReservation(input: {
  userId: string;
  propertyId: string;
  propertyName: string;
  requestType: 'inspection' | 'reservation';
  plots: number;
  paymentOption: PaymentOption;
  preferredDate?: string;
  quotedAmount: number;
  notes?: string;
}) {
  const id = makeDocId('res');
  const path = 'reservations';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      propertyId: input.propertyId,
      propertyName: input.propertyName.slice(0, 140),
      requestType: input.requestType,
      plots: Math.max(1, Math.min(100, Math.round(input.plots))),
      paymentOption: input.paymentOption,
      preferredDate: (input.preferredDate || '').slice(0, 40),
      quotedAmount: Math.max(0, Math.round(input.quotedAmount)),
      notes: (input.notes || '').trim().slice(0, 1000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: input.userId,
      title: input.requestType === 'inspection' ? 'Inspection Request Logged' : 'Plot Reservation Submitted',
      message: `${input.propertyName} (${input.plots} plot${input.plots > 1 ? 's' : ''}) has been recorded for advisor confirmation.`,
      category: 'Properties',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createInvestmentApplication(input: {
  userId: string;
  offeringId: string;
  offeringName: string;
  locationTier: string;
  amount: number;
  tenureMonths: number;
  advertisedRatePercent: number;
  commissionPercent: number;
  paymentOption: 'outright' | 'pay_small_small';
  notes?: string;
}) {
  const id = makeDocId('inv');
  const path = 'investmentApplications';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      offeringId: input.offeringId,
      offeringName: input.offeringName.slice(0, 160),
      locationTier: input.locationTier.slice(0, 80),
      amount: Math.max(250_000, Math.round(input.amount)),
      tenureMonths: Math.max(1, Math.min(60, Math.round(input.tenureMonths))),
      advertisedRatePercent: input.advertisedRatePercent,
      commissionPercent: input.commissionPercent,
      riskDisclosureAccepted: true,
      paymentOption: input.paymentOption,
      status: 'submitted',
      notes: (input.notes || '').trim().slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: input.userId,
      title: 'Investment Application Received',
      message: `${input.offeringName} application for ₦${Math.round(input.amount).toLocaleString()} is queued for review. Returns are not guaranteed.`,
      category: 'Highbridge',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createInsuranceApplication(input: {
  userId: string;
  planId: string;
  planName: string;
  beneficiaryName: string;
  assetOrVehicleRef?: string;
  paymentFrequency: 'monthly' | 'annual' | 'pay_small_small';
  estimatedPremium: number;
  notes?: string;
}) {
  const id = makeDocId('ins');
  const path = 'insuranceApplications';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      planId: input.planId,
      planName: input.planName.slice(0, 140),
      beneficiaryName: input.beneficiaryName.trim().slice(0, 120),
      assetOrVehicleRef: (input.assetOrVehicleRef || '').trim().slice(0, 160),
      paymentFrequency: input.paymentFrequency,
      estimatedPremium: Math.max(0, Math.round(input.estimatedPremium)),
      status: 'submitted',
      notes: (input.notes || '').trim().slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: input.userId,
      title: 'Insurance Application Submitted',
      message: `Your application for ${input.planName} is awaiting underwriting confirmation.`,
      category: 'Insurance',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createTechOrder(input: {
  userId: string;
  orderType: 'package' | 'quotation';
  packageName: string;
  sector: string;
  businessName: string;
  amount: number;
  paymentOption: PaymentOption;
  requirements?: string;
}) {
  const id = makeDocId('tech');
  const path = 'techOrders';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      orderType: input.orderType,
      packageName: input.packageName.slice(0, 140),
      sector: input.sector.slice(0, 100),
      businessName: input.businessName.trim().slice(0, 140),
      amount: Math.max(0, Math.round(input.amount)),
      paymentOption: input.paymentOption,
      requirements: (input.requirements || '').trim().slice(0, 1500),
      status: 'submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: input.userId,
      title: input.orderType === 'package' ? 'Technology Order Placed' : 'Quotation Request Logged',
      message: `${input.packageName} for ${input.businessName} (${input.sector}) has been submitted.`,
      category: 'Technology',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createBnplApplication(input: {
  userId: string;
  itemCategory: string;
  itemTitle: string;
  requestedAmount: number;
  tenorMonths: number;
  monthlyIncome: number;
  employmentStatus: string;
  providerName: string;
}) {
  const id = makeDocId('bnpl');
  const path = 'bnplApplications';
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      itemCategory: input.itemCategory.slice(0, 80),
      itemTitle: input.itemTitle.trim().slice(0, 160),
      requestedAmount: Math.max(10_000, Math.round(input.requestedAmount)),
      tenorMonths: Math.max(1, Math.min(36, Math.round(input.tenorMonths))),
      monthlyIncome: Math.max(0, Math.round(input.monthlyIncome)),
      employmentStatus: input.employmentStatus.slice(0, 80),
      providerName: input.providerName.slice(0, 100),
      status: 'pending_provider_review',
      decisionNotes: 'Awaiting independent credit provider assessment.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: input.userId,
      title: 'BNPL Application Submitted',
      message: `Your financing request for ${input.itemTitle} is pending independent provider approval.`,
      category: 'Financing',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createInstallmentPlanWithLedger(input: {
  userId: string;
  itemCategory: string;
  itemTitle: string;
  totalAmount: number;
  depositAmount: number;
  frequency: InstallmentFrequency;
  installmentCount: number;
}) {
  const planId = makeDocId('pss');
  const total = Math.max(5_000, Math.round(input.totalAmount));
  const deposit = Math.max(0, Math.min(total, Math.round(input.depositAmount)));
  const count = Math.max(1, Math.min(36, Math.round(input.installmentCount)));
  const remainder = Math.max(0, total - deposit);
  const installmentAmount = Math.ceil(remainder / count);

  const stepDays = input.frequency === 'daily' ? 1 : input.frequency === 'weekly' ? 7 : 30;
  const firstDue = new Date(Date.now() + stepDays * 86_400_000);
  const nextDueDate = firstDue.toISOString().slice(0, 10);

  try {
    const planRef = doc(db, 'installmentPlans', planId);
    await setDoc(planRef, {
      userId: input.userId,
      itemCategory: input.itemCategory.slice(0, 80),
      itemTitle: input.itemTitle.trim().slice(0, 160),
      totalAmount: total,
      depositAmount: deposit,
      frequency: input.frequency,
      installmentCount: count,
      installmentAmount,
      paidAmount: 0,
      balanceAmount: total,
      nextDueDate,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Write bounded schedule entries in a single batch (max 36 installments)
    const batch = writeBatch(db);
    for (let i = 1; i <= count; i++) {
      const due = new Date(Date.now() + stepDays * i * 86_400_000).toISOString().slice(0, 10);
      const entryId = `inst_${String(i).padStart(2, '0')}`;
      const amount = i === count ? Math.max(0, remainder - installmentAmount * (count - 1)) : installmentAmount;
      batch.set(doc(db, 'installmentPlans', planId, 'ledger', entryId), {
        userId: input.userId,
        planId,
        sequence: i,
        dueDate: due,
        amount: Math.max(0, amount),
        status: 'scheduled',
        gatewayReference: '',
        receiptNumber: '',
        paidAt: '',
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();

    await createNotification({
      userId: input.userId,
      title: 'Pay Small Small Plan Created',
      message: `${input.itemTitle} configured with ${count} ${input.frequency} installments of ₦${installmentAmount.toLocaleString()}.`,
      category: 'Financing',
    });

    return planId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `installmentPlans/${planId}`);
  }
}

export async function recordPaymentAttempt(input: {
  userId: string;
  reference: string;
  gateway: PaymentGateway;
  purpose: string;
  relatedId?: string;
  amount: number;
  status: 'initialized' | 'pending_verification';
}) {
  const path = 'payments';
  const id = input.reference.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120) || makeDocId('pay');
  try {
    await setDoc(doc(db, path, id), {
      userId: input.userId,
      reference: id,
      gateway: input.gateway,
      purpose: input.purpose.slice(0, 160),
      relatedId: (input.relatedId || '').slice(0, 128),
      amount: Math.max(100, Math.round(input.amount)),
      currency: 'NGN',
      status: input.status,
      receiptNumber: '',
      verifiedAt: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  category: string;
}) {
  const id = makeDocId('ntf');
  try {
    await setDoc(doc(db, 'notifications', id), {
      userId: input.userId,
      title: input.title.slice(0, 140),
      message: input.message.slice(0, 500),
      category: input.category.slice(0, 60),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Notification notice:', error);
  }
}

export async function loadCollectionForUser(collectionName: string, uid: string, isAdminUser: boolean) {
  try {
    const colRef = collection(db, collectionName);
    const q = isAdminUser
      ? query(colRef, limit(100))
      : query(colRef, where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function loadPlanLedger(planId: string, uid: string, isAdminUser: boolean) {
  const path = `installmentPlans/${planId}/ledger`;
  try {
    const colRef = collection(db, 'installmentPlans', planId, 'ledger');
    const q = isAdminUser
      ? query(colRef, limit(50))
      : query(colRef, where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const rows: (Record<string, unknown> & { id: string })[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Record<string, unknown>),
    }));
    return rows.sort((a, b) => Number(a.sequence || 0) - Number(b.sequence || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadPublicCatalog(): Promise<{
  properties: PropertyItem[];
  cmsBlocks: Record<string, CmsBlock>;
}> {
  let properties: PropertyItem[] = BRIT_PROPERTIES;
  const cmsBlocks: Record<string, CmsBlock> = { ...DEFAULT_CMS_BLOCKS };

  try {
    const propSnap = await getDocs(query(collection(db, 'properties'), limit(40)));
    if (!propSnap.empty) {
      properties = propSnap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const fallback = BRIT_PROPERTIES.find((p) => p.id === d.id);
        return {
          id: d.id,
          name: String(data.name || fallback?.name || 'Estate'),
          location: String(data.location || fallback?.location || ''),
          state: String(data.state || fallback?.state || ''),
          plotSize: String(data.plotSize || '400sqm'),
          price: Number(data.price || fallback?.price || 0),
          monthlyPlan: data.monthlyPlan ? Number(data.monthlyPlan) : fallback?.monthlyPlan,
          monthlyPlanLabel: data.monthlyPlan
            ? `₦${Math.round(Number(data.monthlyPlan) / 1000)}K monthly advertised plan`
            : fallback?.monthlyPlanLabel,
          titleDoc: String(data.titleDoc || fallback?.titleDoc || 'Survey & Allocation Package'),
          status: (data.status as PropertyItem['status']) || 'Available',
          summary: String(data.summary || fallback?.summary || ''),
          highlights: fallback?.highlights || ['400sqm standard plot'],
          imageUrl: String(data.imageUrl || fallback?.imageUrl || BRIT_PROPERTIES[0].imageUrl),
          gallery: fallback?.gallery || [String(data.imageUrl || BRIT_PROPERTIES[0].imageUrl)],
        };
      });
    }
  } catch {
    // Use bundled catalog defaults gracefully before admin seeds Firestore.
  }

  try {
    const cmsSnap = await getDocs(query(collection(db, 'cmsPages'), limit(20)));
    cmsSnap.forEach((d) => {
      const data = d.data() as Record<string, unknown>;
      cmsBlocks[d.id] = {
        slug: d.id,
        headline: String(data.headline || ''),
        body: String(data.body || ''),
        ctaLabel: data.ctaLabel ? String(data.ctaLabel) : undefined,
      };
    });
  } catch {
    // Fallback to default CMS blocks.
  }

  return { properties, cmsBlocks };
}

export async function adminSeedCatalogAndCms() {
  try {
    const batch = writeBatch(db);
    for (const prop of BRIT_PROPERTIES) {
      batch.set(doc(db, 'properties', prop.id), {
        id: prop.id,
        name: prop.name,
        location: prop.location,
        state: prop.state,
        plotSize: prop.plotSize,
        price: prop.price,
        monthlyPlan: prop.monthlyPlan || 0,
        titleDoc: prop.titleDoc,
        status: prop.status,
        summary: prop.summary,
        imageUrl: prop.imageUrl,
        updatedAt: serverTimestamp(),
      });
    }
    for (const block of Object.values(DEFAULT_CMS_BLOCKS)) {
      batch.set(doc(db, 'cmsPages', block.slug), {
        slug: block.slug,
        headline: block.headline,
        body: block.body,
        ctaLabel: block.ctaLabel || '',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'properties/cmsPages');
  }
}

export async function adminSaveProperty(prop: {
  id: string;
  name: string;
  location: string;
  state: string;
  plotSize: string;
  price: number;
  monthlyPlan?: number;
  titleDoc: string;
  status: PropertyItem['status'];
  summary: string;
  imageUrl: string;
}) {
  const safeId = prop.id.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase().slice(0, 120);
  try {
    await setDoc(doc(db, 'properties', safeId), {
      id: safeId,
      name: prop.name.trim().slice(0, 140),
      location: prop.location.trim().slice(0, 140),
      state: prop.state.trim().slice(0, 80),
      plotSize: prop.plotSize.trim().slice(0, 40),
      price: Math.max(0, Math.round(prop.price)),
      monthlyPlan: Math.max(0, Math.round(prop.monthlyPlan || 0)),
      titleDoc: prop.titleDoc.trim().slice(0, 120),
      status: prop.status,
      summary: prop.summary.trim().slice(0, 600),
      imageUrl: prop.imageUrl.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `properties/${safeId}`);
  }
}

export async function adminDeleteProperty(id: string) {
  try {
    await deleteDoc(doc(db, 'properties', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
  }
}

export async function adminSaveCmsBlock(block: CmsBlock) {
  try {
    await setDoc(doc(db, 'cmsPages', block.slug), {
      slug: block.slug,
      headline: block.headline.trim().slice(0, 200),
      body: block.body.trim().slice(0, 2000),
      ctaLabel: (block.ctaLabel || '').trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cmsPages/${block.slug}`);
  }
}

export async function adminUpdateRecordStatus(
  collectionName: string,
  docId: string,
  patch: Record<string, unknown>,
) {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${docId}`);
  }
}

export async function adminVerifyInstallmentPayment(input: {
  planId: string;
  entryId: string;
  entryAmount: number;
  currentPaid: number;
  totalAmount: number;
  gatewayReference: string;
  userId: string;
}) {
  const newPaid = Math.min(input.totalAmount, input.currentPaid + input.entryAmount);
  const newBalance = Math.max(0, input.totalAmount - newPaid);
  const receiptNumber = `RCP-${Date.now().toString(36).toUpperCase()}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'installmentPlans', input.planId, 'ledger', input.entryId), {
      status: 'verified',
      gatewayReference: input.gatewayReference.slice(0, 120),
      receiptNumber,
      paidAt: new Date().toISOString().slice(0, 10),
    });
    batch.update(doc(db, 'installmentPlans', input.planId), {
      paidAmount: newPaid,
      balanceAmount: newBalance,
      status: newBalance === 0 ? 'completed' : 'active',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    await createNotification({
      userId: input.userId,
      title: 'Installment Verified',
      message: `Payment of ₦${input.entryAmount.toLocaleString()} verified. Receipt: ${receiptNumber}.`,
      category: 'Receipts',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `installmentPlans/${input.planId}`);
  }
}

export async function cancelOwnReservation(docId: string) {
  try {
    await updateDoc(doc(db, 'reservations', docId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reservations/${docId}`);
  }
}

export async function markNotificationRead(docId: string) {
  try {
    await updateDoc(doc(db, 'notifications', docId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${docId}`);
  }
}

export async function loadAdminUsers() {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}
