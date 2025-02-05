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

export function getUserAgentInfo(ua: string): string {
  const platform: string = navigator.platform;

  const browserMatch = ua.match(/chrome|firefox|safari|edge|opera/i);
  const browser: string = browserMatch ? browserMatch[0] : "Unknown Browser";

  return `Browser: ${browser}, Platform: ${platform}, User-Agent: ${ua}`;
}
