import _ from "lodash";

export interface BreadcrumbList {
  name: string;
  url: string | null;
  seperator?: boolean | null;
  onlyIcon?: string;
}

export function generateBreadcrumb(breadcrumbs: BreadcrumbList[]): BreadcrumbList[] {
  return breadcrumbs.map((breadcrumb, index) => {
    return {
      ...breadcrumb,
      name: _.capitalize(breadcrumb.name),
      url: breadcrumb.url,
      seperator: index === breadcrumbs.length - 1 ? null : true,
    };
  });
}
