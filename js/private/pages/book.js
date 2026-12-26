import { getSession } from "../../services/sessionService.js";
import {getBooks, seedRandomBooks} from "../../services/bookService.js";
import {initAdminBooks} from './admin/adminBooks.js';
import {initMemberBooks} from './user/memberBooks.js'

export async function initBooks() {
    const session = getSession();

    if (!session) return;

    let books = getBooks();

    // Seed catalogue if LocalStorage is empty
    if (books.length === 0) {
        try {
            await seedRandomBooks(20);
            books = getBooks();
        } catch (error) {
            console.error("Failed to import sample books:", error);
        }
    }

    if (session.role === "admin") {
        initAdminBooks(books);
    } else {
        initMemberBooks(books);
    }
}

