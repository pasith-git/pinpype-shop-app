export function hasAtLeastOnePermissionOrRole(
  requiredPermissionsOrRoles: string[],
  userPermissionsOrRoles: string[],
): boolean {
  return requiredPermissionsOrRoles.some((permissionOrRole) =>
    userPermissionsOrRoles.includes(permissionOrRole),
  );
}
