import type LoanProgressType from "./loanProgressType.model";
import type User from "./user.model";

interface ReportLoanProgressType extends LoanProgressType {
  total_progress?: number;
}

export default interface Report extends User {
  total_reported_loan_review?: number;
  total_reported_loan_print?: number;
  total_reported_loan?: number;
  loan_progress_types?: ReportLoanProgressType[];
  percent?: number;
  readable_percent?: string;
  [key: string]: any;
}
