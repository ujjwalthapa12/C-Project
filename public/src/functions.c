/* ============================================================
   functions.c - Implementation of Billing Management System
   BCA 2nd Semester - C Programming Project
   ============================================================ */

#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <time.h>
#include "functions.h"

/* Predefined product catalog (10 items) */
struct Product products[10] = {
    {101, "Rice",     80.0},
    {102, "Sugar",   120.0},
    {103, "Oil",     220.0},
    {104, "Milk",     70.0},
    {105, "Bread",    50.0},
    {106, "Eggs",     18.0},
    {107, "Soap",     45.0},
    {108, "Shampoo", 180.0},
    {109, "Tea",     250.0},
    {110, "Coffee",  350.0}
};

/* Global invoice counter (auto-generated invoice number) */
int invoiceCounter = 1001;

/* ------------------------------------------------------------
   clearInputBuffer() - Discards leftover characters in stdin
   ------------------------------------------------------------ */
void clearInputBuffer(void) {
    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF);
}

/* ------------------------------------------------------------
   welcome() - Displays the welcome banner
   ------------------------------------------------------------ */
void welcome(void) {
    printf("\n");
    printf("=======================================================\n");
    printf("        WELCOME TO BILLING MANAGEMENT SYSTEM           \n");
    printf("                     ABC MART                          \n");
    printf("                Kathmandu, Nepal                       \n");
    printf("=======================================================\n\n");
}

/* ------------------------------------------------------------
   showMenu() - Displays the main menu
   ------------------------------------------------------------ */
void showMenu(void) {
    printf("\n--------------- MAIN MENU ---------------\n");
    printf("  1. New Bill\n");
    printf("  2. Product List\n");
    printf("  3. Help\n");
    printf("  4. Exit\n");
    printf("-----------------------------------------\n");
    printf("Enter your choice: ");
}

/* ------------------------------------------------------------
   displayProducts() - Prints the product catalog table
   ------------------------------------------------------------ */
void displayProducts(void) {
    int i;
    printf("\n================ PRODUCT LIST ================\n");
    printf(" %-6s %-20s %10s\n", "ID", "PRODUCT NAME", "PRICE(Rs)");
    printf("----------------------------------------------\n");
    for (i = 0; i < 10; i++) {
        printf(" %-6d %-20s %10.2f\n",
               products[i].id, products[i].name, products[i].price);
    }
    printf("==============================================\n");
}

/* ------------------------------------------------------------
   customerDetails() - Reads customer info with validation
   ------------------------------------------------------------ */
void customerDetails(struct Customer *c) {
    time_t now;
    struct tm *t;

    printf("\n----------- CUSTOMER DETAILS -----------\n");

    /* Name (must not be empty) */
    do {
        printf("Enter Customer Name : ");
        fgets(c->name, sizeof(c->name), stdin);
        c->name[strcspn(c->name, "\n")] = '\0';
        if (strlen(c->name) == 0)
            printf("Name cannot be empty. Try again.\n");
    } while (strlen(c->name) == 0);

    /* Phone number (10 digits, numeric) */
    int valid = 0;
    do {
        printf("Enter Phone Number  : ");
        fgets(c->phone, sizeof(c->phone), stdin);
        c->phone[strcspn(c->phone, "\n")] = '\0';
        valid = 1;
        if (strlen(c->phone) < 7 || strlen(c->phone) > 14) valid = 0;
        for (int i = 0; c->phone[i] != '\0'; i++) {
            if (c->phone[i] < '0' || c->phone[i] > '9') { valid = 0; break; }
        }
        if (!valid) printf("Invalid phone number. Enter 7-14 digits.\n");
    } while (!valid);

    /* Address */
    do {
        printf("Enter Address       : ");
        fgets(c->address, sizeof(c->address), stdin);
        c->address[strcspn(c->address, "\n")] = '\0';
        if (strlen(c->address) == 0)
            printf("Address cannot be empty.\n");
    } while (strlen(c->address) == 0);

    /* Auto date */
    now = time(NULL);
    t = localtime(&now);
    strftime(c->date, sizeof(c->date), "%Y-%m-%d", t);

    /* Auto invoice number */
    c->invoiceNo = invoiceCounter++;

    printf("\nDate           : %s\n", c->date);
    printf("Invoice Number : INV-%d\n", c->invoiceNo);
}

/* ------------------------------------------------------------
   validateProduct() - Returns index (0-9) or -1 if invalid
   ------------------------------------------------------------ */
int validateProduct(int id) {
    int i;
    for (i = 0; i < 10; i++)
        if (products[i].id == id) return i;
    return -1;
}

/* ------------------------------------------------------------
   validateQuantity() - Returns 1 if qty > 0, else 0
   ------------------------------------------------------------ */
int validateQuantity(int qty) {
    return (qty > 0) ? 1 : 0;
}

/* ------------------------------------------------------------
   calculateBill() - Collects items and prints invoice
   ------------------------------------------------------------ */
void calculateBill(struct Customer *c) {
    struct BillItem items[50];
    int count = 0;
    int pid, qty, idx;
    float subtotal = 0.0, vat, grandTotal;

    displayProducts();
    printf("\nEnter Product ID (0 to finish):\n");

    while (count < 50) {
        printf("\nProduct ID : ");
        if (scanf("%d", &pid) != 1) {
            printf("Invalid input. Please enter a number.\n");
            clearInputBuffer();
            continue;
        }
        if (pid == 0) break;

        idx = validateProduct(pid);
        if (idx == -1) {
            printf("Invalid Product ID. Please try again.\n");
            continue;
        }

        printf("Quantity   : ");
        if (scanf("%d", &qty) != 1) {
            printf("Invalid Quantity. Please enter a number.\n");
            clearInputBuffer();
            continue;
        }
        if (!validateQuantity(qty)) {
            printf("Invalid Quantity. Must be greater than 0.\n");
            continue;
        }

        items[count].id       = products[idx].id;
        strcpy(items[count].name, products[idx].name);
        items[count].quantity = qty;
        items[count].price    = products[idx].price;
        items[count].total    = qty * products[idx].price;
        subtotal += items[count].total;
        count++;

        printf(">> Added: %s x %d = Rs.%.2f\n",
               products[idx].name, qty, qty * products[idx].price);
    }

    clearInputBuffer();

    if (count == 0) {
        printf("\nNo products selected. Bill cancelled.\n");
        return;
    }

    vat        = subtotal * 0.13f;
    grandTotal = subtotal + vat;

    printInvoice(c, items, count, subtotal, vat, grandTotal);
}

/* ------------------------------------------------------------
   printInvoice() - Prints the final formatted invoice
   ------------------------------------------------------------ */
void printInvoice(struct Customer *c, struct BillItem items[], int count,
                  float subtotal, float vat, float grandTotal) {
    int i;
    printf("\n");
    printf("=======================================================\n");
    printf("                       ABC MART                        \n");
    printf("                  Kathmandu, Nepal                     \n");
    printf("                Phone: 01-4444555                      \n");
    printf("=======================================================\n");
    printf(" Invoice No : INV-%d\n", c->invoiceNo);
    printf(" Date       : %s\n", c->date);
    printf(" Customer   : %s\n", c->name);
    printf(" Phone      : %s\n", c->phone);
    printf(" Address    : %s\n", c->address);
    printf("-------------------------------------------------------\n");
    printf(" %-4s %-16s %6s %10s %10s\n",
           "ID", "PRODUCT", "QTY", "PRICE", "TOTAL");
    printf("-------------------------------------------------------\n");
    for (i = 0; i < count; i++) {
        printf(" %-4d %-16s %6d %10.2f %10.2f\n",
               items[i].id, items[i].name, items[i].quantity,
               items[i].price, items[i].total);
    }
    printf("-------------------------------------------------------\n");
    printf(" %42s %10.2f\n", "Subtotal        : Rs.", subtotal);
    printf(" %42s %10.2f\n", "VAT (13%)       : Rs.", vat);
    printf(" %42s %10.2f\n", "GRAND TOTAL     : Rs.", grandTotal);
    printf("=======================================================\n");
    printf("               THANK YOU! PLEASE VISIT AGAIN           \n");
    printf("=======================================================\n");
}

/* ------------------------------------------------------------
   helpScreen() - Shows help information
   ------------------------------------------------------------ */
void helpScreen(void) {
    printf("\n----------------- HELP -----------------\n");
    printf(" 1. Choose 'New Bill' to create an invoice.\n");
    printf(" 2. Choose 'Product List' to view items.\n");
    printf(" 3. Enter product ID and quantity to add.\n");
    printf(" 4. Enter 0 as product ID to finish.\n");
    printf(" 5. VAT of 13%% is applied automatically.\n");
    printf(" 6. Choose 'Exit' to close the program.\n");
    printf("----------------------------------------\n");
}

/* ------------------------------------------------------------
   repeatProgram() - Ask user whether to create another bill
   ------------------------------------------------------------ */
int repeatProgram(void) {
    int ch;
    printf("\nCreate another bill?\n  1. Yes\n  2. Exit\nChoice: ");
    if (scanf("%d", &ch) != 1) { clearInputBuffer(); return 0; }
    clearInputBuffer();
    return (ch == 1) ? 1 : 0;
}
