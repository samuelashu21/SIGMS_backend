
export const getSchoolRoom = (schoolId: string): string => {
  return `school:${schoolId}`;
};

export const getUserRoom = (
  schoolId: string,
  userId: string
): string => {
  return `school:${schoolId}:user:${userId}`;
};

export const getSessionRoom = (sessionId: string): string => {
  return `session:${sessionId}`;
};
