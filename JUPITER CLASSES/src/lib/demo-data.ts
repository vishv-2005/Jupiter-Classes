export interface Student {
  id: string;
  rollNumber: string;
  fullName: string;
  standard: '5' | '6' | '7' | '8' | '9' | '10';
  board: 'GSEB' | 'English Medium';
  schoolName: string;
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  address?: string;
  joiningDate: string;
  batchIds: string[];
  isActive: boolean;
  avatarUrl?: string;
}

export interface Teacher {
  id: string;
  name: string;
  phone: string;
  email: string;
  employeeCode: string;
  subjects: string[];
  qualifications: string;
  assignedBatchIds: string[];
  isActive: boolean;
}

export interface Batch {
  id: string;
  name: string;
  standard: '5' | '6' | '7' | '8' | '9' | '10';
  board: 'GSEB' | 'English Medium';
  subject: string;
  scheduleDays: string[];
  timeStart: string;
  timeEnd: string;
  monthlyFee: number;
  teacherIds: string[];
  studentCount?: number;
  isActive: boolean;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent' | 'late' | 'leave';
  remarks?: string;
}

export interface Test {
  id: string;
  title: string;
  batchId: string;
  standard: string;
  subject: string;
  testDate: string;
  maxMarks: number;
  passingMarks: number;
  testType: 'weekly' | 'unit' | 'midterm' | 'final';
}

export interface TestMark {
  id: string;
  testId: string;
  studentId: string;
  marksObtained: number;
  isAbsent: boolean;
  remarks?: string;
  rank?: number;
}

export interface FeeDue {
  id: string;
  studentId: string;
  batchId: string;
  monthYear: string; // '2026-10'
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  status: 'paid' | 'partial' | 'due' | 'overdue';
}

export interface FeePayment {
  id: string;
  receiptNumber: string;
  feeDueId: string;
  studentId: string;
  amountPaid: number;
  paymentDate: string;
  paymentMode: 'cash' | 'upi' | 'cheque' | 'bank';
  referenceNote?: string;
  recordedBy: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  targetRole: 'all' | 'batch' | 'teachers';
  batchId?: string;
  date: string;
  authorName: string;
  isImportant?: boolean;
}

// 4 Teachers in Padra
export const DEMO_TEACHERS: Teacher[] = [
  {
    id: 't-1',
    name: 'Hitesh Patel',
    phone: '9825012341',
    email: 'hitesh.patel@jupiterclasses.com',
    employeeCode: 'JC-T01',
    subjects: ['Mathematics'],
    qualifications: 'M.Sc. (Maths), B.Ed (20 yrs experience)',
    assignedBatchIds: ['b-1', 'b-2', 'b-3'],
    isActive: true,
  },
  {
    id: 't-2',
    name: 'Neha Shah',
    phone: '9825012342',
    email: 'neha.shah@jupiterclasses.com',
    employeeCode: 'JC-T02',
    subjects: ['Science', 'Biology'],
    qualifications: 'B.Sc., B.Ed (Gold Medalist MSU)',
    assignedBatchIds: ['b-1', 'b-2', 'b-4'],
    isActive: true,
  },
  {
    id: 't-3',
    name: 'Rajesh Joshi',
    phone: '9825012343',
    email: 'rajesh.joshi@jupiterclasses.com',
    employeeCode: 'JC-T03',
    subjects: ['English', 'Social Science'],
    qualifications: 'M.A. (English Literature), B.Ed',
    assignedBatchIds: ['b-3', 'b-4', 'b-5'],
    isActive: true,
  },
  {
    id: 't-4',
    name: 'Bhavna Desai',
    phone: '9825012344',
    email: 'bhavna.desai@jupiterclasses.com',
    employeeCode: 'JC-T04',
    subjects: ['Physics', 'Chemistry', 'General Science'],
    qualifications: 'M.Sc. (Physics), MSU Baroda',
    assignedBatchIds: ['b-1', 'b-5', 'b-6'],
    isActive: true,
  },
];

// 6 Batches in Padra
export const DEMO_BATCHES: Batch[] = [
  {
    id: 'b-1',
    name: 'Std 10 GSEB - Board Master (Maths & Sci)',
    standard: '10',
    board: 'GSEB',
    subject: 'Maths & Science',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    timeStart: '07:00 AM',
    timeEnd: '08:30 AM',
    monthlyFee: 2200,
    teacherIds: ['t-1', 't-2', 't-4'],
    studentCount: 10,
    isActive: true,
  },
  {
    id: 'b-2',
    name: 'Std 10 Eng Med - Excellence (Maths & Sci)',
    standard: '10',
    board: 'English Medium',
    subject: 'Maths & Science',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    timeStart: '08:30 AM',
    timeEnd: '10:00 AM',
    monthlyFee: 2500,
    teacherIds: ['t-1', 't-2'],
    studentCount: 8,
    isActive: true,
  },
  {
    id: 'b-3',
    name: 'Std 9 GSEB - Foundation (All Subjects)',
    standard: '9',
    board: 'GSEB',
    subject: 'Maths, Science & Social Sci',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeStart: '04:30 PM',
    timeEnd: '06:00 PM',
    monthlyFee: 1900,
    teacherIds: ['t-1', 't-3'],
    studentCount: 7,
    isActive: true,
  },
  {
    id: 'b-4',
    name: 'Std 9 Eng Med - Prime Batch',
    standard: '9',
    board: 'English Medium',
    subject: 'Maths & Science',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timeStart: '06:00 PM',
    timeEnd: '07:30 PM',
    monthlyFee: 2100,
    teacherIds: ['t-2', 't-3'],
    studentCount: 6,
    isActive: true,
  },
  {
    id: 'b-5',
    name: 'Std 8 GSEB - Junior Champs',
    standard: '8',
    board: 'GSEB',
    subject: 'Maths & Science',
    scheduleDays: ['Mon', 'Wed', 'Fri'],
    timeStart: '04:00 PM',
    timeEnd: '05:30 PM',
    monthlyFee: 1600,
    teacherIds: ['t-3', 't-4'],
    studentCount: 5,
    isActive: true,
  },
  {
    id: 'b-6',
    name: 'Std 5-7 Combined - Early Foundations',
    standard: '7',
    board: 'English Medium',
    subject: 'Basic Maths & Science Skills',
    scheduleDays: ['Mon', 'Tue', 'Thu'],
    timeStart: '05:30 PM',
    timeEnd: '07:00 PM',
    monthlyFee: 1400,
    teacherIds: ['t-4'],
    studentCount: 4,
    isActive: true,
  },
];

// 40 Students (Standards 5 to 10) in Padra, Vadodara
export const DEMO_STUDENTS: Student[] = [
  // Class 10 GSEB (Batch b-1)
  { id: 's-01', rollNumber: 'JC-1001', fullName: 'Aarav Patel', standard: '10', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Rameshbhai Patel', parentPhone: '9825100001', joiningDate: '2026-06-15', batchIds: ['b-1'], isActive: true },
  { id: 's-02', rollNumber: 'JC-1002', fullName: 'Diya Shah', standard: '10', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Pankajbhai Shah', parentPhone: '9825100002', joiningDate: '2026-06-15', batchIds: ['b-1'], isActive: true },
  { id: 's-03', rollNumber: 'JC-1003', fullName: 'Meet Desai', standard: '10', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Kiritbhai Desai', parentPhone: '9825100003', joiningDate: '2026-06-16', batchIds: ['b-1'], isActive: true },
  { id: 's-04', rollNumber: 'JC-1004', fullName: 'Ananya Joshi', standard: '10', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Maheshbhai Joshi', parentPhone: '9825100004', joiningDate: '2026-06-16', batchIds: ['b-1'], isActive: true },
  { id: 's-05', rollNumber: 'JC-1005', fullName: 'Devam Pandya', standard: '10', board: 'GSEB', schoolName: 'Adarsh High School, Padra', parentName: 'Bhaveshbhai Pandya', parentPhone: '9825100005', joiningDate: '2026-06-18', batchIds: ['b-1'], isActive: true },
  { id: 's-06', rollNumber: 'JC-1006', fullName: 'Khushi Amin', standard: '10', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Nitinbhai Amin', parentPhone: '9825100006', joiningDate: '2026-06-20', batchIds: ['b-1'], isActive: true },
  { id: 's-07', rollNumber: 'JC-1007', fullName: 'Tirth Bhatt', standard: '10', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Chetanbhai Bhatt', parentPhone: '9825100007', joiningDate: '2026-06-21', batchIds: ['b-1'], isActive: true },
  { id: 's-08', rollNumber: 'JC-1008', fullName: 'Riya Parmar', standard: '10', board: 'GSEB', schoolName: 'Shree Krishna Vidhyalaya, Padra', parentName: 'Jayeshbhai Parmar', parentPhone: '9825100008', joiningDate: '2026-06-22', batchIds: ['b-1'], isActive: true },
  { id: 's-09', rollNumber: 'JC-1009', fullName: 'Kavya Vaghela', standard: '10', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Sanjaybhai Vaghela', parentPhone: '9825100009', joiningDate: '2026-07-01', batchIds: ['b-1'], isActive: true },
  { id: 's-10', rollNumber: 'JC-1010', fullName: 'Harshil Rana', standard: '10', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Dharmeshbhai Rana', parentPhone: '9825100010', joiningDate: '2026-07-02', batchIds: ['b-1'], isActive: true },

  // Class 10 English Medium (Batch b-2)
  { id: 's-11', rollNumber: 'JC-1021', fullName: 'Rohan Mehta', standard: '10', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Ashwinbhai Mehta', parentPhone: '9825100011', joiningDate: '2026-06-15', batchIds: ['b-2'], isActive: true },
  { id: 's-12', rollNumber: 'JC-1022', fullName: 'Prisha Dave', standard: '10', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Gaurangbhai Dave', parentPhone: '9825100012', joiningDate: '2026-06-15', batchIds: ['b-2'], isActive: true },
  { id: 's-13', rollNumber: 'JC-1023', fullName: 'Yash Solanki', standard: '10', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Dipakbhai Solanki', parentPhone: '9825100013', joiningDate: '2026-06-17', batchIds: ['b-2'], isActive: true },
  { id: 's-14', rollNumber: 'JC-1024', fullName: 'Isha Soni', standard: '10', board: 'English Medium', schoolName: 'Bright English Medium, Padra', parentName: 'Manojhai Soni', parentPhone: '9825100014', joiningDate: '2026-06-18', batchIds: ['b-2'], isActive: true },
  { id: 's-15', rollNumber: 'JC-1025', fullName: 'Krish Chauhan', standard: '10', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Rajeshbhai Chauhan', parentPhone: '9825100015', joiningDate: '2026-06-20', batchIds: ['b-2'], isActive: true },
  { id: 's-16', rollNumber: 'JC-1026', fullName: 'Tanvi Trivedi', standard: '10', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Kamleshbhai Trivedi', parentPhone: '9825100016', joiningDate: '2026-06-22', batchIds: ['b-2'], isActive: true },
  { id: 's-17', rollNumber: 'JC-1027', fullName: 'Dhruv Prajapati', standard: '10', board: 'English Medium', schoolName: 'Bright English Medium, Padra', parentName: 'Vipulbhai Prajapati', parentPhone: '9825100017', joiningDate: '2026-07-01', batchIds: ['b-2'], isActive: true },
  { id: 's-18', rollNumber: 'JC-1028', fullName: 'Jiya Barot', standard: '10', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Hareshbhai Barot', parentPhone: '9825100018', joiningDate: '2026-07-03', batchIds: ['b-2'], isActive: true },

  // Class 9 GSEB (Batch b-3)
  { id: 's-19', rollNumber: 'JC-0901', fullName: 'Manav Patel', standard: '9', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Nileshbhai Patel', parentPhone: '9825100019', joiningDate: '2026-06-15', batchIds: ['b-3'], isActive: true },
  { id: 's-20', rollNumber: 'JC-0902', fullName: 'Vidhi Shah', standard: '9', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Bipenbhai Shah', parentPhone: '9825100020', joiningDate: '2026-06-16', batchIds: ['b-3'], isActive: true },
  { id: 's-21', rollNumber: 'JC-0903', fullName: 'Keval Joshi', standard: '9', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Mukeshbhai Joshi', parentPhone: '9825100021', joiningDate: '2026-06-18', batchIds: ['b-3'], isActive: true },
  { id: 's-22', rollNumber: 'JC-0904', fullName: 'Rahi Desai', standard: '9', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Shaileshbhai Desai', parentPhone: '9825100022', joiningDate: '2026-06-20', batchIds: ['b-3'], isActive: true },
  { id: 's-23', rollNumber: 'JC-0905', fullName: 'Jayraj Jadeja', standard: '9', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Pravinsinh Jadeja', parentPhone: '9825100023', joiningDate: '2026-06-25', batchIds: ['b-3'], isActive: true },
  { id: 's-24', rollNumber: 'JC-0906', fullName: 'Shreya Panchal', standard: '9', board: 'GSEB', schoolName: 'Adarsh High School, Padra', parentName: 'Ashokbhai Panchal', parentPhone: '9825100024', joiningDate: '2026-07-02', batchIds: ['b-3'], isActive: true },
  { id: 's-25', rollNumber: 'JC-0907', fullName: 'Om Pandya', standard: '9', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Hemantbhai Pandya', parentPhone: '9825100025', joiningDate: '2026-07-05', batchIds: ['b-3'], isActive: true },

  // Class 9 English Medium (Batch b-4)
  { id: 's-26', rollNumber: 'JC-0921', fullName: 'Aryan Gandhi', standard: '9', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Sunilbhai Gandhi', parentPhone: '9825100026', joiningDate: '2026-06-15', batchIds: ['b-4'], isActive: true },
  { id: 's-27', rollNumber: 'JC-0922', fullName: 'Nandini Shukla', standard: '9', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Anilbhai Shukla', parentPhone: '9825100027', joiningDate: '2026-06-16', batchIds: ['b-4'], isActive: true },
  { id: 's-28', rollNumber: 'JC-0923', fullName: 'Varun Thakkar', standard: '9', board: 'English Medium', schoolName: 'Bright English Medium, Padra', parentName: 'Jagdishbhai Thakkar', parentPhone: '9825100028', joiningDate: '2026-06-20', batchIds: ['b-4'], isActive: true },
  { id: 's-29', rollNumber: 'JC-0924', fullName: 'Drishti Rawal', standard: '9', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Pareshbhai Rawal', parentPhone: '9825100029', joiningDate: '2026-06-22', batchIds: ['b-4'], isActive: true },
  { id: 's-30', rollNumber: 'JC-0925', fullName: 'Parth Macwan', standard: '9', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Vijaybhai Macwan', parentPhone: '9825100030', joiningDate: '2026-07-01', batchIds: ['b-4'], isActive: true },
  { id: 's-31', rollNumber: 'JC-0926', fullName: 'Hitaxi Limbachiya', standard: '9', board: 'English Medium', schoolName: 'Bright English Medium, Padra', parentName: 'Girishbhai Limbachiya', parentPhone: '9825100031', joiningDate: '2026-07-04', batchIds: ['b-4'], isActive: true },

  // Class 8 GSEB (Batch b-5)
  { id: 's-32', rollNumber: 'JC-0801', fullName: 'Soham Bhatt', standard: '8', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Kishorbhai Bhatt', parentPhone: '9825100032', joiningDate: '2026-06-15', batchIds: ['b-5'], isActive: true },
  { id: 's-33', rollNumber: 'JC-0802', fullName: 'Prachi Shah', standard: '8', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Amitbhai Shah', parentPhone: '9825100033', joiningDate: '2026-06-18', batchIds: ['b-5'], isActive: true },
  { id: 's-34', rollNumber: 'JC-0803', fullName: 'Deep Patel', standard: '8', board: 'GSEB', schoolName: 'Pragati Vidhyalaya, Padra', parentName: 'Vasantbhai Patel', parentPhone: '9825100034', joiningDate: '2026-06-25', batchIds: ['b-5'], isActive: true },
  { id: 's-35', rollNumber: 'JC-0804', fullName: 'Vanshika Mistry', standard: '8', board: 'GSEB', schoolName: 'Adarsh High School, Padra', parentName: 'Natubhai Mistry', parentPhone: '9825100035', joiningDate: '2026-07-02', batchIds: ['b-5'], isActive: true },
  { id: 's-36', rollNumber: 'JC-0805', fullName: 'Aum Purohit', standard: '8', board: 'GSEB', schoolName: 'Saraswati Vidyamandir, Padra', parentName: 'Yogeshbhai Purohit', parentPhone: '9825100036', joiningDate: '2026-07-08', batchIds: ['b-5'], isActive: true },

  // Class 5 to 7 Combined (Batch b-6)
  { id: 's-37', rollNumber: 'JC-0701', fullName: 'Dharmi Patel', standard: '7', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Rameshbhai Patel', parentPhone: '9825100001', joiningDate: '2026-06-15', batchIds: ['b-6'], isActive: true }, // Sibling of Aarav Patel!
  { id: 's-38', rollNumber: 'JC-0601', fullName: 'Neel Dave', standard: '6', board: 'English Medium', schoolName: 'Navrachana High School, Padra', parentName: 'Gaurangbhai Dave', parentPhone: '9825100012', joiningDate: '2026-06-15', batchIds: ['b-6'], isActive: true }, // Sibling of Prisha Dave!
  { id: 's-39', rollNumber: 'JC-0501', fullName: 'Bhavya Gandhi', standard: '5', board: 'English Medium', schoolName: 'St. Joseph English School, Padra', parentName: 'Sunilbhai Gandhi', parentPhone: '9825100026', joiningDate: '2026-06-18', batchIds: ['b-6'], isActive: true }, // Sibling of Aryan Gandhi!
  { id: 's-40', rollNumber: 'JC-0502', fullName: 'Mahi Rana', standard: '5', board: 'English Medium', schoolName: 'Bright English Medium, Padra', parentName: 'Dharmeshbhai Rana', parentPhone: '9825100010', joiningDate: '2026-07-01', batchIds: ['b-6'], isActive: true }, // Sibling of Harshil Rana!
];

// 5 Realistic Tests
export const DEMO_TESTS: Test[] = [
  {
    id: 'tst-1',
    title: 'Unit Test 1 - Real Numbers & Polynomials',
    batchId: 'b-1',
    standard: '10',
    subject: 'Mathematics',
    testDate: '2026-09-12',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'unit',
  },
  {
    id: 'tst-2',
    title: 'Weekly Test - Chemical Reactions & Acids',
    batchId: 'b-1',
    standard: '10',
    subject: 'Science',
    testDate: '2026-09-26',
    maxMarks: 25,
    passingMarks: 9,
    testType: 'weekly',
  },
  {
    id: 'tst-3',
    title: 'Mid-Term Exam - Mathematics Full Part 1',
    batchId: 'b-1',
    standard: '10',
    subject: 'Mathematics',
    testDate: '2026-10-15',
    maxMarks: 80,
    passingMarks: 28,
    testType: 'midterm',
  },
  {
    id: 'tst-4',
    title: 'Unit Test 1 - Linear Equations & Triangles',
    batchId: 'b-2',
    standard: '10',
    subject: 'Mathematics',
    testDate: '2026-09-15',
    maxMarks: 50,
    passingMarks: 18,
    testType: 'unit',
  },
  {
    id: 'tst-5',
    title: 'Weekly Test - Motion & Laws of Motion',
    batchId: 'b-4',
    standard: '9',
    subject: 'Science',
    testDate: '2026-10-08',
    maxMarks: 25,
    passingMarks: 9,
    testType: 'weekly',
  },
];

// Test Marks for Test 1 (Std 10 GSEB Unit Test 1 - 50 marks)
export const DEMO_MARKS_T1: TestMark[] = [
  { id: 'm-01', testId: 'tst-1', studentId: 's-01', marksObtained: 47, isAbsent: false, remarks: 'Excellent step-by-step problem solving!', rank: 1 },
  { id: 'm-02', testId: 'tst-1', studentId: 's-02', marksObtained: 45, isAbsent: false, remarks: 'Very neat presentation.', rank: 2 },
  { id: 'm-03', testId: 'tst-1', studentId: 's-03', marksObtained: 41, isAbsent: false, remarks: 'Good grasp of theorems.', rank: 3 },
  { id: 'm-04', testId: 'tst-1', studentId: 's-04', marksObtained: 38, isAbsent: false, remarks: 'Careful with algebraic signs.', rank: 4 },
  { id: 'm-05', testId: 'tst-1', studentId: 's-05', marksObtained: 34, isAbsent: false, remarks: 'Practice quadratic factorization.', rank: 5 },
  { id: 'm-06', testId: 'tst-1', studentId: 's-06', marksObtained: 32, isAbsent: false, remarks: 'Needs revision on polynomial division.', rank: 6 },
  { id: 'm-07', testId: 'tst-1', studentId: 's-07', marksObtained: 28, isAbsent: false, remarks: 'Attend doubt sessions on Wednesday.', rank: 7 },
  { id: 'm-08', testId: 'tst-1', studentId: 's-08', marksObtained: 22, isAbsent: false, remarks: 'Passed, but need daily homework practice.', rank: 8 },
  { id: 'm-09', testId: 'tst-1', studentId: 's-09', marksObtained: 16, isAbsent: false, remarks: 'Below passing marks. Parent meeting requested.', rank: 9 }, // At-Risk student
  { id: 'm-10', testId: 'tst-1', studentId: 's-10', marksObtained: 0, isAbsent: true, remarks: 'Medical leave approved.', rank: 10 },
];

// Fee Dues for October 2026
export const DEMO_FEE_DUES: FeeDue[] = [
  { id: 'fd-01', studentId: 's-01', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 2200, status: 'paid' },
  { id: 'fd-02', studentId: 's-02', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 2200, status: 'paid' },
  { id: 'fd-03', studentId: 's-03', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 1100, status: 'partial' },
  { id: 'fd-04', studentId: 's-04', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 2200, status: 'paid' },
  { id: 'fd-05', studentId: 's-05', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 0, status: 'overdue' },
  { id: 'fd-06', studentId: 's-06', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 2200, status: 'paid' },
  { id: 'fd-07', studentId: 's-07', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 1000, status: 'partial' },
  { id: 'fd-08', studentId: 's-08', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 0, status: 'overdue' },
  { id: 'fd-09', studentId: 's-09', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 0, status: 'overdue' },
  { id: 'fd-10', studentId: 's-10', batchId: 'b-1', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2200, amountPaid: 2200, status: 'paid' },
  { id: 'fd-11', studentId: 's-11', batchId: 'b-2', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2500, amountPaid: 2500, status: 'paid' },
  { id: 'fd-12', studentId: 's-12', batchId: 'b-2', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2500, amountPaid: 2500, status: 'paid' },
  { id: 'fd-26', studentId: 's-26', batchId: 'b-4', monthYear: '2026-10', dueDate: '2026-10-10', amountDue: 2100, amountPaid: 2100, status: 'paid' },
];

// Fee Payments
export const DEMO_PAYMENTS: FeePayment[] = [
  { id: 'fp-01', receiptNumber: 'JC-2026-0142', feeDueId: 'fd-01', studentId: 's-01', amountPaid: 2200, paymentDate: '2026-10-05', paymentMode: 'upi', referenceNote: 'GPay UPI: 428910283941', recordedBy: 'Admin' },
  { id: 'fp-02', receiptNumber: 'JC-2026-0143', feeDueId: 'fd-02', studentId: 's-02', amountPaid: 2200, paymentDate: '2026-10-06', paymentMode: 'cash', referenceNote: 'Paid at Padra office counter', recordedBy: 'Admin' },
  { id: 'fp-03', receiptNumber: 'JC-2026-0144', feeDueId: 'fd-03', studentId: 's-03', amountPaid: 1100, paymentDate: '2026-10-08', paymentMode: 'cash', referenceNote: '1st installment', recordedBy: 'Admin' },
  { id: 'fp-04', receiptNumber: 'JC-2026-0145', feeDueId: 'fd-04', studentId: 's-04', amountPaid: 2200, paymentDate: '2026-10-09', paymentMode: 'cheque', referenceNote: 'BOB Cheque #492019 cleared', recordedBy: 'Admin' },
  { id: 'fp-06', receiptNumber: 'JC-2026-0146', feeDueId: 'fd-06', studentId: 's-06', amountPaid: 2200, paymentDate: '2026-10-07', paymentMode: 'upi', referenceNote: 'PhonePe Ref: T26100789', recordedBy: 'Admin' },
  { id: 'fp-07', receiptNumber: 'JC-2026-0147', feeDueId: 'fd-07', studentId: 's-07', amountPaid: 1000, paymentDate: '2026-10-10', paymentMode: 'cash', referenceNote: 'Part payment', recordedBy: 'Admin' },
  { id: 'fp-10', receiptNumber: 'JC-2026-0148', feeDueId: 'fd-10', studentId: 's-10', amountPaid: 2200, paymentDate: '2026-10-04', paymentMode: 'upi', referenceNote: 'GPay: 4192039201', recordedBy: 'Admin' },
  { id: 'fp-11', receiptNumber: 'JC-2026-0149', feeDueId: 'fd-11', studentId: 's-11', amountPaid: 2500, paymentDate: '2026-10-05', paymentMode: 'bank', referenceNote: 'NEFT from SBI A/c', recordedBy: 'Admin' },
  { id: 'fp-12', receiptNumber: 'JC-2026-0150', feeDueId: 'fd-12', studentId: 's-12', amountPaid: 2500, paymentDate: '2026-10-07', paymentMode: 'upi', referenceNote: 'Paytm UPI: 9825100012@paytm', recordedBy: 'Admin' },
  { id: 'fp-26', receiptNumber: 'JC-2026-0151', feeDueId: 'fd-26', studentId: 's-26', amountPaid: 2100, paymentDate: '2026-10-06', paymentMode: 'cash', referenceNote: 'Paid by Sunilbhai', recordedBy: 'Admin' },
];

// Institute Notices
export const DEMO_NOTICES: Notice[] = [
  {
    id: 'n-1',
    title: 'Diwali Vacation & Special Board Revision Schedule',
    content: 'Jupiter Classes will observe Diwali holidays from 28th October to 4th November 2026. Special morning board doubt sessions for Class 10 (both GSEB & English Medium) will resume from 5th November.',
    targetRole: 'all',
    date: '2026-10-20',
    authorName: 'Director, Jupiter Classes',
    isImportant: true,
  },
  {
    id: 'n-2',
    title: 'Class 10 Science Practical Demonstration',
    content: 'All Std 10 students must bring their science journals this Saturday. Live experiment demonstrations for Physics (Optics) and Chemistry (pH scale) will be conducted by Bhavna Madam.',
    targetRole: 'batch',
    batchId: 'b-1',
    date: '2026-10-18',
    authorName: 'Bhavna Desai',
    isImportant: false,
  },
  {
    id: 'n-3',
    title: 'Mid-Term Progress Report Cards Available',
    content: 'Mid-term evaluation marksheets have been generated. Parents are requested to review performance in the Parent Portal or visit the Padra center on Sunday between 10 AM to 1 PM.',
    targetRole: 'all',
    date: '2026-10-16',
    authorName: 'Director, Jupiter Classes',
    isImportant: false,
  },
];

