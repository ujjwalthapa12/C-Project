# Billing Management System

**BCA 2nd Semester — C Programming Project**

A console-based Billing Management System built entirely in C, demonstrating
structures, arrays, functions, loops, switch-case, and input validation.

---

## Project Overview
A shopkeeper application for **ABC Mart** that:
- Displays a catalog of 10 predefined products
- Captures customer details (name, phone, address, auto date, auto invoice #)
- Accepts multiple product entries with quantity
- Calculates Subtotal, 13% VAT and Grand Total
- Prints a neatly formatted invoice with ASCII borders

## Requirements
- A C compiler: **GCC**, **Code::Blocks**, **Dev-C++**, or **VS Code + MinGW**
- Standard headers only: `stdio.h`, `string.h`, `stdlib.h`, `time.h`

## Compilation
```bash
gcc main.c functions.c -o billing
```

## Running
```bash
./billing       # Linux / macOS
billing.exe     # Windows
```

## Folder Structure
```
Billing-System/
├── main.c
├── functions.c
├── functions.h
├── style.css
├── index.html
├── report.html
├── images/
├── screenshots/
├── README.md
├── Project_Report.pdf
└── sample_output/
```

## Features
- Welcome screen with menu
- Product catalog table
- Customer details with input validation
- Auto invoice number & current date
- 13% VAT calculation
- Professional invoice output
- Repeat billing option
- Help screen
- Robust input validation (never crashes)

## Author
Student, BCA 2nd Semester

## License
MIT — for educational use.
