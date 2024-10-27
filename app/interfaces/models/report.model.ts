import type Currency from "./currency.model";
import type Loan from "./loan.model";
import type LoanDepartment from "./loanDepartment.model";
import type LoanProgressType from "./loanProgressType.model";
import type User from "./user.model";

interface ReportLoanProgressType extends LoanProgressType {
  total_progress?: number;
}

export interface ReportUserLoan extends User {
  total_reported_loan_review?: number;
  total_reported_loan_print?: number;
  total_reported_loan?: number;
  loan_progress_types?: ReportLoanProgressType[];
  percent?: number;
  readable_percent?: string;
  [key: string]: any;
}

export interface ReportLoan extends LoanDepartment {
  [key: string]: any;
}

export interface ReportCurrency extends Currency {
  total_currency?: string;
  readable_total_currency?: string;
  [key: string]: any;
}
