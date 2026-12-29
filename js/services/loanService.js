import {
    getBooks,
    getAvailableCopies
} from "./bookService.js";
import { defaultLoans } from "../storage/defaultLoans.js";

const LOANS_KEY = "loans";

export function getLoans() {
    const storedLoans = localStorage.getItem(LOANS_KEY);

    if (storedLoans === null) { // if nothing return the init of loans
        localStorage.setItem(LOANS_KEY, JSON.stringify(defaultLoans));
        return defaultLoans;
    }

    return JSON.parse(storedLoans); // return stored loans
}

function saveLoans(loans) {
    localStorage.setItem(LOANS_KEY, JSON.stringify(loans));
}

// Calculate loan status dynamically
export function getLoanStatus(loan) {
    if (loan.returnedAt) return "returned"; // if returnAt is not null it will return returned (that was Obvious)

    return new Date(loan.dueAt) < new Date() ? "overdue" : "active"; // if the loan due < today date it's an over due
}

// Create a new loan
export function createLoan(bookId, memberId, duration = 14) {
    const books = getBooks();
    const loans = getLoans();

    const book = books.find(book => book.id === bookId); // find book

    if (!book) {
        throw new Error("Book not found.");
    }

    if (!memberId) {
        throw new Error("Member ID is required.");
    }

    if (getAvailableCopies(bookId) <= 0) {
      throw new Error("No available copies.");
    }

    const borrowedAt = new Date();
    const dueAt = new Date(borrowedAt);

    dueAt.setDate(dueAt.getDate() + duration); // due = todays date + duration

    const loan = {
        id: crypto.randomUUID(),
        bookId,
        memberId,
        borrowedAt: borrowedAt.toISOString(),
        dueAt: dueAt.toISOString(),
        returnedAt: null
    };



    loans.push(loan); // push the loan
    saveLoans(loans);

    return loan;
}

// Return a borrowed book
export function returnBook(loanId) {
    const loans = getLoans();
    const books = getBooks();

    const loan = loans.find(loan => loan.id === loanId);

    if (!loan) {
        throw new Error("Loan not found.");
    }

    if (loan.returnedAt) {
        throw new Error("Book has already been returned.");
    }

    const book = books.find(book => book.id === loan.bookId);

    if (!book) {
        throw new Error("Book not found.");
    }

    loan.returnedAt = new Date().toISOString();

    saveLoans(loans);

    return loan;
}

// Get all loans belonging to a member
export function getMemberLoans(memberId) {
    return getLoans().filter(
        loan => loan.memberId === memberId
    );
}

// Get active and overdue loans
export function getCurrentLoans() {
    return getLoans().filter(
        loan => getLoanStatus(loan) !== "returned"
    );
}

// Get only overdues 
export function getOverduLoans() {
    return getLoans().filter(
        loan => getLoanStatus(loan) === "overdue"
    );
}

// Get borowed copies value by book
export function getBorrowedCopies(bookId) {
    return getLoans().filter(
        loan => loan.bookId === bookId && loan.returnedAt === null
    ).length;
}