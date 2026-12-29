// init some the loans
const now = new Date();

function daysAgo(days) { // get days ago (why the fuck i explain this func)
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return date.toISOString();
}

function daysFromNow(days) {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return date.toISOString();
}

export const defaultLoans = [
    {
        id: "loan-001",
        bookId: "a4c5150d-66cf-4588-a22a-2479877e0f46",
        memberId: "user-001",
        borrowedAt: daysAgo(3),
        dueAt: daysFromNow(11),
        returnedAt: null
    },
    {
        id: "loan-002",
        bookId: "a4c5150d-66cf-4588-a22a-2479877e0f46",
        memberId: "user-001",
        borrowedAt: daysAgo(20),
        dueAt: daysAgo(6),
        returnedAt: null
    },
    {
        id: "loan-003",
        bookId: "a289ecb4-503f-4089-bea2-f6a27011e4e5",
        memberId: "user-001",
        borrowedAt: daysAgo(30),
        dueAt: daysAgo(16),
        returnedAt: daysAgo(18)
    },
    {
        id: "loan-004",
        bookId: "78676828-6398-49fb-889a-1061a6c73d44",
        memberId: "user-001",
        borrowedAt: daysAgo(5),
        dueAt: daysFromNow(9),
        returnedAt: null
    },
    {
        id: "loan-005",
        bookId: "2b864ff3-ab6b-4d46-8236-907a2ff7a548",
        memberId: "user-001",
        borrowedAt: daysAgo(25),
        dueAt: daysAgo(11),
        returnedAt: null
    },
    {
        id: "loan-006",
        bookId: "2b864ff3-ab6b-4d46-8236-907a2ff7a548",
        memberId: "user-001",
        borrowedAt: daysAgo(40),
        dueAt: daysAgo(26),
        returnedAt: daysAgo(28)
    },
    {
        id: "loan-007",
        bookId: "031c7561-8adc-4451-a9aa-b163fc4598bf",
        memberId: "user-001",
        borrowedAt: daysAgo(1),
        dueAt: daysFromNow(13),
        returnedAt: null
    },
    {
        id: "loan-008",
        bookId: "031c7561-8adc-4451-a9aa-b163fc4598bf",
        memberId: "user-001",
        borrowedAt: daysAgo(10),
        dueAt: daysFromNow(4),
        returnedAt: null
    },
    {
        id: "loan-009",
        bookId: "b4f907bf-7507-4c9f-9563-3531aad13303",
        memberId: "user-001",
        borrowedAt: daysAgo(35),
        dueAt: daysAgo(21),
        returnedAt: daysAgo(22)
    },
    {
        id: "loan-010",
        bookId: "84384b60-c46b-4436-8168-a714edeec5cf",
        memberId: "user-001",
        borrowedAt: daysAgo(18),
        dueAt: daysAgo(4),
        returnedAt: null
    }
];
