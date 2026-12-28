import bcrypt from 'bcryptjs';
import {
  AttendanceStatus,
  BookingStatus,
  BudgetCategory,
  DeliveryStatus,
  DeliveryType,
  DocumentCategory,
  EventCategory,
  EventStatus,
  InvoiceStatus,
  InvoiceType,
  ParticipantCategory,
  PaymentConfirmationStatus,
  PaymentMethod,
  PaymentStatus,
  POStatus,
  Priority,
  QuotationStatus,
  RegistrationStatus,
  RequirementStatus,
  Role,
  TaskStatus,
  TransportStatus,
  TravelMode,
  TripType,
  VendorApprovalStatus,
  VerificationStatus,
  ApprovalStatus,
} from '@prisma/client';
import { prisma } from '../src/config/database';

async function main() {
  console.log('Seeding Event Management ERP database...');

  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 1. Companies / Clients
  const abcCorp = await prisma.company.upsert({
    where: { companyCode: 'CMP-26001' },
    update: {},
    create: {
      companyCode: 'CMP-26001',
      companyName: 'ABC Technologies Pvt. Ltd.',
      contactPerson: 'Rajesh Nair',
      email: 'rajesh.nair@abctech.in',
      phone: '+91 98450 11223',
      billingAddress: '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      gstNumber: '29AABCA1234F1Z5',
      panNumber: 'AABCA1234F',
      website: 'https://abctech.in',
      notes: 'Key enterprise client. Annual corporate summit and product launches.',
    },
  });

  const zenithCorp = await prisma.company.upsert({
    where: { companyCode: 'CMP-26002' },
    update: {},
    create: {
      companyCode: 'CMP-26002',
      companyName: 'Zenith FinServe Ltd.',
      contactPerson: 'Meera Krishnan',
      email: 'meera.k@zenithfin.in',
      phone: '+91 98201 44556',
      billingAddress: 'Bandra Kurla Complex, Tower B, Mumbai, Maharashtra 400051',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      gstNumber: '27AABCZ5678M1Z2',
      panNumber: 'AABCZ5678M',
      website: 'https://zenithfin.in',
    },
  });

  // 2. Vendors
  const royalCatering = await prisma.vendor.upsert({
    where: { email: 'orders@royalcatering.in' },
    update: {},
    create: {
      vendorCode: 'VND-26001',
      vendorName: 'Royal Catering Co.',
      businessName: 'Royal Heritage Hospitality LLP',
      contactPerson: 'Suresh Shetty',
      phone: '+91 98451 22334',
      email: 'orders@royalcatering.in',
      address: '15 Koramangala 4th Block, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AADCR1122K1Z1',
      panNumber: 'AADCR1122K',
      bankName: 'HDFC Bank',
      bankAccountNo: '50200012345678',
      bankIfsc: 'HDFC0000412',
      bankBranch: 'Koramangala',
      categories: [BudgetCategory.CATERING],
      servicesOffered: 'Multi-cuisine buffets, live counters, corporate high-tea',
      paymentTerms: '50% Advance, 50% Net 7',
      rating: 4.8,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  const stageCraft = await prisma.vendor.upsert({
    where: { email: 'hello@stagecraft.in' },
    update: {},
    create: {
      vendorCode: 'VND-26002',
      vendorName: 'StageCraft Events',
      businessName: 'StageCraft Decor & Fabrication Pvt. Ltd.',
      contactPerson: 'Vikram Rao',
      phone: '+91 98802 55667',
      email: 'hello@stagecraft.in',
      address: '88 Whitefield Main Road, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AABCS3344L1Z9',
      panNumber: 'AABCS3344L',
      bankName: 'ICICI Bank',
      bankAccountNo: '004205009876',
      bankIfsc: 'ICIC0000042',
      bankBranch: 'Whitefield',
      categories: [BudgetCategory.STAGE_DECORATION, BudgetCategory.PRINTING],
      servicesOffered: 'Custom stages, floral installations, LED backdrops, standees',
      paymentTerms: '40% Advance, 60% on Delivery',
      rating: 4.6,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  const sonicWave = await prisma.vendor.upsert({
    where: { email: 'bookings@sonicwave.in' },
    update: {},
    create: {
      vendorCode: 'VND-26003',
      vendorName: 'SonicWave AV',
      businessName: 'SonicWave Audio Visual Systems',
      contactPerson: 'Arjun Menon',
      phone: '+91 99001 77889',
      email: 'bookings@sonicwave.in',
      address: '21 HSR Layout Sector 2, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AADCS7788P1Z4',
      categories: [BudgetCategory.SOUND_LIGHTING, BudgetCategory.EQUIPMENT_RENTAL],
      servicesOffered: 'Line-array sound, moving-head lighting, LED walls, live streaming',
      paymentTerms: 'Net 15',
      rating: 4.7,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  const lensCraft = await prisma.vendor.upsert({
    where: { email: 'studio@lenscraft.in' },
    update: {},
    create: {
      vendorCode: 'VND-26004',
      vendorName: 'LensCraft Media',
      businessName: 'LensCraft Photography & Films',
      contactPerson: 'Divya Subramanian',
      phone: '+91 98440 99881',
      email: 'studio@lenscraft.in',
      address: '7 Jayanagar 3rd Block, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AADCL9900R1Z3',
      categories: [BudgetCategory.PHOTOGRAPHY, BudgetCategory.MARKETING],
      servicesOffered: 'Corporate event photography, 4K aftermovies, drone coverage',
      paymentTerms: '30% Advance, 70% on Deliverable',
      rating: 4.9,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  const giftWorks = await prisma.vendor.upsert({
    where: { email: 'sales@giftworks.in' },
    update: {},
    create: {
      vendorCode: 'VND-26005',
      vendorName: 'GiftWorks India',
      businessName: 'GiftWorks Corporate Merch Pvt. Ltd.',
      contactPerson: 'Nikhil Jain',
      phone: '+91 97400 33221',
      email: 'sales@giftworks.in',
      address: '104 Peenya Industrial Area, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AABCG4455T1Z7',
      categories: [BudgetCategory.GIFTS],
      servicesOffered: 'Custom hampers, branded welcome kits, eco-friendly corporate gifts',
      paymentTerms: '50% Advance, 50% Net 10',
      rating: 4.4,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  const auraDecor = await prisma.vendor.upsert({
    where: { email: 'quotes@auradecor.in' },
    update: {},
    create: {
      vendorCode: 'VND-26006',
      vendorName: 'Aura Event Decor',
      businessName: 'Aura Decorators & Rentals',
      contactPerson: 'Priya Hegde',
      phone: '+91 98455 66778',
      email: 'quotes@auradecor.in',
      address: '56 JP Nagar, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      categories: [BudgetCategory.STAGE_DECORATION],
      servicesOffered: 'Stage backdrop, lighting canopy, table centerpieces',
      paymentTerms: '50% Advance, 50% on Completion',
      rating: 4.3,
      approvalStatus: VendorApprovalStatus.APPROVED,
    },
  });

  // 3. Users for all 8 Roles
  const usersData = [
    { email: 'superadmin@eventflow.in', fullName: 'Ananya Sharma', role: Role.SUPER_ADMIN, department: 'Executive', designation: 'Managing Director' },
    { email: 'admin@eventflow.in', fullName: 'Karthik Reddy', role: Role.ADMIN, department: 'Operations', designation: 'Head of Operations' },
    { email: 'manager@eventflow.in', fullName: 'Sneha Iyer', role: Role.EVENT_MANAGER, department: 'Events', designation: 'Senior Event Manager' },
    { email: 'procurement@eventflow.in', fullName: 'Rohan Kulkarni', role: Role.PROCUREMENT_MANAGER, department: 'Procurement', designation: 'Procurement Lead' },
    { email: 'accountant@eventflow.in', fullName: 'Deepa Venkatesh', role: Role.ACCOUNTANT, department: 'Finance', designation: 'Senior Accountant' },
    { email: 'ops@eventflow.in', fullName: 'Manoj Gowda', role: Role.OPERATIONS_STAFF, department: 'Field Ops', designation: 'Site Coordinator' },
    { email: 'client@abctech.in', fullName: 'Rajesh Nair', role: Role.CLIENT, companyId: abcCorp.id, department: 'HR & Admin', designation: 'VP People Ops' },
    { email: 'vendor@stagecraft.in', fullName: 'Vikram Rao', role: Role.VENDOR, vendorId: stageCraft.id, department: 'Vendor', designation: 'Director' },
  ];

  const users: Record<string, { id: string }> = {};
  for (const u of usersData) {
    users[u.role] = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        passwordHash,
        fullName: u.fullName,
        role: u.role,
        department: u.department,
        designation: u.designation,
        companyId: u.companyId ?? null,
        vendorId: u.vendorId ?? null,
        phone: '+91 98000 00000',
      },
    });
  }

  // 4. App Settings
  const settings = [
    { key: 'COMPANY_NAME', value: 'EventFlow ERP Solutions', description: 'Organization name on invoices & PDFs' },
    { key: 'CURRENCY', value: 'INR', description: 'Default ERP currency' },
    { key: 'CURRENCY_SYMBOL', value: '₹', description: 'Display currency symbol' },
    { key: 'DEFAULT_GST_PERCENT', value: '18', description: 'Default GST percentage for Indian tax invoices' },
    { key: 'PO_APPROVAL_THRESHOLD', value: '50000', description: 'PO value requiring Admin approval' },
    { key: 'FISCAL_YEAR_START', value: 'April', description: 'Fiscal year starting month' },
  ];
  for (const s of settings) {
    await prisma.appSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 5. Event 1: ABC Annual Day (Exact prompt example - ₹5,00,000 budget)
  const event1 = await prisma.event.upsert({
    where: { eventCode: 'EVT-26001' },
    update: {},
    create: {
      eventCode: 'EVT-26001',
      eventName: 'ABC Annual Day 2026',
      clientId: abcCorp.id,
      description: 'Annual corporate celebration with keynote sessions, cultural awards, gala dinner, and outstation leadership attendance.',
      category: EventCategory.CORPORATE,
      eventDate: new Date('2027-01-24T09:00:00Z'),
      endDate: new Date('2027-01-24T22:00:00Z'),
      startTime: '09:00',
      endTime: '22:00',
      venueName: 'The Lalit Ashok Grand Ballroom',
      venueAddress: 'Kumara Krupa High Grounds, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      expectedParticipants: 180,
      contractValue: 625000,
      approvedBudget: 500000,
      assignedManagerId: users[Role.EVENT_MANAGER].id,
      createdById: users[Role.ADMIN].id,
      status: EventStatus.PROCUREMENT,
      priority: Priority.HIGH,
      internalNotes: 'VIP guests arriving from Chennai, Coimbatore, Hyderabad, and Mumbai. Ensure airport pickups are staggered.',
    },
  });

  // Event 2: Zenith FinTech Summit
  const event2 = await prisma.event.upsert({
    where: { eventCode: 'EVT-26002' },
    update: {},
    create: {
      eventCode: 'EVT-26002',
      eventName: 'Zenith Leadership Summit 2027',
      clientId: zenithCorp.id,
      description: 'Two-day executive conference and product showcase for banking partners.',
      category: EventCategory.CONFERENCE,
      eventDate: new Date('2027-02-14T08:30:00Z'),
      endDate: new Date('2027-02-15T18:00:00Z'),
      startTime: '08:30',
      endTime: '18:00',
      venueName: 'Jio World Convention Centre',
      venueAddress: 'G Block BKC, Bandra East, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      expectedParticipants: 320,
      contractValue: 1850000,
      approvedBudget: 1450000,
      assignedManagerId: users[Role.EVENT_MANAGER].id,
      createdById: users[Role.ADMIN].id,
      status: EventStatus.PLANNING,
      priority: Priority.CRITICAL,
    },
  });

  // Event 3: Completed event for profit/loss comparison
  const event3 = await prisma.event.upsert({
    where: { eventCode: 'EVT-26003' },
    update: {},
    create: {
      eventCode: 'EVT-26003',
      eventName: 'ABC Product Launch — CloudPulse',
      clientId: abcCorp.id,
      description: 'Media launch event and live product demo for CloudPulse v4.',
      category: EventCategory.PRODUCT_LAUNCH,
      eventDate: new Date('2026-11-18T10:00:00Z'),
      endDate: new Date('2026-11-18T19:00:00Z'),
      startTime: '10:00',
      endTime: '19:00',
      venueName: 'Taj West End',
      venueAddress: 'Race Course Road, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      expectedParticipants: 120,
      contractValue: 480000,
      approvedBudget: 360000,
      assignedManagerId: users[Role.EVENT_MANAGER].id,
      createdById: users[Role.ADMIN].id,
      status: EventStatus.COMPLETED,
      priority: Priority.MEDIUM,
    },
  });

  // Budget allocations for ABC Annual Day (Exact breakdown from prompt)
  const abcBudgets = [
    { category: BudgetCategory.STAGE_DECORATION, planned: 85000, approved: 80000 },
    { category: BudgetCategory.CATERING, planned: 155000, approved: 150000 },
    { category: BudgetCategory.SOUND_LIGHTING, planned: 62000, approved: 60000 },
    { category: BudgetCategory.PHOTOGRAPHY, planned: 35000, approved: 35000 },
    { category: BudgetCategory.GIFTS, planned: 75000, approved: 75000 },
    { category: BudgetCategory.TRANSPORTATION, planned: 32000, approved: 30000 },
    { category: BudgetCategory.ACCOMMODATION, planned: 50000, approved: 50000 },
    { category: BudgetCategory.MISCELLANEOUS, planned: 20000, approved: 20000 },
  ];
  for (const b of abcBudgets) {
    await prisma.budgetAllocation.upsert({
      where: { eventId_category: { eventId: event1.id, category: b.category } },
      update: {},
      create: {
        eventId: event1.id,
        category: b.category,
        plannedBudget: b.planned,
        approvedBudget: b.approved,
      },
    });
  }

  // Status history
  const histCount = await prisma.eventStatusHistory.count({ where: { eventId: event1.id } });
  if (histCount === 0) {
    await prisma.eventStatusHistory.createMany({
      data: [
        { eventId: event1.id, fromStatus: null, toStatus: EventStatus.DRAFT, reason: 'Initial enquiry logged', changedById: users[Role.ADMIN].id },
        { eventId: event1.id, fromStatus: EventStatus.DRAFT, toStatus: EventStatus.CLIENT_APPROVAL, reason: 'Proposal shared with ABC HR team', changedById: users[Role.EVENT_MANAGER].id },
        { eventId: event1.id, fromStatus: EventStatus.CLIENT_APPROVAL, toStatus: EventStatus.PROCUREMENT, reason: '₹5L budget approved and advance received', changedById: users[Role.ADMIN].id },
      ],
    });
  }

  // Requirements for Event 1
  const reqStage = await prisma.eventRequirement.upsert({
    where: { reqCode: 'REQ-26001' },
    update: {},
    create: {
      reqCode: 'REQ-26001',
      eventId: event1.id,
      category: BudgetCategory.STAGE_DECORATION,
      itemName: 'Main Stage Backdrop & Floral Arch',
      description: '32x12 ft custom backdrop with floral border, branded podium, and VIP stage seating.',
      quantity: 1,
      unit: 'Package',
      estimatedUnitPrice: 80000,
      estimatedTotal: 80000,
      priority: Priority.HIGH,
      requiredDate: new Date('2027-01-23T18:00:00Z'),
      assignedVendorId: stageCraft.id,
      status: RequirementStatus.PO_ISSUED,
    },
  });

  const reqCatering = await prisma.eventRequirement.upsert({
    where: { reqCode: 'REQ-26002' },
    update: {},
    create: {
      reqCode: 'REQ-26002',
      eventId: event1.id,
      category: BudgetCategory.CATERING,
      itemName: 'Full-Day Corporate Catering (180 Pax)',
      description: 'Welcome tea, working lunch buffet, evening snacks, and gala dinner.',
      quantity: 180,
      unit: 'Plates',
      estimatedUnitPrice: 833.33,
      estimatedTotal: 150000,
      priority: Priority.CRITICAL,
      requiredDate: new Date('2027-01-24T08:00:00Z'),
      assignedVendorId: royalCatering.id,
      status: RequirementStatus.PO_ISSUED,
    },
  });

  const reqSound = await prisma.eventRequirement.upsert({
    where: { reqCode: 'REQ-26003' },
    update: {},
    create: {
      reqCode: 'REQ-26003',
      eventId: event1.id,
      category: BudgetCategory.SOUND_LIGHTING,
      itemName: 'Sound System & Concert Lighting',
      description: 'Line array speakers, 4 wireless lapel mics, moving-head lights, and LED wall controller.',
      quantity: 1,
      unit: 'Setup',
      estimatedUnitPrice: 60000,
      estimatedTotal: 60000,
      priority: Priority.HIGH,
      requiredDate: new Date('2027-01-23T20:00:00Z'),
      assignedVendorId: sonicWave.id,
      status: RequirementStatus.VENDOR_SELECTED,
    },
  });

  await prisma.eventRequirement.upsert({
    where: { reqCode: 'REQ-26004' },
    update: {},
    create: {
      reqCode: 'REQ-26004',
      eventId: event1.id,
      category: BudgetCategory.GIFTS,
      itemName: 'Branded Executive Welcome Hampers',
      description: 'Eco notebook, steel tumbler, artisan coffee, and custom box.',
      quantity: 180,
      unit: 'Kits',
      estimatedUnitPrice: 416.67,
      estimatedTotal: 75000,
      priority: Priority.MEDIUM,
      requiredDate: new Date('2027-01-22T12:00:00Z'),
      assignedVendorId: giftWorks.id,
      status: RequirementStatus.QUOTED,
    },
  });

  await prisma.eventRequirement.upsert({
    where: { reqCode: 'REQ-26005' },
    update: {},
    create: {
      reqCode: 'REQ-26005',
      eventId: event1.id,
      category: BudgetCategory.PHOTOGRAPHY,
      itemName: 'Photography & 4K Aftermovie Coverage',
      description: '2 photographers, 1 videographer, same-day highlight reel.',
      quantity: 1,
      unit: 'Package',
      estimatedUnitPrice: 35000,
      estimatedTotal: 35000,
      priority: Priority.MEDIUM,
      requiredDate: new Date('2027-01-24T08:30:00Z'),
      assignedVendorId: lensCraft.id,
      status: RequirementStatus.PO_ISSUED,
    },
  });

  // Quotations (including side-by-side comparison for Stage Decoration!)
  const q1 = await prisma.quotation.upsert({
    where: { quotationNumber: 'QT-26001' },
    update: {},
    create: {
      quotationNumber: 'QT-26001',
      eventId: event1.id,
      vendorId: stageCraft.id,
      requirementId: reqStage.id,
      validUntil: new Date('2027-01-10'),
      itemDescription: 'Main Stage Backdrop, Floral Arch & Branded Podium',
      quantity: 1,
      unitPrice: 64000,
      discount: 2000,
      taxPercent: 18,
      taxAmount: 11160,
      transportCharge: 4000,
      totalAmount: 77160,
      terms: 'Includes overnight installation and post-event dismantling.',
      status: QuotationStatus.SELECTED,
      selectionReason: 'Best quality portfolio and lower total landed cost including teardown.',
      selectedById: users[Role.PROCUREMENT_MANAGER].id,
      selectedAt: new Date('2026-12-20T11:30:00Z'),
    },
  });

  await prisma.quotation.upsert({
    where: { quotationNumber: 'QT-26002' },
    update: {},
    create: {
      quotationNumber: 'QT-26002',
      eventId: event1.id,
      vendorId: auraDecor.id,
      requirementId: reqStage.id,
      validUntil: new Date('2027-01-12'),
      itemDescription: 'Main Stage Backdrop & Artificial Floral Arch',
      quantity: 1,
      unitPrice: 70000,
      discount: 0,
      taxPercent: 18,
      taxAmount: 12600,
      transportCharge: 5500,
      totalAmount: 88100,
      terms: '50% advance required before material fabrication.',
      status: QuotationStatus.REJECTED,
      selectionReason: 'Exceeded ₹80,000 category budget.',
    },
  });

  await prisma.quotation.upsert({
    where: { quotationNumber: 'QT-26003' },
    update: {},
    create: {
      quotationNumber: 'QT-26003',
      eventId: event1.id,
      vendorId: sonicWave.id,
      requirementId: reqSound.id,
      validUntil: new Date('2027-01-15'),
      itemDescription: 'Line-array PA, 4 Wireless Mics & Stage Lighting Rig',
      quantity: 1,
      unitPrice: 48000,
      discount: 0,
      taxPercent: 18,
      taxAmount: 8640,
      transportCharge: 2500,
      totalAmount: 59140,
      status: QuotationStatus.UNDER_REVIEW,
    },
  });

  const qCatering = await prisma.quotation.upsert({
    where: { quotationNumber: 'QT-26004' },
    update: {},
    create: {
      quotationNumber: 'QT-26004',
      eventId: event1.id,
      vendorId: royalCatering.id,
      requirementId: reqCatering.id,
      validUntil: new Date('2027-01-08'),
      itemDescription: 'Full-day Buffet & Gala Dinner (180 Pax)',
      quantity: 180,
      unitPrice: 700,
      discount: 3000,
      taxPercent: 18,
      taxAmount: 22140,
      transportCharge: 0,
      totalAmount: 145140,
      status: QuotationStatus.SELECTED,
      selectionReason: 'Proven track record with ABC Tech leadership events.',
      selectedById: users[Role.ADMIN].id,
      selectedAt: new Date('2026-12-18T14:00:00Z'),
    },
  });

  // Purchase Orders
  const po1 = await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-26001' },
    update: {},
    create: {
      poNumber: 'PO-26001',
      eventId: event1.id,
      vendorId: stageCraft.id,
      quotationId: q1.id,
      deliveryDeadline: new Date('2027-01-23T18:00:00Z'),
      deliveryLocation: 'The Lalit Ashok Grand Ballroom, Bengaluru',
      subtotal: 64000,
      discount: 2000,
      taxAmount: 11160,
      deliveryCharges: 4000,
      grandTotal: 77160,
      paymentTerms: '40% Advance, 60% post verification',
      status: POStatus.PARTIALLY_DELIVERED,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-12-21T09:00:00Z'),
      vendorAcceptedAt: new Date('2026-12-21T15:30:00Z'),
    },
  });

  const po1ItemCount = await prisma.purchaseOrderItem.count({ where: { poId: po1.id } });
  let po1Item1Id = '';
  if (po1ItemCount === 0) {
    const it1 = await prisma.purchaseOrderItem.create({
      data: { poId: po1.id, description: 'Main Stage Backdrop Truss & Print (32x12 ft)', quantity: 1, unit: 'Set', unitPrice: 40000, taxPercent: 18, lineTotal: 47200 },
    });
    await prisma.purchaseOrderItem.create({
      data: { poId: po1.id, description: 'Floral Arch & Podium Branding', quantity: 2, unit: 'Set', unitPrice: 12000, taxPercent: 18, lineTotal: 28320 },
    });
    po1Item1Id = it1.id;
  } else {
    const existing = await prisma.purchaseOrderItem.findFirst({ where: { poId: po1.id } });
    po1Item1Id = existing?.id ?? '';
  }

  const po2 = await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-26002' },
    update: {},
    create: {
      poNumber: 'PO-26002',
      eventId: event1.id,
      vendorId: royalCatering.id,
      quotationId: qCatering.id,
      deliveryDeadline: new Date('2027-01-24T08:00:00Z'),
      deliveryLocation: 'The Lalit Ashok Banquet Kitchen',
      subtotal: 126000,
      discount: 3000,
      taxAmount: 22140,
      deliveryCharges: 0,
      grandTotal: 145140,
      paymentTerms: '50% Advance, 50% Net 7',
      status: POStatus.APPROVED,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-12-22T10:00:00Z'),
    },
  });

  if ((await prisma.purchaseOrderItem.count({ where: { poId: po2.id } })) === 0) {
    await prisma.purchaseOrderItem.create({
      data: { poId: po2.id, description: 'Full-Day Buffet & Gala Dinner Package', quantity: 180, unit: 'Plates', unitPrice: 700, taxPercent: 18, lineTotal: 148680 },
    });
  }

  await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-26003' },
    update: {},
    create: {
      poNumber: 'PO-26003',
      eventId: event1.id,
      vendorId: lensCraft.id,
      deliveryDeadline: new Date('2027-01-24T08:30:00Z'),
      deliveryLocation: 'The Lalit Ashok Grand Ballroom',
      subtotal: 29000,
      discount: 0,
      taxAmount: 5220,
      deliveryCharges: 0,
      grandTotal: 34220,
      paymentTerms: '30% Advance, 70% on Deliverable',
      status: POStatus.PENDING_APPROVAL,
    },
  });

  // Delivery (Partial delivery for PO1)
  const del1 = await prisma.delivery.upsert({
    where: { deliveryCode: 'DEL-26001' },
    update: {},
    create: {
      deliveryCode: 'DEL-26001',
      eventId: event1.id,
      poId: po1.id,
      vendorId: stageCraft.id,
      deliveryType: DeliveryType.THIRD_PARTY,
      transportProvider: 'Porter Commercial Logistics',
      pickupLocation: 'StageCraft Warehouse, Whitefield',
      destination: 'The Lalit Ashok Loading Bay',
      pickupDate: new Date('2026-12-26T09:00:00Z'),
      expectedDeliveryDate: new Date('2026-12-26T14:00:00Z'),
      actualDeliveryDate: new Date('2026-12-26T13:45:00Z'),
      deliveryCharges: 2800,
      trackingRef: 'PRT-9988221',
      driverName: 'Ramesh Kumar',
      driverPhone: '+91 97410 88776',
      vehicleNumber: 'KA-01-AG-4421',
      status: DeliveryStatus.VERIFIED,
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedById: users[Role.OPERATIONS_STAFF].id,
      verifiedAt: new Date('2026-12-26T15:00:00Z'),
      notes: 'Stage truss frame received intact. Floral arches pending closer to event date.',
    },
  });

  if (po1Item1Id && (await prisma.deliveryItem.count({ where: { deliveryId: del1.id } })) === 0) {
    await prisma.deliveryItem.create({
      data: {
        deliveryId: del1.id,
        poItemId: po1Item1Id,
        receivedQuantity: 1,
        damagedQuantity: 0,
        missingQuantity: 0,
        remarks: 'Verified against packing slip',
      },
    });
  }

  // Participants (Global profiles from Chennai, Coimbatore, Hyderabad, Mumbai -> Bengaluru)
  const participantsSeed = [
    { code: 'PAR-26001', fullName: 'Aravind Krishnan', emp: 'ABC-1042', email: 'aravind.k@abctech.in', phone: '+91 98401 11101', org: 'ABC Technologies', desig: 'VP Engineering', city: 'Chennai', cat: ParticipantCategory.VIP_GUEST, reg: RegistrationStatus.CONFIRMED, att: AttendanceStatus.CHECKED_IN },
    { code: 'PAR-26002', fullName: 'Bhavna Sundaram', emp: 'ABC-1088', email: 'bhavna.s@abctech.in', phone: '+91 98422 22202', org: 'ABC Technologies', desig: 'Regional Lead', city: 'Coimbatore', cat: ParticipantCategory.EMPLOYEE, reg: RegistrationStatus.CONFIRMED, att: AttendanceStatus.PENDING },
    { code: 'PAR-26003', fullName: 'Chaitanya Rao', emp: 'ABC-1120', email: 'chaitanya.r@abctech.in', phone: '+91 98490 33303', org: 'ABC Technologies', desig: 'Principal Architect', city: 'Hyderabad', cat: ParticipantCategory.SPEAKER, reg: RegistrationStatus.CONFIRMED, att: AttendanceStatus.CHECKED_IN },
    { code: 'PAR-26004', fullName: 'Devika Deshmukh', emp: 'ABC-1155', email: 'devika.d@abctech.in', phone: '+91 98200 44404', org: 'ABC Technologies', desig: 'Director Sales', city: 'Mumbai', cat: ParticipantCategory.VIP_GUEST, reg: RegistrationStatus.CONFIRMED, att: AttendanceStatus.PENDING },
    { code: 'PAR-26005', fullName: 'Eshan Verma', emp: 'ABC-1201', email: 'eshan.v@abctech.in', phone: '+91 98800 55505', org: 'ABC Technologies', desig: 'Product Manager', city: 'Bengaluru', cat: ParticipantCategory.EMPLOYEE, reg: RegistrationStatus.REGISTERED, att: AttendanceStatus.PENDING },
    { code: 'PAR-26006', fullName: 'Farah Siddiqui', emp: null, email: 'farah@designstudio.in', phone: '+91 98111 66606', org: 'Keynote Collective', desig: 'Guest Speaker', city: 'Mumbai', cat: ParticipantCategory.SPEAKER, reg: RegistrationStatus.CONFIRMED, att: AttendanceStatus.PENDING },
  ];

  const eventParticipantRecords: Record<string, { id: string; participantId: string }> = {};
  for (const p of participantsSeed) {
    const part = await prisma.participant.upsert({
      where: { email: p.email },
      update: {},
      create: {
        participantCode: p.code,
        fullName: p.fullName,
        employeeId: p.emp,
        email: p.email,
        phone: p.phone,
        organization: p.org,
        designation: p.desig,
        homeCity: p.city,
        emergencyContact: '+91 90000 99999',
      },
    });
    const ep = await prisma.eventParticipant.upsert({
      where: { eventId_participantId: { eventId: event1.id, participantId: part.id } },
      update: {},
      create: {
        eventId: event1.id,
        participantId: part.id,
        category: p.cat,
        registrationStatus: p.reg,
        attendanceStatus: p.att,
        checkInTime: p.att === AttendanceStatus.CHECKED_IN ? new Date('2026-12-27T09:15:00Z') : null,
      },
    });
    eventParticipantRecords[p.code] = { id: ep.id, participantId: part.id };
  }

  // Also register Participant 1 in Event 3 (proving multi-event global profile!)
  await prisma.eventParticipant.upsert({
    where: { eventId_participantId: { eventId: event3.id, participantId: eventParticipantRecords['PAR-26001'].participantId } },
    update: {},
    create: {
      eventId: event3.id,
      participantId: eventParticipantRecords['PAR-26001'].participantId,
      category: ParticipantCategory.VIP_GUEST,
      registrationStatus: RegistrationStatus.CONFIRMED,
      attendanceStatus: AttendanceStatus.CHECKED_OUT,
    },
  });

  // Travel Bookings (Chennai, Coimbatore, Hyderabad, Mumbai -> Bengaluru)
  const travels = [
    { code: 'TRV-26001', part: 'PAR-26001', origin: 'Chennai', dest: 'Bengaluru', mode: TravelMode.FLIGHT, provider: 'IndiGo 6E-412', ref: 'PQR821', seat: '3A', cost: 6400, status: BookingStatus.CONFIRMED, dep: '2027-01-23T14:30:00Z', time: '14:30' },
    { code: 'TRV-26002', part: 'PAR-26002', origin: 'Coimbatore', dest: 'Bengaluru', mode: TravelMode.TRAIN, provider: 'Vande Bharat 20642', ref: 'PNR44219', seat: 'C4-22', cost: 1850, status: BookingStatus.CONFIRMED, dep: '2027-01-23T06:00:00Z', time: '06:00' },
    { code: 'TRV-26003', part: 'PAR-26003', origin: 'Hyderabad', dest: 'Bengaluru', mode: TravelMode.FLIGHT, provider: 'Air India AI-544', ref: 'AIX903', seat: '12F', cost: 7200, status: BookingStatus.BOOKED, dep: '2027-01-23T16:10:00Z', time: '16:10' },
    { code: 'TRV-26004', part: 'PAR-26004', origin: 'Mumbai', dest: 'Bengaluru', mode: TravelMode.FLIGHT, provider: 'Vistara UK-851', ref: 'VST311', seat: '2C', cost: 11800, status: BookingStatus.PENDING, dep: '2027-01-23T18:00:00Z', time: '18:00' },
  ];
  for (const t of travels) {
    await prisma.travelBooking.upsert({
      where: { travelCode: t.code },
      update: {},
      create: {
        travelCode: t.code,
        eventId: event1.id,
        participantId: eventParticipantRecords[t.part].participantId,
        origin: t.origin,
        destination: t.dest,
        tripType: TripType.RETURN,
        departureDate: new Date(t.dep),
        departureTime: t.time,
        travelMode: t.mode,
        transportProvider: t.provider,
        bookingRef: t.ref,
        seatNumber: t.seat,
        cost: t.cost,
        bookingStatus: t.status,
      },
    });
  }

  // Local Transportation
  const lt1 = await prisma.localTransport.upsert({
    where: { transportCode: 'TRN-26001' },
    update: {},
    create: {
      transportCode: 'TRN-26001',
      eventId: event1.id,
      groupLabel: 'Airport VIP Pickup Batch A',
      pickupLocation: 'Kempegowda International Airport (T2)',
      dropLocation: 'The Lalit Ashok Hotel',
      pickupTime: new Date('2027-01-23T16:00:00Z'),
      dropTime: new Date('2027-01-23T17:30:00Z'),
      vehicleType: 'Toyota Innova Crysta',
      vehicleReg: 'KA-03-MZ-8812',
      driverName: 'Prakash Nair',
      driverContact: '+91 98450 77665',
      transportProvider: 'Bangalore Executive Cabs',
      capacity: 6,
      cost: 3200,
      status: TransportStatus.ASSIGNED,
    },
  });
  await prisma.localTransportPassenger.upsert({
    where: { transportId_eventParticipantId: { transportId: lt1.id, eventParticipantId: eventParticipantRecords['PAR-26001'].id } },
    update: {},
    create: { transportId: lt1.id, eventParticipantId: eventParticipantRecords['PAR-26001'].id },
  });
  await prisma.localTransportPassenger.upsert({
    where: { transportId_eventParticipantId: { transportId: lt1.id, eventParticipantId: eventParticipantRecords['PAR-26003'].id } },
    update: {},
    create: { transportId: lt1.id, eventParticipantId: eventParticipantRecords['PAR-26003'].id },
  });

  // Accommodation
  const acc1 = await prisma.accommodation.upsert({
    where: { accommodationCode: 'ACC-26001' },
    update: {},
    create: {
      accommodationCode: 'ACC-26001',
      eventId: event1.id,
      hotelName: 'The Lalit Ashok',
      hotelAddress: 'Kumara Krupa High Grounds, Bengaluru',
      checkInDate: new Date('2027-01-23T14:00:00Z'),
      checkOutDate: new Date('2027-01-25T11:00:00Z'),
      roomType: 'Executive Suite',
      roomNumber: '604',
      maxGuests: 2,
      bookingRef: 'LAL-88912',
      bookingCost: 24000,
      paymentStatus: PaymentStatus.PARTIALLY_PAID,
      bookingStatus: BookingStatus.CONFIRMED,
    },
  });
  await prisma.accommodationGuest.upsert({
    where: { accommodationId_eventParticipantId: { accommodationId: acc1.id, eventParticipantId: eventParticipantRecords['PAR-26001'].id } },
    update: {},
    create: { accommodationId: acc1.id, eventParticipantId: eventParticipantRecords['PAR-26001'].id },
  });

  const acc2 = await prisma.accommodation.upsert({
    where: { accommodationCode: 'ACC-26002' },
    update: {},
    create: {
      accommodationCode: 'ACC-26002',
      eventId: event1.id,
      hotelName: 'Radisson Blu Atria',
      hotelAddress: 'Palace Road, Bengaluru',
      checkInDate: new Date('2027-01-23T14:00:00Z'),
      checkOutDate: new Date('2027-01-25T11:00:00Z'),
      roomType: 'Twin Deluxe',
      roomNumber: '312',
      maxGuests: 2,
      bookingRef: 'RBA-55410',
      bookingCost: 14500,
      paymentStatus: PaymentStatus.PAID,
      bookingStatus: BookingStatus.CONFIRMED,
    },
  });
  await prisma.accommodationGuest.upsert({
    where: { accommodationId_eventParticipantId: { accommodationId: acc2.id, eventParticipantId: eventParticipantRecords['PAR-26002'].id } },
    update: {},
    create: { accommodationId: acc2.id, eventParticipantId: eventParticipantRecords['PAR-26002'].id },
  });
  await prisma.accommodationGuest.upsert({
    where: { accommodationId_eventParticipantId: { accommodationId: acc2.id, eventParticipantId: eventParticipantRecords['PAR-26004'].id } },
    update: {},
    create: { accommodationId: acc2.id, eventParticipantId: eventParticipantRecords['PAR-26004'].id },
  });

  // Tasks
  const tasks = [
    { code: 'TSK-26001', title: 'Finalize seating chart for VIP tables', dept: 'Operations', priority: Priority.HIGH, status: TaskStatus.IN_PROGRESS, due: '2027-01-15T18:00:00Z' },
    { code: 'TSK-26002', title: 'Approve SonicWave AV quotation & issue PO', dept: 'Procurement', priority: Priority.CRITICAL, status: TaskStatus.PENDING, due: '2027-01-05T18:00:00Z' },
    { code: 'TSK-26003', title: 'Confirm floral arch dispatch with StageCraft', dept: 'Field Ops', priority: Priority.HIGH, status: TaskStatus.PENDING, due: '2027-01-20T18:00:00Z' },
    { code: 'TSK-26004', title: 'Share QR check-in badges with outstation guests', dept: 'Guest Relations', priority: Priority.MEDIUM, status: TaskStatus.COMPLETED, due: '2026-12-26T18:00:00Z' },
    { code: 'TSK-26005', title: 'Book return flight for Devika Deshmukh (Mumbai)', dept: 'Travel Desk', priority: Priority.HIGH, status: TaskStatus.ON_HOLD, due: '2027-01-08T18:00:00Z' },
  ];
  for (const t of tasks) {
    await prisma.eventTask.upsert({
      where: { taskCode: t.code },
      update: {},
      create: {
        taskCode: t.code,
        eventId: event1.id,
        title: t.title,
        department: t.dept,
        priority: t.priority,
        status: t.status,
        dueDate: new Date(t.due),
        assignedToId: users[Role.OPERATIONS_STAFF].id,
        createdById: users[Role.EVENT_MANAGER].id,
      },
    });
  }

  // Client Invoices & Receipts
  const cInv1 = await prisma.clientInvoice.upsert({
    where: { invoiceNumber: 'CINV-26001' },
    update: {},
    create: {
      invoiceNumber: 'CINV-26001',
      clientId: abcCorp.id,
      eventId: event1.id,
      invoiceType: InvoiceType.ADVANCE,
      dueDate: new Date('2026-12-30'),
      serviceDescription: 'Advance mobilization fee (50%) — ABC Annual Day 2026',
      subtotal: 264830.51,
      discount: 0,
      gstPercent: 18,
      gstAmount: 47669.49,
      grandTotal: 312500,
      amountPaid: 312500,
      outstandingAmount: 0,
      status: InvoiceStatus.PAID,
    },
  });

  await prisma.clientInvoice.upsert({
    where: { invoiceNumber: 'CINV-26002' },
    update: {},
    create: {
      invoiceNumber: 'CINV-26002',
      clientId: abcCorp.id,
      eventId: event1.id,
      invoiceType: InvoiceType.PARTIAL,
      dueDate: new Date('2027-01-20'),
      serviceDescription: 'Pre-event milestone installment (30%) — ABC Annual Day 2026',
      subtotal: 158898.31,
      discount: 0,
      gstPercent: 18,
      gstAmount: 28601.69,
      grandTotal: 187500,
      amountPaid: 0,
      outstandingAmount: 187500,
      status: InvoiceStatus.ISSUED,
    },
  });

  await prisma.clientReceipt.upsert({
    where: { receiptNumber: 'RCPT-26001' },
    update: {},
    create: {
      receiptNumber: 'RCPT-26001',
      clientId: abcCorp.id,
      eventId: event1.id,
      invoiceId: cInv1.id,
      amount: 312500,
      paymentDate: new Date('2026-12-16'),
      paymentMethod: PaymentMethod.NEFT_RTGS,
      transactionRef: 'UTR20261216ABC01',
      status: PaymentConfirmationStatus.CONFIRMED,
      confirmedById: users[Role.ACCOUNTANT].id,
      confirmedAt: new Date('2026-12-16T12:00:00Z'),
      notes: 'Advance installment verified in HDFC current account.',
    },
  });

  // Completed Event 3 financials
  const cInv3 = await prisma.clientInvoice.upsert({
    where: { invoiceNumber: 'CINV-26003' },
    update: {},
    create: {
      invoiceNumber: 'CINV-26003',
      clientId: abcCorp.id,
      eventId: event3.id,
      invoiceType: InvoiceType.FINAL,
      dueDate: new Date('2026-12-01'),
      serviceDescription: 'Full settlement — ABC Product Launch CloudPulse',
      subtotal: 406779.66,
      gstPercent: 18,
      gstAmount: 73220.34,
      grandTotal: 480000,
      amountPaid: 480000,
      outstandingAmount: 0,
      status: InvoiceStatus.PAID,
    },
  });
  await prisma.clientReceipt.upsert({
    where: { receiptNumber: 'RCPT-26002' },
    update: {},
    create: {
      receiptNumber: 'RCPT-26002',
      clientId: abcCorp.id,
      eventId: event3.id,
      invoiceId: cInv3.id,
      amount: 480000,
      paymentDate: new Date('2026-11-28'),
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      transactionRef: 'UTR20261128ABC09',
      status: PaymentConfirmationStatus.CONFIRMED,
      confirmedById: users[Role.ACCOUNTANT].id,
      confirmedAt: new Date('2026-11-28T16:00:00Z'),
    },
  });

  // Vendor Invoices, Payments & Deduplicated Expenses
  const vInv1 = await prisma.vendorInvoice.upsert({
    where: { invoiceNumber: 'VINV-SC-088' },
    update: {},
    create: {
      invoiceNumber: 'VINV-SC-088',
      vendorId: stageCraft.id,
      eventId: event1.id,
      poId: po1.id,
      dueDate: new Date('2027-01-15'),
      subtotal: 64000,
      taxAmount: 11160,
      totalAmount: 77160,
      amountPaid: 30864,
      outstandingAmount: 46296,
      itemsSummary: 'Stage Backdrop Truss & Floral Arch Package',
      verificationStatus: VerificationStatus.VERIFIED,
      status: InvoiceStatus.PARTIALLY_PAID,
    },
  });

  await prisma.vendorPayment.upsert({
    where: { paymentNumber: 'VPAY-26001' },
    update: {},
    create: {
      paymentNumber: 'VPAY-26001',
      vendorId: stageCraft.id,
      eventId: event1.id,
      invoiceId: vInv1.id,
      amount: 30864,
      paymentDate: new Date('2026-12-22'),
      paymentMethod: PaymentMethod.NEFT_RTGS,
      transactionRef: 'HDFC261222SC01',
      bankReference: 'REF-887766',
      status: PaymentConfirmationStatus.CONFIRMED,
      confirmedById: users[Role.ACCOUNTANT].id,
      confirmedAt: new Date('2026-12-22T17:00:00Z'),
      notes: '40% mobilization advance paid to StageCraft Events.',
    },
  });

  // Expenses linked to verified vendor invoice (prevents double counting!)
  await prisma.expense.upsert({
    where: { expenseCode: 'EXP-26001' },
    update: {},
    create: {
      expenseCode: 'EXP-26001',
      eventId: event1.id,
      vendorId: stageCraft.id,
      poId: po1.id,
      vendorInvoiceId: vInv1.id,
      category: BudgetCategory.STAGE_DECORATION,
      description: 'Stage Backdrop & Floral Arch (from VINV-SC-088)',
      invoiceRef: 'VINV-SC-088',
      amountBeforeTax: 66000,
      taxAmount: 11160,
      totalAmount: 77160,
      approvalStatus: ApprovalStatus.APPROVED,
      createdById: users[Role.ACCOUNTANT].id,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-12-22T11:00:00Z'),
    },
  });

  await prisma.expense.upsert({
    where: { expenseCode: 'EXP-26002' },
    update: {},
    create: {
      expenseCode: 'EXP-26002',
      eventId: event1.id,
      category: BudgetCategory.TRANSPORTATION,
      description: 'Porter third-party stage truss haulage',
      amountBeforeTax: 2800,
      taxAmount: 0,
      totalAmount: 2800,
      approvalStatus: ApprovalStatus.APPROVED,
      createdById: users[Role.OPERATIONS_STAFF].id,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-12-26T16:00:00Z'),
    },
  });

  await prisma.expense.upsert({
    where: { expenseCode: 'EXP-26003' },
    update: {},
    create: {
      expenseCode: 'EXP-26003',
      eventId: event1.id,
      category: BudgetCategory.ACCOMMODATION,
      description: 'Radisson Blu Atria Twin Deluxe advance',
      amountBeforeTax: 12288.14,
      taxAmount: 2211.86,
      totalAmount: 14500,
      approvalStatus: ApprovalStatus.APPROVED,
      createdById: users[Role.EVENT_MANAGER].id,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-12-23T10:00:00Z'),
    },
  });

  await prisma.expense.upsert({
    where: { expenseCode: 'EXP-26004' },
    update: {},
    create: {
      expenseCode: 'EXP-26004',
      eventId: event1.id,
      category: BudgetCategory.TRAVEL,
      description: 'Confirmed outstation flight & train bookings (3 pax)',
      amountBeforeTax: 15450,
      taxAmount: 0,
      totalAmount: 15450,
      approvalStatus: ApprovalStatus.PENDING,
      createdById: users[Role.EVENT_MANAGER].id,
    },
  });

  // Event 3 actual expense for P&L dashboard
  await prisma.expense.upsert({
    where: { expenseCode: 'EXP-26005' },
    update: {},
    create: {
      expenseCode: 'EXP-26005',
      eventId: event3.id,
      vendorId: royalCatering.id,
      category: BudgetCategory.CATERING,
      description: 'Product Launch catering, venue AV & decor settlement',
      amountBeforeTax: 292372.88,
      taxAmount: 52627.12,
      totalAmount: 345000,
      approvalStatus: ApprovalStatus.APPROVED,
      createdById: users[Role.ACCOUNTANT].id,
      approvedById: users[Role.ADMIN].id,
      approvedAt: new Date('2026-11-25T15:00:00Z'),
    },
  });

  // Documents
  await prisma.document.upsert({
    where: { docCode: 'DOC-26001' },
    update: {},
    create: {
      docCode: 'DOC-26001',
      eventId: event1.id,
      companyId: abcCorp.id,
      category: DocumentCategory.CLIENT_AGREEMENT,
      title: 'Signed MSA — ABC Annual Day 2026',
      fileName: 'abc-annual-day-agreement.pdf',
      mimeType: 'application/pdf',
      fileSize: 248320,
      storageKey: 'seed/abc-annual-day-agreement.pdf',
      fileUrl: '/uploads/seed/abc-annual-day-agreement.pdf',
      uploadedById: users[Role.ADMIN].id,
    },
  });

  // Notifications
  const notifCount = await prisma.notification.count();
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        { userId: users[Role.ADMIN].id, title: 'PO Awaiting Approval', message: 'PO-26003 (LensCraft Media — ₹34,220) needs your approval.', type: 'APPROVAL', link: '/events/' + event1.id + '?tab=purchase-orders' },
        { userId: users[Role.ADMIN].id, title: 'Client Receipt Confirmed', message: '₹3,12,500 received from ABC Technologies for CINV-26001.', type: 'PAYMENT', link: '/finance' },
        { userId: users[Role.SUPER_ADMIN].id, title: 'Delivery Verified', message: 'DEL-26001 stage truss frame verified at The Lalit Ashok.', type: 'DELIVERY', link: '/events/' + event1.id + '?tab=deliveries' },
      ],
    });
  }

  // Audit Log entry
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.createMany({
      data: [
        { userId: users[Role.ADMIN].id, action: 'EVENT_CREATED', entityType: 'Event', entityId: event1.id, eventId: event1.id, details: { eventCode: 'EVT-26001', approvedBudget: 500000 } },
        { userId: users[Role.PROCUREMENT_MANAGER].id, action: 'QUOTATION_SELECTED', entityType: 'Quotation', entityId: q1.id, eventId: event1.id, details: { quotationNumber: 'QT-26001', vendor: 'StageCraft Events' } },
        { userId: users[Role.ACCOUNTANT].id, action: 'RECEIPT_CONFIRMED', entityType: 'ClientReceipt', entityId: cInv1.id, eventId: event1.id, details: { amount: 312500 } },
      ],
    });
  }

  console.log('Seed completed successfully!');
  console.log('Demo accounts (password for all: Password@123):');
  for (const u of usersData) {
    console.log(`  - ${u.role.padEnd(20)} ${u.email}`);
  }
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
