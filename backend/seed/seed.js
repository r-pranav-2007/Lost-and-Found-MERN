import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Report from '../models/Report.js';
import Claim from '../models/Claim.js';
import Notification from '../models/Notification.js';
import RecoveryRecord from '../models/RecoveryRecord.js';
import { calculateMatchScore, MATCH_NOTIFY_THRESHOLD } from '../utils/matchEngine.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const daysAgo = (days, hours = 0) => new Date(Date.now() - days * DAY_MS - hours * HOUR_MS);

/** Overrides Mongoose's automatic timestamps so charts show realistic history. */
const backdate = async (Model, docs, getDate) => {
  if (!docs.length) return;
  await Model.collection.bulkWrite(
    docs.map((doc, index) => {
      const when = getDate(doc, index);
      return {
        updateOne: { filter: { _id: doc._id }, update: { $set: { createdAt: when, updatedAt: when } } },
      };
    })
  );
};

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Report.deleteMany({}),
    Claim.deleteMany({}),
    Notification.deleteMany({}),
    RecoveryRecord.deleteMany({}),
  ]);

  // ---------- Users ----------
  console.log('Creating users...');
  const [admin, aarav, priya, rohan, sneha, karthik] = await User.create([
    {
      name: 'FindIt Admin',
      email: 'admin@findit.com',
      password: 'admin123',
      role: 'admin',
      department: 'Student Affairs Office',
      phone: '9876500000',
      studentId: 'STAFF-001',
    },
    {
      name: 'Aarav Sharma',
      email: 'aarav@findit.com',
      password: '123456',
      department: 'Computer Science & Engineering',
      phone: '9876501234',
      studentId: 'CSE2023041',
    },
    {
      name: 'Priya Nair',
      email: 'priya@findit.com',
      password: '123456',
      department: 'Electronics & Communication',
      phone: '9876502345',
      studentId: 'ECE2022017',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@findit.com',
      password: '123456',
      department: 'Mechanical Engineering',
      phone: '9876503456',
      studentId: 'MECH2023088',
    },
    {
      name: 'Sneha Reddy',
      email: 'sneha@findit.com',
      password: '123456',
      department: 'Information Technology',
      phone: '9876504567',
      studentId: 'IT2024009',
    },
    {
      name: 'Karthik Iyer',
      email: 'karthik@findit.com',
      password: '123456',
      department: 'Business Administration',
      phone: '9876505678',
      studentId: 'BBA2022053',
    },
  ]);
  await backdate(User, [admin, aarav, priya, rohan, sneha, karthik], (u) =>
    daysAgo(u._id.equals(admin._id) ? 90 : 60 + Math.floor(Math.random() * 20))
  );

  // ---------- Reports ----------
  console.log('Creating reports...');
  const reportData = [
    {
      key: 'lostWallet', type: 'lost', itemName: 'Black Leather Wallet', category: 'Wallets',
      description: 'Black leather bi-fold wallet with my college ID, a few cards and some cash. Lost it while studying.',
      color: 'Black', location: 'Central Library', daysAgo: 5, reportedBy: aarav,
      identifyingDetails: 'Initials "A.S." embossed inside, metro card in the front slot',
    },
    {
      key: 'foundWallet', type: 'found', itemName: 'Black Wallet', category: 'Wallets',
      description: 'Found a black leather wallet under a table on the first floor. Handed nothing over yet, keeping it safe.',
      color: 'Black', location: 'Central Library Reading Hall', daysAgo: 3, reportedBy: priya,
      identifyingDetails: 'Contains a metro card; owner must describe other contents',
    },
    {
      key: 'lostAirpods', type: 'lost', itemName: 'Apple AirPods Pro', category: 'Electronics',
      description: 'White AirPods Pro in the charging case. Lost during the tech fest inauguration.',
      color: 'White', location: 'Auditorium', daysAgo: 12, reportedBy: sneha,
      identifyingDetails: 'Small scratch on the case lid, "SR" sticker on the back',
    },
    {
      key: 'foundEarbuds', type: 'found', itemName: 'White Earbuds Case', category: 'Electronics',
      description: 'Found a white wireless earbuds case with both earbuds near row F seats after the event.',
      color: 'White', location: 'Auditorium Main Hall', daysAgo: 10, reportedBy: rohan,
      identifyingDetails: 'Has a sticker on the back',
    },
    {
      key: 'lostCalculator', type: 'lost', itemName: 'Casio fx-991EX Calculator', category: 'Electronics',
      description: 'Scientific calculator left behind after the mid-semester exam. Really need it for the finals.',
      color: 'Grey', location: 'Block A Room 204', daysAgo: 20, reportedBy: rohan,
      identifyingDetails: 'Name "Rohan V" written with marker on the back cover',
    },
    {
      key: 'foundIdCard', type: 'found', itemName: 'Student ID Card', category: 'Documents',
      description: 'Found a college ID card with a blue lanyard on a canteen table during lunch hour.',
      color: 'Blue', location: 'Canteen', daysAgo: 25, reportedBy: karthik,
      identifyingDetails: 'ECE department card; owner should state the student ID number',
    },
    {
      key: 'lostBackpack', type: 'lost', itemName: 'Blue Jansport Backpack', category: 'Bags',
      description: 'Blue backpack with my laptop charger, two notebooks and a water bottle. Left it near the courts.',
      color: 'Blue', location: 'Sports Complex', daysAgo: 8, reportedBy: karthik,
      identifyingDetails: 'Keychain of a small football attached to the zip',
    },
    {
      key: 'foundBackpack', type: 'found', itemName: 'Navy Blue Backpack', category: 'Bags',
      description: 'Navy blue backpack found on a bench beside the basketball court. Has notebooks inside.',
      color: 'Navy Blue', location: 'Sports Complex Gate', daysAgo: 6, reportedBy: sneha,
      identifyingDetails: 'Owner should describe the keychain and contents',
    },
    {
      key: 'lostBook', type: 'lost', itemName: 'Introduction to Algorithms (CLRS)', category: 'Books',
      description: 'Hardcover CLRS textbook, 3rd edition, with lots of sticky notes for the DSA course.',
      color: 'Maroon', location: 'Central Library', daysAgo: 35, reportedBy: priya,
      identifyingDetails: 'Yellow sticky notes on chapters 15 and 22, name on the first page',
    },
    {
      key: 'foundTextbook', type: 'found', itemName: 'Engineering Mathematics Textbook', category: 'Books',
      description: 'Found an Engineering Mathematics textbook (B.S. Grewal) next to a workstation.',
      color: 'Green', location: 'Computer Lab 2', daysAgo: 15, reportedBy: aarav,
      identifyingDetails: 'Some pages highlighted in pink',
    },
    {
      key: 'lostHoodie', type: 'lost', itemName: 'Grey Hoodie', category: 'Clothing',
      description: 'Grey zip-up hoodie with the college fest logo. Took it off during football practice.',
      color: 'Grey', location: 'Sports Complex', daysAgo: 40, reportedBy: aarav,
      identifyingDetails: 'Size L, "Techfest 2025" printed on the back',
    },
    {
      key: 'foundJacket', type: 'found', itemName: 'Denim Jacket', category: 'Clothing',
      description: 'Light blue denim jacket left on a chair after the cultural night rehearsal.',
      color: 'Blue', location: 'Auditorium', daysAgo: 45, reportedBy: priya,
      identifyingDetails: 'Owner should mention what is in the pockets',
    },
    {
      key: 'lostWatch', type: 'lost', itemName: 'Silver Titan Analog Watch', category: 'Accessories',
      description: 'Silver analog wristwatch, a birthday gift. The strap clasp is a little loose.',
      color: 'Silver', location: 'Parking Lot', daysAgo: 50, reportedBy: sneha,
      identifyingDetails: 'Engraving "Happy 20th" on the back of the dial',
    },
    {
      key: 'foundSpecs', type: 'found', itemName: 'Spectacles in Black Case', category: 'Accessories',
      description: 'Prescription glasses inside a black hard case, found near the two-wheeler parking.',
      color: 'Black', location: 'Parking Lot', daysAgo: 2, reportedBy: karthik,
      identifyingDetails: 'Optician name printed inside the case',
    },
    {
      key: 'lostKeys', type: 'lost', itemName: 'Honda Activa Scooter Keys', category: 'Others',
      description: 'Scooter keys with a red keychain and a small house key on the same ring.',
      color: 'Red', location: 'Parking Lot', daysAgo: 1, reportedBy: priya,
      identifyingDetails: 'Red Ganesha keychain',
    },
    {
      key: 'foundPendrive', type: 'found', itemName: 'SanDisk 32GB Pen Drive', category: 'Electronics',
      description: 'Red SanDisk USB pen drive left plugged into system 14 in the lab.',
      color: 'Red', location: 'Computer Lab 1', daysAgo: 55, reportedBy: rohan,
      identifyingDetails: 'Owner should name some folders stored on it',
    },
    {
      key: 'lostLicence', type: 'lost', itemName: 'Driving Licence', category: 'Documents',
      description: 'Lost my driving licence card, probably dropped it while paying at the counter.',
      color: 'White', location: 'Canteen', daysAgo: 30, reportedBy: sneha,
      identifyingDetails: 'Issued in Hyderabad, name Sneha Reddy',
    },
  ];

  const reports = {};
  for (const { key, daysAgo: age, ...data } of reportData) {
    reports[key] = await Report.create({ ...data, date: daysAgo(age, 6) });
  }
  const reportList = Object.values(reports);
  // A report is posted a few hours after the item was lost/found
  await backdate(Report, reportList, (r) => new Date(r.date.getTime() + 3 * HOUR_MS));

  // ---------- Claims ----------
  console.log('Creating claims...');
  const claimData = [
    {
      report: reports.foundEarbuds, claimant: sneha, status: 'pending', daysAgo: 9,
      message: 'These are my AirPods Pro. The case has an "SR" sticker on the back and a scratch on the lid.',
    },
    {
      report: reports.lostCalculator, claimant: karthik, status: 'approved', reviewedBy: rohan, daysAgo: 18,
      message: 'I found a Casio fx-991EX in Room 204 with "Rohan V" written on the back. I have it with me.',
    },
    {
      report: reports.foundIdCard, claimant: priya, status: 'approved', reviewedBy: karthik, daysAgo: 24,
      message: 'That is my ID card. My student ID is ECE2022017 and the lanyard has a small badge on it.',
    },
    {
      report: reports.foundJacket, claimant: rohan, status: 'approved', reviewedBy: priya, daysAgo: 43,
      message: 'My denim jacket! There is a canteen token and a black pen in the left pocket.',
    },
    {
      report: reports.lostKeys, claimant: karthik, status: 'pending', daysAgo: 0.5,
      message: 'I picked up scooter keys with a red Ganesha keychain near the parking entrance.',
    },
    {
      report: reports.foundPendrive, claimant: aarav, status: 'rejected', reviewedBy: rohan, daysAgo: 50,
      message: 'I think this is my pen drive, it has my project files.',
    },
  ];

  const claims = [];
  for (const { daysAgo: _age, ...data } of claimData) {
    claims.push(await Claim.create(data));
  }
  await backdate(Claim, claims, (_c, i) => daysAgo(claimData[i].daysAgo));

  // Report statuses implied by the claims
  reports.foundEarbuds.status = 'claimed';
  reports.lostKeys.status = 'claimed';
  reports.lostCalculator.status = 'recovered';
  reports.foundIdCard.status = 'recovered';
  reports.foundJacket.status = 'recovered';
  await Promise.all(
    ['foundEarbuds', 'lostKeys', 'lostCalculator', 'foundIdCard', 'foundJacket'].map((k) =>
      Report.updateOne({ _id: reports[k]._id }, { status: reports[k].status }, { timestamps: false })
    )
  );

  // ---------- Recovery records ----------
  console.log('Creating recovery records...');
  const [calcClaim, idClaim, jacketClaim] = [claims[1], claims[2], claims[3]];
  await RecoveryRecord.create([
    { report: reports.lostCalculator._id, claim: calcClaim._id, owner: rohan._id, finder: karthik._id, recoveredAt: daysAgo(17) },
    { report: reports.foundIdCard._id, claim: idClaim._id, owner: priya._id, finder: karthik._id, recoveredAt: daysAgo(23) },
    { report: reports.foundJacket._id, claim: jacketClaim._id, owner: rohan._id, finder: priya._id, recoveredAt: daysAgo(42) },
  ]);

  // ---------- Notifications ----------
  console.log('Creating notifications...');
  const notifications = [];
  const add = (data, age, isRead = false) => notifications.push({ ...data, isRead, seedDate: daysAgo(age) });

  // Welcome messages
  [aarav, priya, rohan, sneha, karthik].forEach((u) =>
    add(
      {
        user: u._id, type: 'system', title: 'Welcome to FindIt!',
        message: 'Report lost or found items and our smart matching engine will alert you about possible matches.',
        link: '/browse',
      },
      58,
      true
    )
  );

  // Real match notifications produced by the matching engine itself
  const openLost = reportList.filter((r) => r.type === 'lost' && r.status === 'open');
  const openFound = reportList.filter((r) => r.type === 'found' && r.status === 'open');
  openLost.forEach((lost) => {
    openFound.forEach((found) => {
      if (lost.reportedBy.equals(found.reportedBy)) return;
      const { score } = calculateMatchScore(lost, found);
      if (score < MATCH_NOTIFY_THRESHOLD) return;
      const newer = lost.date > found.date ? lost : found;
      const age = (Date.now() - newer.date.getTime()) / DAY_MS;
      add(
        {
          user: lost.reportedBy, type: 'match', title: `Possible match found (${score}%)`,
          message: `Possible match found (${score}%) for your ${lost.itemName}. Someone reported finding a similar item at ${found.location}.`,
          link: `/items/${found._id}`, relatedReport: lost._id,
        },
        Math.max(age - 0.1, 0)
      );
    });
  });

  // Claim notifications for report owners
  add({ user: rohan._id, type: 'claim', title: 'New claim on your report', message: 'Sneha Reddy says they are the owner of the "White Earbuds Case" you found.', link: '/dashboard', relatedReport: reports.foundEarbuds._id }, 9);
  add({ user: priya._id, type: 'claim', title: 'New claim on your report', message: 'Karthik Iyer says they found your "Honda Activa Scooter Keys".', link: '/dashboard', relatedReport: reports.lostKeys._id }, 0.5);
  add({ user: rohan._id, type: 'claim', title: 'New claim on your report', message: 'Karthik Iyer says they found your "Casio fx-991EX Calculator".', link: '/dashboard', relatedReport: reports.lostCalculator._id }, 18, true);

  // Claim decisions for claimants
  add({ user: karthik._id, type: 'claim_update', title: 'Your claim was approved', message: 'Great news! Your claim for "Casio fx-991EX Calculator" was approved. Please coordinate the handover with the reporter.', link: `/items/${reports.lostCalculator._id}`, relatedReport: reports.lostCalculator._id }, 17, true);
  add({ user: priya._id, type: 'claim_update', title: 'Your claim was approved', message: 'Great news! Your claim for "Student ID Card" was approved. Please coordinate the handover with the reporter.', link: `/items/${reports.foundIdCard._id}`, relatedReport: reports.foundIdCard._id }, 23, true);
  add({ user: rohan._id, type: 'claim_update', title: 'Your claim was approved', message: 'Great news! Your claim for "Denim Jacket" was approved. Please coordinate the handover with the reporter.', link: `/items/${reports.foundJacket._id}`, relatedReport: reports.foundJacket._id }, 42, true);
  add({ user: aarav._id, type: 'claim_update', title: 'Your claim was rejected', message: 'Your claim for "SanDisk 32GB Pen Drive" could not be verified by the reporter.', link: `/items/${reports.foundPendrive._id}`, relatedReport: reports.foundPendrive._id }, 49);

  const createdNotifications = await Notification.create(notifications.map(({ seedDate, ...n }) => n));
  await backdate(Notification, createdNotifications, (_n, i) => notifications[i].seedDate);

  console.log('\nSeed complete!');
  console.log(`  Users:            ${await User.countDocuments()}`);
  console.log(`  Reports:          ${await Report.countDocuments()}`);
  console.log(`  Claims:           ${await Claim.countDocuments()}`);
  console.log(`  Recovery records: ${await RecoveryRecord.countDocuments()}`);
  console.log(`  Notifications:    ${await Notification.countDocuments()}`);
  console.log('\nLogin credentials:');
  console.log('  Admin:    admin@findit.com / admin123');
  console.log('  Students: aarav@findit.com, priya@findit.com, rohan@findit.com,');
  console.log('            sneha@findit.com, karthik@findit.com  (password: 123456)');
};

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
