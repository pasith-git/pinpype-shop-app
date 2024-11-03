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
  total_loan?: number;
  readable_total_loan?: string;
  [key: string]: any;
}

export interface ReportCurrency extends Currency {
  total_currency?: number;
  readable_total_currency?: string;
  total_loan?: number;
  readable_total_loan?: string;
  [key: string]: any;
}

export interface ReportOverall {
  user_count: number;
  loan_count: number;
  loan_department_count: number;
  loan_approval_pending_count: number;
}
