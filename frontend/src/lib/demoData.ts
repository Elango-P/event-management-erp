export type UserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'EVENT_MANAGER'
  | 'PROCUREMENT_MANAGER'
  | 'ACCOUNTANT'
  | 'OPERATIONS_STAFF'
  | 'CLIENT'
  | 'VENDOR';

export const DEMO_USERS: Record<UserRole, { id: string; fullName: string; email: string; role: UserRole; designation: string }> = {
  SUPER_ADMIN: { id: 'u-sa', fullName: 'Ananya Sharma', email: 'superadmin@eventflow.in', role: 'SUPER_ADMIN', designation: 'Managing Director' },
  ADMIN: { id: 'u-ad', fullName: 'Karthik Reddy', email: 'admin@eventflow.in', role: 'ADMIN', designation: 'Head of Operations' },
  EVENT_MANAGER: { id: 'u-em', fullName: 'Sneha Iyer', email: 'manager@eventflow.in', role: 'EVENT_MANAGER', designation: 'Senior Event Manager' },
  PROCUREMENT_MANAGER: { id: 'u-pm', fullName: 'Rohan Kulkarni', email: 'procurement@eventflow.in', role: 'PROCUREMENT_MANAGER', designation: 'Procurement Lead' },
  ACCOUNTANT: { id: 'u-ac', fullName: 'Deepa Venkatesh', email: 'accountant@eventflow.in', role: 'ACCOUNTANT', designation: 'Senior Accountant' },
  OPERATIONS_STAFF: { id: 'u-op', fullName: 'Manoj Gowda', email: 'ops@eventflow.in', role: 'OPERATIONS_STAFF', designation: 'Site Coordinator' },
  CLIENT: { id: 'u-cl', fullName: 'Rajesh Nair', email: 'client@abctech.in', role: 'CLIENT', designation: 'VP People Ops — ABC Tech' },
  VENDOR: { id: 'u-vn', fullName: 'Vikram Rao', email: 'vendor@stagecraft.in', role: 'VENDOR', designation: 'Director — StageCraft Events' },
};

export const DEMO_COMPANIES = [
  { id: 'cmp-1', companyCode: 'CMP-26001', companyName: 'ABC Technologies Pvt. Ltd.', contactPerson: 'Rajesh Nair', email: 'rajesh.nair@abctech.in', phone: '+91 98450 11223', city: 'Bengaluru', state: 'Karnataka', gstNumber: '29AABCA1234F1Z5', eventsCount: 2, totalContract: 1105000, outstanding: 187500 },
  { id: 'cmp-2', companyCode: 'CMP-26002', companyName: 'Zenith FinServe Ltd.', contactPerson: 'Meera Krishnan', email: 'meera.k@zenithfin.in', phone: '+91 98201 44556', city: 'Mumbai', state: 'Maharashtra', gstNumber: '27AABCZ5678M1Z2', eventsCount: 1, totalContract: 1850000, outstanding: 1850000 },
  { id: 'cmp-3', companyCode: 'CMP-26003', companyName: 'Veridian Biotech India', contactPerson: 'Dr. Sanjay Menon', email: 'sanjay@veridianbio.in', phone: '+91 98490 66712', city: 'Hyderabad', state: 'Telangana', gstNumber: '36AABCV8821D1Z9', eventsCount: 1, totalContract: 740000, outstanding: 0 },
];

export const DEMO_EVENTS = [
  {
    id: 'evt-1',
    eventCode: 'EVT-26001',
    eventName: 'ABC Annual Day 2026',
    clientId: 'cmp-1',
    clientName: 'ABC Technologies Pvt. Ltd.',
    category: 'CORPORATE',
    eventDate: '2027-01-24T09:00:00Z',
    startTime: '09:00',
    endTime: '22:00',
    venueName: 'The Lalit Ashok Grand Ballroom',
    venueAddress: 'Kumara Krupa High Grounds',
    city: 'Bengaluru',
    state: 'Karnataka',
    expectedParticipants: 180,
    registeredParticipants: 6,
    contractValue: 625000,
    approvedBudget: 500000,
    fundsReceived: 312500,
    committedPO: 256520,
    actualExpenses: 109910,
    vendorOutstanding: 46296,
    assignedManager: 'Sneha Iyer',
    status: 'PROCUREMENT',
    priority: 'HIGH',
    description: 'Annual corporate celebration with keynote sessions, cultural awards, gala dinner, and outstation leadership attendance.',
  },
  {
    id: 'evt-2',
    eventCode: 'EVT-26002',
    eventName: 'Zenith Leadership Summit 2027',
    clientId: 'cmp-2',
    clientName: 'Zenith FinServe Ltd.',
    category: 'CONFERENCE',
    eventDate: '2027-02-14T08:30:00Z',
    startTime: '08:30',
    endTime: '18:00',
    venueName: 'Jio World Convention Centre',
    venueAddress: 'G Block BKC, Bandra East',
    city: 'Mumbai',
    state: 'Maharashtra',
    expectedParticipants: 320,
    registeredParticipants: 48,
    contractValue: 1850000,
    approvedBudget: 1450000,
    fundsReceived: 555000,
    committedPO: 420000,
    actualExpenses: 210000,
    vendorOutstanding: 112000,
    assignedManager: 'Sneha Iyer',
    status: 'PLANNING',
    priority: 'CRITICAL',
    description: 'Two-day executive conference and product showcase for banking partners.',
  },
  {
    id: 'evt-3',
    eventCode: 'EVT-26003',
    eventName: 'ABC Product Launch — CloudPulse',
    clientId: 'cmp-1',
    clientName: 'ABC Technologies Pvt. Ltd.',
    category: 'PRODUCT_LAUNCH',
    eventDate: '2026-11-18T10:00:00Z',
    startTime: '10:00',
    endTime: '19:00',
    venueName: 'Taj West End',
    venueAddress: 'Race Course Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    expectedParticipants: 120,
    registeredParticipants: 118,
    contractValue: 480000,
    approvedBudget: 360000,
    fundsReceived: 480000,
    committedPO: 345000,
    actualExpenses: 345000,
    vendorOutstanding: 0,
    assignedManager: 'Sneha Iyer',
    status: 'COMPLETED',
    priority: 'MEDIUM',
    description: 'Media launch event and live product demo for CloudPulse v4.',
  },
];

export const EVENT_LIFECYCLE = [
  'DRAFT',
  'REQUIREMENT_REVIEW',
  'PROPOSAL',
  'CLIENT_APPROVAL',
  'PLANNING',
  'PROCUREMENT',
  'EXECUTION',
  'COMPLETED',
  'FINANCIAL_SETTLEMENT',
  'CLOSED',
];

export const DEMO_BUDGETS = [
  { category: 'STAGE_DECORATION', label: 'Stage Decoration', planned: 85000, approved: 80000, committed: 77160, invoiced: 77160, actual: 77160, paid: 30864, outstanding: 46296 },
  { category: 'CATERING', label: 'Catering & Food', planned: 155000, approved: 150000, committed: 145140, invoiced: 0, actual: 0, paid: 0, outstanding: 0 },
  { category: 'SOUND_LIGHTING', label: 'Sound & Lighting', planned: 62000, approved: 60000, committed: 0, invoiced: 0, actual: 0, paid: 0, outstanding: 0 },
  { category: 'PHOTOGRAPHY', label: 'Photography & Video', planned: 35000, approved: 35000, committed: 34220, invoiced: 0, actual: 0, paid: 0, outstanding: 0 },
  { category: 'GIFTS', label: 'Corporate Gifts', planned: 75000, approved: 75000, committed: 0, invoiced: 0, actual: 0, paid: 0, outstanding: 0 },
  { category: 'TRANSPORTATION', label: 'Transportation', planned: 32000, approved: 30000, committed: 6000, invoiced: 2800, actual: 2800, paid: 2800, outstanding: 0 },
  { category: 'ACCOMMODATION', label: 'Accommodation & Travel', planned: 50000, approved: 50000, committed: 38500, invoiced: 14500, actual: 29950, paid: 14500, outstanding: 15450 },
  { category: 'MISCELLANEOUS', label: 'Miscellaneous', planned: 20000, approved: 20000, committed: 0, invoiced: 0, actual: 0, paid: 0, outstanding: 0 },
];

export const DEMO_REQUIREMENTS = [
  { id: 'r1', reqCode: 'REQ-26001', category: 'STAGE_DECORATION', itemName: 'Main Stage Backdrop & Floral Arch', quantity: 1, unit: 'Package', estimatedUnitPrice: 80000, estimatedTotal: 80000, vendor: 'StageCraft Events', priority: 'HIGH', status: 'PO_ISSUED' },
  { id: 'r2', reqCode: 'REQ-26002', category: 'CATERING', itemName: 'Full-Day Corporate Catering (180 Pax)', quantity: 180, unit: 'Plates', estimatedUnitPrice: 833, estimatedTotal: 150000, vendor: 'Royal Catering Co.', priority: 'CRITICAL', status: 'PO_ISSUED' },
  { id: 'r3', reqCode: 'REQ-26003', category: 'SOUND_LIGHTING', itemName: 'Sound System & Concert Lighting', quantity: 1, unit: 'Setup', estimatedUnitPrice: 60000, estimatedTotal: 60000, vendor: 'SonicWave AV', priority: 'HIGH', status: 'VENDOR_SELECTED' },
  { id: 'r4', reqCode: 'REQ-26004', category: 'GIFTS', itemName: 'Branded Executive Welcome Hampers', quantity: 180, unit: 'Kits', estimatedUnitPrice: 416, estimatedTotal: 75000, vendor: 'GiftWorks India', priority: 'MEDIUM', status: 'QUOTED' },
  { id: 'r5', reqCode: 'REQ-26005', category: 'PHOTOGRAPHY', itemName: 'Photography & 4K Aftermovie Coverage', quantity: 1, unit: 'Package', estimatedUnitPrice: 35000, estimatedTotal: 35000, vendor: 'LensCraft Media', priority: 'MEDIUM', status: 'PO_ISSUED' },
];

export const DEMO_VENDORS = [
  { id: 'v1', vendorCode: 'VND-26001', vendorName: 'Royal Catering Co.', businessName: 'Royal Heritage Hospitality LLP', contactPerson: 'Suresh Shetty', phone: '+91 98451 22334', email: 'orders@royalcatering.in', city: 'Bengaluru', gstNumber: '29AADCR1122K1Z1', categories: ['CATERING'], paymentTerms: '50% Adv, Net 7', rating: 4.8, approvalStatus: 'APPROVED', totalBilled: 145140, totalPaid: 0, outstandingBalance: 0 },
  { id: 'v2', vendorCode: 'VND-26002', vendorName: 'StageCraft Events', businessName: 'StageCraft Decor & Fabrication Pvt. Ltd.', contactPerson: 'Vikram Rao', phone: '+91 98802 55667', email: 'hello@stagecraft.in', city: 'Bengaluru', gstNumber: '29AABCS3344L1Z9', categories: ['STAGE_DECORATION', 'PRINTING'], paymentTerms: '40% Adv, 60% Delivery', rating: 4.6, approvalStatus: 'APPROVED', totalBilled: 77160, totalPaid: 30864, outstandingBalance: 46296 },
  { id: 'v3', vendorCode: 'VND-26003', vendorName: 'SonicWave AV', businessName: 'SonicWave Audio Visual Systems', contactPerson: 'Arjun Menon', phone: '+91 99001 77889', email: 'bookings@sonicwave.in', city: 'Bengaluru', gstNumber: '29AADCS7788P1Z4', categories: ['SOUND_LIGHTING', 'EQUIPMENT_RENTAL'], paymentTerms: 'Net 15', rating: 4.7, approvalStatus: 'APPROVED', totalBilled: 0, totalPaid: 0, outstandingBalance: 0 },
  { id: 'v4', vendorCode: 'VND-26004', vendorName: 'LensCraft Media', businessName: 'LensCraft Photography & Films', contactPerson: 'Divya Subramanian', phone: '+91 98440 99881', email: 'studio@lenscraft.in', city: 'Bengaluru', gstNumber: '29AADCL9900R1Z3', categories: ['PHOTOGRAPHY', 'MARKETING'], paymentTerms: '30% Adv, 70% Final', rating: 4.9, approvalStatus: 'APPROVED', totalBilled: 0, totalPaid: 0, outstandingBalance: 0 },
  { id: 'v5', vendorCode: 'VND-26005', vendorName: 'GiftWorks India', businessName: 'GiftWorks Corporate Merch Pvt. Ltd.', contactPerson: 'Nikhil Jain', phone: '+91 97400 33221', email: 'sales@giftworks.in', city: 'Bengaluru', gstNumber: '29AABCG4455T1Z7', categories: ['GIFTS'], paymentTerms: '50% Adv, Net 10', rating: 4.4, approvalStatus: 'APPROVED', totalBilled: 0, totalPaid: 0, outstandingBalance: 0 },
  { id: 'v6', vendorCode: 'VND-26006', vendorName: 'Aura Event Decor', businessName: 'Aura Decorators & Rentals', contactPerson: 'Priya Hegde', phone: '+91 98455 66778', email: 'quotes@auradecor.in', city: 'Bengaluru', gstNumber: '29AADCA2219H1Z2', categories: ['STAGE_DECORATION'], paymentTerms: '50% Adv', rating: 4.3, approvalStatus: 'PENDING', totalBilled: 0, totalPaid: 0, outstandingBalance: 0 },
];

export const DEMO_QUOTATIONS = [
  { id: 'q1', quotationNumber: 'QT-26001', reqCode: 'REQ-26001', vendorName: 'StageCraft Events', itemDescription: 'Main Stage Backdrop, Floral Arch & Branded Podium', quantity: 1, unitPrice: 64000, discount: 2000, taxAmount: 11160, transportCharge: 4000, totalAmount: 77160, status: 'SELECTED', selectionReason: 'Best quality portfolio & lower landed cost including teardown.' },
  { id: 'q2', quotationNumber: 'QT-26002', reqCode: 'REQ-26001', vendorName: 'Aura Event Decor', itemDescription: 'Main Stage Backdrop & Artificial Floral Arch', quantity: 1, unitPrice: 70000, discount: 0, taxAmount: 12600, transportCharge: 5500, totalAmount: 88100, status: 'REJECTED', selectionReason: 'Exceeded ₹80,000 category budget.' },
  { id: 'q3', quotationNumber: 'QT-26003', reqCode: 'REQ-26003', vendorName: 'SonicWave AV', itemDescription: 'Line-array PA, 4 Wireless Mics & Stage Lighting Rig', quantity: 1, unitPrice: 48000, discount: 0, taxAmount: 8640, transportCharge: 2500, totalAmount: 59140, status: 'UNDER_REVIEW', selectionReason: '' },
  { id: 'q4', quotationNumber: 'QT-26004', reqCode: 'REQ-26002', vendorName: 'Royal Catering Co.', itemDescription: 'Full-day Buffet & Gala Dinner (180 Pax)', quantity: 180, unitPrice: 700, discount: 3000, taxAmount: 22140, transportCharge: 0, totalAmount: 145140, status: 'SELECTED', selectionReason: 'Proven track record with ABC Tech leadership events.' },
];

export const DEMO_POS = [
  { id: 'po1', poNumber: 'PO-26001', eventName: 'ABC Annual Day 2026', vendorName: 'StageCraft Events', deliveryDeadline: '2027-01-23', deliveryLocation: 'The Lalit Ashok Ballroom', subtotal: 64000, taxAmount: 11160, deliveryCharges: 4000, grandTotal: 77160, status: 'PARTIALLY_DELIVERED', revisionNumber: 1, approvedBy: 'Karthik Reddy' },
  { id: 'po2', poNumber: 'PO-26002', eventName: 'ABC Annual Day 2026', vendorName: 'Royal Catering Co.', deliveryDeadline: '2027-01-24', deliveryLocation: 'The Lalit Ashok Kitchen', subtotal: 126000, taxAmount: 22140, deliveryCharges: 0, grandTotal: 145140, status: 'APPROVED', revisionNumber: 1, approvedBy: 'Karthik Reddy' },
  { id: 'po3', poNumber: 'PO-26003', eventName: 'ABC Annual Day 2026', vendorName: 'LensCraft Media', deliveryDeadline: '2027-01-24', deliveryLocation: 'The Lalit Ashok Ballroom', subtotal: 29000, taxAmount: 5220, deliveryCharges: 0, grandTotal: 34220, status: 'PENDING_APPROVAL', revisionNumber: 1, approvedBy: null },
];

export const DEMO_DELIVERIES = [
  { id: 'd1', deliveryCode: 'DEL-26001', poNumber: 'PO-26001', vendorName: 'StageCraft Events', deliveryType: 'THIRD_PARTY', transportProvider: 'Porter Commercial Logistics', pickupLocation: 'Whitefield Warehouse', destination: 'Lalit Ashok Loading Bay', vehicleNumber: 'KA-01-AG-4421', driverName: 'Ramesh Kumar', deliveryCharges: 2800, receivedQty: 1, orderedQty: 3, damagedQty: 0, missingQty: 0, status: 'VERIFIED', verificationStatus: 'VERIFIED' },
  { id: 'd2', deliveryCode: 'DEL-26002', poNumber: 'PO-26001', vendorName: 'StageCraft Events', deliveryType: 'VENDOR_DELIVERY', transportProvider: 'StageCraft Own Van', pickupLocation: 'Whitefield Warehouse', destination: 'Lalit Ashok Ballroom', vehicleNumber: 'KA-05-MN-2210', driverName: 'Sathish B', deliveryCharges: 0, receivedQty: 0, orderedQty: 2, damagedQty: 0, missingQty: 0, status: 'SCHEDULED', verificationStatus: 'PENDING' },
];

export const DEMO_PARTICIPANTS = [
  { id: 'p1', participantCode: 'PAR-26001', fullName: 'Aravind Krishnan', employeeId: 'ABC-1042', email: 'aravind.k@abctech.in', phone: '+91 98401 11101', organization: 'ABC Technologies', designation: 'VP Engineering', homeCity: 'Chennai', category: 'VIP_GUEST', registrationStatus: 'CONFIRMED', attendanceStatus: 'CHECKED_IN', eventsAttended: 2 },
  { id: 'p2', participantCode: 'PAR-26002', fullName: 'Bhavna Sundaram', employeeId: 'ABC-1088', email: 'bhavna.s@abctech.in', phone: '+91 98422 22202', organization: 'ABC Technologies', designation: 'Regional Lead', homeCity: 'Coimbatore', category: 'EMPLOYEE', registrationStatus: 'CONFIRMED', attendanceStatus: 'PENDING', eventsAttended: 1 },
  { id: 'p3', participantCode: 'PAR-26003', fullName: 'Chaitanya Rao', employeeId: 'ABC-1120', email: 'chaitanya.r@abctech.in', phone: '+91 98490 33303', organization: 'ABC Technologies', designation: 'Principal Architect', homeCity: 'Hyderabad', category: 'SPEAKER', registrationStatus: 'CONFIRMED', attendanceStatus: 'CHECKED_IN', eventsAttended: 1 },
  { id: 'p4', participantCode: 'PAR-26004', fullName: 'Devika Deshmukh', employeeId: 'ABC-1155', email: 'devika.d@abctech.in', phone: '+91 98200 44404', organization: 'ABC Technologies', designation: 'Director Sales', homeCity: 'Mumbai', category: 'VIP_GUEST', registrationStatus: 'CONFIRMED', attendanceStatus: 'PENDING', eventsAttended: 1 },
  { id: 'p5', participantCode: 'PAR-26005', fullName: 'Eshan Verma', employeeId: 'ABC-1201', email: 'eshan.v@abctech.in', phone: '+91 98800 55505', organization: 'ABC Technologies', designation: 'Product Manager', homeCity: 'Bengaluru', category: 'EMPLOYEE', registrationStatus: 'REGISTERED', attendanceStatus: 'PENDING', eventsAttended: 1 },
  { id: 'p6', participantCode: 'PAR-26006', fullName: 'Farah Siddiqui', employeeId: '—', email: 'farah@designstudio.in', phone: '+91 98111 66606', organization: 'Keynote Collective', designation: 'Guest Speaker', homeCity: 'Mumbai', category: 'SPEAKER', registrationStatus: 'CONFIRMED', attendanceStatus: 'PENDING', eventsAttended: 1 },
];

export const DEMO_TRAVEL = [
  { id: 't1', travelCode: 'TRV-26001', participantName: 'Aravind Krishnan', origin: 'Chennai', destination: 'Bengaluru', mode: 'FLIGHT', provider: 'IndiGo 6E-412', bookingRef: 'PQR821', seat: '3A', departureDate: '2027-01-23', departureTime: '14:30', cost: 6400, bookingStatus: 'CONFIRMED' },
  { id: 't2', travelCode: 'TRV-26002', participantName: 'Bhavna Sundaram', origin: 'Coimbatore', destination: 'Bengaluru', mode: 'TRAIN', provider: 'Vande Bharat 20642', bookingRef: 'PNR44219', seat: 'C4-22', departureDate: '2027-01-23', departureTime: '06:00', cost: 1850, bookingStatus: 'CONFIRMED' },
  { id: 't3', travelCode: 'TRV-26003', participantName: 'Chaitanya Rao', origin: 'Hyderabad', destination: 'Bengaluru', mode: 'FLIGHT', provider: 'Air India AI-544', bookingRef: 'AIX903', seat: '12F', departureDate: '2027-01-23', departureTime: '16:10', cost: 7200, bookingStatus: 'BOOKED' },
  { id: 't4', travelCode: 'TRV-26004', participantName: 'Devika Deshmukh', origin: 'Mumbai', destination: 'Bengaluru', mode: 'FLIGHT', provider: 'Vistara UK-851', bookingRef: 'VST311', seat: '2C', departureDate: '2027-01-23', departureTime: '18:00', cost: 11800, bookingStatus: 'PENDING' },
];

export const DEMO_LOCAL_TRANSPORT = [
  { id: 'lt1', transportCode: 'TRN-26001', groupLabel: 'Airport VIP Pickup Batch A', pickupLocation: 'KIA Airport Terminal 2', dropLocation: 'The Lalit Ashok Hotel', pickupTime: '23 Jan, 16:00', vehicleType: 'Toyota Innova Crysta', vehicleReg: 'KA-03-MZ-8812', driverName: 'Prakash Nair', driverContact: '+91 98450 77665', passengers: ['Aravind Krishnan', 'Chaitanya Rao'], cost: 3200, status: 'ASSIGNED' },
  { id: 'lt2', transportCode: 'TRN-26002', groupLabel: 'Railway Station Pickup', pickupLocation: 'KSR Bengaluru Junction', dropLocation: 'Radisson Blu Atria', pickupTime: '23 Jan, 12:30', vehicleType: 'Force Tempo Traveller', vehicleReg: 'KA-01-TX-3349', driverName: 'Mahesh K', driverContact: '+91 99002 11998', passengers: ['Bhavna Sundaram'], cost: 2800, status: 'SCHEDULED' },
];

export const DEMO_ACCOMMODATION = [
  { id: 'a1', accommodationCode: 'ACC-26001', hotelName: 'The Lalit Ashok', roomType: 'Executive Suite', roomNumber: '604', checkInDate: '2027-01-23', checkOutDate: '2027-01-25', maxGuests: 2, guests: ['Aravind Krishnan'], bookingRef: 'LAL-88912', bookingCost: 24000, paymentStatus: 'PARTIALLY_PAID' },
  { id: 'a2', accommodationCode: 'ACC-26002', hotelName: 'Radisson Blu Atria', roomType: 'Twin Deluxe (Shared)', roomNumber: '312', checkInDate: '2027-01-23', checkOutDate: '2027-01-25', maxGuests: 2, guests: ['Bhavna Sundaram', 'Devika Deshmukh'], bookingRef: 'RBA-55410', bookingCost: 14500, paymentStatus: 'PAID' },
];

export const DEMO_TASKS = [
  { id: 'tk1', taskCode: 'TSK-26001', eventName: 'ABC Annual Day 2026', title: 'Finalize seating chart for VIP tables', department: 'Operations', assignee: 'Manoj Gowda', priority: 'HIGH', dueDate: '2027-01-15', status: 'IN_PROGRESS' },
  { id: 'tk2', taskCode: 'TSK-26002', eventName: 'ABC Annual Day 2026', title: 'Approve SonicWave AV quotation & issue PO', department: 'Procurement', assignee: 'Rohan Kulkarni', priority: 'CRITICAL', dueDate: '2027-01-05', status: 'PENDING' },
  { id: 'tk3', taskCode: 'TSK-26003', eventName: 'ABC Annual Day 2026', title: 'Confirm floral arch dispatch with StageCraft', department: 'Field Ops', assignee: 'Manoj Gowda', priority: 'HIGH', dueDate: '2027-01-20', status: 'PENDING' },
  { id: 'tk4', taskCode: 'TSK-26004', eventName: 'ABC Annual Day 2026', title: 'Share QR check-in badges with outstation guests', department: 'Guest Relations', assignee: 'Sneha Iyer', priority: 'MEDIUM', dueDate: '2026-12-26', status: 'COMPLETED' },
  { id: 'tk5', taskCode: 'TSK-26005', eventName: 'ABC Annual Day 2026', title: 'Book return flight for Devika Deshmukh (Mumbai)', department: 'Travel Desk', assignee: 'Sneha Iyer', priority: 'HIGH', dueDate: '2027-01-08', status: 'ON_HOLD' },
];

export const DEMO_EXPENSES = [
  { id: 'e1', expenseCode: 'EXP-26001', eventName: 'ABC Annual Day 2026', category: 'STAGE_DECORATION', description: 'Stage Backdrop & Floral Arch (from VINV-SC-088)', vendor: 'StageCraft Events', invoiceRef: 'VINV-SC-088', amountBeforeTax: 66000, taxAmount: 11160, totalAmount: 77160, approvalStatus: 'APPROVED', expenseDate: '2026-12-22' },
  { id: 'e2', expenseCode: 'EXP-26002', eventName: 'ABC Annual Day 2026', category: 'TRANSPORTATION', description: 'Porter third-party stage truss haulage', vendor: '—', invoiceRef: 'PRT-9988221', amountBeforeTax: 2800, taxAmount: 0, totalAmount: 2800, approvalStatus: 'APPROVED', expenseDate: '2026-12-26' },
  { id: 'e3', expenseCode: 'EXP-26003', eventName: 'ABC Annual Day 2026', category: 'ACCOMMODATION', description: 'Radisson Blu Atria Twin Deluxe advance', vendor: '—', invoiceRef: 'RBA-55410', amountBeforeTax: 12288, taxAmount: 2212, totalAmount: 14500, approvalStatus: 'APPROVED', expenseDate: '2026-12-23' },
  { id: 'e4', expenseCode: 'EXP-26004', eventName: 'ABC Annual Day 2026', category: 'TRAVEL', description: 'Confirmed outstation flight & train bookings (3 pax)', vendor: '—', invoiceRef: 'TRV-BATCH-1', amountBeforeTax: 15450, taxAmount: 0, totalAmount: 15450, approvalStatus: 'PENDING', expenseDate: '2026-12-27' },
  { id: 'e5', expenseCode: 'EXP-26005', eventName: 'ABC Product Launch — CloudPulse', category: 'CATERING', description: 'Product Launch catering, venue AV & decor settlement', vendor: 'Royal Catering Co.', invoiceRef: 'VINV-RC-402', amountBeforeTax: 292373, taxAmount: 52627, totalAmount: 345000, approvalStatus: 'APPROVED', expenseDate: '2026-11-25' },
];

export const DEMO_CLIENT_INVOICES = [
  { id: 'ci1', invoiceNumber: 'CINV-26001', clientName: 'ABC Technologies Pvt. Ltd.', eventName: 'ABC Annual Day 2026', invoiceType: 'ADVANCE', dueDate: '2026-12-30', subtotal: 264831, gstAmount: 47669, grandTotal: 312500, amountPaid: 312500, outstandingAmount: 0, status: 'PAID' },
  { id: 'ci2', invoiceNumber: 'CINV-26002', clientName: 'ABC Technologies Pvt. Ltd.', eventName: 'ABC Annual Day 2026', invoiceType: 'PARTIAL', dueDate: '2027-01-20', subtotal: 158898, gstAmount: 28602, grandTotal: 187500, amountPaid: 0, outstandingAmount: 187500, status: 'ISSUED' },
  { id: 'ci3', invoiceNumber: 'CINV-26003', clientName: 'ABC Technologies Pvt. Ltd.', eventName: 'ABC Product Launch — CloudPulse', invoiceType: 'FINAL', dueDate: '2026-12-01', subtotal: 406780, gstAmount: 73220, grandTotal: 480000, amountPaid: 480000, outstandingAmount: 0, status: 'PAID' },
];

export const DEMO_VENDOR_INVOICES = [
  { id: 'vi1', invoiceNumber: 'VINV-SC-088', vendorName: 'StageCraft Events', eventName: 'ABC Annual Day 2026', poNumber: 'PO-26001', dueDate: '2027-01-15', totalAmount: 77160, amountPaid: 30864, outstandingAmount: 46296, verificationStatus: 'VERIFIED', status: 'PARTIALLY_PAID' },
  { id: 'vi2', invoiceNumber: 'VINV-RC-402', vendorName: 'Royal Catering Co.', eventName: 'ABC Product Launch — CloudPulse', poNumber: 'PO-25988', dueDate: '2026-11-30', totalAmount: 185000, amountPaid: 185000, outstandingAmount: 0, verificationStatus: 'VERIFIED', status: 'PAID' },
];

export const DEMO_PAYMENTS = [
  { id: 'pay1', ref: 'RCPT-26001', direction: 'INCOMING', party: 'ABC Technologies Pvt. Ltd.', eventName: 'ABC Annual Day 2026', invoiceNumber: 'CINV-26001', method: 'NEFT/RTGS', txnRef: 'UTR20261216ABC01', amount: 312500, date: '2026-12-16', status: 'CONFIRMED' },
  { id: 'pay2', ref: 'VPAY-26001', direction: 'OUTGOING', party: 'StageCraft Events', eventName: 'ABC Annual Day 2026', invoiceNumber: 'VINV-SC-088', method: 'NEFT/RTGS', txnRef: 'HDFC261222SC01', amount: 30864, date: '2026-12-22', status: 'CONFIRMED' },
  { id: 'pay3', ref: 'RCPT-26002', direction: 'INCOMING', party: 'ABC Technologies Pvt. Ltd.', eventName: 'ABC Product Launch — CloudPulse', invoiceNumber: 'CINV-26003', method: 'BANK_TRANSFER', txnRef: 'UTR20261128ABC09', amount: 480000, date: '2026-11-28', status: 'CONFIRMED' },
  { id: 'pay4', ref: 'VPAY-26002', direction: 'OUTGOING', party: 'Royal Catering Co.', eventName: 'ABC Annual Day 2026', invoiceNumber: '—', method: 'BANK_TRANSFER', txnRef: 'PENDING-APPROVAL', amount: 72570, date: '2026-12-28', status: 'PENDING' },
];

export const DEMO_DOCUMENTS = [
  { id: 'doc1', docCode: 'DOC-26001', title: 'Signed MSA — ABC Annual Day 2026', category: 'CLIENT_AGREEMENT', eventName: 'ABC Annual Day 2026', fileName: 'abc-annual-day-agreement.pdf', fileSize: '248 KB', uploadedBy: 'Karthik Reddy', createdAt: '2026-12-10' },
  { id: 'doc2', docCode: 'DOC-26002', title: 'StageCraft Truss & Floral Proposal', category: 'QUOTATION', eventName: 'ABC Annual Day 2026', fileName: 'QT-26001-stagecraft.pdf', fileSize: '1.2 MB', uploadedBy: 'Rohan Kulkarni', createdAt: '2026-12-18' },
  { id: 'doc3', docCode: 'DOC-26003', title: 'Delivery Proof — Lalit Ashok Loading Bay', category: 'DELIVERY_RECEIPT', eventName: 'ABC Annual Day 2026', fileName: 'DEL-26001-pod.jpg', fileSize: '842 KB', uploadedBy: 'Manoj Gowda', createdAt: '2026-12-26' },
  { id: 'doc4', docCode: 'DOC-26004', title: 'IndiGo Ticket — Aravind Krishnan (MAA→BLR)', category: 'TRAVEL_TICKET', eventName: 'ABC Annual Day 2026', fileName: '6E-412-PQR821.pdf', fileSize: '156 KB', uploadedBy: 'Sneha Iyer', createdAt: '2026-12-24' },
  { id: 'doc5', docCode: 'DOC-26005', title: 'Radisson Blu Atria Room Block Confirmation', category: 'HOTEL_CONFIRMATION', eventName: 'ABC Annual Day 2026', fileName: 'RBA-55410-voucher.pdf', fileSize: '310 KB', uploadedBy: 'Sneha Iyer', createdAt: '2026-12-23' },
  { id: 'doc6', docCode: 'DOC-26006', title: 'Vendor Tax Invoice VINV-SC-088', category: 'VENDOR_INVOICE', eventName: 'ABC Annual Day 2026', fileName: 'VINV-SC-088.pdf', fileSize: '198 KB', uploadedBy: 'Deepa Venkatesh', createdAt: '2026-12-22' },
];
