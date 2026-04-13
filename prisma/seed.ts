import "dotenv/config";
import { PrismaClient } from "@/lib/generated/prisma/client";
import bcrypt from "bcrypt";
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seeding...");

  // Clear existing data
  console.log("🧹 Clearing existing data...");
  await prisma.returnConfirmation.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
  console.log("✅ Existing data cleared");

  // ========== CREATE ADMINS ==========
  console.log("👑 Creating admins...");
  const admins = await Promise.all([
    prisma.user.create({
      data: {
        name: "Admin One",
        email: "admin1@gmail.com",
        password: await bcrypt.hash("admin123", 10),
        type: "admin",
        confirmed: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Admin Two",
        email: "admin2@gmail.com",
        password: await bcrypt.hash("admin123", 10),
        type: "admin",
        confirmed: true,
      },
    }),
  ]);
  console.log(`✅ Created ${admins.length} admins`);

  // ========== CREATE REGULAR USERS ==========
  console.log("👤 Creating regular users...");
  const users = [];
  const userNames = [
    "Alice Johnson",
    "Bob Smith",
    "Charlie Brown",
    "Diana Prince",
    "Ethan Hunt",
    "Fiona Gallagher",
    "George Costanza",
    "Hermione Granger",
    "Ian Malcolm",
    "Julia Roberts",
  ];

  // Create the specific user first
  const specificUser = await prisma.user.create({
    data: {
      name: "user",
      email: "user@gmail.com",
      password: await bcrypt.hash("user123", 10),
      type: "user",
      confirmed: true,
    },
  });
  users.push(specificUser);
  console.log(`  Created specific user: user@gmail.com`);

  // Create 9 more users (total 10 users including the specific one)
  for (let i = 0; i < 9; i++) {
    const user = await prisma.user.create({
      data: {
        name: userNames[i],
        email: `user${i + 2}@gmail.com`,
        password: await bcrypt.hash("user123", 10),
        type: "user",
        confirmed: i % 2 === 0 ? true : false,
      },
    });
    users.push(user);
  }
  console.log(
    `✅ Created ${users.length} users total (${users.filter((u) => u.confirmed).length} confirmed, ${users.filter((u) => !u.confirmed).length} unconfirmed)`,
  );

  // ========== CREATE BOOKS ==========
  console.log("📚 Creating books...");
  const booksData = [
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", page: 180, amount: 5 },
    { title: "To Kill a Mockingbird", author: "Harper Lee", page: 281, amount: 3 },
    { title: "1984", author: "George Orwell", page: 328, amount: 4 },
    { title: "Pride and Prejudice", author: "Jane Austen", page: 432, amount: 2 },
    { title: "The Catcher in the Rye", author: "J.D. Salinger", page: 224, amount: 3 },
    { title: "The Hobbit", author: "J.R.R. Tolkien", page: 310, amount: 6 },
    { title: "Fahrenheit 451", author: "Ray Bradbury", page: 194, amount: 2 },
    { title: "Jane Eyre", author: "Charlotte Brontë", page: 500, amount: 1 },
    { title: "Moby Dick", author: "Herman Melville", page: 635, amount: 2 },
    { title: "War and Peace", author: "Leo Tolstoy", page: 1225, amount: 1 },
    { title: "The Odyssey", author: "Homer", page: 541, amount: 3 },
    { title: "Crime and Punishment", author: "Fyodor Dostoevsky", page: 671, amount: 2 },
    { title: "The Alchemist", author: "Paulo Coelho", page: 208, amount: 4 },
    { title: "The Da Vinci Code", author: "Dan Brown", page: 689, amount: 3 },
    { title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", page: 309, amount: 7 },
  ];

  const books = [];
  for (const bookData of booksData) {
    const book = await prisma.book.create({
      data: bookData,
    });
    books.push(book);
  }
  console.log(`✅ Created ${books.length} books`);

  // ========== CREATE TRANSACTIONS WITH AVAILABILITY CHECK ==========
  console.log("📝 Creating transactions with availability check...");

  const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  // Get only CONFIRMED users
  const confirmedUsers = users.filter((user) => user.confirmed === true);
  console.log(`  Using ${confirmedUsers.length} confirmed users`);

  // Track active borrows per book
  const activeBorrows: Record<string, number> = {};
  books.forEach((book) => {
    activeBorrows[book.id] = 0;
  });

  const transactions = [];
  const targetTransactions = 25;
  let attempts = 0;
  const maxAttempts = 100;

  while (transactions.length < targetTransactions && attempts < maxAttempts) {
    attempts++;
    const randomUser = confirmedUsers[Math.floor(Math.random() * confirmedUsers.length)];
    
    const availableBooks = books.filter((book) => {
      const currentBorrows = activeBorrows[book.id] || 0;
      return currentBorrows < book.amount;
    });

    if (availableBooks.length === 0) {
      console.log(`  No available books left after ${transactions.length} transactions`);
      break;
    }

    const randomBook = availableBooks[Math.floor(Math.random() * availableBooks.length)];
    const randomReturned = Math.random() > 0.6;
    const createdAt = addDays(new Date(), -Math.floor(Math.random() * 30));
    const expiredDate = addDays(createdAt, 7);
    const returnedAt = randomReturned ? addDays(createdAt, Math.floor(Math.random() * 10)) : null;

    if (!randomReturned) {
      activeBorrows[randomBook.id]++;
    }

    const transaction = await prisma.transaction.create({
      data: {
        bookId: randomBook.id,
        userId: randomUser.id,
        expiredDate,
        returned: randomReturned,
        returnedAt,
        createdAt,
      },
    });
    transactions.push(transaction);
  }

  console.log(`✅ Created ${transactions.length} transactions`);

  // Show availability stats
  console.log("\n📊 Book Availability Status:");
  console.log("=================================");
  for (const book of books) {
    const activeCount = transactions.filter((t) => t.bookId === book.id && !t.returned).length;
    const available = book.amount - activeCount;
    console.log(`${book.title}: ${activeCount}/${book.amount} borrowed (${available} available)`);
  }
  console.log("=================================\n");

  // ========== CREATE RETURN CONFIRMATIONS WITH CORRECT TIMELINE ==========
  console.log("✅ Creating return confirmations with correct timeline...");

  const usedTransactions = new Set();
  const returnConfirmations = [];

  // Helper: Generate realistic dates where requestedAt < respondedAt
  const getRequestAndResponseDates = (
    transactionCreatedAt: Date,
    isReturned: boolean,
    returnedAt?: Date | null
  ) => {
    // User can only request AFTER transaction was created (at least 1 day later)
    const minRequestDays = 1;
    const maxRequestDays = isReturned ? 14 : 10;
    
    const requestedAt = addDays(
      transactionCreatedAt,
      Math.floor(Math.random() * maxRequestDays) + minRequestDays
    );
    
    let respondedAt: Date | null = null;
    
    if (returnedAt && isReturned) {
      // If book is returned, admin must respond BEFORE or ON return date
      const maxResponseDays = Math.max(
        1,
        Math.floor((returnedAt.getTime() - requestedAt.getTime()) / (1000 * 60 * 60 * 24))
      );
      if (maxResponseDays >= 1) {
        respondedAt = addDays(requestedAt, Math.floor(Math.random() * maxResponseDays) + 1);
      } else {
        respondedAt = returnedAt;
      }
    } else {
      // If book not returned yet, admin responds after request
      respondedAt = addDays(requestedAt, Math.floor(Math.random() * 5) + 1);
    }
    
    return { requestedAt, respondedAt };
  };

  // 1. APPROVED confirmations (for returned transactions)
  const returnedTransactions = transactions.filter((t) => t.returned === true);
  const approvedCount = Math.min(
    Math.floor(Math.random() * 6) + 5,
    returnedTransactions.length
  );
  console.log(`  Creating ${approvedCount} approved confirmations...`);

  for (let i = 0; i < approvedCount && i < returnedTransactions.length; i++) {
    const transaction = returnedTransactions[i];
    if (usedTransactions.has(transaction.id)) continue;

    const randomAdmin = admins[Math.floor(Math.random() * admins.length)];
    const { requestedAt, respondedAt } = getRequestAndResponseDates(
      transaction.createdAt,
      true,
      transaction.returnedAt
    );

    const confirmation = await prisma.returnConfirmation.create({
      data: {
        transactionId: transaction.id,
        adminId: randomAdmin.id,
        confirm: true,
        createdAt: requestedAt,
        confirmedAt: respondedAt,
      },
    });
    returnConfirmations.push(confirmation);
    usedTransactions.add(transaction.id);
  }

  // 2. REJECTED confirmations (for active transactions)
  const activeTransactions = transactions.filter((t) => t.returned === false);
  const rejectedCount = Math.min(
    Math.floor(Math.random() * 6) + 5,
    activeTransactions.length
  );
  console.log(`  Creating ${rejectedCount} rejected confirmations...`);

  for (let i = 0; i < rejectedCount && i < activeTransactions.length; i++) {
    const transaction = activeTransactions[i];
    if (usedTransactions.has(transaction.id)) continue;

    const randomAdmin = admins[Math.floor(Math.random() * admins.length)];
    const { requestedAt, respondedAt } = getRequestAndResponseDates(
      transaction.createdAt,
      false
    );

    const confirmation = await prisma.returnConfirmation.create({
      data: {
        transactionId: transaction.id,
        adminId: randomAdmin.id,
        confirm: false,
        createdAt: requestedAt,
        confirmedAt: respondedAt,
      },
    });
    returnConfirmations.push(confirmation);
    usedTransactions.add(transaction.id);
  }

  // 3. PENDING confirmations
  const pendingCount = Math.min(
    Math.floor(Math.random() * 5) + 3,
    activeTransactions.filter((t) => !usedTransactions.has(t.id)).length
  );
  console.log(`  Creating ${pendingCount} pending confirmations...`);

  const unusedActiveTransactions = activeTransactions.filter(
    (t) => !usedTransactions.has(t.id)
  );

  for (let i = 0; i < pendingCount && i < unusedActiveTransactions.length; i++) {
    const transaction = unusedActiveTransactions[i];
    
    // User requested AFTER transaction created
    const requestedAt = addDays(
      transaction.createdAt,
      Math.floor(Math.random() * 10) + 1
    );

    const confirmation = await prisma.returnConfirmation.create({
      data: {
        transactionId: transaction.id,
        adminId: null,
        confirm: null,
        createdAt: requestedAt,
        confirmedAt: null,
      },
    });
    returnConfirmations.push(confirmation);
  }

  console.log(`✅ Created ${returnConfirmations.length} return confirmations`);

  // ========== CREATE REJECTION HISTORY (Multiple rejections with proper timeline) ==========
  console.log("📜 Creating rejection history (multiple rejections)...");

  const transactionsForHistory = activeTransactions.slice(0, 3);
  for (const transaction of transactionsForHistory) {
    const rejectionCount = Math.floor(Math.random() * 3) + 2;
    let lastRequestDate = addDays(transaction.createdAt, 2);
    
    for (let i = 0; i < rejectionCount; i++) {
      const randomAdmin = admins[Math.floor(Math.random() * admins.length)];
      
      // Each rejection is a NEW return request after previous rejection
      const requestedAt = addDays(lastRequestDate, Math.floor(Math.random() * 3) + 2);
      const respondedAt = addDays(requestedAt, Math.floor(Math.random() * 2) + 1);
      
      await prisma.returnConfirmation.create({
        data: {
          transactionId: transaction.id,
          adminId: randomAdmin.id,
          confirm: false,
          createdAt: requestedAt,
          confirmedAt: respondedAt,
        },
      });
      lastRequestDate = respondedAt;
    }
    console.log(`    Transaction ${transaction.id}: ${rejectionCount} rejections`);
  }

  // ========== TIMESTAMP VALIDATION ==========
  console.log("\n🔍 VALIDATING TIMESTAMPS...");
  const allConfirmations = await prisma.returnConfirmation.findMany({
    include: { transaction: true },
  });
  
  let timestampErrors = 0;
  for (const conf of allConfirmations) {
    if (conf.confirmedAt && conf.createdAt > conf.confirmedAt) {
      console.log(`❌ ERROR: ${conf.id}: createdAt (${conf.createdAt.toLocaleDateString()}) > confirmedAt (${conf.confirmedAt.toLocaleDateString()})`);
      timestampErrors++;
    }
    if (conf.transaction && conf.createdAt < conf.transaction.createdAt) {
      console.log(`❌ ERROR: ${conf.id}: createdAt (${conf.createdAt.toLocaleDateString()}) < transaction.createdAt (${conf.transaction.createdAt.toLocaleDateString()})`);
      timestampErrors++;
    }
  }
  
  if (timestampErrors === 0) {
    console.log("✅ All timestamps are valid! (createdAt <= confirmedAt)");
  } else {
    console.log(`⚠️ Found ${timestampErrors} timestamp errors`);
  }

  // ========== FINAL VALIDATION ==========
  console.log("\n🔍 FINAL VALIDATION: Checking book availability...");
  let hasError = false;
  for (const book of books) {
    const activeCount = await prisma.transaction.count({
      where: { bookId: book.id, returned: false },
    });
    const available = book.amount - activeCount;
    if (available < 0) {
      console.log(`❌ ERROR: ${book.title} has ${activeCount} active borrows but only ${book.amount} copies!`);
      hasError = true;
    } else {
      console.log(`✅ ${book.title}: ${activeCount}/${book.amount} borrowed (${available} available)`);
    }
  }

  // ========== STATISTICS SUMMARY ==========
  console.log("\n📊 SEEDING COMPLETE! Summary:");
  console.log("=================================");
  console.log(`👑 Admins: ${admins.length}`);
  console.log(`👤 Users: ${users.length}`);
  console.log(`   - user@gmail.com (password: user123)`);
  console.log(`   - Confirmed users: ${users.filter((u) => u.confirmed).length}`);
  console.log(`📚 Books: ${books.length}`);
  console.log(`📝 Transactions: ${transactions.length}`);
  console.log(`✅ Return Confirmations: ${returnConfirmations.length}`);

  const totalRejections = await prisma.returnConfirmation.count({ where: { confirm: false } });
  const totalApprovals = await prisma.returnConfirmation.count({ where: { confirm: true } });
  const totalPending = await prisma.returnConfirmation.count({ where: { confirm: null } });

  console.log(`   - Approved: ${totalApprovals}`);
  console.log(`   - Rejected: ${totalRejections}`);
  console.log(`   - Pending: ${totalPending}`);

  if (hasError) {
    console.log("\n⚠️ WARNING: Some books have negative availability!");
  } else {
    console.log("\n✅ All books have valid availability (never negative)");
  }
  console.log("=================================");
  console.log("\n🔐 Test Logins:");
  console.log("Admin: admin1@gmail.com / admin123");
  console.log("User: user@gmail.com / user123");
}

// Run the seed
main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("🔌 Disconnected from database");
  });