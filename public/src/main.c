/* ============================================================
   main.c - Entry point for the Billing Management System
   BCA 2nd Semester - C Programming Project
   Author : (Your Name)
   Compile: gcc main.c functions.c -o billing
   Run    : ./billing        (Linux/macOS)
            billing.exe      (Windows)
   ============================================================ */

#include <stdio.h>
#include <stdlib.h>
#include "functions.h"

int main(void) {
    int choice;
    struct Customer customer;

    welcome();

    while (1) {
        showMenu();
        if (scanf("%d", &choice) != 1) {
            printf("Invalid input. Please enter a number.\n");
            clearInputBuffer();
            continue;
        }
        clearInputBuffer();

        switch (choice) {
            case 1:
                customerDetails(&customer);
                calculateBill(&customer);
                if (!repeatProgram()) {
                    printf("\nThank you for using ABC Mart Billing System!\n");
                    return 0;
                }
                break;
            case 2:
                displayProducts();
                break;
            case 3:
                helpScreen();
                break;
            case 4:
                printf("\nExiting... Thank you!\n");
                return 0;
            default:
                printf("Invalid choice. Please select 1-4.\n");
        }
    }
    return 0;
}
