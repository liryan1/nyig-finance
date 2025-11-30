// prisma/seed.ts
// Run with: npx ts-node prisma/seed.ts   (or compile to JS and run with node)

import { PrismaClient, AccountType } from "@prisma/client";

const prisma = new PrismaClient();

const USER_ID = "692b3a16d26c28a71d9f0c76";

type Totals = {
  income: number;
  expense: number;
};

const startDate = new Date("2025-11-01T00:00:00.000Z");
const endDate = new Date("2026-06-01T00:00:00.000Z");

// --- Small deterministic-ish RNG helpers (optional determinism) ---
let seed = 42;
function random() {
  // Mulberry32-ish
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function randomInt(min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

// --- Seed data definitions ---

const categoryNames = [
  "Salary",
  "Bonus",
  "Rent / Mortgage",
  "Groceries",
  "Dining Out",
  "Transportation",
  "Utilities",
  "Entertainment",
  "Travel",
  "Misc / Other",
];

const accountDefinitions: {
  name: string;
  type: AccountType;
  startBalance: number;
}[] = [
    {
      name: "Everyday Checking",
      type: AccountType.CHECKING,
      startBalance: 5000,
    },
    {
      name: "High-Yield Savings",
      type: AccountType.CHECKING, // treated as savings account in UI
      startBalance: 40000,
    },
    {
      name: "Emergency Fund",
      type: AccountType.CHECKING,
      startBalance: 15000,
    },
    {
      name: "Brokerage Account",
      type: AccountType.INVESTMENT,
      startBalance: 60000,
    },
    {
      name: "Roth IRA",
      type: AccountType.INVESTMENT,
      startBalance: 30000,
    },
    {
      name: "Cashback Credit Card",
      type: AccountType.CREDIT_CARD,
      startBalance: 0,
    },
  ];

const salaryPayees = ["Acme Corp Payroll", "TechCo Payroll", "Employer Payroll"];
const bonusPayees = ["Annual Bonus", "RSU Vesting", "Performance Bonus"];
const rentPayees = ["Landlord", "Property Management", "Rent Payment"];
const groceryPayees = ["Whole Foods", "Trader Joe's", "Costco", "Local Market"];
const diningPayees = ["Restaurant", "Cafe", "Takeout", "Delivery Service"];
const transportPayees = ["Uber", "Lyft", "MTA", "Gas Station"];
const utilitiesPayees = ["Con Edison", "Internet Provider", "Cell Phone Carrier"];
const entertainmentPayees = ["Netflix", "Spotify", "Movie Theater", "Concert"];
const travelPayees = ["Airline", "Hotel", "Travel Booking Site"];
const miscPayees = ["Amazon", "Target", "Misc Purchase"];

async function main() {
  console.log("Seeding data for user", USER_ID);

  // Optional: clear existing data for this user (be careful in shared DB!)
  const existingAccounts = await prisma.account.findMany({
    where: { userId: USER_ID },
    select: { id: true },
  });

  if (existingAccounts.length > 0) {
    console.log("Deleting existing transactions & accounts for this user...");
    await prisma.transaction.deleteMany({
      where: { accountId: { in: existingAccounts.map((a) => a.id) } },
    });
    await prisma.account.deleteMany({
      where: { userId: USER_ID },
    });
  }

  await prisma.category.deleteMany({
    where: { userId: USER_ID },
  });

  // 1. Create categories
  console.log("Creating categories...");
  const categories = await Promise.all(
    categoryNames.map((name) =>
      prisma.category.create({
        data: {
          name,
          userId: USER_ID,
        },
      })
    )
  );

  const incomeCategories = categories.filter((c) =>
    ["Salary", "Bonus"].includes(c.name)
  );
  const expenseCategories = categories.filter(
    (c) => !["Salary", "Bonus"].includes(c.name)
  );

  // 2. Create accounts
  console.log("Creating accounts...");
  const accounts = await Promise.all(
    accountDefinitions.map((def) =>
      prisma.account.create({
        data: {
          name: def.name,
          type: def.type,
          startBalance: def.startBalance,
          totalIncome: 0,
          totalExpense: 0,
          userId: USER_ID,
        },
      })
    )
  );

  // 3. Generate transactions (1–2 daily per account)
  console.log("Generating transactions...");
  const accountTotals: Record<string, Totals> = {};
  accounts.forEach((acc) => {
    accountTotals[acc.id] = { income: acc.totalIncome, expense: acc.totalExpense };
  });

  const allTransactions: {
    amount: number;
    payee: string;
    notes?: string;
    date: Date;
    accountId: string;
    categoryId: string;
  }[] = [];

  for (
    let d = new Date(startDate.getTime());
    d <= endDate;
    d.setDate(d.getDate() + 1)
  ) {
    const day = new Date(d.getTime()); // clone

    for (const account of accounts) {
      const numTx = randomInt(1, 2);

      for (let i = 0; i < numTx; i++) {
        const txDate = new Date(day.getTime());
        const hour = randomInt(8, 21);
        const minute = randomInt(0, 59);
        const second = randomInt(0, 59);
        txDate.setHours(hour, minute, second, 0);

        const { amount, isIncome } = generateAmountForAccount(account);
        const category =
          isIncome && incomeCategories.length > 0
            ? randomChoice(incomeCategories)
            : randomChoice(expenseCategories);

        const payee = generatePayeeForCategory(category.name, isIncome);

        allTransactions.push({
          amount,
          payee,
          notes: generateNotes(account.name, category.name, isIncome),
          date: txDate,
          accountId: account.id,
          categoryId: category.id,
        });

        const totals = accountTotals[account.id];
        if (isIncome) {
          totals.income += amount;
        } else {
          totals.expense += Math.abs(amount);
        }
      }
    }
  }

  console.log(`Created ${allTransactions.length} transactions in memory...`);

  // 4. Persist transactions in chunks
  const chunkSize = 500;
  for (let i = 0; i < allTransactions.length; i += chunkSize) {
    const chunk = allTransactions.slice(i, i + chunkSize);
    console.log(`Inserting transactions ${i} - ${i + chunk.length - 1}...`);
    await prisma.transaction.createMany({
      data: chunk,
    });
  }

  // 5. Update account totals with aggregated income/expense
  console.log("Updating account totals...");
  await Promise.all(
    accounts.map((account) => {
      const totals = accountTotals[account.id];
      return prisma.account.update({
        where: { id: account.id },
        data: {
          totalIncome: totals.income,
          totalExpense: totals.expense,
        },
      });
    })
  );

  console.log("Seeding complete ✅");
}

// --- Helpers for pseudo-realistic amounts & payees ---

function generateAmountForAccount(account: { type: AccountType; name: string }) {
  let isIncome: boolean;
  let amount: number;

  switch (account.type) {
    case AccountType.CREDIT_CARD: {
      // Mostly expenses, occasional payments
      const roll = random();
      if (roll < 0.2) {
        // card payment (income to the card account)
        isIncome = true;
        amount = randomInt(300, 2500);
      } else {
        isIncome = false;
        amount = -randomInt(5, 300);
      }
      break;
    }
    case AccountType.INVESTMENT: {
      // Mostly contributions, occasional withdrawals
      const roll = random();
      if (roll < 0.75) {
        isIncome = true;
        amount = randomInt(200, 1500);
      } else {
        isIncome = false;
        amount = -randomInt(200, 1000);
      }
      break;
    }
    case AccountType.CHECKING:
    default: {
      // Everyday checking / savings: decent salary & positive cash flow
      const roll = random();
      if (roll < 0.6) {
        // income (salary, transfer to savings, etc.)
        isIncome = true;
        // occasional large paychecks
        if (roll < 0.1) {
          amount = randomInt(3000, 7000);
        } else {
          amount = randomInt(100, 2000);
        }
      } else {
        // expenses (bills, spending)
        isIncome = false;
        amount = -randomInt(20, 400);
      }
      break;
    }
  }

  return { amount, isIncome };
}

function generatePayeeForCategory(categoryName: string, isIncome: boolean): string {
  switch (categoryName) {
    case "Salary":
      return randomChoice(salaryPayees);
    case "Bonus":
      return randomChoice(bonusPayees);
    case "Rent / Mortgage":
      return randomChoice(rentPayees);
    case "Groceries":
      return randomChoice(groceryPayees);
    case "Dining Out":
      return randomChoice(diningPayees);
    case "Transportation":
      return randomChoice(transportPayees);
    case "Utilities":
      return randomChoice(utilitiesPayees);
    case "Entertainment":
      return randomChoice(entertainmentPayees);
    case "Travel":
      return randomChoice(travelPayees);
    case "Misc / Other":
    default:
      return randomChoice(miscPayees);
  }
}

function generateNotes(
  accountName: string,
  categoryName: string,
  isIncome: boolean
): string {
  if (isIncome && (categoryName === "Salary" || categoryName === "Bonus")) {
    return `${categoryName} deposited into ${accountName}`;
  }
  if (isIncome) {
    return `Transfer in to ${accountName}`;
  }
  return `${categoryName} spending from ${accountName}`;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
