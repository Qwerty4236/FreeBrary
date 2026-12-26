import { getLoans } from "./loanService.js";
import { default_books } from "../storage/defaultBook.js";

const BOOKS_KEY = "books";


export function getBooks() {
    const storedBooks = localStorage.getItem("books");

    if (storedBooks === null) {
        localStorage.setItem("books", JSON.stringify(default_books));
        return default_books;
    }

    return JSON.parse(storedBooks);
}

function saveBooks(books) {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

// Convert an image URL into a Base64 Data URL
async function convertCoverToBase64(coverUrl) {
    if (!coverUrl) return null;

    try {
        const response = await fetch(coverUrl);

        if (!response.ok) return null;

        const blob = await response.blob();

        return await new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.error("Could not download book cover:", error);
        return null;
    }
}

// Retrieve book information from Open Library
export async function searchBookByISBN(isbn) {
    const cleanISBN = isbn.replace(/[-\s]/g, "");

    const url = new URL("https://openlibrary.org/search.json");

    url.searchParams.set("isbn", cleanISBN);
    url.searchParams.set(
        "fields",
        "title,author_name,isbn,subject,publisher,first_publish_year,language,number_of_pages_median,cover_i"
    );
    url.searchParams.set("limit", "1");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Open Library is unavailable.");
    }

    const data = await response.json();
    const result = data.docs?.[0];

    if (!result) {
        throw new Error("Book not found.");
    }

    const coverUrl = result.cover_i
        ? `https://covers.openlibrary.org/b/id/${result.cover_i}-L.jpg`
        : null;

    const cover = await convertCoverToBase64(coverUrl);

    return {
        title: result.title || "Unknown title",
        author: result.author_name?.[0] || "Unknown author",
        isbn: result.isbn?.[0] || cleanISBN,
        genre: result.subject?.slice(0, 5) || [],
        publisher: result.publisher?.[0] || null,
        publicationYear: result.first_publish_year || null,
        language: result.language?.[0] || null,
        pages: result.number_of_pages_median || null,
        description: null,
        cover
    };
}


export function saveBookFromMetadata(metadata, copies = 1) {
    const books = getBooks();
    const cleanISBN = metadata.isbn?.replace(/[-\s]/g, "");

    if (!cleanISBN) {
        throw new Error("The book has no valid ISBN.");
    }

    const quantity = Number(copies);

    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Enter a valid number of copies.");
    }

    const existingBook = books.find(book =>
        book.isbn?.replace(/[-\s]/g, "") === cleanISBN
    );

    if (existingBook) {
        existingBook.totalCopies += quantity;
        existingBook.availableCopies += quantity;

        saveBooks(books);

        return { book: existingBook, isNew: false };
    }

    const newBook = {
        id: crypto.randomUUID(),
        ...metadata,
        isbn: cleanISBN,
        totalCopies: quantity,
        availableCopies: quantity,
        createdAt: new Date().toISOString()
    };

    books.push(newBook);
    saveBooks(books);

    return { book: newBook, isNew: true };
}


// Add a new book or another copy
export async function addBook(isbn) {
    const cleanISBN = isbn.replace(/[-\s]/g, "");

    if (!cleanISBN) {
        throw new Error("ISBN is required.");
    }

    const books = getBooks();

    const existingBook = books.find(
        book => book.isbn === cleanISBN
    );

    // Existing book: don't call the API again
    if (existingBook) {
        existingBook.totalCopies += 1;

        saveBooks(books);

        return { book: existingBook, isNew: false };
    }

    // New book: fetch metadata and cover
    const metadata = await searchBookByISBN(cleanISBN);

    const newBook = {
        id: crypto.randomUUID(),
        ...metadata,
        totalCopies: 1,
        createdAt: new Date().toISOString()
    };

    books.push(newBook);
    saveBooks(books);

    return { book: newBook, isNew: true };
}


export async function seedRandomBooks(count = 10) {
    const books = getBooks();
    const existingISBNs = new Set(books.map(book => book.isbn).filter(Boolean));
    const imported = [];

    // Shuffle the curated list so each seed can differ.
    const titles = [...FAMOUS_BOOKS].sort(() => Math.random() - 0.5);

    for (const title of titles) {
        if (imported.length >= count) break;

        try {
            const params = new URLSearchParams({
                title,
                fields: [
                    "title",
                    "author_name",
                    "isbn",
                    "publisher",
                    "first_publish_year",
                    "language",
                    "number_of_pages_median",
                    "cover_i",
                    "subject"
                ].join(","),
                limit: "5"
            });

            const response = await fetch(
                `https://openlibrary.org/search.json?${params}`
            );

            if (!response.ok) continue;

            const data = await response.json();
            const result = data.docs?.find(book =>
                book.title &&
                book.author_name?.length &&
                book.isbn?.length
            );

            if (!result) continue;

            const isbn = result.isbn[0];

            if (existingISBNs.has(isbn)) continue;

            const coverUrl = result.cover_i
                ? `https://covers.openlibrary.org/b/id/${result.cover_i}-L.jpg`
                : null;

            const cover = await convertCoverToBase64(coverUrl);

            const newBook = {
                id: crypto.randomUUID(),
                title: result.title,
                author: result.author_name[0],
                isbn,
                genre: result.subject?.slice(0, 3) || [],
                publisher: result.publisher?.[0] || null,
                publicationYear: result.first_publish_year || null,
                language: result.language?.[0] || null,
                pages: result.number_of_pages_median || null,
                description: null,
                cover,
                totalCopies: Math.floor(Math.random() * 4) + 2,
                createdAt: new Date().toISOString()
            };

            books.push(newBook);
            imported.push(newBook);
            existingISBNs.add(isbn);

        } catch (error) {
            console.error(`Could not import ${title}:`, error);
        }

        // Avoid sending requests too quickly.
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    localStorage.setItem("books", JSON.stringify(books));

    return imported;
}


export function updateBook(bookId, updates) {
    const books = getBooks();

    const index = books.findIndex(book => book.id === bookId);

    if (index === -1) {
        throw new Error("Book not found.");
    }

    books[index] = {
        ...books[index],
        ...updates,
        id: books[index].id
    };

    saveBooks(books);

    return books[index];
}

export function deleteBook(bookId) {
    const books = getBooks();
    const loans = getLoans();

    const hasActiveLoans = loans.some(
        loan => loan.bookId === bookId && !loan.returnedAt
    );

    if (hasActiveLoans) {
        throw new Error("Cannot delete a book with active loans.");
    }

    const updatedBooks = books.filter(book => book.id !== bookId);

    if (updatedBooks.length === books.length) {
        throw new Error("Book not found.");
    }

    saveBooks(updatedBooks);
}

export function searchBooks(query = "") {
    const books = getBooks();
    const value = String(query).trim().toLowerCase();

    if (!value) return books;

    return books.filter(book => {
        const title = String(book.title || "").toLowerCase();
        const author = String(book.author || "").toLowerCase();
        const isbn = String(book.isbn || "").toLowerCase();

        const genres = Array.isArray(book.genre)
            ? book.genre
            : [];

        return (
            title.includes(value) ||
            author.includes(value) ||
            isbn.includes(value) ||
            genres.some(genre =>
                String(genre).toLowerCase().includes(value)
            )
        );
    });
}

export function createBook(bookData) {
    const books = getBooks();

    if (!bookData.title?.trim() || !bookData.author?.trim()) {
        throw new Error("Title and author are required.");
    }

    const newBook = {
        id: crypto.randomUUID(),
        title: bookData.title.trim(),
        author: bookData.author.trim(),
        isbn: bookData.isbn?.trim() || null,
        genre: bookData.genre || [],
        publisher: bookData.publisher || null,
        publicationYear: bookData.publicationYear || null,
        language: bookData.language || null,
        pages: bookData.pages || null,
        description: bookData.description || null,
        cover: bookData.cover || null,
        totalCopies: Number(bookData.totalCopies) || 0,
        createdAt: new Date().toISOString()
    };

    books.push(newBook);
    saveBooks(books);

    return newBook;
}

export function getAvailableCopies(bookId) {
    const books = getBooks();
    const loans = getLoans();

    const book = books.find(book => book.id === bookId);

    if (!book) return 0;

    const borrowedCopies = loans.filter(
        loan => loan.bookId === bookId && !loan.returnedAt
    ).length;

    return Math.max(0, book.totalCopies - borrowedCopies);
}