interface Employee {
  no?: number;
  eid: string;
  full_name_la: string;
  full_name_en: string;
  position_name: null | string;
  section_name_la: null | string;
  section_name_en: null | string;
  division_name_la: null | string;
  division_name_en: null | string;
  home_br: null | string;
  sub_br: null | string;
  emp_status: string;
}

export default Employee;
