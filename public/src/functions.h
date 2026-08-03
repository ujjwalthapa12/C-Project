/* ============================================================
   functions.h - Header file for Billing Management System
   BCA 2nd Semester - C Programming Project
   ============================================================ */

#ifndef FUNCTIONS_H
#define FUNCTIONS_H

/* Structure to hold product information */
struct Product {
    int id;
    char name[30];
    float price;
};

/* Structure to hold a single bill item */
struct BillItem {
    int id;
    char name[30];
    int quantity;
    float price;
    float total;
};

/* Structure to hold customer details */
struct Customer {
    char name[50];
    char phone[15];
    char address[80];
    char date[20];
    int invoiceNo;
};

/* Function prototypes */
void welcome(void);
void showMenu(void);
void displayProducts(void);
void customerDetails(struct Customer *c);
int  validateProduct(int id);
int  validateQuantity(int qty);
void calculateBill(struct Customer *c);
void printInvoice(struct Customer *c, struct BillItem items[], int count,
                  float subtotal, float vat, float grandTotal);
void helpScreen(void);
int  repeatProgram(void);
void clearInputBuffer(void);

#endif
